import * as THREE from 'three';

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

/**
 * Leikkuualusta. Yläpinta on tasossa y = 0, keskipiste origossa.
 * Ruudukko piirretään shaderissa, joten se pysyy terävänä kaikilla zoomeilla.
 */
export function createMat({ width, depth, thickness, margin, color, lineColor }) {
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

  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0 });
  const uniforms = {
    uHalf: { value: new THREE.Vector2(width / 2, depth / 2) },
    uMargin: { value: margin },
    uLine: { value: new THREE.Color(lineColor) },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;\nvarying vec3 vObjN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;\nvObjN = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        varying vec3 vObjPos;
        varying vec3 vObjN;
        uniform vec2 uHalf;
        uniform float uMargin;
        uniform vec3 uLine;
        // Viiva jokaisella step-kerrannaisella; ohenee himmenemällä, ei moiréksi.
        vec2 lines(vec2 p, float stepSize, float w) {
          vec2 d = abs(fract(p / stepSize - 0.5) - 0.5) * stepSize;
          vec2 fw = fwidth(p);
          vec2 hw = max(vec2(w * 0.5), fw * 0.5);
          vec2 a = 1.0 - smoothstep(hw - fw * 0.5, hw + fw * 0.5, d);
          return a * min(vec2(1.0), w / fw);
        }
        float band(float d, float w, float fw) {
          float hw = max(w * 0.5, fw * 0.5);
          return (1.0 - smoothstep(hw - fw * 0.5, hw + fw * 0.5, abs(d))) * min(1.0, w / fw);
        }`
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
        if (vObjN.y > 0.9) {
          vec2 q = vObjPos.xz;                 // keskitetty
          vec2 p = q + uHalf;                  // origo vasemmassa yläkulmassa
          vec2 b = uHalf - uMargin;            // ruudukkoalueen puolikas
          vec2 o = abs(q) - b;                 // >0 ruudukon ulkopuolella
          float fw = max(fwidth(q.x), fwidth(q.y));
          float inside = step(o.x, 0.0) * step(o.y, 0.0);

          vec2 g1 = lines(p - uMargin, 1.0, 0.022);
          vec2 g5 = lines(p - uMargin, 5.0, 0.034);
          float a = max(max(g1.x, g1.y) * 0.11, max(g5.x, g5.y) * 0.32) * inside;

          // kehysviiva
          float box = max(o.x, o.y);
          a = max(a, band(box, 0.05, fw) * 0.75);

          // asteikkoviivat kehyksen ulkopuolella
          vec2 t1 = lines(p - uMargin, 1.0, 0.03);
          vec2 t5 = lines(p - uMargin, 5.0, 0.04);
          float tx = step(0.0, o.y) * step(o.x, 0.0) * max(t1.x * step(o.y, 0.22), t5.x * step(o.y, 0.45));
          float ty = step(0.0, o.x) * step(o.y, 0.0) * max(t1.y * step(o.x, 0.22), t5.y * step(o.x, 0.45));
          a = max(a, max(tx, ty) * 0.6);

          diffuseColor.rgb = mix(diffuseColor.rgb, uLine, a);
        }`
      );
  };

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}
