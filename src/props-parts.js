// Elektroniikan komponentit ja moduulit.
import * as THREE from 'three';
import { HALF_PI, plate, flat, cable } from './props-kit.js';

export function createPartProps({ M, matte, shadows, alongX, box, cyl, label }) {
  const C = {
    dark: matte(0x2a2d2c, { roughness: 0.7 }), blue: matte(0x2f6aa8, { roughness: 0.6 }), cream: matte(0xf2eee4),
    orange: matte(0xf08a24), brass: matte(0xc9a24a, { roughness: 0.5 }), red: matte(0xd3472c), brown: matte(0x6b4a32),
    pcbBlue: matte(0x1f4f8a, { roughness: 0.7 }), pcbDark: matte(0x20262b, { roughness: 0.7 }),
    glass: matte(0x0c0e0f, { roughness: 0.25 }),
    glow: new THREE.MeshStandardMaterial({ color: 0x9be4ff, emissive: 0x7fd6ff, emissiveIntensity: 1.2, roughness: 0.6 }),
  };
  const pinRow = (n, x0, y, z, h, pitch = 0.254) => {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.064, h, 0.064), M.steel, n);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { m.setPosition(x0 + i * pitch, y + h / 2, z); im.setMatrixAt(i, m); }
    return im;
  };

  // ── 9 V:n paristo (kyljellään) ────────────────────────────────────────
  function battery9v() {
    const g = new THREE.Group();
    g.add(plate(4.85, 2.65, 1.75, 0.25, C.dark));
    const band = plate(1.5, 2.67, 1.76, 0.25, C.orange); band.position.set(1.4, 0, 0); g.add(band);
    const term = (r, seg, z) => { const t = new THREE.Mesh(alongX(new THREE.CylinderGeometry(r, r, 0.3, seg)), M.metal); t.position.set(2.56, 0.875, z); g.add(t); };
    term(0.28, 20, -0.65); term(0.4, 6, 0.65);
    g.add(label('9V', 0.95, -2.0, 1.753, 0.35, { tracking: 0.04 }));
    return shadows(g);
  }

  // ── Mikroservo ────────────────────────────────────────────────────────
  function servo() {
    const g = new THREE.Group();
    g.add(box(2.3, 2.25, 1.25, C.blue, 0, 0, 0), box(3.25, 0.25, 1.25, C.blue, 0, 1.55, 0));
    g.add(cyl(0.6, 0.5, C.blue, -0.55, 2.25, 0, 28), cyl(0.3, 0.5, C.blue, 0.35, 2.25, 0, 20), cyl(0.23, 0.4, C.cream, -0.55, 2.75, 0, 16));
    const horn = new THREE.Group();
    horn.position.set(-0.55, 3.0, 0); horn.rotation.y = 0.55;
    const arm = plate(2.2, 0.55, 0.16, 0.27, C.cream); arm.position.x = 0.75; horn.add(arm);
    g.add(horn);
    [[C.brown, -0.2], [C.red, 0], [C.orange, 0.2]].forEach(([mat, dz]) => {
      g.add(cable([[1.15, 0.35, dz], [1.9, 0.3, dz], [2.8, 0.1, 0.4 + dz], [3.9, 0.1, 1.1 + dz], [4.7, 0.13, 1.2 + dz]], 0.06, mat));
    });
    g.add(box(1.3, 0.27, 0.8, C.dark, 5.2, 0, 1.2));
    return shadows(g);
  }

  // ── Potentiometri nuppeineen ──────────────────────────────────────────
  function potentiometer() {
    const g = new THREE.Group();
    g.add(cyl(0.85, 0.7, M.metal, 0, 0, 0, 32), cyl(0.36, 0.4, C.brass, 0, 0.7, 0, 20));
    for (const x of [-0.5, 0, 0.5]) g.add(box(0.14, 0.05, 0.9, M.steel, x, 0.1, 1.2));
    g.add(cyl(1.08, 0.25, C.dark, 0, 1.05, 0, 40), cyl(0.95, 1.1, C.dark, 0, 1.05, 0, 40));
    g.add(flat(0.12, 0.75, M.silk, 0, 2.153, -0.5));
    return shadows(g);
  }

  // ── OLED-näyttömoduuli ────────────────────────────────────────────────
  function oled() {
    const g = new THREE.Group();
    g.add(plate(2.75, 2.75, 0.16, 0.15, C.pcbBlue));
    g.add(box(2.65, 0.14, 1.9, C.glass, 0, 0.16, 0.15));
    g.add(label('23.4°C', 0.62, -1.05, 0.303, 0.35, {}, C.glow));
    g.add(flat(2.1, 0.07, C.glow, 0, 0.303, 0.62), flat(1.3, 0.07, C.glow, -0.4, 0.303, 0.82));
    g.add(box(1.02, 0.25, 0.25, M.plastic, 0, 0.16, -1.2), pinRow(4, -0.381, 0.16, -1.2, 0.85));
    g.userData.leanEdge = 1.375;
    return shadows(g);
  }

  // ── Ultraäänianturi ───────────────────────────────────────────────────
  function sensor() {
    const g = new THREE.Group();
    g.add(plate(4.5, 2.0, 0.16, 0.1, C.pcbBlue));
    for (const x of [-1.3, 1.3]) {
      g.add(cyl(0.8, 1.2, M.metal, x, 0.16, -0.1, 36));
      const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32).rotateX(-HALF_PI), M.hole); mesh.position.set(x, 1.363, -0.1); g.add(mesh);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 24).rotateX(-HALF_PI), M.steel); ring.position.set(x, 1.366, -0.1); g.add(ring);
    }
    g.add(box(1.0, 0.35, 0.4, M.metal, 0, 0.16, -0.72));
    g.add(box(1.02, 0.25, 0.25, M.plastic, 0, 0, 1.125));
    g.userData.leanEdge = 1.25;
    return shadows(g);
  }

  // ── Pieni Wi-Fi-kehitysalusta jaloillaan ──────────────────────────────
  function wifiBoard() {
    const g = new THREE.Group();
    const top = 0.85 + 0.16;
    for (const z of [-1.15, 1.15]) g.add(box(4.83, 0.25, 0.25, M.plastic, 0, 0.6, z), pinRow(19, -2.286, 0, z, 0.6));
    const pcb = plate(5.2, 2.8, 0.16, 0.2, C.pcbDark); pcb.position.y = 0.85; g.add(pcb);
    g.add(box(1.8, 0.32, 1.6, M.metal, -1.3, top, 0)); // radion suojakotelo
    for (let i = 0; i < 5; i++) g.add(flat(0.07, i % 2 ? 0.5 : 0.9, M.silk, -2.5 + (i * 0.08), top + 0.003, -0.8 + i * 0.36));
    g.add(flat(0.07, 1.9, M.silk, -2.36, top + 0.003, 0));
    g.add(box(0.6, 0.28, 0.78, M.metal, 2.4, top, 0), box(0.55, 0.1, 0.55, M.plastic, 0.7, top, 0));
    for (const z of [-0.95, 0.95]) g.add(box(0.32, 0.16, 0.22, M.metal, 1.9, top, z));
    g.add(box(0.16, 0.07, 0.1, matte(0xff4a2b, { emissive: 0xff4a2b, emissiveIntensity: 1 }), 1.2, top, 0.6));
    return shadows(g);
  }

  return { battery9v, servo, potentiometer, oled, sensor, wifiBoard };
}
