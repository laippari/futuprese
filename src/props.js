// Rekvisiitta. Perustyyli: oikea mittakaava (1 yksikkö = 1 cm), pelkistetty
// geometria, mattapinnat ja rajattu paletti. Jokainen esine lepää tasolla y = 0,
// origo esineen keskellä ja pituusakseli x:n suuntaan.
import * as THREE from 'three';
import { layoutText, flatMesh } from './text.js';

export const propColors = {
  pencil: 0xf08a24,
  wood: 0xe3bd8f,
  woodDark: 0xcfa271,
  graphite: 0x2c2d2c,
  eraser: 0xe7938d,
  metal: 0xc9cdca,
  steel: 0x8b918e,
  ink: 0x26302b,
  hole: 0x2b302d,
};

export function createProps({ font }) {
  const matte = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  // Metalli on tarkoituksella lähes matta: ei heijastuksia, jotka muuttuisivat alustan pyöriessä.
  const metal = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.1, ...o });
  const M = {
    vertex: matte(0xffffff, { vertexColors: true }),
    ribbon: matte(0xffffff, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.95 }),
    eraser: matte(propColors.eraser, { roughness: 0.95 }),
    metal: metal(propColors.metal),
    steel: metal(propColors.steel),
    ink: matte(propColors.ink),
    hole: matte(propColors.hole, { roughness: 1 }),
  };
  const shadows = (g) => { g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; };
  const alongX = (geo) => geo.rotateZ(-Math.PI / 2); // lieriön akseli y → x

  // ── Lyijykynä ─────────────────────────────────────────────────────────
  function pencilBody(L, x0) {
    const SEG = 60, AP = 0.33, SIXTH = Math.PI / 3;
    const hexR = (phi) => AP / Math.cos((((phi % SIXTH) + SIXTH) % SIXTH) - SIXTH / 2);
    const xCone = L - 1.55, xLead = L - 0.36;
    const coneR = (x) =>
      x <= xLead
        ? THREE.MathUtils.lerp(0.43, 0.1, (x - xCone) / (xLead - xCone))
        : THREE.MathUtils.lerp(0.1, 0.02, (x - xLead) / (L - xLead));
    const xs = [x0];
    for (let i = 0; i <= 44; i++) xs.push(THREE.MathUtils.lerp(xCone, xLead, i / 44));
    for (let i = 1; i <= 6; i++) xs.push(THREE.MathUtils.lerp(xLead, L, i / 6));
    const cPaint = new THREE.Color(propColors.pencil), cWood = new THREE.Color(propColors.wood), cLead = new THREE.Color(propColors.graphite);
    const pos = [], col = [], idx = [];
    xs.forEach((x) => {
      for (let j = 0; j < SEG; j++) {
        const phi = (j / SEG) * Math.PI * 2;
        const h = hexR(phi), c = x < xCone ? Infinity : coneR(x);
        const r = Math.min(h, c);
        pos.push(x, r * Math.sin(phi), r * Math.cos(phi));
        const color = x > xLead + 1e-6 ? cLead : c < h ? cWood : cPaint;
        col.push(color.r, color.g, color.b);
      }
    });
    for (let i = 0; i < xs.length - 1; i++)
      for (let j = 0; j < SEG; j++) {
        const a = i * SEG + j, b = i * SEG + ((j + 1) % SEG), c = a + SEG, d = b + SEG;
        idx.push(a, b, c, b, d, c);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  function pencil({ length = 17.5 } = {}) {
    const inner = new THREE.Group();
    inner.add(new THREE.Mesh(pencilBody(length, 1.5), M.vertex));
    const eraser = new THREE.LatheGeometry(
      [[0, 0], [0.25, 0], [0.31, 0.06], [0.31, 0.75]].map(([x, y]) => new THREE.Vector2(x, y)), 32
    );
    inner.add(new THREE.Mesh(alongX(eraser), M.eraser));
    const ferrule = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.34, 0.34, 0.95, 32)), M.metal);
    ferrule.position.x = 0.62 + 0.475;
    inner.add(ferrule);
    for (const x of [0.86, 1.02, 1.3]) {
      const ring = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.352, 0.352, 0.06, 32)), M.metal);
      ring.position.x = x;
      inner.add(ring);
    }
    inner.position.set(-length / 2, 0.34, 0);
    const g = new THREE.Group();
    g.add(inner);
    return shadows(g);
  }

  // ── Lastu ─────────────────────────────────────────────────────────────
  function shavingGeometry({ turns = 0.8, r0 = 0.28, width = 0.75, tilt = 0.3, wave = 0.05, seed = 1 }) {
    const SEG = Math.ceil(72 * turns), ROWS = 6;
    const cWood = new THREE.Color(propColors.wood), cDark = new THREE.Color(propColors.woodDark), cPaint = new THREE.Color(propColors.pencil);
    const pos = [], col = [], idx = [];
    for (let i = 0; i <= SEG; i++) {
      const phi = (i / SEG) * turns * Math.PI * 2;
      for (let j = 0; j <= ROWS; j++) {
        const v = j / ROWS;
        const scallop = 1 + 0.07 * Math.sin(phi * 7 + seed) * v;
        const r = r0 + v * width * Math.cos(tilt) * scallop;
        const y = 0.015 + v * width * Math.sin(tilt) + wave * Math.sin(phi * 5 + seed * 3) * v;
        pos.push(r * Math.cos(phi), y, r * Math.sin(phi));
        const c = v > 0.8 ? cPaint : cDark.clone().lerp(cWood, Math.min(1, v * 1.6));
        col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < SEG; i++)
      for (let j = 0; j < ROWS; j++) {
        const a = i * (ROWS + 1) + j, b = a + 1, c = a + ROWS + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }
  function shaving(opts = {}) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(shavingGeometry(opts), M.ribbon));
    return shadows(g);
  }

  // ── Terotin ───────────────────────────────────────────────────────────
  function sharpener({ curl = true } = {}) {
    const g = new THREE.Group();
    const profile = new THREE.Shape();
    profile.moveTo(0.04, 0.04); profile.lineTo(2.56, 0.04); profile.lineTo(2.56, 0.76); profile.lineTo(0.04, 1.16); profile.closePath();
    const bodyGeo = new THREE.ExtrudeGeometry(profile, {
      depth: 1.52, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2,
    });
    bodyGeo.translate(-1.3, 0, -0.76);
    g.add(new THREE.Mesh(bodyGeo, M.metal));

    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.4, 40).rotateY(-Math.PI / 2), M.hole);
    hole.position.set(-1.303, 0.6, 0);
    g.add(hole);

    const slope = Math.atan(0.4 / 2.52);
    const top = new THREE.Group(); // viisto yläpinta
    top.position.set(0, 1.0, 0);
    top.rotation.z = -slope;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.05, 0.72), M.steel);
    blade.position.set(0, 0.025, 0.18);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 24), M.metal);
    screw.position.set(0, 0.085, 0.18);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.045), M.hole);
    slot.position.set(0, 0.125, 0.18);
    slot.rotation.y = 0.5;
    top.add(blade, screw, slot);
    if (curl) {
      const c = shaving({ turns: 1.1, r0: 0.13, width: 0.5, tilt: 1.1, wave: 0.03, seed: 4 });
      c.position.set(-0.25, 0.02, -0.42);
      c.rotation.set(0.25, 0.6, 0.2);
      top.add(c);
    }
    g.add(top);
    return shadows(g);
  }

  // ── Teräsviivain (15 cm) ──────────────────────────────────────────────
  function ruler() {
    const g = new THREE.Group();
    const W = 17, D = 2.6, R = 0.18, T = 0.08, x = -W / 2, y = -D / 2;
    const s = new THREE.Shape();
    s.moveTo(x + R, y); s.lineTo(x + W - R, y);
    s.absarc(x + W - R, y + R, R, -Math.PI / 2, 0, false); s.lineTo(x + W, y + D - R);
    s.absarc(x + W - R, y + D - R, R, 0, Math.PI / 2, false); s.lineTo(x + R, y + D);
    s.absarc(x + R, y + D - R, R, Math.PI / 2, Math.PI, false); s.lineTo(x, y + R);
    s.absarc(x + R, y + R, R, Math.PI, Math.PI * 1.5, false);
    const hang = new THREE.Path();
    hang.absarc(W / 2 - 0.7, -0.35, 0.22, 0, Math.PI * 2, true);
    s.holes.push(hang);
    const plate = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 16 });
    plate.rotateX(-Math.PI / 2);
    g.add(new THREE.Mesh(plate, M.metal));

    const ZERO = -7.9, EDGE = -D / 2;
    const ticks = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), M.ink, 151);
    const m = new THREE.Matrix4();
    for (let i = 0; i <= 150; i++) {
      const h = i % 10 === 0 ? 0.62 : i % 5 === 0 ? 0.46 : 0.3;
      m.makeScale(i % 10 === 0 ? 0.03 : 0.022, 1, h);
      m.setPosition(ZERO + i / 10, T + 0.003, EDGE + h / 2);
      ticks.setMatrixAt(i, m);
    }
    g.add(ticks);
    for (let cm = 0; cm <= 15; cm++) {
      const { lines } = layoutText(font, String(cm), 0.36, { align: 'center' });
      const n = flatMesh(lines[0].shapes, M.ink);
      n.position.set(ZERO + cm, T + 0.003, EDGE + 1.12);
      g.add(n);
    }
    shadows(g);
    ticks.castShadow = false;
    g.userData.halfWidth = D / 2;
    return g;
  }

  return { pencil, sharpener, ruler, shaving };
}
