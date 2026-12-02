import * as THREE from 'three';
import { color, positionWorld, exp, dot, mix, float } from 'three/tsl';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import logoSvg from './assets/futurice-logo.svg?raw';
import { colors, studio, fonts, layout } from './theme.js';
import { loadFont, layoutText, flatMesh, lyingMesh, standingMesh } from './text.js';
import { createMat } from './mat.js';
import { createProps } from './props.js';
import { slides } from './slides.js';
import { createEmbed } from './embed.js';

const { degToRad, lerp, clamp, smoothstep } = THREE.MathUtils;
const canvas = document.getElementById('stage');
// WebGPU, kun selain tukee sitä; muuten three.js vaihtaa automaattisesti WebGL 2:een.
// ?webgl pakottaa WebGL 2:n vertailua varten.
const renderer = new THREE.WebGPURenderer({ canvas, antialias: true, forceWebGL: new URLSearchParams(location.search).has('webgl') });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// Neutral-sävykartoitus (Khronos PBR Neutral) jättää tummat ja keskisävyt ennalleen ja
// pehmentää vain kirkkaimmat kohdat. Oura-sormuksen materiaalit on kalibroitu sille.
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
// Tausta on sama sävy, johon lattia hiipuu kaukana, joten horisonttia ei erotu.
scene.background = new THREE.Color(studio.floor).multiplyScalar(studio.falloff);

// ── Geometria ───────────────────────────────────────────────────────────
// Otsikkoslaidi makaa alustan keskellä ja sitä katsotaan suoraan ylhäältä lähes
// ortografisesti (hyvin kapea kuvakulma kaukaa). Muut slaidit seisovat alustan
// neljällä reunalla kasvot keskustaan päin, ja niitä katsotaan tavallisella
// perspektiivikameralla hieman yläviistosta. Tekstitaso nojaa taaksepäin saman verran
// kuin kamera katsoo alas, joten teksti on aina kohtisuorassa katsojaan nähden.
const { slide, margin, matThickness, matInner: INNER } = layout;
const PITCH = degToRad(13); // kameran kulma alaviistoon lavanäkymässä
const STAGE_TILT = Math.PI / 2 - PITCH;
const FLAT_FOV = 0.8, STAGE_FOV = 26; // kuvakulma: lähes ortografinen → perspektiivi
const BASE_Y = 16.0; // ruudun y-koordinaatti, jossa tekstitaso kohtaa pöydän
const EDGE_GAP = 6; // tekstitason etäisyys ruudukon takareunasta: alustaa jää esineiden taakse
const RING = INNER / 2 - EDGE_GAP;
const RISE = BASE_Y - slide.h / 2; // ruudun keskipisteen etäisyys pöydästä tekstitasoa pitkin
const TARGET_R = RING + RISE * Math.sin(PITCH), TARGET_Y = RISE * Math.cos(PITCH);
const STAGE_DIST = slide.h / 2 / Math.tan(degToRad(STAGE_FOV) / 2); // kameran etäisyys tekstitasosta
const matSize = INNER + margin * 2;
const edge = -INNER / 2;
const QUARTER = Math.PI / 2;

let stageIndex = 0;
const info = slides.map((s, i) => {
  if ((s.mode ?? (i === 0 ? 'flat' : 'stage')) === 'flat')
    return { mode: 'flat', pose: { x: 0, y: 0, z: 0, tilt: 0, azi: 0, zoom: 1, fov: FLAT_FOV } };
  // Kulma pienenee slaidi slaidilta, jolloin seuraava slaidi tulee oikealta ja nykyinen poistuu vasemmalle.
  const k = stageIndex++, azi = -k * QUARTER;
  return {
    mode: 'stage', k, azi,
    pose: {
      x: -TARGET_R * Math.sin(azi), y: TARGET_Y, z: -TARGET_R * Math.cos(azi),
      tilt: STAGE_TILT, azi, zoom: 1, fov: STAGE_FOV, ring: true,
    },
  };
});

