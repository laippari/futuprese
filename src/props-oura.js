// Oura Ring 5 rekvisiittana. Malli, materiaalit, studiovalaistus, räjäytyskuva ja Signal-
// konseptin valorengas tulevat sellaisinaan Oura-projektista (laippari/Oura, kansio src/oura/):
// mitattu poikkileikkaus, saumat, sensori-ikkunat linsseineen ja komponentteineen, PVD-värit ja
// Ouran rekonstruoitu tuotestudio heijastuksissa. Tämä tiedosto kokoaa sormuksen kuten Ouran
// katselin ja sovittaa sen esityksen mittakaavaan.
import * as THREE from 'three';
import { RING, SENSORS, FEATURES, FINISHES, VIEW, EXPLODE } from './oura/config.js';
import { buildProfile } from './oura/geometry/profile.js';
import { splitBand, buildInternalGeometries } from './oura/geometry/parts.js';
import { buildRecessPatch, buildLens, buildLEDInternals, buildPDInternals, mergeByMaterial, buildGasket, buildModuleBase } from './oura/geometry/features.js';
import { createMaterials } from './oura/materials.js';
import { createStudio } from './oura/studio.js';
import { SensorLights } from './oura/sensors.js';
import { Exploder } from './oura/explode.js';
import { createSignal, HALO_CHANNEL } from './oura/signal.js';

const deg = THREE.MathUtils.degToRad;

