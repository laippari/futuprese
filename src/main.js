import * as THREE from 'three';
import { colors, fonts, layout } from './theme.js';
import { loadFont, flatText, solidText } from './text.js';
import { createMat } from './mat.js';
import { slides } from './slides.js';

const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(colors.table);

// ── Mitat ───────────────────────────────────────────────────────────────
const { slide, cell, slideOffset, margin, cols, matThickness } = layout;
const rows = Math.max(2, Math.ceil(slides.length / cols));
const innerW = cols * cell.w;
const innerD = rows * cell.h;
const matW = innerW + margin * 2;
const matD = innerD + margin * 2;
const left = -matW / 2 + margin; // ruudukon vasen yläkulma
const top = -matD / 2 + margin;

// ── Valot ───────────────────────────────────────────────────────────────
// Summa on viritetty niin, että ylöspäin osoittava pinta toistuu omalla värillään.
scene.add(new THREE.AmbientLight(0xffffff, 1.3));
const key = new THREE.DirectionalLight(0xffffff, 2.3);
const lightDir = new THREE.Vector3(-0.6, 1, -0.42).normalize();
key.position.copy(lightDir).multiplyScalar(200);
key.castShadow = true;
key.shadow.mapSize.set(4096, 4096);
const sc = key.shadow.camera;
const ext = Math.max(matW, matD) / 2 + 12;
sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext;
sc.near = 1; sc.far = 500;
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.03;
key.shadow.radius = 3;
key.shadow.intensity = 0;
scene.add(key, key.target);

// ── Pöytä ja alusta ─────────────────────────────────────────────────────
const table = new THREE.Mesh(
  new THREE.PlaneGeometry(6000, 6000),
  new THREE.MeshStandardMaterial({ color: colors.table, roughness: 1 })
);
table.rotation.x = -Math.PI / 2;
table.position.y = -matThickness;
table.receiveShadow = true;
scene.add(table);

scene.add(
  createMat({
    width: matW, depth: matD, thickness: matThickness, margin,
    color: colors.mat, lineColor: colors.matLine,
  })
);

// ── Kamera (ortografinen) ───────────────────────────────────────────────
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
camera.rotation.order = 'YXZ';
const CAM_DIST = 600;
let viewW = slide.w, viewH = slide.h;

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  const aspect = w / h;
  viewH = Math.max(slide.h, slide.w / aspect);
  viewW = viewH * aspect;
  camera.left = -viewW / 2; camera.right = viewW / 2;
  camera.top = viewH / 2; camera.bottom = -viewH / 2;
  camera.updateProjectionMatrix();
}

const back = new THREE.Vector3();
function applyPose(p) {
  // tilt 0 = suoraan ylhäältä, jolloin kaikki näyttää 2D:ltä
  camera.rotation.set(-(Math.PI / 2 - p.tilt), p.azi, 0);
  back.set(0, 0, 1).applyEuler(camera.rotation);
  camera.position.set(p.x, 0, p.z).addScaledVector(back, CAM_DIST);
  camera.zoom = p.zoom;
  camera.updateProjectionMatrix();
  key.shadow.intensity = 0.6 * THREE.MathUtils.smoothstep(p.tilt, 0.01, 0.3);
}

const slideOrigin = (i) => ({
  x: left + (i % cols) * cell.w + slideOffset.x,
  z: top + Math.floor(i / cols) * cell.h + slideOffset.y,
});
const slidePose = (i) => {
  const o = slideOrigin(i);
  return { x: o.x + slide.w / 2, z: o.z + slide.h / 2, tilt: 0, azi: 0, zoom: 1 };
};
const overviewPose = () => ({
  x: 0, z: 0, tilt: THREE.MathUtils.degToRad(52), azi: THREE.MathUtils.degToRad(-30),
  zoom: Math.min(viewW / (matW * 1.2), viewH / (matD * 1.15)),
});

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = THREE.MathUtils.lerp;

/** Asento matkalla a → b. arc nostaa kameran vinoon kesken siirtymän. */
function poseBetween(a, b, t, arc) {
  const p = ease(t);
  const pose = {
    x: lerp(a.x, b.x, p), z: lerp(a.z, b.z, p),
    tilt: lerp(a.tilt, b.tilt, p), azi: lerp(a.azi, b.azi, p),
    zoom: lerp(a.zoom, b.zoom, p),
  };
  if (arc) {
    const bell = Math.sin(Math.PI * p);
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    const dir = b.x - a.x >= 0 ? 1 : -1;
    pose.tilt += THREE.MathUtils.degToRad(50) * bell;
    pose.azi += THREE.MathUtils.degToRad(-22) * dir * bell;
    pose.zoom *= 1 - THREE.MathUtils.clamp(dist / 130, 0.3, 0.55) * bell;
  }
  return pose;
}

