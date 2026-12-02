import * as THREE from 'three';
import { Fn, abs, fract, fwidth, max, min, smoothstep, step, mix, select, vec2, float, color, positionLocal, normalLocal } from 'three/tsl';

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

// Viiva jokaisella step-kerrannaisella; ohenee himmenemällä eikä muodosta moiré-kuviota.
const lines = Fn(([p, size, w]) => {
  const d = abs(fract(p.div(size).sub(0.5)).sub(0.5)).mul(size);
  const fw = fwidth(p);
  const hw = max(vec2(w.mul(0.5)), fw.mul(0.5));
  const a = float(1).sub(smoothstep(hw.sub(fw.mul(0.5)), hw.add(fw.mul(0.5)), d));
  return a.mul(min(vec2(1), vec2(w).div(fw)));
});
const band = Fn(([d, w, fw]) => {
  const hw = max(w.mul(0.5), fw.mul(0.5));
  return float(1).sub(smoothstep(hw.sub(fw.mul(0.5)), hw.add(fw.mul(0.5)), abs(d))).mul(min(1, w.div(fw)));
});

/**
 * Leikkuualusta. Yläpinta on tasossa y = 0, keskipiste origossa.
 * Ruudukko piirretään shaderissa (TSL), joten se pysyy terävänä kaikilla zoomeilla.
 */
export function createMat({ width, depth, thickness, margin, color: matColor, lineColor }) {
  const bevel = 0.05;
  const geo = new THREE.ExtrudeGeometry(roundedRect(width - bevel * 2, depth - bevel * 2, 1.4), {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -(thickness - bevel), 0);

  const half = vec2(width / 2, depth / 2);
  const q = positionLocal.xz; // keskitetty
  const p = q.add(half).sub(margin); // origo ruudukon vasemmassa yläkulmassa
  const o = abs(q).sub(half.sub(margin)); // > 0 ruudukon ulkopuolella
  const fw = max(fwidth(q.x), fwidth(q.y));
  const inside = step(o.x, 0).mul(step(o.y, 0));

  const g1 = lines(p, float(1), float(0.022));
  const g5 = lines(p, float(5), float(0.034));
  let a = max(max(g1.x, g1.y).mul(0.11), max(g5.x, g5.y).mul(0.32)).mul(inside);
  // kehysviiva
  a = max(a, band(max(o.x, o.y), float(0.05), fw).mul(0.75));
  // asteikkoviivat kehyksen ulkopuolella
  const t1 = lines(p, float(1), float(0.03));
  const t5 = lines(p, float(5), float(0.04));
  const tx = step(0, o.y).mul(step(o.x, 0)).mul(max(t1.x.mul(step(o.y, 0.22)), t5.x.mul(step(o.y, 0.45))));
  const ty = step(0, o.x).mul(step(o.y, 0)).mul(max(t1.y.mul(step(o.x, 0.22)), t5.y.mul(step(o.x, 0.45))));
  a = max(a, max(tx, ty).mul(0.6));

  const mat = new THREE.MeshStandardNodeMaterial({ roughness: 0.82, metalness: 0 });
  mat.colorNode = mix(color(matColor), color(lineColor), select(normalLocal.y.greaterThan(0.9), a, float(0)));

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}
