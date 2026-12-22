// THE GLOW ON WHAT NAN WANTS (feednan.js), and only on that: nothing else in the house shines while she's hangry.
//   - the thing itself: a solid gold line all the way round its shape (thicker the further off you are, so it's as plain from
//     across the room), and its own edges lit gold, so you can still see what it is
//   - round it: a soft gold light with slow rays, open in the middle so it never covers it, and a shaft of light going up
//   - the cupboard, drawer, fridge or shed it's shut away in: a gold frame round the door and a gold light over it
// Gold that's painted over what's behind it (not only added to it), so it shows on a white worktop in the sun as well as in a
// dark room. Nothing's lit by it and nothing changes its shader: five small draws, made with the house and kept for the game.
import * as THREE from 'three';
import { HI_NEAR } from '../foods.js';

const MAX = 12, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _col = new THREE.Color(), clamp = THREE.MathUtils.clamp;
const U = { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uBeat: { value: 1 } };
// (a plain material with its own few lines in it: v goes in where the point's put in the picture, f for its colour. The soft light's a touch brighter than what it covers, too)
function own(o, key, vHead, v, fHead, f, extra = {}) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false, ...o });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U, extra);
    sh.vertexShader = `uniform float uT; uniform vec3 uC; uniform float uBeat; varying vec2 vP; varying float vK;\n${vHead}\n` + sh.vertexShader.replace('#include <project_vertex>', v);
    sh.fragmentShader = `uniform float uT; uniform float uBeat; varying vec2 vP; varying float vK;\n${fHead}\n` + sh.fragmentShader.replace('#include <color_fragment>', f).replace('#include <premultiplied_alpha_fragment>', '#include <premultiplied_alpha_fragment>\n#ifdef PREMULTIPLIED_ALPHA\n gl_FragColor.a *= 0.8;\n#endif'); };
  m.customProgramCacheKey = () => 'nanglow-' + key; return m;
}
// how strong each one is comes in the instance's colour: r
const STRENGTH = '#ifdef USE_INSTANCING_COLOR\n vK = instanceColor.r;\n#else\n vK = 1.0;\n#endif\n';
// put in the picture where it is, but as if it's b metres nearer: so the table it's on doesn't cut its light in half
const NEARER = (b) => `gl_Position = projectionMatrix * mvPosition; { vec4 q = projectionMatrix * (mvPosition + vec4(0.0, 0.0, ${b}, 0.0)); if (q.w > 0.05) gl_Position.z = q.z / q.w * gl_Position.w; }`;