export function createOuraProps({ renderer }) {
  let studio = null; // esisuodatettu studiokartta luodaan kerran, ensimmäisen sormuksen kohdalla

  /**
   * finish: silver | black | stealth | brushed-silver | gold | deep-rose
   * size:   suurennos oikeasta koosta (1 = sisähalkaisija 20,2 mm)
   * spin:   kierroksia minuutissa pystyakselin ympäri (0 = paikallaan)
   * sensors: sensorien valot sisäpinnalla (vihreä syke / punainen + IR vuorotellen)
   * float:  jos annettu, sormus leijuu keskipisteensä ollessa tällä korkeudella (cm) ja sitä voi
   *         pyörittää vapaasti (userData.interactive); muuten se seisoo reunallaan pöydällä.
   * halo:   Signal-konseptin valorengas sisäreunan uriin (Light-painike sytyttää sen)
   */
  function ouraRing({ finish = 'deep-rose', size = 1, spin = 2.5, sensors = true, theme = 1, float = null, halo = false } = {}) {
    studio ??= createStudio(renderer, 512, 'oura');
    const envTexture = studio.texture;

    const profile = buildProfile(halo ? { ...RING, seams: { ...RING.seams, halo: HALO_CHANNEL } } : RING);
    const Ri = profile.innerRadius, Ro = profile.outerRadius;
    const L = SENSORS.lens, P = SENSORS.pocket, F = FEATURES;
    const windows = [];
    for (const sgn of [1, -1]) {
      windows.push({ kind: 'led', thetaC: (sgn * SENSORS.led.arcMm) / Ri, sgn, hA: L.halfLength, hB: L.halfWidth });
      windows.push({ kind: 'pd', thetaC: (sgn * SENSORS.pd.arcMm) / Ri, sgn, hA: L.halfLength, hB: L.halfWidth });
    }
    const pocketA = L.halfLength + P.margin, pocketB = L.halfWidth + P.margin, pocketR = L.corner + P.margin;
    const patchMargin = 0.28;
    const borePatches = windows.map((w) => ({ thetaC: w.thetaC, R: Ri, zc: 0, hA: pocketA, hB: pocketB, rc: pocketR, margin: patchMargin }));
    borePatches.push({ thetaC: Math.PI, R: Ri, zc: 0, hA: F.pad.halfLength, hB: F.pad.halfWidth, rc: F.pad.corner, margin: patchMargin });
    const outerPatches = [{ thetaC: 0, R: Ro, zc: 0, hA: F.mark.halfLength, hB: F.mark.halfWidth, rc: F.mark.corner, margin: patchMargin }];

    const mats = createMaterials({ envTexture, profile, windows, outerPatches, borePatches, params: { envElevation: deg(VIEW.elevationDeg) } });
    mats.light.theme.value = theme; // 1 = tumma studio (reunavalot), 0 = vaalea
    mats.light.rims.value = 1;
    mats.setFinish(FINISHES.find((f) => f.id === finish) ?? FINISHES[0]);

    // --- Sormus osina (Ouran räjäytyskuvan järjestys); koottuna sama pinta kuin yhtenäinen runko
    const ring = new THREE.Group(); // millimetreinä, akseli paikallinen Z, sensorit -Y
    const mesh = (geo, mat, parent = ring) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const group = () => {
      const g = new THREE.Group();
      ring.add(g);
      return g;
    };
    const E = EXPLODE.parts;
    const exploder = new Exploder();
    const cutMeshes = [];
    const split = splitBand(profile, RING);
    const parts = {};
    for (const key of ['lockA', 'outer', 'lockB', 'inner']) {
      const g = group();
      mesh(split[key].surface, [mats.outer, mats.inner], g);
      const cut = mesh(split[key].cut, mats.parts.cut, g);
      cut.visible = false;
      cutMeshes.push(cut);
      exploder.add(g, E[key].offset, { order: E[key].order });
      parts[key] = g;
    }
    const sensorsGroup = group(), basesGroup = group(), gasketsGroup = group();
    for (const w of windows) {
      mesh(buildRecessPatch({ surface: 'bore', R: Ri, thetaC: w.thetaC, hA: pocketA, hB: pocketB, rc: pocketR, margin: patchMargin, depth: P.depth, bevel: P.bevel, floorGap: 1, gapEnd: P.margin + 0.03, sOf: (z) => z, L: profile.length, Rf: profile.innerRadiusAt }), mats.innerPatch, parts.inner);
      const isLED = w.kind === 'led';
      const S = isLED ? SENSORS.led : SENSORS.pd;
      const lens = mesh(buildLens({ R: Ri, thetaC: w.thetaC, hA: L.halfLength, hB: L.halfWidth, rc: L.corner, H: S.height, rr: S.edgeRadius, domeRadius: S.domeRadius, base: -P.depth, Rf: profile.innerRadiusAt }), isLED ? mats.lensLED : mats.lens, sensorsGroup);
      lens.renderOrder = 2;
      sensorsGroup.add(mergeByMaterial(isLED ? buildLEDInternals(Ri, w.thetaC, w.sgn, mats.internals) : buildPDInternals(Ri, w.thetaC, w.sgn, mats.internals)));
      mesh(buildModuleBase({ R: Ri, thetaC: w.thetaC, hA: L.halfLength + 0.08, hB: L.halfWidth + 0.08, rc: L.corner + 0.08, h0: -0.42, h1: -0.085, Rf: profile.innerRadiusAt }), mats.parts.base, basesGroup);
      mesh(buildGasket({ R: Ri, thetaC: w.thetaC, hA: pocketA - 0.01, hB: pocketB - 0.01, rc: pocketR, width: P.margin + 0.06, h0: -0.09, h1: 0.03, Rf: profile.innerRadiusAt }), mats.parts.gasket, gasketsGroup);
    }
    mesh(buildRecessPatch({ surface: 'bore', R: Ri, thetaC: Math.PI, hA: F.pad.halfLength, hB: F.pad.halfWidth, rc: F.pad.corner, margin: patchMargin, depth: F.pad.depth, bevel: F.pad.bevel, floorMark: 1, sOf: (z) => z, L: profile.length, Rf: profile.innerRadiusAt }), mats.innerPatch, parts.inner);
    mesh(buildRecessPatch({ surface: 'outer', R: Ro, thetaC: 0, hA: F.mark.halfLength, hB: F.mark.halfWidth, rc: F.mark.corner, margin: patchMargin, depth: F.mark.depth, bevel: F.mark.bevel, floorMark: 0.5, sOf: (z) => profile.sOuterMid - z, L: profile.length, Rf: profile.outerRadiusAt }), mats.outerPatch, parts.outer);

    // sisäosat (näkyvät vain avattuna)
    const ig = buildInternalGeometries(profile, windows, { hA: pocketA });
    const battery = group(), frame = group(), pcb = group();
    mesh(ig.battery, mats.parts.battery, battery);
    mesh(ig.batteryTab, mats.internals.gold, battery);
    mesh(ig.frame, mats.parts.frame, frame);
    mesh(ig.pcbStrip, mats.parts.pcb, pcb);
    mesh(ig.pcbPads, mats.parts.pcb, pcb);
    exploder.add(battery, E.battery.offset, { order: E.battery.order, internal: true });
    exploder.add(frame, E.frame.offset, { order: E.frame.order, internal: true });
    exploder.add(pcb, E.pcb.offset, { order: E.pcb.order, internal: true });
    exploder.add(gasketsGroup, E.gaskets.offset, { order: E.gaskets.order, internal: true });
    exploder.add(sensorsGroup, E.sensors.offset, { order: E.sensors.order });
    exploder.add(basesGroup, E.sensors.offset, { order: E.sensors.order, internal: true });

    // Signal-konseptin valorengas: kaksi valonjohdinrengasta sisäreunan urissa (ei sormea kuvaavaa muotoa)
    let signal = null;
    if (halo) {
      signal = createSignal({ profile, mats, segs: RING.angularSegments });
      signal.guides.forEach((m, i) => {
        const g = group();
        m.castShadow = true;
        g.add(m);
        exploder.add(g, i === 0 ? 28 : 18.3, { order: i + 1 });
      });
    }
    exploder.update(0);

    // mm → cm ja suurennos
    const k = 0.1 * size;
    ring.scale.setScalar(k);
    const turntable = new THREE.Group();
    const spinner = new THREE.Group(); // sormuksen asento; pyörii keskipisteensä ympäri
    const fit = new THREE.Group(); // pienentää räjäytetyn pinon mahtumaan slaidille
    fit.add(ring);
    spinner.add(fit);
    turntable.add(spinner);
    const lights = new SensorLights(mats.sensor);
    lights.set(sensors);
    const spinRate = (spin * Math.PI * 2) / 60; // rad/s

    if (float == null) {
      // seisoo ulkoreunansa varassa pöydällä ja pyörii pystyakselin ympäri
      spinner.position.y = Ro * k;
      let last = null;
      turntable.userData.tick = (t) => {
        const dt = last == null ? 0 : Math.min(0.1, t - last);
        last = t;
        turntable.rotation.y += dt * spinRate;
        lights.update(dt);
      };
      return turntable;
    }

    // Leijuva, vapaasti pyöriteltävä sormus. Alkuasento kuten Ouran tuotekuvassa: kallistettu
    // kameraa kohti, jolloin reiän sisäpinta ja sensorit näkyvät. Räjäytettynä pino kääntyy
    // pystyyn kuten Ouran räjäytyskuvassa ja pienenee mahtuakseen slaidille.
    spinner.position.y = float;
    const home = new THREE.Quaternion().setFromEuler(new THREE.Euler(deg(33.5), deg(-28), 0, 'YXZ'));
    const explodedQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(...EXPLODE.euler.map(deg), 'YXZ'));
    const EXPLODED_FIT = Math.min(1, (float * 1.75) / (EXPLODE.halfHeight * 2 * k));
    const EXPLODED_LIFT = 1.2; // cm: avattu pino nousee irti pöydästä
    spinner.quaternion.copy(home);
    const qa = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
    let vx = spinRate, vy = 0, pendX = 0, pendY = 0, touched = -1e9, last = null;
    let orient = null; // { q0, q1, t }
    let fingerOn = false, glow = 0, breath = 0;
    const turn = (yaw, pitch) => {
      spinner.quaternion.premultiply(qa.setFromAxisAngle(Y, yaw)).premultiply(qa.setFromAxisAngle(X, pitch)).normalize();
    };
    const orientTo = (q) => { orient = { q0: spinner.quaternion.clone(), q1: q.clone(), t: 0 }; vx = vy = 0; };

    turntable.userData.tick = (t) => {
      const dt = last == null ? 0 : Math.min(0.1, t - last);
      last = t;
      if (orient) {
        orient.t = Math.min(1, orient.t + dt / 1.4);
        const e = orient.t < 0.5 ? 4 * orient.t ** 3 : 1 - Math.pow(-2 * orient.t + 2, 3) / 2;
        spinner.quaternion.slerpQuaternions(orient.q0, orient.q1, e);
        if (orient.t >= 1) { orient = null; touched = t; }
      } else if (pendX || pendY) {
        // käyttäjän liike: käännetään heti ja otetaan nopeus talteen heittoa varten
        turn(pendX, pendY);
        if (dt > 0) { vx = vx * 0.5 + (pendX / dt) * 0.5; vy = vy * 0.5 + (pendY / dt) * 0.5; }
        pendX = pendY = 0;
        touched = t;
      } else {
        const idle = t - touched > 2.5;
        const decay = Math.exp(-dt / 0.45);
        vx = idle ? vx + (spinRate - vx) * (1 - Math.exp(-dt / 1.2)) : vx * decay;
        vy *= decay;
        turn(vx * dt, vy * dt);
      }
      pendX = pendY = 0;

      const g = exploder.update(dt);
      mats.sensor.explode.value = g;
      for (const c of cutMeshes) c.visible = g > 0.001;
      fit.scale.setScalar(1 + (EXPLODED_FIT - 1) * exploder.eased);
      spinner.position.copy(homePos).add(zoomDelta);
      spinner.position.y += EXPLODED_LIFT * exploder.eased;
      lights.update(dt);

      // valorengas: syttyy pehmeästi ja hengittää hitaasti, kun Light on päällä
      if (signal) {
        if (signal.update(dt)) {
          glow = Math.max(glow, signal.halo.level.value);
        } else {
          glow += ((fingerOn ? 1 : 0) - glow) * (1 - Math.exp(-dt / 0.35));
          breath += dt;
          signal.halo.level.value = glow * (0.55 + 0.15 * Math.sin(breath * 1.6));
          signal.halo.spot.value = 0;
        }
      }
    };
    const homePos = spinner.position.clone();
    const zoomDelta = new THREE.Vector3(), lifted = new THREE.Vector3();
    const liftedHome = () => lifted.copy(homePos).setY(homePos.y + EXPLODED_LIFT * exploder.eased);
    turntable.userData.interactive = {
      rotate(dx, dy) { if (!orient) { pendX += dx; pendY += dy; } },
      reset() { orientTo(exploder.on ? explodedQ : home); vx = spinRate; },
      // lepoasennon keskipiste maailmankoordinaateissa
      home: (out) => turntable.localToWorld(out.copy(liftedHome())),
      // siirtää sormuksen keskipisteen (maailmankoordinaatit); zoomaus tuo sen kohti kameraa
      moveTo(world) { zoomDelta.copy(turntable.worldToLocal(world.clone())).sub(liftedHome()); },
      // ohjauspainikkeet slaidilla
      controls: {
        explode: { label: 'Explode', get: () => exploder.on, set: (on) => { exploder.set(on); orientTo(on ? explodedQ : home); } },
        finger: signal && {
          label: 'Light',
          get: () => fingerOn,
          set: (on) => {
            fingerOn = on;
            if (on) { signal.halo.color.value.setRGB(1, 0.1, 0.2); signal.play('love'); } else signal.stop();
          },
        },
      },
    };
    return turntable;
  }

  return { ouraRing };
}
