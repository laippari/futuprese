// Rekvisiitta. Perustyyli: oikea mittakaava (1 yksikkö = 1 cm), pelkistetty
// geometria, mattapinnat ja rajattu paletti. Jokainen esine lepää tasolla y = 0,
// origo esineen keskellä ja pituusakseli x:n suuntaan.
import * as THREE from 'three';
import { layoutText, flatMesh } from './text.js';
import { createToolProps } from './props-tools.js';
import { createPartProps } from './props-parts.js';
import { createOuraProps } from './props-oura.js';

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
  // elektroniikka
  pcb: 0x12767d,
  plastic: 0x1d201f,
  breadboard: 0xece8de,
  breadboardShade: 0xd3cec2,
  railRed: 0xd3472c,
  railBlue: 0x2f6aa8,
  led: 0xff1a12,
  resistor: 0xd8c298,
  silk: 0xe9efe9,
};

export function createProps({ font, renderer }) {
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
    pcb: matte(propColors.pcb, { roughness: 0.7 }),
    plastic: matte(propColors.plastic, { roughness: 0.6 }),
    breadboard: matte(propColors.breadboard),
    breadboardShade: matte(propColors.breadboardShade),
    resistor: matte(propColors.resistor),
    silk: matte(propColors.silk),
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
        idx.push(a, c, b, b, c, d); // kiertosuunta ulospäin, muuten runko näkyy onttona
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
    return g;
  }

  // ── Elektroniikka ─────────────────────────────────────────────────────
  const box = (w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y + h / 2, z); // y = alapinnan korkeus
    return m;
  };
  const cyl = (r, h, mat, x, y, z, seg = 24) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
    m.position.set(x, y + h / 2, z);
    return m;
  };
  const label = (text, size, x, y, z, opts = {}, mat = M.silk) => {
    const m = flatMesh(layoutText(font, text, size, opts).lines[0].shapes, mat);
    m.position.set(x, y, z);
    return m;
  };

  /** Uno-kokoinen kehitysalusta (6,9 × 5,3 cm). Liitinrimojen yläpinta on korkeudella DEV_TOP. */
  const DEV_TOP = 1.13;
  function devboard() {
    const g = new THREE.Group();
    const W = 6.86, D = 5.34, R = 0.22, T = 0.16, Y = 0.12, top = Y + T;
    const s = new THREE.Shape();
    const x = -W / 2, y = -D / 2;
    s.moveTo(x + R, y); s.lineTo(x + W - R, y);
    s.absarc(x + W - R, y + R, R, -Math.PI / 2, 0, false); s.lineTo(x + W, y + D - R);
    s.absarc(x + W - R, y + D - R, R, 0, Math.PI / 2, false); s.lineTo(x + R, y + D);
    s.absarc(x + R, y + D - R, R, Math.PI / 2, Math.PI, false); s.lineTo(x, y + R);
    s.absarc(x + R, y + R, R, Math.PI, Math.PI * 1.5, false);
    for (const [hx, hy] of [[-2.0, 2.4], [3.1, 2.0], [3.1, -0.8], [-1.9, -2.4]]) {
      const h = new THREE.Path();
      h.absarc(hx, hy, 0.16, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
    const pcb = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 12 });
    pcb.rotateX(-Math.PI / 2);
    pcb.translate(0, Y, 0);
    g.add(new THREE.Mesh(pcb, M.pcb));

    // liittimet
    g.add(box(1.6, 1.08, 1.2, M.metal, -3.25, top, -1.25)); // USB-B
    g.add(box(1.4, 1.08, 0.9, M.plastic, -2.95, top, 1.55)); // virtaliitin
    // liitinrimat: [alku-x, napoja, z]
    for (const [x0, n, z] of [[-1.62, 10, -2.42], [1.12, 8, -2.42], [-0.5, 8, 2.42], [1.9, 6, 2.42]]) {
      const len = n * 0.254;
      g.add(box(len, DEV_TOP - top, 0.25, M.plastic, x0 + len / 2, top, z));
      const pins = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 0.1).rotateX(-Math.PI / 2), M.steel, n);
      const m = new THREE.Matrix4();
      for (let i = 0; i < n; i++) { m.setPosition(x0 + 0.127 + i * 0.254, DEV_TOP + 0.002, z); pins.setMatrixAt(i, m); }
      g.add(pins);
    }
    // mikrokontrolleri kannassaan
    g.add(box(3.6, 0.2, 1.05, M.steel, 0.95, top, 0.95));
    g.add(box(3.5, 0.42, 0.82, M.plastic, 0.95, top + 0.12, 0.95));
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16).rotateX(-Math.PI / 2), M.steel);
    dot.position.set(-0.55, top + 0.545, 1.15);
    g.add(dot);
    // pintaliitoskomponentit
    const smd = box(0.7, 0.12, 0.7, M.plastic, -1.25, top, -0.55);
    smd.rotation.y = Math.PI / 4;
    g.add(smd);
    g.add(box(1.1, 0.34, 0.42, M.metal, -1.45, top, 0.55)); // kide
    g.add(cyl(0.32, 0.72, M.metal, -1.75, top, 1.95), cyl(0.32, 0.72, M.metal, -1.0, top, 1.95)); // kondensaattorit
    g.add(box(0.6, 0.3, 0.6, M.metal, -2.35, top, -2.25), cyl(0.17, 0.14, M.plastic, -2.35, top + 0.3, -2.25)); // reset
    const lit = (c) => matte(c, { emissive: c, emissiveIntensity: 0.9 });
    g.add(box(0.2, 0.08, 0.11, lit(0xffb02e), 0.15, top, -1.35), box(0.2, 0.08, 0.11, lit(0x6fdc6f), 2.45, top, -0.35));
    for (let i = 0; i < 6; i++) g.add(box(0.064, 0.62, 0.064, M.steel, 2.75 + (i % 2) * 0.254, top, -0.254 + Math.floor(i / 2) * 0.254 + 0.3));
    // silkkipaino
    g.add(label('DIGITAL (PWM~)', 0.17, -1.6, top + 0.004, -1.95, { tracking: 0.08 }));
    g.add(label('POWER', 0.17, -0.5, top + 0.004, 2.14, { tracking: 0.08 }));
    g.add(label('ANALOG IN', 0.17, 1.9, top + 0.004, 2.14, { tracking: 0.08 }));
    shadows(g);
    return g;
  }

  /** Kytkentäalusta (8,3 × 5,5 cm), reikäväli 2,54 mm. */
  const BB_TOP = 0.85, PITCH = 0.254;
  function breadboard() {
    const g = new THREE.Group();
    const W = 8.3, D = 5.5;
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, BB_TOP, D), M.breadboard);
    body.position.y = BB_TOP / 2;
    g.add(body);
    const flat = (w, d, mat, x, z, lift = 0.002) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat);
      m.position.set(x, BB_TOP + lift, z);
      return m;
    };
    g.add(flat(W, 0.3, M.breadboardShade, 0, 0)); // keskiura
    const holes = [];
    for (let c = 0; c < 30; c++) {
      const x = (c - 14.5) * PITCH;
      for (let r = 0; r < 5; r++) holes.push([x, 0.4 + r * PITCH], [x, -0.4 - r * PITCH]);
      if (c % 6 !== 5) for (const z of [2.02, 2.02 + PITCH]) holes.push([x, z], [x, -z]);
    }
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.11).rotateX(-Math.PI / 2), M.hole, holes.length);
    const m = new THREE.Matrix4();
    holes.forEach(([x, z], i) => { m.setPosition(x, BB_TOP + 0.003, z); im.setMatrixAt(i, m); });
    g.add(im);
    const red = matte(propColors.railRed), blue = matte(propColors.railBlue);
    for (const sgn of [1, -1]) {
      g.add(flat(7.4, 0.045, red, 0, sgn * 1.84), flat(7.4, 0.045, blue, 0, sgn * 2.46));
    }
    shadows(g);
    im.castShadow = false;
    return g;
  }

  // Valokehä: pehmeä säteittäinen liukuma, jota LEDit käyttävät yhteisesti.
  let haloTexture = null;
  const halo = () => {
    if (!haloTexture) {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.18, 'rgba(255,255,255,0.55)');
      gr.addColorStop(0.45, 'rgba(255,255,255,0.12)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      haloTexture = new THREE.CanvasTexture(c);
      haloTexture.colorSpace = THREE.SRGBColorSpace;
    }
    return haloTexture;
  };

  /**
   * 5 mm:n LED. Linssi on värillistä kirkasta muovia, jonka läpi näkyvät sisällä olevat
   * jalkakehikko ja siru. Palaessa siru hehkuu, linssi täyttyy valosta ja ympärille tulee
   * valokehä. g.userData.setGlow(k) säätää kirkkautta (0 = sammunut, 1 = täysi).
   * mounted = pystyssä kytkentäalustassa, muuten makaa pöydällä.
   */
  function led({ color = propColors.led, mounted = false, glow = mounted ? 1 : 0 } = {}) {
    const inner = new THREE.Group();
    const base = new THREE.Color(color);
    const lens = new THREE.MeshPhysicalMaterial({
      color: base.clone().multiplyScalar(0.8), roughness: 0.08, metalness: 0,
      transparent: true, opacity: 0.7, depthWrite: false,
      clearcoat: 1, clearcoatRoughness: 0.05, specularIntensity: 1,
      emissive: base, emissiveIntensity: 0,
    });
    const legs = mounted ? 0.4 : 1.7;
    const profile = [[0, 0], [0.29, 0], [0.29, 0.1], [0.25, 0.1], [0.25, 0.55]];
    for (let i = 1; i <= 10; i++) { const a = (i / 10) * Math.PI / 2; profile.push([0.25 * Math.cos(a), 0.55 + 0.25 * Math.sin(a)]); }
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 40), lens);
    body.position.y = legs;
    body.renderOrder = 2;
    inner.add(body);
    // sisäosat: katodin "alasin" ja anodin tolppa, siru ja kultalanka
    inner.add(box(0.05, legs + 0.38, 0.05, M.steel, -0.127, 0, 0), box(0.05, legs + 0.34, 0.05, M.steel, 0.127, 0, 0));
    inner.add(box(0.16, 0.1, 0.07, M.steel, -0.09, legs + 0.36, 0), box(0.07, 0.08, 0.07, M.steel, 0.12, legs + 0.32, 0));
    const coreMat = new THREE.MeshBasicMaterial({ color: base.clone().multiplyScalar(0.25), toneMapped: false });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), coreMat); // siru ja sen kirkas hehku
    core.position.set(-0.09, legs + 0.48, 0);
    inner.add(core);
    // valokehä linssin kupolin kohdalla, piirretään lisäävänä valona
    const haloMat = new THREE.SpriteMaterial({
      map: halo(), color: base,
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0,
    });
    const sprite = new THREE.Sprite(haloMat);
    sprite.position.set(0, legs + 0.5, 0);
    sprite.scale.setScalar(1.7);
    sprite.renderOrder = 3;
    inner.add(sprite);
    if (!mounted) {
      inner.add(box(0.05, 0.25, 0.05, M.steel, 0.127, -0.25, 0));
      inner.rotation.z = -Math.PI / 2; inner.position.set(-1.2, 0.29, 0);
    }
    const g = new THREE.Group();
    g.add(inner);
    const hot = base.clone().lerp(new THREE.Color(0xffffff), 0.55);
    const cold = base.clone().multiplyScalar(0.2);
    const dim = base.clone().multiplyScalar(0.5), lit = base.clone();
    g.userData.setGlow = (k) => {
      lens.color.copy(dim).lerp(lit, k); // sammunut linssi on tummempaa muovia
      lens.emissiveIntensity = 1.15 * k;
      lens.opacity = 0.72 + 0.2 * k;
      coreMat.color.copy(cold).lerp(hot, k);
      haloMat.opacity = 0.9 * k;
      sprite.visible = k > 0.01;
    };
    g.userData.setGlow(glow);
    shadows(g);
    body.castShadow = false;
    return g;
  }

  /** Vastus. mounted = jalat taivutettu kytkentäalustaan (jalkaväli 5 reikää). */
  function resistor({ mounted = false } = {}) {
    const inner = new THREE.Group();
    const body = new THREE.LatheGeometry(
      [[0, 0], [0.1, 0], [0.135, 0.04], [0.135, 0.15], [0.11, 0.2], [0.11, 0.45], [0.135, 0.5], [0.135, 0.61], [0.1, 0.65], [0, 0.65]]
        .map(([r, y]) => new THREE.Vector2(r, y)), 24
    );
    const b = new THREE.Mesh(alongX(body), M.resistor);
    b.position.x = -0.325;
    inner.add(b);
    [[0x7a4a2a, -0.23], [0x242424, -0.09], [0xc8371f, 0.03], [0xc9a24a, 0.2]].forEach(([c, x], i) => {
      const r = i === 0 ? 0.138 : 0.113;
      const band = new THREE.Mesh(alongX(new THREE.CylinderGeometry(r, r, 0.055, 24)), matte(c));
      band.position.x = x;
      inner.add(band);
    });
    const wire = (len) => new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 8), M.steel);
    if (mounted) {
      const span = PITCH * 5, rise = 0.32;
      for (const sgn of [-1, 1]) {
        const h = wire(span / 2 - 0.3); h.rotation.z = Math.PI / 2; h.position.x = sgn * (0.3 + (span / 2 - 0.3) / 2);
        const v = wire(rise); v.position.set(sgn * span / 2, -rise / 2, 0);
        inner.add(h, v);
      }
      inner.position.y = rise;
    } else {
      for (const sgn of [-1, 1]) { const h = wire(1.2); h.rotation.z = Math.PI / 2; h.position.x = sgn * 0.9; inner.add(h); }
      inner.position.y = 0.135;
    }
    const g = new THREE.Group();
    g.add(inner);
    return shadows(g);
  }

  /** Hyppylanka pisteestä a pisteeseen b (liittimen alapää), kaartuu ylöspäin. */
  function wire(a, b, { color = propColors.pencil, rise = 2.2 } = {}) {
    const g = new THREE.Group();
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const PLUG = 1.1, up = new THREE.Vector3(0, 1, 0);
    for (const p of [A, B]) g.add(box(0.25, PLUG, 0.25, M.plastic, p.x, p.y, p.z));
    const a0 = A.clone().addScaledVector(up, PLUG - 0.05), b0 = B.clone().addScaledVector(up, PLUG - 0.05);
    const dir = B.clone().sub(A).setY(0);
    const mid = a0.clone().lerp(b0, 0.5).addScaledVector(up, rise);
    const curve = new THREE.CatmullRomCurve3([
      a0, a0.clone().addScaledVector(up, 0.7).addScaledVector(dir, 0.04), mid,
      b0.clone().addScaledVector(up, 0.7).addScaledVector(dir, -0.04), b0,
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.065, 10), matte(color, { roughness: 0.6 })));
    return shadows(g);
  }

  /**
   * Valmis kytkentä: kehitysalusta, kytkentäalusta, hyppylangat, vastus ja 15 LEDin rivi
   * (vihreä, keltainen, punainen), joka elää kuin taajuuskorjaimen tasomittari.
   */
  function circuit() {
    const g = new THREE.Group();
    const DX = -4.95, BX = 4.3; // alustojen keskipisteet
    const dev = devboard(); dev.position.x = DX;
    const bb = breadboard(); bb.position.x = BX;
    g.add(dev, bb);
    const hole = (c, z) => [BX + (c - 14.5) * PITCH, BB_TOP, z];
    const pin = (x, z) => [DX + x, DEV_TOP, z];
    g.add(wire(pin(0.39, 2.42), hole(3, 2.02), { color: propColors.pencil, rise: 1.5 }));
    g.add(wire(pin(0.9, 2.42), hole(6, 2.02 + PITCH), { color: 0xf5f2ea, rise: 2.0 }));
    g.add(wire(pin(2.52, -2.42), hole(9, -0.4 - PITCH), { color: 0xf0b44c, rise: 2.4 }));
    const r = resistor({ mounted: true });
    r.position.set(BX + (14 - 14.5) * PITCH + PITCH * 2.5 - PITCH * 2, BB_TOP, -0.4 - PITCH * 3);
    g.add(r);

    const colors = [...Array(5).fill(0x22f060), ...Array(5).fill(0xffa200), ...Array(5).fill(0xff1a12)];
    const leds = colors.map((color, i) => {
      const l = led({ color, mounted: true, glow: 0 });
      l.position.set(BX + (1 + i * 2 - 14.5) * PITCH, BB_TOP, 0.4 + PITCH * 3);
      g.add(l);
      return { set: l.userData.setGlow, k: 0 };
    });
    // Taso päivittyy 14 kertaa sekunnissa (näyttää välkkyvältä), huippu laskee hitaasti.
    let step = -1, level = 0, peak = 0;
    g.userData.tick = (t) => {
      const k = Math.floor(t * 14);
      if (k !== step) {
        step = k;
        const tq = k / 14;
        const beat = Math.pow(Math.max(0, Math.sin(tq * Math.PI * 2 * 1.05)), 6) * 5;
        const raw = 4 + 3.6 * Math.sin(tq * 2.3) + 2.6 * Math.sin(tq * 5.9 + 1.3) + 2.0 * Math.sin(tq * 11.7 + 0.4) + beat;
        level = THREE.MathUtils.clamp(Math.round(raw), 1, 15);
        peak = Math.max(peak - 0.6, level);
      }
      leds.forEach((d, i) => {
        const on = i < level || i === Math.floor(peak) - 1;
        d.k += ((on ? 1 : 0) - d.k) * 0.6;
        d.set(d.k);
      });
    };
    return g;
  }

  // Yhteinen työkalupakki muille rekvisiittatiedostoille
  const kit = { M, matte, metal, shadows, alongX, box, cyl, label };
  return {
    pencil, sharpener, ruler, shaving, devboard, breadboard, led, resistor, wire, circuit,
    ...createToolProps(kit),
    ...createPartProps(kit),
    ...createOuraProps({ renderer }),
  };
}