// ── Valot ───────────────────────────────────────────────────────────────
// Valo kiertää kameran mukana kuin studiossa: alusta pyörii, valaistus pysyy.
scene.add(new THREE.AmbientLight(0xffffff, 1.3));
const key = new THREE.DirectionalLight(0xffffff, 2.35);
key.castShadow = true;
key.shadow.mapSize.set(4096, 4096);
key.shadow.camera.near = 1;
key.shadow.camera.far = 700;
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.02;
key.shadow.intensity = 0;
scene.add(key, key.target);

// ── Studion lattia ja alusta ────────────────────────────────────────────
// Valokeila: lattia hiipuu alustan ympäriltä taustan sävyyn.
const floorMat = new THREE.MeshStandardNodeMaterial({ roughness: 1, metalness: 0 });
const pool = exp(dot(positionWorld.xz, positionWorld.xz).negate().div(studio.radius * studio.radius));
floorMat.colorNode = color(studio.floor).mul(mix(float(studio.falloff), float(1), pool));
const table = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), floorMat);
table.rotation.x = -Math.PI / 2;
table.position.y = -matThickness;
table.receiveShadow = true;
scene.add(table);
scene.add(
  createMat({ width: matSize, depth: matSize, thickness: matThickness, margin, color: colors.mat, lineColor: colors.matLine })
);

// ── Kamera ──────────────────────────────────────────────────────────────
// Yksi perspektiivikamera. Kuvakulman ja etäisyyden suhde pitää slaidin rajauksen
// samana, joten kuvakulman kasvattaminen muuttaa näkymän ortografisesta perspektiiviksi.
const camera = new THREE.PerspectiveCamera(STAGE_FOV, 16 / 9, 1, 5000);
camera.rotation.order = 'YXZ';
const vignette = document.getElementById('vignette');
let viewW = slide.w, viewH = slide.h;

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  viewH = Math.max(slide.h, slide.w / camera.aspect);
  viewW = viewH * camera.aspect;
}

const back = new THREE.Vector3(), ldir = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function applyPose(p) {
  // tilt 0 = suoraan ylhäältä, 90° = vaakasuoraan edestä
  const dist = viewH / 2 / Math.tan(degToRad(p.fov) / 2) / p.zoom;
  camera.rotation.set(-(Math.PI / 2 - p.tilt), p.azi, 0);
  back.set(0, 0, 1).applyEuler(camera.rotation);
  camera.position.set(p.x, p.y, p.z).addScaledVector(back, dist);
  camera.fov = p.fov;
  camera.near = Math.max(1, dist - 300);
  camera.far = dist + 4000;
  camera.updateProjectionMatrix();

  // Ylhäältä katsottaessa valo tulee takavasemmalta, lavanäkymässä etuvasemmalta,
  // jotta pystytekstin etupinta on kirkkain. Voimakkuus pitää pöydän pinnan samana.
  const s = smoothstep(p.tilt, 0.05, 1.0);
  ldir.set(lerp(-0.6, -0.45, s), lerp(1, 0.75, s), lerp(-0.42, 1, s)).normalize().applyAxisAngle(UP, p.azi);
  key.intensity = lerp(2.35, 3.4, s);
  key.position.set(p.x, 0, p.z).addScaledVector(ldir, 300);
  key.target.position.set(p.x, 0, p.z);
  key.target.updateMatrixWorld();
  const ext = clamp(40 / p.zoom, 40, 120);
  const sc = key.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext;
  sc.updateProjectionMatrix();
  key.shadow.intensity = 0.55 * smoothstep(p.tilt, 0.01, 0.3);
  if (vignette) vignette.style.opacity = s.toFixed(3);
}

const overviewPose = () => ({
  x: 0, y: 0, z: 0, tilt: degToRad(54), azi: (pose?.azi ?? 0) - degToRad(30), fov: 22,
  zoom: Math.min(viewW, viewH * 1.6) / (matSize * 1.55),
});

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Asento matkalla a → b. Reunalta toiselle kuljetaan kaarta pitkin: alusta pyörähtää. */
function poseBetween(a, b, t, arc = true) {
  const p = ease(t), bell = Math.sin(Math.PI * p);
  if (a.ring && b.ring) {
    const azi = lerp(a.azi, b.azi, p);
    return {
      x: -TARGET_R * Math.sin(azi), y: TARGET_Y, z: -TARGET_R * Math.cos(azi), azi, fov: STAGE_FOV,
      tilt: STAGE_TILT - degToRad(14) * bell, zoom: 1 - 0.4 * bell,
    };
  }
  return {
    x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), z: lerp(a.z, b.z, p),
    tilt: lerp(a.tilt, b.tilt, p), azi: lerp(a.azi, b.azi, p), fov: lerp(a.fov, b.fov, p),
    zoom: lerp(a.zoom, b.zoom, p) * (arc ? 1 - 0.2 * bell : 1),
  };
}

