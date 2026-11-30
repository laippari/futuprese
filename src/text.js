import * as THREE from 'three';
import opentype from 'opentype.js';

export async function loadFont(url) {
  // Yhden tiedoston käännöksessä fontti on data-URI: puretaan se ilman verkkohakua.
  if (url.startsWith('data:')) {
    const bin = atob(url.slice(url.indexOf(',') + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return opentype.parse(bytes.buffer);
  }
  return opentype.parse(await (await fetch(url)).arrayBuffer());
}

function measure(font, text, size, tracking) {
  const scale = size / font.unitsPerEm;
  // charToGlyph ohittaa GSUB-ominaisuudet, joita opentype.js ei kaikkia tue
  const glyphs = [...text].map((c) => font.charToGlyph(c));
  let x = 0;
  const placed = [];
  glyphs.forEach((g, i) => {
    placed.push({ glyph: g, x });
    x += g.advanceWidth * scale + tracking * size;
    if (i < glyphs.length - 1) x += font.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  const width = glyphs.length ? x - tracking * size : 0;
  return { placed, width };
}

function wrap(font, text, size, tracking, maxWidth) {
  const out = [];
  for (const para of text.split('\n')) {
    if (!maxWidth) { out.push(para); continue; }
    let line = '';
    for (const word of para.split(' ')) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && measure(font, candidate, size, tracking).width > maxWidth) {
        out.push(line);
        line = word;
      } else line = candidate;
    }
    out.push(line);
  }
  return out;
}

/**
 * Latoo tekstin riveiksi. Jokaisen rivin muodot ovat omassa koordinaatistossaan:
 * origo peruslinjan alussa, y ylöspäin. descent = rivin alapidennysten syvyys.
 */
export function layoutText(font, text, size, opts = {}) {
  const { tracking = 0, maxWidth = 0, align = 'left' } = opts;
  const scale = size / font.unitsPerEm;
  const lines = wrap(font, text, size, tracking, maxWidth).map((line) => {
    const { placed, width } = measure(font, line, size, tracking);
    const ox = align === 'right' ? -width : align === 'center' ? -width / 2 : 0;
    const shapes = [];
    let minY = 0;
    for (const { glyph, x } of placed) {
      const path = glyph.getPath(0, 0, size);
      if (!path.commands.length) continue;
      minY = Math.min(minY, glyph.getBoundingBox().y1 * scale);
      const sp = new THREE.ShapePath();
      for (const c of path.commands) {
        if (c.type === 'M') sp.moveTo(ox + x + c.x, -c.y);
        else if (c.type === 'L') sp.lineTo(ox + x + c.x, -c.y);
        else if (c.type === 'Q') sp.quadraticCurveTo(ox + x + c.x1, -c.y1, ox + x + c.x, -c.y);
        else if (c.type === 'C') sp.bezierCurveTo(ox + x + c.x1, -c.y1, ox + x + c.x2, -c.y2, ox + x + c.x, -c.y);
      }
      shapes.push(...sp.toShapes(false));
    }
    return { shapes, width, descent: -minY };
  });
  return { lines, width: Math.max(0, ...lines.map((l) => l.width)) };
}

/** Pintaan "painettu" litteä teksti (makaa xz-tasossa, luettavissa +z-suunnasta). */
export function flatMesh(shapes, material, curveSegments = 5) {
  const geo = new THREE.ShapeGeometry(shapes, curveSegments);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = 0.012;
  mesh.receiveShadow = true;
  return mesh;
}

/** Alustalla makaava pursotettu teksti: ylhäältä katsottuna täysin litteä. */
export function lyingMesh(shapes, material, depth = 0.7) {
  const geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 10 });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/**
 * Pystyssä seisova teksti: etupinta tasossa z = 0 kohti +z:aa, paksuus taaksepäin.
 *
 * warp = { ox, oy, dist }: kameran optinen akseli osuu tekstitasoon pisteessä (ox, oy)
 * etäisyydeltä dist. Takapinta levenee samassa suhteessa kuin perspektiivi kutistaa sitä,
 * joten lepoasennossa kirjaimen sivut jäävät täsmälleen etupinnan taakse ja teksti näyttää
 * litteältä, vaikka se on kolmiulotteinen kappale.
 */
export function standingMesh(shapes, material, depth, warp, curveSegments = 8) {
  const geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments });
  geo.translate(0, 0, -depth);
  if (warp) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const k = 1 - pos.getZ(i) / warp.dist;
      pos.setXY(i, warp.ox + (pos.getX(i) - warp.ox) * k, warp.oy + (pos.getY(i) - warp.oy) * k);
    }
    geo.computeBoundingSphere();
  }
  const mesh = new THREE.Mesh(geo, material);
  // Ei varjoa: ilmassa seisovan tekstin varjo putoaisi kauas taustalle ja sotkisi sen.
  mesh.receiveShadow = true;
  return mesh;
}
