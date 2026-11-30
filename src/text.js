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
 * Latoo tekstin THREE.Shape-muodoiksi. Origo on ensimmäisen rivin peruslinjan
 * vasemmassa päässä, y kasvaa ylöspäin.
 */
export function textShapes(font, text, size, opts = {}) {
  const { tracking = 0, lineHeight = 1.2, maxWidth = 0, align = 'left' } = opts;
  const lines = wrap(font, text, size, tracking, maxWidth);
  const shapes = [];
  let width = 0;
  lines.forEach((line, i) => {
    const { placed, width: w } = measure(font, line, size, tracking);
    width = Math.max(width, w);
    const ox = align === 'right' ? -w : align === 'center' ? -w / 2 : 0;
    const oy = -i * size * lineHeight;
    for (const { glyph, x } of placed) {
      const path = glyph.getPath(0, 0, size);
      if (!path.commands.length) continue;
      const sp = new THREE.ShapePath();
      for (const c of path.commands) {
        if (c.type === 'M') sp.moveTo(ox + x + c.x, oy - c.y);
        else if (c.type === 'L') sp.lineTo(ox + x + c.x, oy - c.y);
        else if (c.type === 'Q') sp.quadraticCurveTo(ox + x + c.x1, oy - c.y1, ox + x + c.x, oy - c.y);
        else if (c.type === 'C') sp.bezierCurveTo(ox + x + c.x1, oy - c.y1, ox + x + c.x2, oy - c.y2, ox + x + c.x, oy - c.y);
      }
      shapes.push(...sp.toShapes(false));
    }
  });
  return { shapes, width, lines: lines.length, height: lines.length * size * lineHeight };
}

/** Alustan pintaan "painettu" litteä teksti. */
export function flatText(font, text, size, material, opts = {}) {
  const laid = textShapes(font, text, size, opts);
  const geo = new THREE.ShapeGeometry(laid.shapes, opts.curveSegments ?? 5);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = 0.012;
  mesh.receiveShadow = true;
  mesh.userData.laid = laid;
  return mesh;
}

/** Alustalla makaava pursotettu teksti: ylhäältä katsottuna täysin litteä. */
export function solidText(font, text, size, material, opts = {}) {
  const laid = textShapes(font, text, size, opts);
  const geo = new THREE.ExtrudeGeometry(laid.shapes, {
    depth: opts.depth ?? 0.6,
    bevelEnabled: false,
    curveSegments: opts.curveSegments ?? 10,
  });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.laid = laid;
  return mesh;
}