// ── Tila ja navigointi ──────────────────────────────────────────────────
let current = 0, overview = false, pose = null, anim = null;
const groups = [];

// Reunoja on neljä, joten pystyslaideista näkyy kerrallaan vain tarvittavat:
// levossa nykyinen, siirtymässä lähtö ja kohde, yleiskuvassa neljä lähintä.
function show(indices) {
  groups.forEach((g, i) => { g.visible = info[i].mode === 'flat' || indices.includes(i); });
}
function restSet() {
  if (!overview) return [current];
  const kc = info[current].k ?? 0;
  return info.map((s, i) => (s.mode === 'stage' && s.k >= kc - 1 && s.k <= kc + 2 ? i : -1)).filter((i) => i >= 0);
}

function animateTo(target, { arc = true, duration = 1.8 } = {}) {
  anim = { from: { ...pose }, to: target, arc, duration, start: performance.now() };
}
// Slaidin ruutukoordinaatti (x 0–32, y 0–18) näytön pikseleiksi, kun kamera on levossa slaidilla.
const toScreen = (sx, sy) => ({
  x: window.innerWidth / 2 + ((sx - slide.w / 2) / viewW) * window.innerWidth,
  y: window.innerHeight / 2 + ((sy - slide.h / 2) / viewH) * window.innerHeight,
});
const embed = createEmbed({ slides, toScreen });

