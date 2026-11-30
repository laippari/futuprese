import * as THREE from 'three';
import { colors, fonts, layout } from './theme.js';
import { loadFont, layoutText, flatMesh, lyingMesh, standingMesh } from './text.js';
import { createMat } from './mat.js';
import { createProps } from './props.js';
import { slides } from './slides.js';

const { degToRad, lerp, clamp, smoothstep } = THREE.MathUtils;
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(colors.table);

// ── Geometria ───────────────────────────────────────────────────────────
// Otsikkoslaidi makaa alustan keskellä. Muut slaidit seisovat pystyssä kehällä
// keskipisteen ympärillä, joten slaidin vaihto on alustan pyörähdys.
const { slide, margin, matThickness } = layout;
const PITCH = degToRad(30); // lavanäkymässä kamera katsoo 30° alaviistoon
const STAGE_TILT = Math.PI / 2 - PITCH;
const SIN = Math.sin(PITCH), STRETCH = 1 / Math.cos(PITCH);

const modeOf = (s, i) => s.mode ?? (i === 0 ? 'flat' : 'stage');
const stageCount = slides.filter((s, i) => modeOf(s, i) === 'stage').length;
const STEP = (Math.PI * 2) / Math.max(4, stageCount);
const RING = Math.max(40, Math.ceil(27 / Math.sin(STEP / 2) / 5) * 5);
const inner = Math.ceil((RING + 25) / 5) * 10;
const matSize = inner + margin * 2;
const edge = -inner / 2; // ruudukon vasen yläkulma