// ── Tila ja navigointi ──────────────────────────────────────────────────
let current = 0;
let overview = false;
let pose = null;
let anim = null;

function animateTo(target, { arc = false, duration = 1.7 } = {}) {
  anim = { from: { ...pose }, to: target, arc, duration, start: performance.now() };
}
function go(i) {
  i = THREE.MathUtils.clamp(i, 0, slides.length - 1);
  if (i === current && !overview) return;
  const wasOverview = overview;
  current = i; overview = false;
  animateTo(slidePose(i), { arc: !wasOverview, duration: wasOverview ? 1.3 : 1.7 });
}
function toggleOverview() {
  overview = !overview;
  animateTo(overview ? overviewPose() : slidePose(current), { duration: 1.3 });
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
canvas.addEventListener('click', (e) => go(current + (e.clientX < window.innerWidth * 0.25 ? -1 : 1)));

function frame(now) {
  if (anim) {
    const t = Math.min(1, (now - anim.start) / (anim.duration * 1000));
    pose = poseBetween(anim.from, anim.to, t, anim.arc);
    if (t >= 1) { pose = { ...anim.to }; anim = null; }
    applyPose(pose);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// ── Sisältö ─────────────────────────────────────────────────────────────
async function build() {
  const [fHeading, fBody, fMedium, fSemi] = await Promise.all(
    [fonts.heading, fonts.body, fonts.bodyMedium, fonts.bodySemi].map(loadFont)
  );
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
  const mInk = std(colors.ink, { roughness: 0.75 });
  const mSoft = std(colors.inkSoft);
  const mMuted = std(colors.inkMuted);
  const mAccent = std(colors.accent);
  const mPrint = std(new THREE.Color(colors.mat).lerp(new THREE.Color(colors.matLine), 0.6));

  // Alustan omat merkinnät: asteikon numerot ja mittatieto
  for (let k = 0; k <= innerW; k += 5) {
    const n = flatText(fMedium, String(k), 0.5, mPrint, { align: 'center' });
    n.position.set(left + k, n.position.y, top - 0.85);
    scene.add(n);
  }
  for (let k = 5; k <= innerD; k += 5) {
    const n = flatText(fMedium, String(k), 0.5, mPrint, { align: 'right' });
    n.position.set(left - 0.8, n.position.y, top + k + 0.18);
    scene.add(n);
  }
  const spec = flatText(fSemi, `${innerW * 10} × ${innerD * 10} MM  ·  RUUTU 10 MM`, 0.42, mPrint, { tracking: 0.12 });
  spec.position.set(left, spec.position.y, top + innerD + 1.55);
  scene.add(spec);

  slides.forEach((s, i) => {
    const g = new THREE.Group();
    const o = slideOrigin(i);
    g.position.set(o.x, 0, o.z);
    const X = 2;
    const put = (mesh, x, z) => { mesh.position.x = x; mesh.position.z = z; g.add(mesh); return mesh.userData.laid; };

    put(flatText(fSemi, s.kicker.toUpperCase(), 0.5, mAccent, { tracking: 0.14 }), X, 2.0);

    const size = s.titleSize ?? 3.2;
    const lh = 0.98;
    let z = 3.2 + size * 0.72;
    const t = put(solidText(fHeading, s.title, size, mInk, { tracking: -0.022, lineHeight: lh, depth: 0.7 }), X, z);
    z += (t.lines - 1) * size * lh;

    if (s.ingress) {
      z += 1.9;
      const r = put(flatText(fMedium, s.ingress, 0.95, mSoft, { lineHeight: 1.32, maxWidth: 21, tracking: -0.005 }), X, z);
      z += (r.lines - 1) * 0.95 * 1.32;
    }
    if (s.body) {
      z += 1.45;
      put(flatText(fBody, s.body, 0.6, mMuted, { lineHeight: 1.55, maxWidth: 18 }), X, z);
    }

    const num = `${String(i + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    put(flatText(fMedium, num, 0.45, mMuted, { tracking: 0.06 }), X, 16.6);
    put(flatText(fMedium, slides[0].title.replace('\n', ' '), 0.45, mMuted, { align: 'right', tracking: 0.02 }), slide.w - X, 16.6);
    scene.add(g);
  });
}

resize();
window.addEventListener('resize', () => { resize(); if (!anim) { pose = overview ? overviewPose() : slidePose(current); applyPose(pose); } });
pose = slidePose(0);
applyPose(pose);
build().then(() => {
  requestAnimationFrame(frame);
  const hint = document.getElementById('hint');
  if (hint) setTimeout(() => hint.classList.add('gone'), 7000);
  // Kehitystä ja kuvakaappauksia varten
  window.deck = {
    go, toggleOverview,
    freeze(a, b, t) { anim = null; pose = poseBetween(slidePose(a), slidePose(b), t, true); applyPose(pose); },
    ready: true,
  };
});
