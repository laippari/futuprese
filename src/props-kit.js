// Apurit, joita rekvisiittatiedostot jakavat. Kaikki mitat senttimetrejä.
import * as THREE from 'three';

export const HALF_PI = Math.PI / 2;

function roundedRect(w, d, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -HALF_PI, 0, false); s.lineTo(x + w, y + d - r);
  s.absarc(x + w - r, y + d - r, r, 0, HALF_PI, false); s.lineTo(x + r, y + d);
  s.absarc(x + r, y + d - r, r, HALF_PI, Math.PI, false); s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Pöydällä makaava pyöristetty levy: w (x) × d (z), korkeus h, alapinta y = 0. */
export function plate(w, d, h, r, mat) {
  const geo = new THREE.ExtrudeGeometry(roundedRect(w, d, r), { depth: h, bevelEnabled: false, curveSegments: 8 });
  geo.rotateX(-HALF_PI);
  return new THREE.Mesh(geo, mat);
}

/** Monikulmio [x, z] -pisteistä, pursotettu korkeuteen h. holes = lista reikämonikulmioita. */
export function poly(points, h, mat, holes = []) {
  const s = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const hole of holes) s.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z))));
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
  geo.rotateX(-HALF_PI);
  return new THREE.Mesh(geo, mat);
}

/** Vaakatasossa makaava ohut pinta (painatus, näyttö, viiva). */
export function flat(w, d, mat, x = 0, y = 0, z = 0, rot = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-HALF_PI), mat);
  m.position.set(x, y, z);
  m.rotation.y = rot;
  return m;
}

/** Piirtää ohuita viivoja vaakapinnalle korkeudelle y: luonnokset ja rautalankamallit. */
export function sketch(parent, y, mat) {
  const api = {
    bar(x, z, w, d, rot = 0, m = mat) { parent.add(flat(w, d, m, x, y, z, rot)); return api; },
    rect(x, z, w, d, t = 0.05, m = mat) {
      return api.bar(x, z - d / 2, w + t, t, 0, m).bar(x, z + d / 2, w + t, t, 0, m)
        .bar(x - w / 2, z, t, d, 0, m).bar(x + w / 2, z, t, d, 0, m);
    },
    cross(x, z, w, d, t = 0.04, m = mat) {
      const len = Math.hypot(w, d), a = Math.atan2(d, w);
      return api.bar(x, z, len, t, a, m).bar(x, z, len, t, -a, m);
    },
    ring(x, z, r, t = 0.05, m = mat) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r - t / 2, r + t / 2, 48).rotateX(-HALF_PI), m);
      ring.position.set(x, y, z);
      parent.add(ring);
      return api;
    },
  };
  return api;
}

/** Taipuisa johto pisteiden kautta. */
export function cable(points, radius, mat) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 64, radius, 10), mat);
}