export class NanGlow {
  constructor(scene) {
    this.scene = scene; const R = this.root = new THREE.Group(); R.name = "Nan's glow"; scene.add(R); this.t = 0; this.on = 0; this.dk = 0; this.mats = [];
    const mat = (...a) => { const m = own(...a); this.mats.push(m); return m; };
    const many = (g, m, order) => { const im = new THREE.InstancedMesh(g, m, MAX); im.setColorAt(0, _col.set(0xffffff)); im.setMatrixAt(0, _m.makeTranslation(0, -60, 0)); im.count = 1; im.frustumCulled = false; im.renderOrder = order; im.raycast = () => {}; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.instanceColor.setUsage(THREE.DynamicDrawUsage); R.add(im); return im; };
    const box = new THREE.BoxGeometry(0.1, 0.1, 0.1), quad = new THREE.PlaneGeometry(1, 1); this.box = box; this.half = new THREE.PlaneGeometry(1, 1, 1, 2);
    // the line round it: its own shape a little bigger, seen from behind (so only the edge shows)
    const rim = mat({ side: THREE.BackSide }, 'rim', '', `${STRENGTH} mat3 mi = mat3(modelViewMatrix) * mat3(instanceMatrix); vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(transformed, 1.0);
      vec3 d1 = mi * normal, d2 = mi * (transformed - uC); d1 /= max(length(d1), 1e-5); d2 /= max(length(d2), 1e-5); vec3 d3 = d1 * 0.5 + d2 * 0.62; float w = clamp(-mvPosition.z * 0.0075, 0.005, 0.04) * (0.45 + 0.55 * vK) * step(0.02, vK);
      mvPosition.xyz += d3 / max(length(d3), 0.3) * w; vP = vec2(0.0); gl_Position = projectionMatrix * mvPosition;`, '', 'diffuseColor.rgb = mix(vec3(0.86, 0.42, 0.02), mix(vec3(1.0, 0.56, 0.02), vec3(1.0, 0.78, 0.22), uBeat), vK);');
    // its own edges, lit
    const lit = mat({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, 'lit', 'varying vec3 vN2; varying vec3 vV2;', `${STRENGTH} mat3 mi = mat3(modelViewMatrix) * mat3(instanceMatrix);
      #include <project_vertex>
      vN2 = mi * normal; vV2 = -mvPosition.xyz; vP = vec2(0.0);`, 'varying vec3 vN2; varying vec3 vV2;', 'float fr = 1.0 - abs(dot(normalize(vN2), normalize(vV2))); diffuseColor = vec4(mix(vec3(1.0, 0.58, 0.06), vec3(1.0, 0.86, 0.42), uBeat), (0.10 + 0.75 * fr * fr) * (0.75 + 0.25 * uBeat) * vK);');
    // the light round it: turned to you. Open in the middle (g of the instance's colour: how much of it the food fills. b: how far it may come in front of what it's on)
    const halo = mat({ transparent: true, depthWrite: false, premultipliedAlpha: true }, 'halo', 'varying float vHole; varying float vNear;', `${STRENGTH}
      #ifdef USE_INSTANCING_COLOR
      vHole = instanceColor.g; vNear = instanceColor.b;
      #else
      vHole = 0.3; vNear = 1.0;
      #endif
      vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); mvPosition.xy += position.xy * length(instanceMatrix[0].xyz); vP = position.xy * 2.0; 
      // (looking down at it on a table, the bottom half of its light would be under the table top: that half's drawn as if it lay on the top instead)
      float up = dot(normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), -normalize(mvPosition.xyz)), low = max(0.0, -position.y) * length(instanceMatrix[0].xyz), lift = (0.05 + min(0.45, low * sqrt(max(0.0, 1.0 - up * up)) / max(up, 0.12))) * vNear;
      gl_Position = projectionMatrix * mvPosition; { vec4 q = projectionMatrix * vec4(mvPosition.xyz * max(0.3, 1.0 - lift / max(length(mvPosition.xyz), 0.01)), 1.0); if (q.w > 0.02) gl_Position.z = q.z / q.w * gl_Position.w; }`, 'varying float vHole; varying float vNear;',
      `float r = length(vP), an = atan(vP.y, vP.x), o = clamp((r - vHole) / (1.0 - vHole), 0.0, 1.0), hole = smoothstep(vHole * 0.55, vHole * 1.05, r);
      float ray = pow(0.5 + 0.5 * cos(an * 7.0 + uT * 0.45), 4.0) * 0.6 + pow(0.5 + 0.5 * cos(an * 5.0 - uT * 0.3 + 1.3), 5.0) * 0.5; float f = 1.0 - o, wv = fract(uT * 0.42), rg = exp(-pow((o - wv * 0.95) * 13.0, 2.0)) * (1.0 - wv) * smoothstep(0.0, 0.12, wv); float a = hole * (1.4 * f * f + ray * 0.8 * f * (0.3 + o) + rg * 0.75 * vNear) * (0.88 + 0.12 * uBeat) * smoothstep(1.0, 0.84, r);
      diffuseColor = vec4(mix(vec3(1.0, 0.48, 0.0), vec3(1.0, 0.76, 0.20), clamp(f * f + ray * 0.25 + rg * 0.4, 0.0, 1.0)), clamp(a, 0.0, 0.96) * vK);`);
    // the shaft going up from it: always side on to you
    const shaft = mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide }, 'shaft', '', `${STRENGTH} vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0.0, position.y + 0.5, 0.0, 1.0); { vec4 a = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0), b = modelViewMatrix * instanceMatrix * vec4(0.0, 1.0, 0.0, 1.0); vec3 up = b.xyz - a.xyz, sd = cross(up, a.xyz); mvPosition.xyz += sd / max(length(sd), 1e-4) * position.x * length(instanceMatrix[0].xyz); }
      vP = vec2(position.x * 2.0, position.y + 0.5); ${NEARER('0.06')}`, '', `float x = 1.0 - vP.x * vP.x, y = 1.0 - vP.y; float a = x * x * (0.35 + 0.65 * x * x) * y * (0.8 + 0.1 * uBeat) * smoothstep(0.0, 0.05, vP.y); diffuseColor = vec4(mix(vec3(1.0, 0.56, 0.02), vec3(1.0, 0.80, 0.34), x * y), a * vK);`);
    this.rimN = many(box, rim, 1); this.rimF = many(box, rim, 1); this.litN = many(box, lit, 5); this.litF = many(box, lit, 5); this.halo = many(this.half, halo, 6); this.shaft = many(quad, shaft, 7);
    // a door to open: the frame round it, its light, and a slow sweep of light across it
    this.dU = { uSz: { value: new THREE.Vector2(1, 1) }, uFill: { value: 1 }, uE: { value: 0.1 } };
    const door = mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide }, 'door', '', `vK = 1.0; #include <project_vertex>
      vP = position.xy;`.replace('; #include', ';\n#include'), 'uniform vec2 uSz; uniform float uFill; uniform float uE;', `vec2 h = uSz * 0.5; vec2 p = vP * (uSz + uE * 2.0); vec2 qd = abs(p) - h; float sd = length(max(qd, 0.0)) + min(max(qd.x, qd.y), 0.0); float ln = 0.011;
      float line = 1.0 - smoothstep(ln, ln + 0.006, abs(sd)); float outg = sd > 0.0 ? pow(clamp(1.0 - sd / uE, 0.0, 1.0), 2.2) * 0.8 : exp(sd * 16.0) * 0.55; float sw = fract(uT * 0.22) * 1.6 - 0.3, at = (p.x / uSz.x + p.y / uSz.y) * 0.5 + 0.5; float swp = exp(-pow((at - sw) * 7.0, 2.0)) * 0.30 * step(sd, 0.0);
      float a = max(line * 0.98, outg * (0.82 + 0.18 * uBeat) + (sd < 0.0 ? (0.16 + 0.05 * uBeat + swp) * uFill : 0.0)); diffuseColor = vec4(mix(vec3(1.0, 0.56, 0.03), vec3(1.0, 0.82, 0.32), max(line, swp)), clamp(a, 0.0, 1.0) * opacity);`, this.dU);
    this.dm = door; this.door = new THREE.Mesh(quad, door); this.door.frustumCulled = false; this.door.renderOrder = 8; this.door.raycast = () => {}; this.door.position.y = -60; R.add(this.door); this.doorOf = null;
    this.all = [this.rimN, this.rimF, this.litN, this.litF, this.halo, this.shaft]; this.fade = new Map();      // (one of each, far under the house, till it starts: drawn with everything else while the house is got ready)
  }
  // list: every one of what she wants that's lying about ([item, is it behind a shut door]). main: the one the lights go to.
  // eye: where you're looking from. top: how high its shaft of light goes (over it)
  update(dt, list, main, eye, top = 1.1) {
    this.t += dt; U.uT.value = this.t; U.uBeat.value = 0.5 + 0.5 * Math.sin(this.t * 2.2);
    const N = this.n || (this.n = { rimN: 0, rimF: 0, halo: 0, shaft: 0 }); N.rimN = N.rimF = N.halo = N.shaft = 0; const F = this.fade; for (const [it, f] of F) if (f.seen !== this.t0) F.delete(it); this.t0 = this.t;
    for (let i = 0; i < list.length && i < MAX; i++) { const it = list[i], o = it.obj; if (it.dead || !o.parent || !o.visible) continue; let f = F.get(it); if (!f) F.set(it, f = { k: 0, h: 0, seen: 0 }); f.seen = this.t; const big = it === main ? 1 : 0.42;
      f.k += (big - f.k) * Math.min(1, dt * 6); f.h += ((it.nhShut ? 0 : 1) - f.h) * Math.min(1, dt * 7);      // (shut away: its door shines instead)
      const c = o.children[0]; if (!c) continue; o.updateWorldMatrix(true, false); _p.setFromMatrixPosition(o.matrixWorld); const d = _p.distanceTo(eye); let m = c, near = false; if (c.isLOD) { near = d < HI_NEAR; m = c.levels[near ? 0 : c.levels.length - 1].object; } if (!m.isMesh || !m.geometry || !m.geometry.attributes.normal) continue;
      m.updateWorldMatrix(true, false); const rim = near ? this.rimN : this.rimF, lit = near ? this.litN : this.litF, key = near ? 'rimN' : 'rimF';
      if (rim.geometry !== m.geometry) { if (N[key]) continue; rim.geometry = lit.geometry = m.geometry; } if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); if (it === main) U.uC.value.copy(m.geometry.boundingSphere.center);
      const n = N[key]++; rim.setMatrixAt(n, m.matrixWorld); lit.setMatrixAt(n, m.matrixWorld); _col.setRGB(f.k, 1, 1); rim.setColorAt(n, _col); lit.setColorAt(n, _col);
      // (the light round it: a hand's width or so close to, so it's not all over what's next to it; far more across a room)
      const r = Math.max(0.03, m.geometry.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis()), R = (r * 1.6 + (it.nhShelf ? 0.09 : clamp(0.05 + d * 0.115, 0.13, 0.85))) * (0.6 + 0.4 * f.k), k = f.k * f.h; if (k < 0.02) continue;
      _s.setScalar(R * 2); _p.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld); _m.compose(_p, _q.identity(), _s); this.halo.setMatrixAt(N.halo, _m); _col.setRGB(k, clamp(r * 0.92 / R, 0.08, 0.8), it.nhShelf ? 0.15 : it.nhWall ? 0 : 1);      // (on a shelf in a fridge or a cupboard: kept to itself. A wall between you: never through it)
      this.halo.setColorAt(N.halo++, _col);
      if (it === main && !it.nhShelf) { _s.set(clamp(r * 1.4 + d * 0.022, 0.11, 0.3) * 2, top, 1); _p.y += r * 0.4; _m.compose(_p, _q, _s); this.shaft.setMatrixAt(N.shaft, _m); _col.setRGB(k * clamp((d - 0.9) / 0.9, 0, 1), 1, 1); this.shaft.setColorAt(N.shaft++, _col); } }
    for (const [im, n] of [[this.rimN, N.rimN], [this.rimF, N.rimF], [this.litN, N.rimN], [this.litF, N.rimF], [this.halo, N.halo], [this.shaft, N.shaft]]) { im.count = n; im.visible = n > 0; if (n) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } }
  }
  // e: what's to be opened { c, box, out, d } (feednan.js Containers), or null. eye: where you're looking from
  atDoor(dt, e, eye) {
    const D = this.door; if (e && e !== this.doorOf && this.dk > 0.05) { this.dk = Math.max(0, this.dk - dt * 6); } else { if (e) this.doorOf = e; this.dk = clamp(this.dk + (e ? dt * 4 : -dt * 4), 0, 1); }
    const q = this.doorOf; D.visible = this.dk > 0.01 && !!q; if (!D.visible) return; const open = q.open ? q.open() : q.d.isOpen, b = q.box, ax = Math.abs(q.out.x) > 0.5, w = ax ? b.max.z - b.min.z : b.max.x - b.min.x, h = b.max.y - b.min.y, face = (ax ? b.max.x - b.min.x : b.max.z - b.min.z) / 2 + 0.012, U2 = this.dU;
    const side = eye && (eye.x - q.c.x) * q.out.x + (eye.z - q.c.z) * q.out.z < 0 && q.both ? -1 : 1;      // (a door you go through: on whichever side of it you are)
    const d = eye ? Math.hypot(eye.x - q.c.x, eye.z - q.c.z) : 2, E = clamp(0.05 + d * 0.022, 0.07, 0.24); U2.uSz.value.set(w + 0.02, h + 0.02); U2.uE.value = E; U2.uFill.value += ((open ? 0 : 1) - U2.uFill.value) * Math.min(1, dt * 6); this.dm.opacity = this.dk * (open ? 0.75 : 1);
    D.position.set((b.min.x + b.max.x) / 2 + q.out.x * face * side, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2 + q.out.z * face * side); D.rotation.y = Math.atan2(q.out.x * side, q.out.z * side); D.scale.set(w + 0.02 + E * 2, h + 0.02 + E * 2, 1);
  }
  // (between games: kept for the next one, so starting again builds nothing. The food's own shapes aren't ours to keep hold of)
  rest() { for (const o of this.all) { o.count = 0; o.visible = false; } this.door.visible = false; this.dk = 0; this.doorOf = null; this.fade.clear(); for (const o of [this.rimN, this.rimF, this.litN, this.litF]) o.geometry = this.box; }
}