// ── Pyöriteltävä rekvisiitta (interactive) ──────────────────────────────
// Vetäminen tai kahden sormen pyyhkäisy pyörittää, nipistys zoomaa, kaksoisklikkaus palauttaa.
// Zoomaus koskee vain esinettä: se liikkuu suoraan kohti kameraa, jolloin se kasvaa ruudulla
// mutta pysyy samassa kohdassa, eikä slaidi itse muutu.
let zoomI = 1, zoomTarget = 1, dragging = null;
const ZOOM_MAX = 3;
const homeC = new THREE.Vector3(), moved = new THREE.Vector3();
const interact = () => (!anim && !overview ? info[current].interact : null);
function applyObjectZoom(it) {
  zoomI += (zoomTarget - zoomI) * 0.18;
  if (Math.abs(zoomTarget - zoomI) < 1e-4) zoomI = zoomTarget;
  it.home(homeC);
  // etäisyys kamerasta jaetaan zoomilla: näennäinen koko kasvaa samassa suhteessa
  it.moveTo(moved.copy(homeC).lerp(camera.position, 1 - 1 / zoomI));
}
function resetObjectZoom(i) {
  const it = info[i]?.interact;
  if (it) it.moveTo(it.home(homeC));
  zoomTarget = zoomI = 1;
}
canvas.addEventListener('pointerdown', (e) => {
  if (!interact() || e.button !== 0) return;
  dragging = { x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  const it = interact();
  if (!dragging || !it) return;
  it.rotate((e.clientX - dragging.x) * 0.008, (e.clientY - dragging.y) * 0.008);
  dragging = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointerup', () => { dragging = null; });
canvas.addEventListener('wheel', (e) => {
  const it = interact();
  if (!it) return;
  e.preventDefault();
  if (e.ctrlKey) zoomTarget = clamp(zoomTarget * Math.exp(-e.deltaY * 0.012), 1, ZOOM_MAX);
  else it.rotate(-e.deltaX * 0.004, -e.deltaY * 0.004);
}, { passive: false });
// Nipistys ei koskaan zoomaa itse sivua: Chrome ja Firefox lähettävät sen ctrl + rullana,
// Safari omina gesture-tapahtuminaan.
window.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
let gestureStart = 1;
window.addEventListener('gesturestart', (e) => { e.preventDefault(); gestureStart = zoomTarget; });
window.addEventListener('gesturechange', (e) => {
  e.preventDefault();
  if (interact()) zoomTarget = clamp(gestureStart * e.scale, 1, ZOOM_MAX);
});
window.addEventListener('gestureend', (e) => e.preventDefault());
canvas.addEventListener('dblclick', () => {
  const it = interact();
  if (it) { it.reset(); zoomTarget = 1; }
});

// Esineen ohjauspainikkeet (esim. Oura: Explode, Light) slaidin alareunassa, kun kamera on levossa.
const controlsEl = document.createElement('div');
controlsEl.id = 'prop-controls';
document.body.appendChild(controlsEl);
let controlsFor = null;
function updateControls() {
  const it = interact();
  const want = it?.controls ? it : null;
  if (want === controlsFor) return;
  controlsFor = want;
  controlsEl.replaceChildren();
  controlsEl.classList.toggle('shown', !!want);
  if (!want) return;
  for (const c of Object.values(want.controls)) {
    if (!c) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.label;
    const sync = () => b.setAttribute('aria-pressed', String(c.get()));
    b.addEventListener('click', (e) => { e.stopPropagation(); c.set(!c.get()); sync(); canvas.focus(); });
    sync();
    controlsEl.appendChild(b);
  }
}

// Slaidin oma ohjeteksti näytetään hetken, kun slaidille saavutaan.
const hintEl = document.getElementById('hint');
let hintTimer = null;
function showHint(text) {
  if (!hintEl || !text) return;
  hintEl.textContent = text;
  hintEl.classList.remove('gone');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => hintEl.classList.add('gone'), 5000);
}

function go(i) {
  i = clamp(i, 0, slides.length - 1);
  if (i === current && !overview) return;
  const wasOverview = overview, prev = current;
  resetObjectZoom(current);
  current = i; overview = false;
  dragging = null;
  embed.prepare(i);
  show([...(wasOverview ? groups.map((g, n) => (g.visible ? n : -1)) : [prev]), i]);
  animateTo(info[i].pose, { arc: !wasOverview, duration: wasOverview ? 1.4 : pose.ring && info[i].pose.ring ? 1.9 : 2.2 });
}
function toggleOverview() {
  resetObjectZoom(current);
  overview = !overview;
  embed.prepare(current);
  if (overview) show(restSet());
  animateTo(overview ? overviewPose() : info[current].pose, { arc: false, duration: 1.4 });
}

const tickers = []; // animoidut esineet; päivitetään vain kun niiden slaidi näkyy
function frame(now) {
  for (const { tick, group } of tickers) if (group.visible) tick(now / 1000);
  if (anim) {
    const t = Math.min(1, (now - anim.start) / (anim.duration * 1000));
    pose = poseBetween(anim.from, anim.to, t, anim.arc);
    if (t >= 1) {
      pose = { ...anim.to }; anim = null; show(restSet());
      if (!overview) showHint(slides[current].hint);
    }
    applyPose(pose);
  } else if (interact() && (zoomI !== 1 || zoomTarget !== 1)) {
    applyObjectZoom(interact());
  }
  // Upotuksen ollessa esillä 3D-näkymä pysyy paikallaan, joten sitä ei piirretä uudelleen:
  // näytönohjain jää upotetulle sivulle.
  updateControls();
  if (!embed.update(current, !anim && !overview)) renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// ── Sisältö ─────────────────────────────────────────────────────────────
const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
// Pursotetuissa kirjaimissa etupinta ja sivut ovat eri sävyä, jotta muoto piirtyy selvästi.
const inkPair = (front, side) => [std(front, { roughness: 0.75 }), std(side)];
const flatMats = {
  ink: inkPair(colors.ink, colors.inkSide), soft: std(colors.inkSoft), muted: std(colors.inkMuted), accent: std(colors.accent),
};
const stageMats = {
  ink: inkPair(studio.ink, studio.inkSide), soft: std(studio.soft), muted: std(studio.muted), accent: std(studio.accent),
};

/** Futuricen logo litteänä pintana: leveys keskitetty, alareuna y = 0, korkeus cm. */
function logoGeometry(height) {
  const { paths } = new SVGLoader().parse(logoSvg);
  const geo = new THREE.ShapeGeometry(paths.flatMap((p) => p.toShapes()), 12);
  const k = height / 24; // logon viewBox on 116 × 24
  geo.scale(k, -k, 1); // SVG:n y kasvaa alaspäin...
  geo.setIndex([...geo.index.array].reverse()); // ...joten kolmioiden kiertosuunta käännetään takaisin
  geo.translate(-58 * k, 24 * k, 0);
  return geo;
}
const mLogo = new THREE.MeshStandardMaterial({ color: studio.ink, roughness: 0.9, side: THREE.DoubleSide });

async function build() {
  const [fHeading, fBody, fMedium, fSemi] = await Promise.all(
    [fonts.heading, fonts.body, fonts.bodyMedium, fonts.bodySemi].map(loadFont)
  );
  const mPrint = std(new THREE.Color(colors.mat).lerp(new THREE.Color(colors.matLine), 0.6));
  const props = createProps({ font: fMedium, renderer });

  // Alustan omat merkinnät: asteikon numerot joka reunalla (luettavissa keskeltä päin)
  const print = (parent, font, text, size, x, z, opts) => {
    const m = flatMesh(layoutText(font, text, size, opts).lines[0].shapes, mPrint);
    m.position.x = x; m.position.z = z;
    parent.add(m);
  };
  for (let side = 0; side < 4; side++) {
    const sg = new THREE.Group();
    sg.rotation.y = side * QUARTER;
    scene.add(sg);
    for (let n = 0; n <= INNER; n += 5) print(sg, fMedium, String(n), 0.5, edge + n, edge - 0.85, { align: 'center' });
    if (side === 0)
      print(sg, fSemi, `${INNER * 10} × ${INNER * 10} MM  ·  GRID 10 MM`, 0.38, -edge, edge - 1.95, { tracking: 0.12, align: 'right' });
  }

  const count = String(slides.length).padStart(2, '0');
  slides.forEach((s, i) => {
    const stage = info[i].mode === 'stage';
    const M = stage ? stageMats : flatMats;
    const g = new THREE.Group();
    // Lavalla tekstitaso seisoo pöydällä ja nojaa taaksepäin kameran kulman verran.
    const plane = new THREE.Group();
    if (stage) {
      g.position.set(-RING * Math.sin(info[i].azi), 0, -RING * Math.cos(info[i].azi));
      g.rotation.y = info[i].azi;
      plane.rotation.x = -PITCH;
      g.add(plane);
    } else g.position.set(-slide.w / 2, 0, -slide.h / 2);
    scene.add(g);
    groups.push(g);

    // Asettaa tekstilohkon slaidin ruutukoordinaatteihin (X, Y = 1. rivin peruslinja).
    // Lavalla kaikki rivit ovat samassa tasossa, jonka alareuna on pöydän pinnassa.
    const block = (font, text, size, X, Y, material, o = {}) => {
      const lh = o.lineHeight ?? 1.2;
      const { lines } = layoutText(font, text, size, o);
      lines.forEach((line, n) => {
        const y = Y + n * size * lh;
        let mesh;
        if (stage) {
          const mx = X - slide.w / 2, my = BASE_Y - y;
          const warp = { ox: -mx, oy: RISE - my, dist: STAGE_DIST };
          mesh = standingMesh(line.shapes, material, o.depth ?? 0.1, warp, o.solid ? 10 : 5);
          mesh.position.set(mx, my, 0);
          plane.add(mesh);
        } else {
          mesh = o.solid ? lyingMesh(line.shapes, material, 0.7) : flatMesh(line.shapes, material);
          mesh.position.x = X; mesh.position.z = y;
          g.add(mesh);
        }
      });
      return Y + (lines.length - 1) * size * lh;
    };

    const X = 2;
    const num = `${String(i + 1).padStart(2, '0')} / ${count}`;
    // Yläotsikon paikalla on Futurice-logo (kicker-teksti jää slaididataan muistiinpanoksi).

    // Otsikko ja ingressi: vasemmalle tai keskitettyinä (align: 'center')
    const center = s.align === 'center';
    const TX = center ? slide.w / 2 : X;
    const textAlign = center ? 'center' : 'left';
    const size = s.titleSize ?? (stage ? 3.0 : 3.2);
    const titleTop = center ? 4.0 : stage ? 2.9 : 3.2;
    let y = !s.title ? 2.0 : block(fHeading, s.title, size, TX, titleTop + size * 0.72, M.ink, {
      tracking: -0.022, lineHeight: stage ? 1.0 : 0.98, solid: true, depth: 0.6, align: textAlign,
    });
    if (s.ingress) {
      const iz = s.ingressSize ?? 0.95;
      y = block(fMedium, s.ingress, iz, TX, y + (stage ? 1.8 : 1.9) * (0.5 + iz / 1.9), M.soft, {
        lineHeight: 1.32, maxWidth: s.ingressWidth ?? 21, tracking: -0.005, depth: 0.12, align: textAlign,
      });
    }
    // Pieni korostettu rivi tekstin alla (esim. LinkedIn-profiili)
    if (s.link) y = block(fSemi, s.link, 0.55, TX, y + 1.6, M.accent, { tracking: 0.04, depth: 0.08, align: textAlign });
    if (s.body) y = block(fBody, s.body, 0.6, X, y + 1.35, M.muted, { lineHeight: 1.5, maxWidth: s.bodyWidth ?? 22, depth: 0.08 });

    // Pieni pystysuora merkki listan riville (vain lavalla)
    const dash = (x, yTop, w, h, material) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0); shape.lineTo(w, 0); shape.lineTo(w, h); shape.lineTo(0, h); shape.closePath();
      const mx = x - slide.w / 2, my = BASE_Y - yTop - h;
      const mesh = standingMesh([shape], material, 0.06, { ox: -mx, oy: RISE - my, dist: STAGE_DIST }, 1);
      mesh.position.set(mx, my, 0);
      plane.add(mesh);
    };
    const list = (items, x, yStart, width, fontSize = 0.72) => {
      let yy = yStart;
      for (const item of items) {
        dash(x, yy - fontSize * 0.72, 0.09, fontSize * 0.72, M.accent);
        yy = block(fMedium, item, fontSize, x + 0.55, yy, M.soft, { lineHeight: 1.36, maxWidth: width - 0.55, depth: 0.1 });
        yy += fontSize * 1.75;
      }
      return yy;
    };
    if (s.bullets) list(s.bullets, X, y + 1.9, s.bulletsWidth ?? 17);

    // Kaksi saraketta: numero, väliotsikko ja lista
    if (s.columns) {
      const colW = 13.2, gap = 1.6, top = y + 1.9;
      s.columns.forEach((c, k) => {
        const cx = X + k * (colW + gap);
        block(fSemi, c.num, 0.5, cx, top, M.accent, { tracking: 0.14, depth: 0.08 });
        const hy = block(fHeading, c.heading, 1.0, cx, top + 1.55, M.ink, { maxWidth: colW, lineHeight: 1.1, solid: true, depth: 0.25, tracking: -0.01 });
        list(c.items, cx, hy + 1.5, colW, 0.62);
      });
    }

    // Oikea palsta: pieni otsikko ja allekkain isommat rivit
    if (s.aside) {
      const ax = 19.5;
      block(fSemi, s.aside.label.toUpperCase(), 0.45, ax, 6.0, M.muted, { tracking: 0.14, depth: 0.08 });
      s.aside.lines.forEach((line, k) => block(fHeading, line, 1.5, ax, 8.2 + k * 2.1, M.soft, { depth: 0.2, solid: true, tracking: -0.01 }));
    }

    // Kuva omassa kehyksessään slaidin tasossa
    if (s.image && stage) {
      const [x0, y0, x1, y1] = s.image.box;
      const rect = (w, h, r) => {
        const sh = new THREE.Shape();
        sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
        sh.lineTo(w / 2, h / 2 - r); sh.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
        sh.lineTo(-w / 2 + r, h / 2); sh.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
        sh.lineTo(-w / 2, -h / 2 + r); sh.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
        const geo = new THREE.ShapeGeometry(sh, 8);
        const pos = geo.attributes.position, uv = geo.attributes.uv;
        for (let k = 0; k < pos.count; k++) uv.setXY(k, pos.getX(k) / w + 0.5, pos.getY(k) / h + 0.5);
        return geo;
      };
      const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2 - slide.w / 2, cy = BASE_Y - (y0 + y1) / 2;
      const tex = new THREE.TextureLoader().load(s.image.src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const frameMesh = new THREE.Mesh(rect(w + 0.12, h + 0.12, 0.32), new THREE.MeshBasicMaterial({ color: 0x33463d }));
      frameMesh.position.set(cx, cy, -0.02);
      const pic = new THREE.Mesh(rect(w, h, 0.26), new THREE.MeshBasicMaterial({ map: tex }));
      pic.position.set(cx, cy, 0);
      plane.add(frameMesh, pic);
    }

    const LOGO_H = 0.62, logoW = (LOGO_H * 116) / 24; // logon viewBox 116 × 24
    const logo = new THREE.Mesh(logoGeometry(LOGO_H), mLogo);
    if (stage) {
      block(fMedium, num, 0.45, slide.w - X, 2.0, M.muted, { align: 'right', tracking: 0.06, depth: 0.07 });
      logo.position.set(X + logoW / 2 - slide.w / 2, BASE_Y - 2.0, 0);
      plane.add(logo);
    } else {
      logo.geometry.rotateX(-Math.PI / 2);
      logo.position.set(X + logoW / 2, 0.012, 2.0);
      logo.receiveShadow = true;
      g.add(logo);
      block(fMedium, num, 0.45, X, 16.6, M.muted, { tracking: 0.06 });
      block(fMedium, layout.author, 0.45, slide.w - X, 16.6, M.muted, { align: 'right', tracking: 0.02 });
    }

    for (const { type, at, rot = 0, scale = 1, ...opts } of s.props ?? []) {
      const obj = props[type](opts);
      obj.rotation.y = degToRad(rot);
      obj.scale.setScalar(scale);
      if (stage) obj.position.set(at[0] - slide.w / 2, 0, at[1]);
      else obj.position.set(at[0], 0, at[1]);
      g.add(obj);
      obj.traverse((o) => { if (o.userData.tick) tickers.push({ tick: o.userData.tick, group: g }); });
      if (s.interactive && obj.userData.interactive) info[i].interact = obj.userData.interactive;
    }
  });
  show(restSet());
}

window.addEventListener('keydown', (e) => {
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(current + 1); }
  else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(current - 1); }
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End') go(slides.length - 1);
  else if (e.key === 'o' || e.key === 'O' || e.key === 'Escape') toggleOverview();
  else if (e.key === 'f' || e.key === 'F') {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }
});
canvas.addEventListener('click', (e) => {
  // Upotusslaidilla klikkaus laatikon ulkopuolelle vain palauttaa näppäimistön esitykselle.
  if ((embed.isEmbedSlide(current) || info[current].interact) && !anim) { canvas.focus(); return; }
  go(current + (e.clientX < window.innerWidth * 0.25 ? -1 : 1));
});

resize();
window.addEventListener('resize', () => {
  resize();
  embed.relayout();
  if (!anim) { pose = overview ? overviewPose() : { ...info[current].pose }; applyPose(pose); }
});
pose = { ...info[0].pose };
applyPose(pose);
renderer.init().then(build).then(() => {
  document.documentElement.dataset.backend = renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2';
  requestAnimationFrame(frame);
  const hint = document.getElementById('hint');
  if (hint) setTimeout(() => hint.classList.add('gone'), 7000);
  // Kehitystä ja kuvakaappauksia varten
  window.deck = {
    go, toggleOverview,
    freeze(a, b, t) {
      anim = null; overview = false; current = t >= 1 ? b : a;
      show(t >= 1 ? [b] : [a, b]);
      pose = t >= 1 ? { ...info[b].pose } : poseBetween(info[a].pose, info[b].pose, t);
      applyPose(pose);
    },
    ready: true,
  };
});
