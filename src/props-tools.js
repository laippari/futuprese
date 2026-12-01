// Muotoilijan pöytä, mittaus, juottaminen ja mallit.
// Sama perustyyli kuin props.js:ssä: oikea mittakaava, pelkistetty geometria, mattapinnat.
import * as THREE from 'three';
import { HALF_PI, plate, poly, flat, sketch, cable } from './props-kit.js';

export function createToolProps({ M, matte, shadows, alongX, box, cyl, label }) {
  const C = {
    yellow: matte(0xf0b44c), dark: matte(0x2a2d2c, { roughness: 0.7 }), lcd: matte(0xb7c2a6, { roughness: 0.5 }),
    red: matte(0xd3472c), blue: matte(0x2f6aa8), paper: matte(0xf2eee4), graphite: matte(0x5a5d5e),
    graphiteLight: matte(0xb9b9b4), kraft: matte(0xb98f5e), kraftDark: matte(0x9c7646),
    postit: matte(0xf6d84a), postitTop: matte(0xf9e06a), tape: matte(0xe9d9a2), sponge: matte(0xe8c24a, { roughness: 1 }),
    solder: matte(0xb5b9b8, { roughness: 0.45 }), print: matte(0xf08a24, { roughness: 0.6 }), printLight: matte(0xf6b77a),
    acrylic: new THREE.MeshStandardMaterial({ color: 0xbfe9df, roughness: 0.25, transparent: true, opacity: 0.42, depthWrite: false }),
  };

  // ── Yleismittari ──────────────────────────────────────────────────────
  function multimeter() {
    const g = new THREE.Group();
    const W = 7.4, D = 14.2, H = 3.0, top = H + 0.12;
    g.add(plate(W, D, H, 1.0, C.yellow));
    const face = plate(6.2, 13.0, 0.12, 0.6, C.dark); face.position.y = H; g.add(face);
    g.add(flat(4.7, 2.4, C.lcd, 0, top + 0.003, -4.4));
    g.add(label('12.48', 1.55, 1.85, top + 0.006, -3.75, { align: 'right', tracking: 0.04 }, M.ink));
    g.add(label('V', 0.5, 2.15, top + 0.006, -3.75, { align: 'right' }, M.ink));
    // valintakiekko
    g.add(cyl(1.95, 0.3, M.plastic, 0, top, 1.2, 40));
    const knob = new THREE.Group();
    knob.position.set(0, top + 0.3, 1.2); knob.rotation.y = 0.65;
    knob.add(box(0.75, 0.5, 3.4, C.dark, 0, 0, 0), flat(0.12, 1.2, M.silk, 0, 0.503, -1.0));
    g.add(knob);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      g.add(flat(0.09, 0.36, i % 7 === 0 ? C.yellow : M.silk, 2.45 * Math.sin(a), top + 0.003, 1.2 - 2.45 * Math.cos(a), -a));
    }
    // mittajohtojen liittimet
    [[-1.9, C.dark], [0, C.dark], [1.9, C.red]].forEach(([x, m]) => {
      g.add(cyl(0.5, 0.1, m, x, top, 5.2, 24), cyl(0.3, 0.12, M.hole, x, top, 5.2, 24));
    });
    return shadows(g);
  }

  // ── Digitaalinen työntömitta ──────────────────────────────────────────
  function calipers({ open = 4.26 } = {}) {
    const g = new THREE.Group();
    const X0 = -11.5, T = 0.3, zero = X0 + 1.6, xs = zero + open;
    g.add(box(23, T, 1.6, M.metal, 0, 0, 0));
    g.add(poly([[X0, 0.8], [zero, 0.8], [zero, 4.8], [zero - 0.3, 4.8], [X0, 2.2]], T, M.metal)); // kiinteä leuka
    g.add(poly([[zero - 0.6, -0.8], [zero, -0.8], [zero, -2.3], [zero - 0.25, -2.3]], T, M.metal));
    // luisti
    g.add(poly([[xs, 1.15], [xs + 1.6, 1.15], [xs + 1.6, 2.2], [xs + 0.3, 4.8], [xs, 4.8]], T, M.metal));
    g.add(poly([[xs, -1.15], [xs + 0.6, -1.15], [xs + 0.25, -2.3], [xs, -2.3]], T, M.metal));
    g.add(box(5.0, 0.55, 2.3, C.dark, xs + 2.5, 0, 0));
    g.add(flat(2.7, 1.05, C.lcd, xs + 2.2, 0.553, -0.15));
    g.add(label((open * 10).toFixed(2), 0.82, xs + 3.4, 0.556, 0.18, { align: 'right', tracking: 0.03 }, M.ink));
    g.add(cyl(0.2, 0.07, C.yellow, xs + 4.3, 0.55, -0.5, 16), cyl(0.2, 0.07, M.plastic, xs + 4.3, 0.55, 0.3, 16));
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 20).rotateX(HALF_PI), M.steel);
    wheel.position.set(xs + 3.4, 0.15, 1.3);
    g.add(wheel);
    g.add(box(open, 0.1, 0.25, M.metal, 11.5 + open / 2, 0.1, 0)); // syvyysmitta
    // asteikko
    const n = 150, ticks = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-HALF_PI), M.ink, n + 1);
    const m = new THREE.Matrix4();
    for (let i = 0; i <= n; i++) {
      const h = i % 10 === 0 ? 0.5 : i % 5 === 0 ? 0.38 : 0.25;
      m.makeScale(0.022, 1, h); m.setPosition(zero + i / 10, T + 0.003, -0.8 + h / 2); ticks.setMatrixAt(i, m);
    }
    g.add(ticks);
    for (let cm = 0; cm <= 15; cm++) g.add(label(String(cm), 0.3, zero + cm, T + 0.003, 0.2, { align: 'center' }, M.ink));
    shadows(g);
    ticks.castShadow = false;
    return g;
  }

  // ── Katkoteräveitsi ───────────────────────────────────────────────────
  function knife() {
    const g = new THREE.Group();
    g.add(plate(13.6, 1.9, 0.8, 0.45, C.yellow));
    g.add(flat(11.4, 0.85, M.steel, 0.5, 0.803, 0));
    g.add(box(1.6, 0.86, 1.96, C.dark, -6.1, -0.02, 0));
    g.add(box(1.5, 0.32, 1.2, C.dark, 2.4, 0.8, 0));
    for (let i = 0; i < 4; i++) g.add(box(0.12, 0.08, 1.0, M.plastic, 1.95 + i * 0.3, 1.12, 0));
    const blade = poly([[6.5, -0.45], [9.4, -0.45], [8.7, 0.45], [6.5, 0.45]], 0.05, M.metal);
    blade.position.y = 0.38;
    g.add(blade);
    for (const x of [8.5, 7.6]) {
      const line = poly([[x, -0.45], [x + 0.04, -0.45], [x - 0.66, 0.45], [x - 0.7, 0.45]], 0.002, M.ink);
      line.position.y = 0.431;
      g.add(line);
    }
    return shadows(g);
  }

  // ── Maalarinteippi ────────────────────────────────────────────────────
  function tape({ upright = false } = {}) { // oletuksena makaa pöydällä
    const inner = new THREE.Group();
    const ring = (r0, r1, mat) =>
      new THREE.Mesh(new THREE.LatheGeometry([[r0, 0], [r1, 0], [r1, 2.4], [r0, 2.4], [r0, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 64), mat);
    inner.add(ring(3.82, 4.6, C.tape), ring(3.7, 3.82, C.kraft));
    const g = new THREE.Group();
    if (upright) { inner.rotation.x = HALF_PI; inner.position.set(0, 4.6, -1.2); }
    g.add(inner);
    return shadows(g);
  }

  // ── Muistilappupino ───────────────────────────────────────────────────
  // color: keltainen 'yellow', 'pink', 'blue', 'green', 'orange' tai hex. idea = hehkulamppupiirros.
  const POSTIT = { yellow: 0xf6d84a, pink: 0xf59bb5, blue: 0x8ec8ee, green: 0x9be0a8, orange: 0xffb36b };
  function postit({ color = 'yellow', idea = false, height = 1.0 } = {}) {
    const g = new THREE.Group();
    const base = new THREE.Color(POSTIT[color] ?? color);
    g.add(box(7.6, height, 7.6, matte(base), 0, 0, 0));
    const sheet = new THREE.Group();
    sheet.position.y = height; sheet.rotation.y = 0.09;
    sheet.add(box(7.6, 0.02, 7.6, matte(base.clone().lerp(new THREE.Color(0xffffff), 0.18)), 0, 0, 0));
    if (idea) {
      const s = sketch(sheet, 0.024, C.graphite);
      s.ring(0, -0.6, 1.15, 0.09).bar(0, 0.85, 1.0, 0.09).bar(0, 1.15, 0.8, 0.09).bar(0, 1.45, 0.5, 0.09);
      for (const a of [-1.2, -0.6, 0, 0.6, 1.2]) s.bar(1.95 * Math.sin(a), -0.6 - 1.95 * Math.cos(a), 0.09, 0.55, -a);
    }
    g.add(sheet);
    return shadows(g);
  }

  // ── Tussi ─────────────────────────────────────────────────────────────
  function marker({ color = 0x2f6aa8 } = {}) {
    const inner = new THREE.Group();
    const part = (r0, r1, len, mat, x) => {
      const m = new THREE.Mesh(alongX(new THREE.CylinderGeometry(r1, r0, len, 32)), mat);
      m.position.x = x + len / 2;
      inner.add(m);
    };
    const cap = matte(color, { roughness: 0.55 });
    part(0.5, 0.62, 0.5, cap, -6.4); // peräpää
    part(0.7, 0.7, 8.6, C.dark, -5.9);
    part(0.705, 0.705, 2.4, C.paper, -3.2);
    part(0.78, 0.78, 3.7, cap, 2.7);
    part(0.82, 0.82, 0.25, cap, 2.7);
    inner.position.y = 0.82;
    const g = new THREE.Group();
    g.add(inner);
    return shadows(g);
  }

  // ── Luonnoslehtiö (A6, kierreselkä) ───────────────────────────────────
  function sketchpad() {
    const g = new THREE.Group();
    const W = 14.8, D = 10.5;
    g.add(box(W, 0.12, D, C.dark, 0, 0, 0), box(W - 0.2, 0.6, D - 0.2, C.paper, 0, 0.12, 0));
    for (let i = 0; i < 19; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 20).rotateY(HALF_PI), M.steel);
      coil.position.set(-6.75 + i * 0.75, 0.42, -D / 2 + 0.22);
      g.add(coil);
    }
    // sivulla: puhelimen rautalanka, nuoli ja säätönuppi mittoineen
    const s = sketch(g, 0.724, C.graphite);
    s.rect(-4.0, 0.5, 3.0, 5.6, 0.06).rect(-4.0, -1.0, 2.3, 1.6, 0.04).cross(-4.0, -1.0, 2.3, 1.6, 0.03);
    s.bar(-4.0, 0.5, 2.3, 0.1, 0, C.graphiteLight).bar(-4.2, 0.95, 1.9, 0.1, 0, C.graphiteLight).bar(-4.0, 2.2, 1.6, 0.45, 0, C.graphiteLight);
    s.bar(-1.2, 0.5, 1.7, 0.06).bar(-0.5, 0.33, 0.5, 0.06, 0.7).bar(-0.5, 0.67, 0.5, 0.06, -0.7);
    s.ring(3.2, 0.2, 2.0, 0.06).ring(3.2, 0.2, 1.3, 0.04).bar(3.2, -1.1, 0.06, 1.1);
    s.bar(3.2, 3.0, 4.0, 0.03).bar(1.2, 3.0, 0.03, 0.5).bar(5.2, 3.0, 0.03, 0.5);
    g.add(label('Ø 40', 0.42, 3.2, 0.726, 3.75, { align: 'center' }, C.graphite));
    return shadows(g);
  }

  // ── Harppi (makaa kyljellään, kärjet katsojaa kohti) ──────────────────
  function compass({ angle = 50, length = 9 } = {}) {
    const g = new THREE.Group();
    const half = THREE.MathUtils.degToRad(angle / 2), H = length * Math.cos(half);
    for (const sgn of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.y = H; leg.rotation.z = sgn * half; // jalka osoittaa alaspäin akselin -y suuntaan
      leg.add(box(0.3, length - 2.2, 0.22, M.metal, 0, -(length - 2.2), 0));
      if (sgn < 0) {
        const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.01, 2.2, 10), M.steel);
        needle.position.y = -length + 1.1;
        leg.add(needle);
      } else {
        leg.add(cyl(0.2, 1.5, matte(0xf08a24), 0, -length + 0.75, 0, 12));
        const wood = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.06, 0.5, 12), matte(0xe3bd8f)); wood.position.y = -length + 0.5; leg.add(wood);
        const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.01, 0.26, 8), matte(0x2c2d2c)); lead.position.y = -length + 0.13; leg.add(lead);
      }
      g.add(leg);
    }
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 24).rotateX(HALF_PI), M.metal);
    hinge.position.y = H;
    g.add(hinge, cyl(0.2, 1.5, C.dark, 0, H + 0.4, 0, 16));
    // säätöruuvi jalkojen välissä
    const yb = H - 3.4, span = 2 * 3.4 * Math.tan(half);
    const rod = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.05, 0.05, span + 0.6, 8)), M.steel); rod.position.y = yb;
    const wheel = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 20)), M.steel); wheel.position.y = yb;
    g.add(rod, wheel);
    // Kaadetaan kyljelleen: rakennettu pystyyn y-akselille, nyt nivel osoittaa poispäin katsojasta
    // ja säätöpyörä (paksuin osa) lepää pöytää vasten.
    g.rotation.x = -HALF_PI;
    g.position.y = 0.42;
    const out = new THREE.Group();
    out.add(g);
    return shadows(out);
  }

  // ── Kolmioviivain 30/60°, akryyli ─────────────────────────────────────
  function setSquare() {
    const g = new THREE.Group();
    const A = [-6, 3.46], B = [6, 3.46], Cc = [-6, -3.47]; // suora kulma A:ssa, pitkä kateetti alhaalla
    const cx = (A[0] + B[0] + Cc[0]) / 3, cz = (A[1] + B[1] + Cc[1]) / 3;
    const hole = [A, B, Cc].map(([x, z]) => [cx + (x - cx) * 0.42, cz + (z - cz) * 0.42]);
    const body = poly([A, B, Cc], 0.2, C.acrylic, [hole]);
    g.add(body);
    const ticks = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-HALF_PI), M.ink, 101);
    const m = new THREE.Matrix4();
    for (let i = 0; i <= 100; i++) {
      const h = i % 10 === 0 ? 0.42 : i % 5 === 0 ? 0.3 : 0.2;
      m.makeScale(0.022, 1, h); m.setPosition(-5.6 + i / 10, 0.203, 3.46 - h / 2); ticks.setMatrixAt(i, m);
    }
    g.add(ticks);
    for (let cm = 0; cm <= 10; cm++) g.add(label(String(cm), 0.26, -5.6 + cm, 0.203, 2.72, { align: 'center' }, M.ink));
    g.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
    return g;
  }

  // ── Juotoskolvi telineessä ────────────────────────────────────────────
  function solderingIron() {
    const g = new THREE.Group();
    g.add(plate(9.5, 6.2, 0.8, 0.9, C.dark));
    g.add(box(3.4, 0.45, 2.4, C.sponge, 2.5, 0.75, 1.2));
    const TILT = THREE.MathUtils.degToRad(24);
    const iron = new THREE.Group();
    iron.position.set(-3.7, 1.9, -0.9); iron.rotation.z = TILT;
    const part = (r0, r1, len, mat, x) => {
      const m = new THREE.Mesh(alongX(new THREE.CylinderGeometry(r1, r0, len, 28)), mat);
      m.position.x = x + len / 2;
      iron.add(m);
    };
    part(0.03, 0.26, 1.6, M.steel, 0); // kärki
    part(0.26, 0.26, 4.8, M.metal, 1.6);
    part(0.55, 0.55, 0.5, matte(0xf08a24), 6.4);
    part(0.62, 0.82, 8.6, C.dark, 6.9);
    part(0.82, 0.3, 1.3, M.plastic, 15.5);
    // jousiteline kärjen ympärillä
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160, a = t * Math.PI * 2 * 8, r = 0.72 + 0.25 * t;
      pts.push(new THREE.Vector3(0.6 + t * 5.6, r * Math.cos(a), r * Math.sin(a)));
    }
    iron.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.07, 6), M.steel));
    g.add(iron);
    const at = (s, r = 0) => [-3.7 + s * Math.cos(TILT) + r * Math.sin(TILT), 1.9 + s * Math.sin(TILT) - r * Math.cos(TILT), -0.9];
    for (const s of [0.8, 6.0]) { const [x, y, z] = at(s, 0.8); g.add(cyl(0.09, y - 0.8, M.steel, x, 0.8, z, 8)); }
    const end = at(16.7);
    g.add(cable([end, [end[0] + 1.6, end[1] + 0.1, end[2] + 0.3], [end[0] + 3.4, 3.2, 0.6], [end[0] + 4.6, 0.5, 1.6], [end[0] + 6.5, 0.18, 2.6], [end[0] + 10, 0.18, 2.2]], 0.17, M.plastic));
    return shadows(g);
  }

  // ── Juotostinarulla ───────────────────────────────────────────────────
  function solderSpool() {
    const g = new THREE.Group();
    g.add(cyl(1.7, 0.15, C.dark, 0, 0, 0, 40), cyl(1.4, 1.3, C.solder, 0, 0.15, 0, 40), cyl(1.7, 0.15, C.dark, 0, 1.45, 0, 40));
    g.add(cyl(0.5, 0.02, M.hole, 0, 1.6, 0, 24));
    g.add(cable([[1.38, 0.9, 0.2], [1.9, 0.95, 0.9], [2.6, 0.5, 1.5], [3.3, 0.06, 1.7], [4.4, 0.06, 1.3]], 0.05, C.solder));
    return shadows(g);
  }

  // ── 3D-tuloste tukirakenteineen ───────────────────────────────────────
  function printedPart() {
    const g = new THREE.Group();
    const brim = plate(8.2, 4.4, 0.05, 0.7, C.printLight);
    g.add(brim);
    const s = new THREE.Shape();
    s.moveTo(-3.2, 0); s.lineTo(-2.1, 0); s.lineTo(-2.1, 2.3);
    s.absarc(0, 2.3, 2.1, Math.PI, 0, true);
    s.lineTo(2.1, 0); s.lineTo(3.2, 0); s.lineTo(3.2, 4.6);
    s.absarc(2.4, 4.6, 0.8, 0, HALF_PI, false); s.lineTo(-2.4, 5.4);
    s.absarc(-2.4, 4.6, 0.8, HALF_PI, Math.PI, false);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: false, curveSegments: 24 });
    geo.translate(0, 0.05, -1.3);
    g.add(new THREE.Mesh(geo, C.print));
    // tukipilarit kaaren alla
    const cols = [];
    for (let x = -1.75; x <= 1.76; x += 0.35) for (let z = -1.05; z <= 1.06; z += 0.42) cols.push([x, z, 2.3 + Math.sqrt(2.1 * 2.1 - x * x) - 0.04]);
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 1, 0.09), C.printLight, cols.length);
    const m = new THREE.Matrix4();
    cols.forEach(([x, z, h], i) => { m.makeScale(1, h, 1); m.setPosition(x, 0.05 + h / 2, z); im.setMatrixAt(i, m); });
    g.add(im);
    return shadows(g);
  }

  // ── Pahvimalli: laite, jossa näyttö ja säätönuppi ─────────────────────
  function cardboardModel() {
    const g = new THREE.Group();
    g.add(box(6.6, 4.2, 4.2, C.kraft, 0, 0, 0));
    const lid = box(6.9, 0.22, 4.5, C.kraftDark, 0, 4.2, 0); lid.rotation.y = 0.02; g.add(lid);
    const front = 2.103;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.0), C.paper); screen.position.set(-1.3, 2.5, front); g.add(screen);
    const line = (w, x, y) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.1), C.graphite); l.position.set(x, y, front + 0.003); g.add(l); };
    line(2.2, -1.3, 3.1); line(1.6, -1.6, 2.7); line(2.0, -1.4, 2.3); line(1.0, -1.9, 1.9);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.5, 28).rotateX(HALF_PI), C.kraftDark); knob.position.set(1.8, 2.5, front + 0.25); g.add(knob);
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.55), C.graphite); mark.position.set(1.8, 2.85, front + 0.503); g.add(mark);
    for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), M.hole); d.position.set(1.1 + i * 0.35, 0.9, front); g.add(d); }
    // maalarinteipit saumoissa
    const t1 = box(1.7, 0.03, 0.95, C.tape, -2.2, 4.42, 1.7); t1.rotation.y = 0.25; g.add(t1);
    g.add(box(0.95, 1.5, 0.03, C.tape, 2.9, 2.9, front - 0.01), box(0.03, 1.5, 0.6, C.tape, 3.315, 2.9, 1.8));
    return shadows(g);
  }

  // ── Puhelimen kokoinen rautalankamalli ────────────────────────────────
  function wireframePhone() {
    const g = new THREE.Group();
    const W = 7.2, D = 14.6, T = 0.7;
    g.add(plate(W, D, T, 0.9, C.paper));
    const s = sketch(g, T + 0.003, C.graphite);
    s.rect(0, 0, 6.2, 13.0, 0.05);
    s.bar(0, -5.6, 5.4, 0.95, 0, C.graphiteLight);
    s.rect(0, -2.7, 5.4, 3.6, 0.04).cross(0, -2.7, 5.4, 3.6, 0.03);
    s.bar(0, 0.1, 5.4, 0.16, 0, C.graphiteLight).bar(-0.3, 0.65, 4.8, 0.16, 0, C.graphiteLight)
      .bar(-0.1, 1.2, 5.2, 0.16, 0, C.graphiteLight).bar(-1.2, 1.75, 3.0, 0.16, 0, C.graphiteLight);
    s.bar(0, 3.5, 3.4, 1.0, 0, C.yellow).rect(0, 3.5, 3.4, 1.0, 0.04);
    for (const x of [-1.8, 0, 1.8]) s.ring(x, 5.6, 0.32, 0.05);
    return shadows(g);
  }

  // ── 3D-tulostettu testivene ───────────────────────────────────────────
  // Klassinen tulostimen testikappale pelkistettynä: kerroksista koottu runko, ohjaamo
  // ikkunoineen ja piippu. Kerrosviivat näkyvät vuorottelevina sävyinä.
  function printBoat() {
    const g = new THREE.Group();
    const layerA = C.print, layerB = matte(0xe27a16, { roughness: 0.6 });
    const shade = matte(0xb85f0c, { roughness: 0.8 });
    g.add(plate(7.4, 4.2, 0.04, 0.5, C.printLight)); // tulostusalustasta irronnut reunus
    const outline = (len, wid, bowRake, sternX) => {
      const pts = [];
      const N = 22, bow = 3.0 * len + bowRake, stern = sternX * len;
      for (let i = 0; i <= N; i++) {
        const u = i / N, x = stern + (bow - stern) * u;
        const hw = (wid / 2) * (u < 0.38 ? 0.86 + 0.14 * Math.sin((u / 0.38) * HALF_PI) : Math.sqrt(Math.max(0, 1 - ((u - 0.38) / 0.62) ** 2.2)));
        pts.push([x, hw]);
      }
      return [...pts.map(([x, w]) => [x, -w]), ...pts.reverse().map(([x, w]) => [x, w])];
    };
    const layer = (pts, y, h, mat) => { const m = poly(pts, h, mat); m.position.y = y; g.add(m); };
    // runko: levenee ylöspäin, keula nousee ja kallistuu eteen
    const HULL = 1.9, NL = 19;
    for (let k = 0; k < NL; k++) {
      const t = (k + 0.5) / NL;
      layer(outline(0.9 + 0.1 * t, 2.2 + 1.0 * Math.sqrt(t), 0.4 * t, -2.8 / (0.9 + 0.1 * t)), 0.04 + k * (HULL / NL), HULL / NL, k % 2 ? layerB : layerA);
    }
    const deck = 0.04 + HULL;
    // keulan reelinki
    for (let k = 0; k < 4; k++) {
      const m = poly([[1.6, -1.25], [3.05, -0.25], [3.05, 0.25], [1.6, 1.25], [1.6, 0.95], [2.7, 0.15], [2.7, -0.15], [1.6, -0.95]], 0.12, k % 2 ? layerB : layerA);
      m.position.y = deck + k * 0.12; g.add(m);
    }
    // ohjaamo kerroksittain, ikkunat tummina aukkoina
    const CAB = 1.65, NC = 14, cx0 = -2.1, cx1 = 0.45, cw = 1.15;
    for (let k = 0; k < NC; k++) layer([[cx0, -cw], [cx1, -cw], [cx1, cw], [cx0, cw]], deck + k * (CAB / NC), CAB / NC, k % 2 ? layerB : layerA);
    const win = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), shade); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
    const wy = deck + CAB * 0.62;
    win(0.95, 0.6, -1.35, wy, cw + 0.003, 0); win(0.75, 0.6, -0.2, wy, cw + 0.003, 0);
    win(0.95, 0.6, -1.35, wy, -cw - 0.003, Math.PI); win(0.75, 0.6, -0.2, wy, -cw - 0.003, Math.PI);
    win(1.6, 0.6, cx1 + 0.003, wy, 0, HALF_PI);
    win(0.7, 1.15, cx0 - 0.003, deck + 0.58, 0, -HALF_PI); // ovi
    // katto ja piippu
    const roof = plate(3.0, 2.75, 0.2, 0.25, layerA); roof.position.set(-0.82, deck + CAB, 0); g.add(roof);
    const stack = new THREE.Group();
    stack.position.set(-1.6, deck + CAB + 0.2, 0); stack.rotation.z = 0.22;
    stack.add(cyl(0.38, 1.1, layerB, 0, 0, 0, 28));
    const top = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24).rotateX(-HALF_PI), shade); top.position.y = 1.103; stack.add(top);
    g.add(stack);
    // pollari ja peräpään kaari
    g.add(cyl(0.22, 0.45, layerA, 1.6, deck, 0, 20));
    return shadows(g);
  }

  return {
    multimeter, calipers, knife, tape, postit, marker, sketchpad, compass, setSquare,
    solderingIron, solderSpool, printedPart, printBoat, cardboardModel, wireframePhone,
  };
}
