// Oura Ring 5 rekvisiittana. Malli, materiaalit ja studiovalaistus tulevat sellaisinaan
// Oura-projektista (laippari/Oura, kansio src/oura/): mitattu poikkileikkaus, saumat,
// sensori-ikkunat linsseineen ja komponentteineen, PVD-värit ja Ouran rekonstruoitu
// tuotestudio heijastuksissa. Tämä tiedosto vain kokoaa sormuksen kuten Ouran katselin
// (koottuna, ilman räjäytyskuvan sisäosia) ja sovittaa sen esityksen mittakaavaan.
import * as THREE from 'three';
import { RING, SENSORS, FEATURES, FINISHES, VIEW } from './oura/config.js';
import { buildProfile } from './oura/geometry/profile.js';
import { splitBand } from './oura/geometry/parts.js';
import { buildRecessPatch, buildLens, buildLEDInternals, buildPDInternals, mergeByMaterial } from './oura/geometry/features.js';
import { createMaterials } from './oura/materials.js';
import { createStudio } from './oura/studio.js';
import { SensorLights } from './oura/sensors.js';

export function createOuraProps({ renderer }) {
  let studio = null; // esisuodatettu studiokartta luodaan kerran, ensimmäisen sormuksen kohdalla

  /**
   * finish: silver | black | stealth | brushed-silver | gold | deep-rose
   * size:   suurennos oikeasta koosta (1 = sisähalkaisija 20,2 mm)
   * spin:   kierroksia minuutissa pystyakselin ympäri (0 = paikallaan)
   * sensors: sensorien valot sisäpinnalla (vihreä syke / punainen + IR vuorotellen)
   * float:  jos annettu, sormus leijuu keskipisteensä ollessa tällä korkeudella (cm) ja sitä voi
   *         pyörittää vapaasti (userData.interactive); muuten se seisoo reunallaan pöydällä.
   */
  function ouraRing({ finish = 'deep-rose', size = 1, spin = 2.5, sensors = true, theme = 1, float = null } = {}) {
    studio ??= createStudio(renderer, 512, 'oura');
    const envTexture = studio.texture;

    const profile = buildProfile(RING);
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

    const mats = createMaterials({ envTexture, profile, windows, outerPatches, borePatches, params: { envElevation: THREE.MathUtils.degToRad(VIEW.elevationDeg) } });
    mats.light.theme.value = theme; // 1 = tumma studio (reunavalot), 0 = vaalea
    mats.light.rims.value = 1;
    mats.setFinish(FINISHES.find((f) => f.id === finish) ?? FINISHES[0]);

    const ring = new THREE.Group(); // millimetreinä, akseli paikallinen Z, sensorit -Y
    const mesh = (geo, mat, parent = ring) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const split = splitBand(profile, RING);
    for (const key of ['lockA', 'outer', 'lockB', 'inner']) mesh(split[key].surface, [mats.outer, mats.inner]);

    for (const w of windows) {
      mesh(buildRecessPatch({ surface: 'bore', R: Ri, thetaC: w.thetaC, hA: pocketA, hB: pocketB, rc: pocketR, margin: patchMargin, depth: P.depth, bevel: P.bevel, floorGap: 1, gapEnd: P.margin + 0.03, sOf: (z) => z, L: profile.length, Rf: profile.innerRadiusAt }), mats.innerPatch);
      const isLED = w.kind === 'led';
      const S = isLED ? SENSORS.led : SENSORS.pd;
      const lens = mesh(buildLens({ R: Ri, thetaC: w.thetaC, hA: L.halfLength, hB: L.halfWidth, rc: L.corner, H: S.height, rr: S.edgeRadius, domeRadius: S.domeRadius, base: -P.depth, Rf: profile.innerRadiusAt }), isLED ? mats.lensLED : mats.lens);
      lens.renderOrder = 2;
      ring.add(mergeByMaterial(isLED ? buildLEDInternals(Ri, w.thetaC, w.sgn, mats.internals) : buildPDInternals(Ri, w.thetaC, w.sgn, mats.internals)));
    }
    mesh(buildRecessPatch({ surface: 'bore', R: Ri, thetaC: Math.PI, hA: F.pad.halfLength, hB: F.pad.halfWidth, rc: F.pad.corner, margin: patchMargin, depth: F.pad.depth, bevel: F.pad.bevel, floorMark: 1, sOf: (z) => z, L: profile.length, Rf: profile.innerRadiusAt }), mats.innerPatch);
    mesh(buildRecessPatch({ surface: 'outer', R: Ro, thetaC: 0, hA: F.mark.halfLength, hB: F.mark.halfWidth, rc: F.mark.corner, margin: patchMargin, depth: F.mark.depth, bevel: F.mark.bevel, floorMark: 0.5, sOf: (z) => profile.sOuterMid - z, L: profile.length, Rf: profile.outerRadiusAt }), mats.outerPatch);

    // mm → cm ja suurennos
    const k = 0.1 * size;
    ring.scale.setScalar(k);
    const turntable = new THREE.Group();
    const spinner = new THREE.Group(); // sormuksen asento; pyörii keskipisteensä ympäri
    spinner.add(ring);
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
    // kameraa kohti, jolloin reiän sisäpinta ja sensorit näkyvät.
    spinner.position.y = float;
    const home = new THREE.Quaternion().setFromEuler(new THREE.Euler(THREE.MathUtils.degToRad(33.5), THREE.MathUtils.degToRad(-28), 0, 'YXZ'));
    spinner.quaternion.copy(home);
    const qa = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
    let vx = spinRate, vy = 0, pendX = 0, pendY = 0, touched = -1e9, last = null;
    const turn = (yaw, pitch) => {
      spinner.quaternion.premultiply(qa.setFromAxisAngle(Y, yaw)).premultiply(qa.setFromAxisAngle(X, pitch)).normalize();
    };
    turntable.userData.tick = (t) => {
      const dt = last == null ? 0 : Math.min(0.1, t - last);
      last = t;
      if (pendX || pendY) {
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
      lights.update(dt);
    };
    const homePos = spinner.position.clone();
    turntable.userData.interactive = {
      rotate(dx, dy) { pendX += dx; pendY += dy; },
      reset() { spinner.quaternion.copy(home); vx = spinRate; vy = 0; },
      // lepoasennon keskipiste maailmankoordinaateissa
      home: (out) => turntable.localToWorld(out.copy(homePos)),
      // siirtää sormuksen keskipisteen (maailmankoordinaatit); zoomaus tuo sen kohti kameraa
      moveTo(world) { spinner.position.copy(turntable.worldToLocal(world.clone())); },
    };
    return turntable;
  }

  return { ouraRing };
}