let k = 0;
const info = slides.map((s, i) => {
  if (modeOf(s, i) === 'flat') return { mode: 'flat', pose: { x: 0, z: 0, tilt: 0, azi: 0, zoom: 1 } };
  const azi = k++ * STEP;
  return {
    mode: 'stage',
    pose: { x: RING * Math.sin(azi), z: RING * Math.cos(azi), tilt: STAGE_TILT, azi, zoom: 1, ring: true },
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
  createMat({ width: matSize, depth: matSize, thickness: matThickness, margin, color: colors.mat, lineColor: colors.matLine })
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

const back = new THREE.Vector3(), ldir = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function applyPose(p) {
  // tilt 0 = suoraan ylhäältä, jolloin kaikki näyttää 2D:ltä
  camera.rotation.set(-(Math.PI / 2 - p.tilt), p.azi, 0);
  back.set(0, 0, 1).applyEuler(camera.rotation);
  camera.position.set(p.x, 0, p.z).addScaledVector(back, CAM_DIST);
  camera.zoom = p.zoom;
  camera.updateProjectionMatrix();

  // Ylhäältä katsottaessa valo tulee takavasemmalta, lavanäkymässä etuvasemmalta,
  // jotta pystytekstin etupinta on kirkkain.
  const s = smoothstep(p.tilt, 0.05, 1.0);
  ldir.set(lerp(-0.6, -0.45, s), lerp(1, 0.75, s), lerp(-0.42, 1, s)).normalize().applyAxisAngle(UP, p.azi);
  key.position.set(p.x, 0, p.z).addScaledVector(ldir, 300);
  key.target.position.set(p.x, 0, p.z);
  key.target.updateMatrixWorld();
  const ext = clamp(30 / p.zoom, 30, 120);
  const sc = key.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext;
  sc.updateProjectionMatrix();
  key.shadow.intensity = 0.6 * smoothstep(p.tilt, 0.01, 0.3);
}

const overviewPose = () => ({
  x: 0, z: 0, tilt: degToRad(52), azi: (pose?.azi ?? 0) - degToRad(30),
  zoom: Math.min(viewW, viewH * 1.6) / (matSize * 1.5),
});

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Asento matkalla a → b. Kehällä olevien slaidien väli kuljetaan kaarta pitkin. */
function poseBetween(a, b, t, arc = true) {
  const p = ease(t), bell = Math.sin(Math.PI * p);
  if (a.ring && b.ring) {
    const azi = lerp(a.azi, b.azi, p);
    return {
      x: RING * Math.sin(azi), z: RING * Math.cos(azi), azi,
      tilt: STAGE_TILT - degToRad(9) * bell, zoom: 1 - 0.24 * bell,
    };
  }
  return {
    x: lerp(a.x, b.x, p), z: lerp(a.z, b.z, p),
    tilt: lerp(a.tilt, b.tilt, p), azi: lerp(a.azi, b.azi, p),
    zoom: lerp(a.zoom, b.zoom, p) * (arc ? 1 - 0.2 * bell : 1),
  };
}

// ── Tila ja navigointi ──────────────────────────────────────────────────
let current = 0, overview = false, pose = null, anim = null;

function animateTo(target, { arc = true, duration = 1.8 } = {}) {
  anim = { from: { ...pose }, to: target, arc, duration, start: performance.now() };
}
function go(i) {
  i = clamp(i, 0, slides.length - 1);
  if (i === current && !overview) return;
  const wasOverview = overview;
  current = i; overview = false;
  animateTo(info[i].pose, { arc: !wasOverview, duration: wasOverview ? 1.4 : pose.ring && info[i].pose.ring ? 1.8 : 2.1 });
}
function toggleOverview() {
  overview = !overview;
  animateTo(overview ? overviewPose() : info[current].pose, { arc: false, duration: 1.4 });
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
  // Pursotetuissa kirjaimissa etupinta ja sivut ovat eri sävyä, jotta muoto piirtyy selvästi.
  const mInk = [std(colors.ink, { roughness: 0.75 }), std(colors.inkSide)];
  const mSoft = std(colors.inkSoft);
  const mMuted = std(colors.inkMuted);
  const mAccent = std(colors.accent);
  const mPrint = std(new THREE.Color(colors.mat).lerp(new THREE.Color(colors.matLine), 0.6));

  const props = createProps({ font: fMedium });

  // Alustan omat merkinnät: asteikon numerot ja mittatieto
  const print = (font, text, size, x, z, opts) => {
    const m = flatMesh(layoutText(font, text, size, opts).lines[0].shapes, mPrint);
    m.position.x = x; m.position.z = z;
    scene.add(m);
  };
  for (let n = 0; n <= inner; n += 5) {
    print(fMedium, String(n), 0.5, edge + n, edge - 0.85, { align: 'center' });
    if (n) print(fMedium, String(n), 0.5, edge - 0.8, edge + n + 0.18, { align: 'right' });
  }
  print(fSemi, `${inner * 10} × ${inner * 10} MM  ·  RUUTU 10 MM`, 0.42, edge, edge + inner + 1.55, { tracking: 0.12 });

  const deckTitle = slides[0].title.replace('\n', ' ');
  slides.forEach((s, i) => {
    const stage = info[i].mode === 'stage';
    const g = new THREE.Group();
    if (stage) { g.position.set(info[i].pose.x, 0, info[i].pose.z); g.rotation.y = info[i].pose.azi; }
    else g.position.set(-slide.w / 2, 0, -slide.h / 2);
    scene.add(g);

    // Asettaa tekstilohkon slaidin ruutukoordinaatteihin (X, Y = 1. rivin peruslinja).
    // Lavalla jokainen rivi seisoo omalla syvyydellään, jolloin kamerasta katsottuna
    // rivit asettuvat allekkain kuin tavallisella slaidilla.
    const block = (font, text, size, X, Y, material, o = {}) => {
      const { lines } = layoutText(font, text, size, o);
      lines.forEach((line, n) => {
        const y = Y + n * size * (o.lineHeight ?? 1.2);
        let mesh;
        if (stage) {
          mesh = standingMesh(line.shapes, material, o.depth ?? 0.1, STRETCH, o.solid ? 10 : 5);
          mesh.position.set(X - slide.w / 2, line.descent * STRETCH, (y - slide.h / 2 + line.descent) / SIN);
        } else {
          mesh = o.solid ? lyingMesh(line.shapes, material, 0.7) : flatMesh(line.shapes, material);
          mesh.position.x = X; mesh.position.z = y;
        }
        g.add(mesh);
      });
      return Y + (lines.length - 1) * size * (o.lineHeight ?? 1.2);
    };

    const X = 2;
    block(fSemi, s.kicker.toUpperCase(), 0.5, X, 2.0, mAccent, { tracking: 0.14, depth: 0.08 });
    const size = s.titleSize ?? 3.2;
    let y = block(fHeading, s.title, size, X, 3.2 + size * 0.72, mInk, {
      tracking: -0.022, lineHeight: stage ? 1.04 : 0.98, solid: true, depth: 0.8,
    });
    if (s.ingress) y = block(fMedium, s.ingress, 0.95, X, y + 1.9, mSoft, { lineHeight: 1.32, maxWidth: s.ingressWidth ?? 21, tracking: -0.005, depth: 0.14 });
    if (s.body) block(fBody, s.body, 0.6, X, y + 1.45, mMuted, { lineHeight: 1.55, maxWidth: 18, depth: 0.09 });

    const num = `${String(i + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    block(fMedium, num, 0.45, X, 16.6, mMuted, { tracking: 0.06, depth: 0.07 });
    block(fMedium, deckTitle, 0.45, slide.w - X, 16.6, mMuted, { align: 'right', tracking: 0.02, depth: 0.07 });

    for (const { type, at, rot = 0, ...opts } of s.props ?? []) {
      const obj = props[type](opts);
      if (stage) obj.position.set(at[0] - slide.w / 2, 0, (at[1] - slide.h / 2) / SIN);
      else obj.position.set(at[0], 0, at[1]);
      obj.rotation.y = degToRad(rot);
      g.add(obj);
    }
  });
}

resize();
window.addEventListener('resize', () => {
  resize();
  if (!anim) { pose = overview ? overviewPose() : { ...info[current].pose }; applyPose(pose); }
});
pose = { ...info[0].pose };
applyPose(pose);
build().then(() => {
  requestAnimationFrame(frame);
  const hint = document.getElementById('hint');
  if (hint) setTimeout(() => hint.classList.add('gone'), 7000);
  // Kehitystä ja kuvakaappauksia varten
  window.deck = {
    go, toggleOverview,
    freeze(a, b, t) { anim = null; current = t >= 1 ? b : a; pose = t >= 1 ? { ...info[b].pose } : poseBetween(info[a].pose, info[b].pose, t); applyPose(pose); },
    ready: true,
  };
});
