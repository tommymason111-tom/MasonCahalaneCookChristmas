// THE OUTLINE ON WHAT NAN WANTS (feednan.js), and only on that: nothing else in the house shines while she's hangry.
//   - the thing itself: a crisp gold line all the way round its shape (a touch thicker the further off you are, so it can be seen
//     from across the room), a soft gold edge just outside that, and its own edges just lit. Nothing round it, over it or in front
//     of it: in a fridge full of things it's plain which one it is
//   - the cupboard, drawer, fridge or shed it's shut away in: a thin gold line round the door
// Gold that's painted over what's behind it (not only added to it), so it shows on a white worktop in the sun as well as in a
// dark room. Nothing's lit by it and nothing changes its shader: a few small draws, made with the house and kept for the game.
import * as THREE from 'three';
import { HI_NEAR } from '../foods.js';

const MAX = 12, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _col = new THREE.Color(), clamp = THREE.MathUtils.clamp;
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

export class NanGlow {
  constructor(scene) {
    this.scene = scene; const R = this.root = new THREE.Group(); R.name = "Nan's glow"; scene.add(R); this.t = 0; this.on = 0; this.dk = 0; this.mats = [];
    const mat = (...a) => { const m = own(...a); this.mats.push(m); return m; };
    const many = (g, m, order) => { const im = new THREE.InstancedMesh(g, m, MAX); im.setColorAt(0, _col.set(0xffffff)); im.setMatrixAt(0, _m.makeTranslation(0, -60, 0)); im.count = 1; im.frustumCulled = false; im.renderOrder = order; im.raycast = () => {}; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.instanceColor.setUsage(THREE.DynamicDrawUsage); R.add(im); return im; };
    const box = new THREE.BoxGeometry(0.1, 0.1, 0.1), quad = new THREE.PlaneGeometry(1, 1); this.box = box;
    // its own shape a little bigger, seen from behind (so only the edge shows). at: how much bigger, at least and at most, for each metre you're off it
    const BIGGER = (per, least, most) => `${STRENGTH} mat3 mi = mat3(modelViewMatrix) * mat3(instanceMatrix); vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(transformed, 1.0);
      vec3 d1 = mi * normal, d2 = mi * (transformed - uC); d1 /= max(length(d1), 1e-5); d2 /= max(length(d2), 1e-5); vec3 d3 = d1 * 0.5 + d2 * 0.62; float w = clamp(-mvPosition.z * ${per}, ${least}, ${most}) * (0.4 + 0.6 * vK) * step(0.02, vK);
      vP = vec2(abs(dot(d1, normalize(mvPosition.xyz))), 0.0); mvPosition.xyz += d3 / max(length(d3), 0.3) * w; gl_Position = projectionMatrix * mvPosition;`;
    // the line
    const rim = mat({ side: THREE.BackSide }, 'rim', '', BIGGER('0.0052', '0.0032', '0.03'), '', 'diffuseColor.rgb = mix(vec3(0.80, 0.42, 0.03), mix(vec3(1.0, 0.60, 0.05), vec3(1.0, 0.72, 0.16), uBeat), vK);');
    // the soft edge outside it: gone by its own outer edge
    const soft = mat({ side: THREE.BackSide, transparent: true }, 'soft', '', BIGGER('0.0135', '0.009', '0.075'), '', 'diffuseColor = vec4(vec3(1.0, 0.66, 0.12), (0.06 + 0.40 * smoothstep(0.05, 0.75, vP.x)) * (0.8 + 0.2 * uBeat) * vK);');
    // its own edges, just lit
    const lit = mat({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, 'lit', 'varying vec3 vN2; varying vec3 vV2;', `${STRENGTH} mat3 mi = mat3(modelViewMatrix) * mat3(instanceMatrix);
      #include <project_vertex>
      vN2 = mi * normal; vV2 = -mvPosition.xyz; vP = vec2(0.0);`, 'varying vec3 vN2; varying vec3 vV2;', 'float fr = 1.0 - abs(dot(normalize(vN2), normalize(vV2))); diffuseColor = vec4(1.0, 0.76, 0.26, 0.55 * fr * fr * fr * (0.75 + 0.25 * uBeat) * vK);');
    this.rimN = many(box, rim, 1); this.rimF = many(box, rim, 1); this.softN = many(box, soft, 4); this.softF = many(box, soft, 4); this.litN = many(box, lit, 5); this.litF = many(box, lit, 5);
    // a door to open: a thin line round it
    this.dU = { uSz: { value: new THREE.Vector2(1, 1) }, uE: { value: 0.1 } };
    const door = mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide }, 'door', '', `vK = 1.0; #include <project_vertex>
      vP = position.xy;`.replace('; #include', ';\n#include'), 'uniform vec2 uSz; uniform float uE;', `vec2 h = uSz * 0.5; vec2 p = vP * (uSz + uE * 2.0); vec2 qd = abs(p) - h; float sd = length(max(qd, 0.0)) + min(max(qd.x, qd.y), 0.0); float ln = 0.005;
      float line = 1.0 - smoothstep(ln, ln + 0.005, abs(sd)); float outg = sd > 0.0 ? pow(clamp(1.0 - sd / uE, 0.0, 1.0), 2.4) * 0.42 : exp(sd * 38.0) * 0.30;
      float a = max(line * 0.95, outg * (0.8 + 0.2 * uBeat)); diffuseColor = vec4(mix(vec3(1.0, 0.60, 0.06), vec3(1.0, 0.74, 0.20), line), clamp(a, 0.0, 1.0) * opacity);`, this.dU);
    this.dm = door; this.door = new THREE.Mesh(quad, door); this.door.frustumCulled = false; this.door.renderOrder = 8; this.door.raycast = () => {}; this.door.position.y = -60; R.add(this.door); this.doorOf = null;
    this.all = [this.rimN, this.rimF, this.softN, this.softF, this.litN, this.litF]; this.fade = new Map();      // (one of each, far under the house, till it starts: drawn with everything else while the house is got ready)
  }
  // list: every one of what she wants that's lying about. main: the one the lights go to. eye: where you're looking from
  // (the main one has the lot. Any others: a thinner line, and none at all beside it or shut away, so only one ever stands out)
  update(dt, list, main, eye) {
    this.t += dt; U.uT.value = this.t; U.uBeat.value = 0.5 + 0.5 * Math.sin(this.t * 2.2);
    let nN = 0, nF = 0; const F = this.fade; for (const [it, f] of F) if (f.seen !== this.t0) F.delete(it); this.t0 = this.t;
    for (let i = 0; i < list.length && i < MAX; i++) { const it = list[i], o = it.obj; if (it.dead || !o.parent || !o.visible) continue; let f = F.get(it); if (!f) F.set(it, f = { k: 0, s: 0, seen: 0 }); f.seen = this.t; const big = it === main, up = Math.min(1, dt * 6);
      f.k += ((big ? 1 : it.nhShelf || (main && main.pos.distanceTo(it.pos) < 0.9) ? 0 : 0.3) - f.k) * up; f.s += ((big ? 1 : 0) - f.s) * up; if (f.k < 0.03) continue;
      const c = o.children[0]; if (!c) continue; o.updateWorldMatrix(true, false); _p.setFromMatrixPosition(o.matrixWorld); const d = _p.distanceTo(eye); let m = c, near = false; if (c.isLOD) { near = d < HI_NEAR; m = c.levels[near ? 0 : c.levels.length - 1].object; } if (!m.isMesh || !m.geometry || !m.geometry.attributes.normal) continue;
      m.updateWorldMatrix(true, false); const rim = near ? this.rimN : this.rimF, soft = near ? this.softN : this.softF, lit = near ? this.litN : this.litF;
      if (rim.geometry !== m.geometry) { if (near ? nN : nF) continue; rim.geometry = soft.geometry = lit.geometry = m.geometry; } if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); if (big) U.uC.value.copy(m.geometry.boundingSphere.center);
      const n = near ? nN++ : nF++; for (const im of [rim, soft, lit]) { im.setMatrixAt(n, m.matrixWorld); im.setColorAt(n, _col.setRGB(im === rim ? f.k : f.s, 1, 1)); } }
    for (const im of this.all) { const n = im === this.rimN || im === this.softN || im === this.litN ? nN : nF; im.count = n; im.visible = n > 0; if (n) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } }
  }
  // e: what's to be opened { c, box, out, d } (feednan.js Containers), or null. eye: where you're looking from
  atDoor(dt, e, eye) {
    const D = this.door; if (e && e !== this.doorOf && this.dk > 0.05) { this.dk = Math.max(0, this.dk - dt * 6); } else { if (e) this.doorOf = e; const o = e && (e.open ? e.open() : e.d.isOpen); this.dk = clamp(this.dk + (e && !o ? dt * 4 : -dt * 4), 0, 1); }      // (open: it's what's inside that's got the gold line)
    const q = this.doorOf; D.visible = this.dk > 0.01 && !!q; if (!D.visible) return; const b = q.box, ax = Math.abs(q.out.x) > 0.5, w = ax ? b.max.z - b.min.z : b.max.x - b.min.x, h = b.max.y - b.min.y, face = (ax ? b.max.x - b.min.x : b.max.z - b.min.z) / 2 + 0.012, U2 = this.dU;
    const side = eye && (eye.x - q.c.x) * q.out.x + (eye.z - q.c.z) * q.out.z < 0 && q.both ? -1 : 1;      // (a door you go through: on whichever side of it you are)
    const d = eye ? Math.hypot(eye.x - q.c.x, eye.z - q.c.z) : 2, E = clamp(0.02 + d * 0.008, 0.03, 0.07); U2.uSz.value.set(w + 0.02, h + 0.02); U2.uE.value = E; this.dm.opacity = this.dk;
    D.position.set((b.min.x + b.max.x) / 2 + q.out.x * face * side, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2 + q.out.z * face * side); D.rotation.y = Math.atan2(q.out.x * side, q.out.z * side); D.scale.set(w + 0.02 + E * 2, h + 0.02 + E * 2, 1);
  }
  // (between games: kept for the next one, so starting again builds nothing. The food's own shapes aren't ours to keep hold of)
  rest() { for (const o of this.all) { o.count = 0; o.visible = false; } this.door.visible = false; this.dk = 0; this.doorOf = null; this.fade.clear(); for (const o of this.all) o.geometry = this.box; }
}
