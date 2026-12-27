// KAREN'S SHINY FLOOR. A mop's stood in the kitchen with a bucket of suds. Pick it up and it goes where you point it (or where you look, on a screen);
// wherever it's been the floor's wet, and once most of the kitchen's done the whole of it GLEAMS. Then everybody who walks in slides across it with their
// arms going round, sits down with a bump, slides a bit further and gets up laughing: nobody's hurt. (Michael never goes over: years of icy doorsteps. Nan
// doesn't slip at all: she stops at the edge and has something kind to say.) On a screen you slide a bit yourself; never in the headset. After a minute and
// a quarter it's dried, and it's a floor. Free Roam only: in Nan's Hangry the kitchen's where you're working.
//
// The shine's one sheet a few millimetres over the floor, drawn only while it's wet: how wet each bit of it is goes in its corners, and what it reflects is
// the kitchen itself, looked round once when you first pick the mop up, and worked out from where your eye is, each eye its own. The twinkles are in the same drawing.
import * as THREE from 'three';
import { part, merge, cyl, sph, vcPhong } from '../../geo.js';
import { EXTRA_GEO } from '../../foods.js';
import { step } from '../../pace.js'; import { borrow } from '../../sunview.js';

const V3 = THREE.Vector3, _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _h = new V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => { let i = (Math.random() * a.length) | 0; if (a.length > 1 && i === a.last) i = (i + 1) % a.length; a.last = i; return a[i]; };      // (never the same line twice running)
const CELL = 0.15, WIDE = 0.44, ENOUGH = 0.56, LASTS = 75, STARS = 26, ROOM = 1.25, ARMS = [['uArmL', 'lArmL', 1, 0], ['uArmR', 'lArmR', -1, 2.4]];
// where it's stood: the mop in its bucket, its pole leant back on the wall. x, z: the bucket's middle, yaw: the way it faces, out from the wall 18 cm behind it
// (Sandy Bay: between the fridge and the way through to the lounge. Tewkes Road: the corner by the living-room doorway, under the hangry-o-meter)
const PLACE = { sandybay: { x: 3.825, z: -1.12, yaw: -Math.PI / 2 + 0.35 }, tewkes: { x: -1.555, z: -6.64, yaw: -Math.PI / 2 } };
// getting up again. Nobody's hurt, and everybody's got something to say about it
const UP = { tommy: ["I'm fine! Nobody saw that, did they?", 'Ten out of ten for the landing!'], charli: ["I'm alright! Did anybody film that?", 'Do that again! No, really!'], karen: ["That's how you know it's CLEAN!", "I'm alright! Look at that shine, though!"],
  paul: ['Better than Alton Towers, and it was FREE!', "I'm alright! That's a good mop, that."], lisa: ["Clean-up on aisle three! It's me!", "I'm alright! Bottom's a bit damp."], sophie: ['The girls are going to LOVE that one!', "I'm alright! That was sort of graceful?"],
  jimmy: ["It's a long way down from up here!", 'Again! AGAIN!'], _: ["I'm alright!", 'Whoops-a-daisy! No harm done.'] };
const WHOA = ['Whoa... whoa... WHOOOA!', 'Woooah!', "I'm going! I'm GOING!", 'Who mopped THIS?!', "It's like an ICE RINK!", 'Aaaah! My FEET!'], SAVED = ['Ooh! ...Saved it!', 'Whoa! Nearly went, there.', 'And THAT is what you call balance!'];
const STEADY = ['All those icy doorsteps, me. Never dropped a letter!', 'Ha! You never lose it.'];
const NAN = ["Ooh, look at that shine! I'll go round, darling.", "Isn't that lovely? I could do my lipstick in it! I'll leave it to dry.", "Somebody's worked hard on that. Well done, sweetheart!"], ARM = ['Mind yourself, Nan. Come round this way.', 'Hang on, Nan, take my arm!'];
const KIND = ['Oh, my love! Up you get, darling.', 'Oh, bless you! Are you alright, sweetheart?', 'Careful, darling! Have you hurt yourself?', 'Oh! Give me your hand, love.'];

const VERT = `attribute float wet; attribute vec3 star; varying float vW; varying vec3 vP, vS; uniform float uT, uOn;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vS = star; vW = wet; vP = w.xyz; vec4 v = viewMatrix * w;
  if (star.z > 0.) { float t = fract(uT * (.35 + .25 * fract(star.z * 7.7)) + star.z * 5.3), k = t < .42 ? sin(t / .42 * 3.1416) : 0.; k *= uOn * step(.3, wet); v.xy += star.xy * (.035 + .06 * fract(star.z * 13.7)) * k; v.z += .03 * k; if (k < .02) v = vec4(0., 0., 1e3, 1.); }
  gl_Position = projectionMatrix * v; }`;
// (what it reflects is the kitchen itself, looked round once from the middle of it (look()) and drawn as the screen is: so it's put on as it comes, not toned a second time)
const FRAG = `precision highp float; varying float vW; varying vec3 vP, vS; uniform float uT, uOn, uFade, uGot; uniform vec3 uB0, uB1, uP; uniform vec4 uA[6]; uniform float uH[6]; uniform samplerCube uE;
void main() {
  vec3 c; float a, k;
  if (vS.z > 0.) { vec2 q = abs(vS.xy); float s = pow(q.x, .5) + pow(q.y, .5); a = smoothstep(1., .55, s) + .5 * smoothstep(.5, .0, length(vS.xy)); c = vec3(1., 1., .94); a = min(a, 1.) * uFade; k = a * .6; }
  else {
    float w = smoothstep(.12, .62, vW) * uFade; if (w < .004) discard;
    vec3 V = normalize(cameraPosition - vP); float up = clamp(V.y, 0., 1.), f = (1. - up) * (1. - up);
    // (never dead flat: it's wet)
    vec2 n = vec2(sin(vP.x * 9. + sin(vP.z * 5.) * 1.7), sin(vP.z * 8. + sin(vP.x * 6.) * 1.9)) * mix(.016, .005, uOn);
    vec3 R = normalize(vec3(-V.x + n.x, max(V.y, .02), -V.z + n.y));
    // where on the walls or the ceiling it's looking, and that seen from where the picture of the room was taken
    vec3 T = (mix(uB0, uB1, step(vec3(0.), R)) - vP) / (abs(R) + 1e-4) * sign(R + 1e-6); float t = min(T.x, min(T.y, T.z));
    // (or on the island, the units, the fridge: whichever's in the way first)
    vec2 rz = 1. / (R.xz + vec2(1e-4)); for (int i = 0; i < 6; i++) { vec2 p = (uA[i].xy - vP.xz) * rz, q = (uA[i].zw - vP.xz) * rz, lo = min(p, q), hi = max(p, q); float n = max(lo.x, lo.y); if (n > 0. && n < min(hi.x, hi.y) && n < t && vP.y + R.y * n < uH[i]) t = n; }
    vec3 h = vP + R * t;
    c = mix(vec3(.42, .39, .35), vec3(.72, .70, .66), smoothstep(.0, .75, (h.y - uB0.y) / (uB1.y - uB0.y)));
    if (uGot > 0.) { vec3 e = pow(textureCube(uE, h - uP, mix(1.6, .35, uOn)).rgb, vec3(2.2)); e *= 1. + 1.1 * smoothstep(.72, 1., max(e.r, max(e.g, e.b))); c = mix(c, e, uGot); }
    float s = vP.x * .8 + vP.z * .6 - (mod(uT * 2.6, 17.) - 8.5) - dot(uB0 + uB1, vec3(.4, 0., .3)); a = w * mix(.10 + .42 * f, .24 + .66 * f, uOn); c += vec3(.9) * exp(-s * s * 9.) * uOn; k = min(1., a + w * mix(.18, .15, uOn)); }
  gl_FragColor = vec4(min(c, vec3(1.)), 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, k); }`;

export default class Shiny {
  constructor(E) { this.E = E; this.g = E.g; this.on = false; this.held = false; this.F = new V3(); this.last = new V3(); this.haveF = false; this.gx = 0; this.gz = 0; this.px = this.pz = 0; this.slips = []; this.cool = new Map(); this.t = 0; this.dry(); this.live = false; this.face = 0; this.kindT = 0; }
  dry() { this.done = 0; this.damp = false; this.since = 0; this.cheer = 0; this.fill = 0; this.aimT = 0; this.falls = 0; }
  get K() { return this.g.room.zones && this.g.room.zones.kitchen; }

  // ---------------------------------------------------------------- the mop, the bucket and the shine, made ready
  async load() {
    const g = this.g, room = g.room, L = this.E.o.loose, at = PLACE[room.placeId || 'sandybay'], z = this.K; if (g.modeId !== 'roam' || !L || !at || !z || !room.nav) return;
    const mop = new THREE.Mesh(EXTRA_GEO.fvmop ? EXTRA_GEO.fvmop() : merge([part(cyl(0.0125, 0.0125, 1.2, 12), 0x2f7fc4, [0, 0.68, 0]), part(cyl(0.09, 0.12, 0.07, 18), 0xf4f1e8, [0, 0.04, 0])]), vcPhong); await step(); const pail = new THREE.Mesh(bucket(), vcPhong); await step(); if (this.E.dead) return; const fl = (x, y) => this.floor(x, y);
    const y = fl(at.x, at.z), lean = 0.131; mop.position.set(at.x, y + 0.125, at.z); mop.quaternion.setFromAxisAngle(Y, at.yaw).multiply(_q.setFromAxisAngle(X, -lean)); pail.position.set(at.x, y + 0.002, at.z); pail.rotation.y = at.yaw + 0.5;
    for (const m of [mop, pail]) { m.castShadow = m.receiveShadow = true; g.scene.add(m); } mop.name = 'Mop'; pail.name = 'Bucket of suds';
    room.loose.push({ mesh: mop, kind: 'object', name: 'Mop', mass: 0.6 }, { mesh: pail, kind: 'object', name: 'Bucket of suds', mass: 0.9 }); L.refresh();      // (a piece of it to a picture)
    this.things = [mop, pail].map(m => { const e = L.list.find(o => o.mesh === m); return e && { e, p: m.position.clone(), q: m.quaternion.clone(), up: m.position.y - y }; }).filter(Boolean); const e = this.e = this.things[0] && this.things[0].e; if (!e || !e.shape) return;
    e.restQ = new THREE.Quaternion().setFromAxisAngle(X, 1.5); e.scrub = (ask) => this.scrub(ask); this.grip = e.shape.centre.clone(); this.grip.y += e.shape.size.y * 0.12;      // (put down, it lies on the floor; and how far up the pole your hand goes: grips.js)
    await step(); if (this.E.dead) return; this.sheet(z); await this.E.ready(this.mesh); this.live = true;
  }
  floor(x, z) { const r = this.g.room; return r.floorUnder ? r.floorUnder(x, z) : r.floorAt ? r.floorAt(x, z) || 0 : 0; }
  // the sheet over the floor: its corners, and the twinkles on the end. Which bits of it are floor is found out the first time the mop's picked up (survey)
  sheet(z) {
    const nx = this.nx = Math.ceil((z.x1 - z.x0) / CELL) + 1, nz = this.nz = Math.ceil((z.z1 - z.z0) / CELL) + 1, n = this.n = nx * nz, all = n + STARS * 4, pos = new Float32Array(all * 3), star = new Float32Array(all * 3), wet = this.wet = new Float32Array(all), sx = (z.x1 - z.x0) / (nx - 1), sz = (z.z1 - z.z0) / (nz - 1), y = this.floor((z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2);
    this.sx = sx; this.sz = sz; for (let j = 0, i = 0; j < nz; j++) for (let k = 0; k < nx; k++, i++) { pos[i * 3] = z.x0 + k * sx; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z.z0 + j * sz; }
    const ix = new Uint16Array((nx - 1) * (nz - 1) * 6 + STARS * 6), G = this.geo = new THREE.BufferGeometry(); this.ok = new Uint8Array(n); this.cnt = new Uint8Array(n); this.cap = new Float32Array(n).fill(1); this.base = y;
    G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('star', new THREE.BufferAttribute(star, 3)); const w = this.wA = new THREE.BufferAttribute(wet, 1); w.setUsage(THREE.DynamicDrawUsage); G.setAttribute('wet', w); G.setIndex(new THREE.BufferAttribute(ix, 1)); G.setDrawRange(0, 3);
    G.boundingSphere = new THREE.Sphere(new V3((z.x0 + z.x1) / 2, y, (z.z0 + z.z1) / 2), Math.hypot(z.x1 - z.x0, z.z1 - z.z0) / 2 + 0.2);
    const top = y + 2.45, m = this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uT: { value: 0 }, uOn: { value: 0 }, uFade: { value: 1 }, uB0: { value: new V3(z.x0, y, z.z0) }, uB1: { value: new V3(z.x1, top, z.z1) }, uP: { value: new V3() }, uA: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -1, -1)) }, uH: { value: new Array(6).fill(0) }, uE: { value: null }, uGot: { value: 0 } } });
    const M = this.mesh = new THREE.Mesh(G, m); M.name = 'shiny floor'; M.renderOrder = 1; M.visible = false; M.matrixAutoUpdate = false; this.g.scene.add(M); this.look = 0;
  }
  // which bits are bare floor (not a mat, not a step), and which of those you could walk on: a few at a time
  survey() {
    const n = this.n, P = this.geo.attributes.position, nv = this.g.room.nav; if (!this.look) { const H = new Map(), z = this.K; for (let i = 0; i < 60; i++) { const h = Math.round(this.floor(rnd(z.x0 + 0.4, z.x1 - 0.4), rnd(z.z0 + 0.4, z.z1 - 0.4)) * 200) / 200; H.set(h, (H.get(h) || 0) + 1); } let b = 0; for (const [h, c] of H) if (c > b) { b = c; this.base = h; } this.total = 0; }
    for (const end = Math.min(n, this.look + 90); this.look < end; this.look++) { const i = this.look, x = P.getX(i), z = P.getZ(i), h = this.floor(x, z), k = nv.idx(x, z), good = Math.abs(h - this.base) < 0.012; this.ok[i] = good ? 1 : 0; if (good && k >= 0 && nv.free[k]) { this.cnt[i] = 1; this.total++; } P.setY(i, (good ? h : this.base) + 0.004); }
    if (this.look < n) return false; P.needsUpdate = true;
    // (it stops short, softly, where the floor carries on into the next room)
    const I = this.geo.index, A = I.array, nx = this.nx, nz = this.nz, walls = this.g.room.blockers || [], wall = (x, z) => walls.some(b => !b.soft && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1); let o = 0;
    for (let i = 0; i < n; i++) { const a = i % nx, b = (i / nx) | 0, sx = a === 0 ? -1 : a === nx - 1 ? 1 : 0, sz = b === 0 ? -1 : b === nz - 1 ? 1 : 0; if (!sx && !sz || !this.ok[i]) continue; const x = P.getX(i), z = P.getZ(i); if (wall(x + sx * 0.14, z + sz * 0.14) || sx && wall(x + sx * 0.14, z) || sz && wall(x, z + sz * 0.14)) continue; for (const [d, c] of [[0, 0], [1, 0.4], [2, 0.75]]) { const q = i - sx * d - sz * d * nx; this.cap[q] = Math.min(this.cap[q], c); if (c < 0.5 && this.cnt[q]) { this.cnt[q] = 0; this.total--; } } }
    for (let j = 0; j < this.nz - 1; j++) for (let k = 0; k < nx - 1; k++) { const a = j * nx + k; if (!(this.ok[a] || this.ok[a + 1] || this.ok[a + nx] || this.ok[a + nx + 1])) continue; A[o++] = a; A[o++] = a + nx; A[o++] = a + 1; A[o++] = a + 1; A[o++] = a + nx; A[o++] = a + nx + 1; }
    for (let s = 0; s < STARS; s++) { const a = n + s * 4; A[o++] = a; A[o++] = a + 1; A[o++] = a + 2; A[o++] = a; A[o++] = a + 2; A[o++] = a + 3; } I.needsUpdate = true; this.geo.setDrawRange(0, o); this.known = true; return true;
  }
  // what it'll reflect: the kitchen, from the middle of it, one side at a time with a few pictures between (as the oven's glass does: details_25b.js). Nobody's in it, or they'd be stood there for ever
  round() {
    if ((this.faceT = (this.faceT || 0) - 1) > 0) return; const g = this.g, r = g.renderer, K = this.K, nv = g.room.nav, S = r.shadowMap; this.faceT = this.g.player.flatMode ? 7 : 12;
    if (!this.cube) { const c = nv.center(nv.nearestFree((K.x0 + K.x1) / 2, (K.z0 + K.z1) / 2)), rt = this.cube = new THREE.WebGLCubeRenderTarget(256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, colorSpace: THREE.SRGBColorSpace }); rt.isXRRenderTarget = true; const cc = this.eye = new THREE.CubeCamera(0.05, 30, rt); cc.position.set(c.x, this.base + 1.2, c.y); this.mat.uniforms.uP.value.copy(cc.position);
      // (the big things stood on the floor, for what's seen in it)
      const big = (g.room.blockers || []).filter(b => !b.soft && !(b.y0 > 0.4) && b.x1 > K.x0 && b.x0 < K.x1 && b.z1 > K.z0 && b.z0 < K.z1 && (b.y1 ?? 3) - this.base > 0.6 && (b.x1 - b.x0) * (b.z1 - b.z0) > 0.3).sort((a, b) => (b.x1 - b.x0) * (b.z1 - b.z0) - (a.x1 - a.x0) * (a.z1 - a.z0)).slice(0, 6); big.forEach((b, i) => { this.mat.uniforms.uA.value[i].set(b.x0, b.z0, b.x1, b.z1); this.mat.uniforms.uH.value[i] = b.y1 ?? 3; }); }
    const cc = this.eye, rt = this.cube, gone = [this.mesh, this.e.mesh, g.player.rig, ...g.cast.map(c => c.rag.mesh), ...g.scene.children.filter(o => o.isSprite)].filter(o => o && o.visible), was = { rt: r.getRenderTarget(), face: r.getActiveCubeFace(), mip: r.getActiveMipmapLevel(), xr: r.xr.enabled, shade: S.render, clear: r.autoClear };
    if (cc.coordinateSystem !== r.coordinateSystem) { cc.coordinateSystem = r.coordinateSystem; cc.updateCoordinateSystem(); } cc.updateMatrixWorld(true); for (const o of gone) o.visible = false;
    try { r.xr.enabled = false; S.render = borrow(); r.autoClear = true; rt.texture.generateMipmaps = this.face === 5; r.setRenderTarget(rt, this.face, 0); r.render(g.scene, cc.children[this.face]); } catch (e) { console.warn('shiny', e); this.face = 9; } finally { rt.texture.generateMipmaps = true; for (const o of gone) o.visible = true; S.render = was.shade; r.autoClear = was.clear; r.setRenderTarget(was.rt, was.face, was.mip); r.xr.enabled = was.xr; }
    if (++this.face === 6) this.mat.uniforms.uE.value = rt.texture;
  }
  at(x, z) { const K = this.K, i = Math.round((x - K.x0) / this.sx), j = Math.round((z - K.z0) / this.sz); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  slippy(x, z) { if (!this.on || !this.known) return false; const i = this.at(x, z); return i >= 0 && !!this.ok[i] && this.wet[i] > 0.5; }

  // ---------------------------------------------------------------- every picture
  update(dt) {
    if (!this.live) return; const L = this.E.o.loose, e = this.e, held = L.held === e || !!e.heldBy; this.t += dt;
    if (held) this.mop(dt, e.heldBy); else if (this.held) { this.held = false; this.haveF = false; const m = e.mesh; if (m.scale.y !== 1) { m.scale.y = 1; m.updateMatrixWorld(true); } }
    if (!this.on && !this.damp) return; const U = this.mat.uniforms; U.uT.value += dt; if (this.face === 6 && U.uGot.value < 1) U.uGot.value = Math.min(1, U.uGot.value + dt * 1.5);
    if (this.on) { if (this.fill > 0) this.spread(dt); if (U.uOn.value < 1 && this.E.left(this) > 9) U.uOn.value = Math.min(1, U.uOn.value + dt * 1.4); this.folk(dt); this.you(dt); }
    else if ((this.since += dt) > 30) { U.uFade.value = Math.max(0, 1 - (this.since - 30) / 6); if (this.since > 36) this.wipe(); }      // (left half done: it dries)
    for (let i = this.slips.length - 1; i >= 0; i--) this.after(this.slips[i], dt, i);
  }

  // ---------------------------------------------------------------- mopping
  // (its head on the floor where the controller, or the middle of the screen, points; the pole up through your hand: as she hands it you in Nan's Hangry, favours.js)
  mop(dt, h) {
    const e = this.e, o = e.mesh, p = this.g.player, flat = !h; if (!this.held) { this.held = true; this.haveF = false; this.ready = 0.45; if (!this.told) { this.told = true; this.E.tell('🧽', 'A mop!', 'Go over the kitchen floor with it till it gleams', 4.5); } } this.ready -= dt; if (!this.known) this.survey(); else if (this.face < 6) this.round();
    if (flat) { p.camera.getWorldPosition(_a); p.camera.getWorldDirection(_b); } else { h.ctrl.getWorldPosition(_a); _b.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)); }
    _h.copy(this.grip).applyQuaternion(o.quaternion).add(o.position);      // (your hand, round the pole)
    const fl = this.floor(this.haveF ? this.F.x : _a.x, this.haveF ? this.F.z : _a.z), l = Math.hypot(_b.x, _b.z) || 1; let d = _b.y < -0.05 ? (fl - _a.y) / _b.y * l : 9; this.down = d < 2.3; d = clamp(d, flat ? 0.75 : 0.22, flat ? 1.6 : 1.25);
    // (not in through the cupboards: as far as there's floor)
    for (let k = 0; k < 7 && d > 0.3 && this.shut(_a.x + _b.x / l * d, _a.z + _b.z / l * d); k++) d *= 0.86;
    _c.set(_a.x + _b.x / l * d, 0, _a.z + _b.z / l * d); if (this.aimT > 0) { this.aimT -= dt; const w = Math.sin(this.t * 17) * 0.24; _c.x += _b.z / l * w; _c.z -= _b.x / l * w; } _c.y = this.floor(_c.x, _c.z) + 0.004;
    if (!this.haveF) { this.F.copy(_c); this.last.copy(_c); this.haveF = true; } else this.F.lerp(_c, 1 - Math.exp(-dt * (flat ? 20 : 45)));
    _d.subVectors(_h, this.F); const len = _d.length() || 1; o.position.copy(this.F); o.quaternion.setFromUnitVectors(Y, _d.divideScalar(len)); o.scale.y = clamp(len / this.grip.y, 0.8, 1.6); o.updateMatrixWorld(true);
    const mv = Math.hypot(this.F.x - this.last.x, this.F.z - this.last.z); this.last.copy(this.F); if (this.ready > 0 || mv < 0.002 || mv > 0.8 || !this.known || this.E.calm) return;
    if (this.wetHere(this.F.x, this.F.z, dt) && (this.sT = (this.sT || 0) - dt) <= 0) { this.sT = 0.26; this.g.sfx('mop', this.F, 0.45); if (h && h.pulse) h.pulse(0.22, 28); }
  }
  shut(x, z) { const K = this.K; if (x < K.x0 || x > K.x1 || z < K.z0 || z > K.z1) return false; if (!this.walls) this.walls = (this.g.room.blockers || []).filter(b => !b.soft && b.x1 > K.x0 && b.x0 < K.x1 && b.z1 > K.z0 && b.z0 < K.z1 && (b.y1 ?? 1) > 0.5 && !(b.y0 > 0.4)); for (const b of this.walls) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true; return false; }
  // the button (THROW) while you're looking down at the kitchen floor: a good scrub, side to side. ask: would it?
  scrub(ask) { const i = this.known && !this.on && this.down && this.haveF ? this.at(this.F.x, this.F.z) : -1; if (i < 0 || !this.ok[i]) return false; if (!ask) this.aimT = 0.7; return true; }
  // wet round there. true: there was some to do
  wetHere(x, z, dt) {
    const K = this.K, nx = this.nx, W = this.wet, i0 = Math.max(0, Math.ceil((x - WIDE - K.x0) / this.sx)), i1 = Math.min(nx - 1, Math.floor((x + WIDE - K.x0) / this.sx)), j0 = Math.max(0, Math.ceil((z - WIDE - K.z0) / this.sz)), j1 = Math.min(this.nz - 1, Math.floor((z + WIDE - K.z0) / this.sz)); if (i0 > i1 || j0 > j1) return false; let any = false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const n = j * nx + i; if (!this.ok[n]) continue; const d = Math.hypot(K.x0 + i * this.sx - x, K.z0 + j * this.sz - z) / WIDE, to = d >= 1 ? 0 : Math.min(this.cap[n], (1 - d) * 2.2), was = W[n]; if (to <= was) continue; const v = W[n] = Math.min(to, was + dt * 7); if (v > was + 0.01) any = true; if (was <= 0.5 && v > 0.5 && this.cnt[n]) this.done++; }
    if (any) { this.wA.addUpdateRange(j0 * nx, (j1 - j0 + 1) * nx); this.wA.needsUpdate = true; if (!this.on) { this.since = 0; this.damp = true; const U = this.mat.uniforms; U.uFade.value = 1; this.mesh.visible = true; const k = this.done / this.total; if (k > ENOUGH) this.gleam(); else if (k > 0.27 && !this.cheer) { this.cheer = 1; this.speak('karen', "Ooh, you're doing a LOVELY job on that floor!", 4); } } }
    return any;
  }
  speak(id, text, pri = 3) { const c = this.g.who(id); if (!c || c.down || !c.rag.mesh) return false; return c.headPos(_a).distanceTo(this.g.player.head) < 12 && c.say(text, pri); }

  // ---------------------------------------------------------------- it GLEAMS
  gleam() {
    this.on = true; this.damp = false; this.fill = 0.01; this.sendT = 2.2; this.nanT = 0; const K = this.K, S = this.geo.attributes.star, P = this.geo.attributes.position, n = this.n; let tries = 0;
    for (let s = 0; s < STARS; s++) { let i; do i = (Math.random() * n) | 0; while (!this.cnt[i] && ++tries < 4000); const id = 0.03 + s / STARS * 0.95; for (let c = 0; c < 4; c++) { const v = n + s * 4 + c; P.setXYZ(v, P.getX(i), this.base + 0.03, P.getZ(i)); S.setXYZ(v, c === 1 || c === 2 ? 1 : -1, c > 1 ? 1 : -1, id); this.wet[v] = 0; } } P.needsUpdate = S.needsUpdate = true;
    this.g.sfx('ding', this.F, 0.7); this.fx = this.F.x; this.fz = this.F.z; void K;
    this.E.run(this, LASTS, { icon: '✨', title: 'You could eat your dinner off that!', line: "Mind how you go, though: it's SLIPPY", over: "The kitchen floor's drying", fade: 8 });
    if (!this.speak('karen', 'Look at that SHINE! You could eat your dinner off it!', 5)) this.speak('joan', "Oh, that's gleaming! You ARE good, darling.", 5);
  }
  // (out from where you finished, over the rest of it)
  spread(dt) { this.fill += dt * 5; const r = this.fill, P = this.geo.attributes.position, W = this.wet; for (let i = 0; i < W.length; i++) { if (i < this.n && !this.ok[i]) continue; const d = r - Math.hypot(P.getX(i) - this.fx, P.getZ(i) - this.fz); const top = i < this.n ? this.cap[i] : 1; if (d > 0 && W[i] < top) W[i] = Math.min(top, Math.max(W[i], d * 1.4)); } this.wA.clearUpdateRanges(); this.wA.needsUpdate = true; if (r > 14) this.fill = 0; }
  fading(k) { this.mat.uniforms.uOn.value = Math.min(this.mat.uniforms.uOn.value, ease(k * 1.3)); this.mat.uniforms.uFade.value = ease(k * 1.6); this.drying = k < 0.5; }

  // ---------------------------------------------------------------- who's on it
  folk(dt) {
    if ((this.fT = (this.fT || 0) - dt) > 0 || this.drying) return; this.fT = 0.08; const g = this.g, td = g.teddy;
    for (const c of g.cast) { if (c.state !== 'walk' || c.seated || c.glide || c.rag.mode !== 'anim' || !c.rag.mesh || !(c.curSp > 0.35)) continue; const p = c.rag.root, m = c.rag.moveVel, l = Math.hypot(m.x, m.z); if (l < 0.3) continue; const dx = m.x / l, dz = m.z / l;
      if (c.id === 'joan') { if (this.t > this.nanT && !this.slippy(p.x, p.z) && this.slippy(p.x + dx * 0.55, p.z + dz * 0.55)) this.nan(c); continue; }
      if (c.slip || !this.slippy(p.x, p.z) || (this.cool.get(c) || 0) > this.t || (td && (td.carriedBy === c || td.claimed && td.claimed.c === c))) continue; this.slip(c, dx, dz, l); }
    // (and somebody comes to see what all the fuss is about)
    if ((this.sendT -= 0.08) <= 0 && !this.E.calm) { this.sendT = rnd(4.5, 7); this.send(); }
  }
  // Nan stops at the edge, says something kind, and goes round
  nan(c) {
    this.nanT = this.t + 25; const L = this.g.life; c.path = null; c.walkGoal = null; c.trip = null; c.moveTarget.set(c.rag.root.x, c.rag.root.z); c.state = 'idle'; c.stateT = 0; c.curSp = 0; c.nextMove = rnd(4, 6); if (L && c.life) c.life = { k: 'none', until: 0 }; c.say(pick(NAN), 4);
    let b = null, bd = 5; for (const o of this.g.cast) if (o !== c && !o.down && !o.slip && o.rag.mesh) { const d = Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z); if (d < bd) { bd = d; b = o; } } if (b) { this.armBy = b; this.armT = 2.6; }
  }
  send() {
    const g = this.g, L = g.life, nv = g.room.nav, K = this.K; if (!L || !L.ready || Math.hypot(g.player.head.x - (K.x0 + K.x1) / 2, g.player.head.z - (K.z0 + K.z1) / 2) > 11) return; let b = null, bd = 13;
    for (const c of g.cast) { if (c.id === 'joan' || !L.ready(c) || (c.seated && Math.random() < 0.7) || (this.cool.get(c) || 0) > this.t || c.speakT > 0.8 || g.teddy && (g.teddy.claimed && g.teddy.claimed.c === c || g.teddy.carriedBy === c)) continue; const d = Math.hypot(c.rag.root.x - (K.x0 + K.x1) / 2, c.rag.root.z - (K.z0 + K.z1) / 2) + Math.random() * 3; if (d < bd) { bd = d; b = c; } }
    if (!b) return; const p = b.rag.root; for (let i = 0; i < 40; i++) { const x = rnd(K.x0 + 0.3, K.x1 - 0.3), z = rnd(K.z0 + 0.3, K.z1 - 0.3), k = nv.idx(x, z), d = Math.hypot(x - p.x, z - p.z); if (k < 0 || !nv.free[k] || d < 1.8 || !this.slippy(x, z)) continue; L.release(b); if (b.seated) return; const life = b.life = { k: 'wander', x, z }; b.goTo(x, z, 1.05); b.nextMove = rnd(9, 14); void life; return; }
  }
  // off they go: how far there is to slide, and whether there's anybody in the way (never into Nan)
  slip(c, dx, dz, sp) {
    const nv = this.g.room.nav, p = c.rag.root, run = (x, z) => { let f = 0; for (; f < 1.8; f += 0.12) for (const q of [0, 0.14, -0.14]) { const k = nv.idx(p.x + x * (f + 0.32) + z * q, p.z + z * (f + 0.32) - x * q); if (k < 0 || !nv.free[k]) return f; } return f; }; let far = run(dx, dz);
    // (to where there's room to land, a bit to one side of the way they were going if need be. Nowhere clear of the worktops: they'll wobble, and save it)
    if (far < ROOM) for (const a of [0.35, -0.35, 0.7, -0.7]) { const s = Math.sin(a), k = Math.cos(a), x = dx * k + dz * s, z = dz * k - dx * s, f = run(x, z); if (f >= ROOM) { dx = x; dz = z; far = f; break; } }
    if (far < 0.5) return;
    for (const o of this.g.cast) { if (o === c || !o.rag.mesh) continue; const ox = o.rag.root.x - p.x, oz = o.rag.root.z - p.z, al = ox * dx + oz * dz, w = Math.abs(ox * dz - oz * dx); if (al > -0.3 && al < (o.id === 'joan' ? 2.4 : 1.3) && w < (o.id === 'joan' ? 0.9 : 0.45)) return; }
    const v = clamp(sp * 1.5, 1.2, 1.9), stay = c.id === 'michael' || far < ROOM, S = { c, vx: dx * v, vz: dz * v, dx, dz, v, t: 0, dur: stay ? clamp(far * 0.8 / v, 0.5, 1.1) : clamp(far * 0.62 / v, 0.32, 0.75), stay, down: false, from: ARMS.flatMap(([u, l]) => [c.rag.pose[u].clone(), c.rag.pose[l].clone()]) };
    c.slip = S; this.slips.push(S); c.trip = null; c.path = null; c.walkGoal = null; c.afterWalk = null; c.curSp = 0; c.state = 'act'; c.stateT = 0; c.actUpdate = (dt) => this.slide(S, dt); this.g.sfx('skid', p, 0.22); c.say(pick(WHOA), 5);
  }
  // the slide: stood up, more or less, their feet going along with them, arms like windmills (character.js calls this in place of whatever they do)
  slide(S, dt) {
    const c = S.c, r = c.rag, gt = c.gait; S.t += dt; const mx = S.vx * dt, mz = S.vz * dt, k = ease(S.t / 0.16) * (S.stay ? 1 - ease((S.t - S.dur) / 0.35) : 1), v = S.stay && S.t > S.dur ? 1 - ease((S.t - S.dur) / 0.35) : 1;
    r.root.x += mx * v; r.root.z += mz * v; if (gt) { gt.lx += mx * v; gt.lz += mz * v; for (const f of gt.feet) { f.px += mx * v; f.tx += mx * v; f.x0 += mx * v; f.ax += mx * v; f.pz += mz * v; f.tz += mz * v; f.z0 += mz * v; f.az += mz * v; } }
    c.setIdlePose(c.t); c.crouchK = 0.42 * k; const a = S.t * 14, first = ease(S.t / 0.16);
    ARMS.forEach(([u, l, s, o], i) => { if (s < 0 && c.stick && c.stick.mode === 'hand') return; const q = r.pose[u], f = r.pose[l]; _q.copy(q); _q2.copy(f); r.aim(u, s * 0.62, Math.sin(a + o) * 0.95 + 0.12, Math.cos(a + o) * 0.8); r.aim(l, s * 0.45, Math.sin(a + o - 0.6), Math.cos(a + o - 0.6)); if (S.stay && S.t > S.dur) { q.slerp(_q, 1 - k); f.slerp(_q2, 1 - k); } else { q.copy(_q.copy(S.from[i * 2]).slerp(q, first)); f.copy(_q2.copy(S.from[i * 2 + 1]).slerp(f, first)); } });
    r.pose.chest.premultiply(_q.setFromAxisAngle(X, (-0.24 - 0.10 * Math.sin(a * 0.5)) * k)).premultiply(_q.setFromAxisAngle(Z, Math.sin(S.t * 10) * 0.15 * k)); r.pose.pelvis.premultiply(_q.setFromAxisAngle(Z, -Math.sin(S.t * 10) * 0.07 * k));
    if (!S.stay && S.t >= S.dur) this.tumble(S); else if (S.stay && S.t >= S.dur + 0.4) { this.up(S); c.state = 'idle'; c.stateT = 0; c.nextMove = rnd(2, 4); c.say(pick(c.id === 'michael' ? STEADY : SAVED), 5); }
  }
  // their feet go from under them, and down they sit
  tumble(S) {
    const c = S.c, r = c.rag, v = S.v * 0.95; this.up(S, true); S.down = true; S.t = 0; c.dropHeld(); c.cancelAction && c.cancelAction(); c.state = 'ko'; c.stateT = (c.cfg.koTime || 2.2) - rnd(1.5, 1.9); r.setMode('ragdoll', 0); r.moveVel.set(0, 0, 0); c.pendingLine = pick(UP[c.id] || UP._);
    for (const p of r.list) { const b = p.body, n = p.name, leg = /Leg/.test(n), shin = /lLeg/.test(n), f = shin ? 1.9 : leg ? 1.5 : n === 'pelvis' ? 1.1 : n === 'head' ? 0.55 : 0.75; b.velocity.set(S.dx * v * f, shin ? 1.5 : leg ? 0.9 : 0.2, S.dz * v * f); if (!leg) b.angularVelocity.set(-S.dz * 1.8, 0, S.dx * 1.8); }
    this.falls++; this.g.sfx('whoosh', r.root, 0.35);
  }
  // sat down, still going: over the wet, till it stops or there's something in the way. And back to themselves afterwards
  after(S, dt, i) {
    const c = S.c; if (!S.down) { if (c.state !== 'act' || c.slip !== S) { this.up(S); } return; } S.t += dt; for (const s of c.stars || []) s.visible = false;      // (no stars: nobody's hurt)
    if (c.state === 'ko' && S.t < 1.1) { const P = c.rag.parts, b = P.pelvis.body, t = S.v * Math.exp(-S.t * 1.7), al = b.velocity.x * S.dx + b.velocity.z * S.dz; if (S.t > 0.15 && al < t * 0.25) S.stop = true; if (!S.stop && this.slippy(b.position.x, b.position.z)) for (const n of SEAT) { const w = P[n].body.velocity, k = Math.min(1, dt * 7); w.x += (S.dx * t - w.x) * k; w.z += (S.dz * t - w.z) * k; }
      if (!S.bump && (b.position.y < this.base + 0.24 || S.t > 0.6)) { S.bump = true; this.g.sfx('boing', b.position, 0.55); this.g.sfx('thud', b.position, 0.4); if (this.t > this.kindT) { this.kindT = this.t + rnd(9, 16); const n = this.g.who('joan'); if (n && n !== c && !n.down && n.rag.mesh && n.rag.root.distanceTo(c.rag.root) < 5) n.say(pick(KIND), 4); else if (this.falls > 1 && c.id !== 'karen') this.speak('karen', "Well, it IS clean!", 4); } } }
    if (c.state !== 'ko' && c.state !== 'recover' || S.t > 8) { c.slip = null; this.slips.splice(i, 1); }
  }
  // (out of the slide: theirs again)
  up(S, more = false) { const c = S.c; delete c.actUpdate; c.crouchK = 0; this.cool.set(c, this.t + 9); if (!more) { const i = this.slips.indexOf(S); if (i >= 0) this.slips.splice(i, 1); if (c.slip === S) c.slip = null; } }

  // ---------------------------------------------------------------- you, on a phone or a computer: you carry on a bit when you stop. Never in a headset: there, only your own feet move you
  you(dt) {
    const p = this.g.player, R = p.rig.position; if (this.armT > 0 && (this.armT -= dt) <= 0 && this.armBy) { const n = this.g.who('joan'); if (!this.armBy.down && n) this.armBy.say(pick(ARM), 4); this.armBy = null; }
    if (!p.flatMode || p.seat || p.drive || p.seatAnim || this.E.calm || dt <= 0) { this.gx = this.gz = 0; this.px = R.x; this.pz = R.z; return; }
    let vx = (R.x - this.px) / dt, vz = (R.z - this.pz) / dt; if (Math.hypot(vx, vz) > 7) vx = vz = 0; const m = Math.hypot(vx, vz), on = !(p.jumpY > 0) && !this.drying && this.slippy(p.head.x, p.head.z), k = 1 - Math.exp(-dt / (!on ? 0.10 : m > 0.3 ? 0.30 : 0.60)), w = on && m > 0.3 ? 0.55 : 0;
    this.gx += (vx * w - this.gx) * k; this.gz += (vz * w - this.gz) * k; if (Math.hypot(this.gx, this.gz) > 0.02) { R.x += this.gx * dt; R.z += this.gz * dt; p.clampHead(); } this.px = R.x; this.pz = R.z;
  }

  // ---------------------------------------------------------------- dry again
  wipe() { if (this.wet) { this.wet.fill(0); this.wA.clearUpdateRanges(); this.wA.needsUpdate = true; this.mesh.visible = false; const U = this.mat.uniforms; U.uOn.value = 0; U.uFade.value = 1; } this.dry(); }
  off() { this.on = false; this.drying = false; this.gx = this.gz = 0; this.armBy = null; this.armT = 0; for (const S of [...this.slips]) { const c = S.c; if (!S.down && c.state === 'act') { this.up(S); c.state = 'idle'; c.stateT = 0; c.nextMove = rnd(1, 3); } else { delete c.actUpdate; c.slip = null; } } this.slips.length = 0; this.cool.clear(); if (this.live) this.wipe(); }
  // a new game, the secret mode, the headset off: her mop and bucket back where she keeps them, too
  reset() { if (!this.live) return; this.off(); const L = this.E.o.loose; this.told = false; for (const { e, p, q, up } of this.things) { p.y = this.floor(p.x, p.z) + up; if (e.heldBy) L.releaseVR(e.heldBy); if (L.held === e) L.drop(); const m = e.mesh; if (m.parent === this.g.scene && !m.position.equals(p)) { m.position.copy(p); m.quaternion.copy(q); m.scale.y = 1; m.updateMatrixWorld(true); } e.vel = null; e.spin = null; e.snap = null; L.flying.delete(e); } this.held = false; this.haveF = false; }
  dispose() { this.off(); this.live = false; if (this.mesh) { this.g.scene.remove(this.mesh); this.geo.dispose(); this.mat.dispose(); this.mesh = null; } if (this.cube) { this.cube.dispose(); this.cube = this.eye = null; } this.cool.clear(); this.armBy = null; }
}
const SEAT = ['pelvis', 'chest', 'uLegL', 'uLegR'];

// a bucket of suds: blue plastic, its handle up
function bucket() {
  const B = 0x2f7fc4, D = 0x24669f, pts = [[0, 0], [0.098, 0], [0.103, 0.006], [0.134, 0.236], [0.143, 0.240], [0.143, 0.252], [0.130, 0.252], [0.120, 0.18], [0, 0.18]].map(([x, y]) => new THREE.Vector2(x, y)), p = [part(new THREE.LatheGeometry(pts, 32), B), part(new THREE.TorusGeometry(0.1395, 0.0035, 6, 32), D, [0, 0.212, 0], [Math.PI / 2, 0, 0], [0.955, 0.955, 1])];
  p.push(part(new THREE.TorusGeometry(0.138, 0.0032, 8, 28, Math.PI), 0xc9ced4, [0, 0.236, 0], [0, 0, 0], [1, 0.92, 1]), part(cyl(0.011, 0.011, 0.085, 14), 0xf2f2f2, [0, 0.363, 0], [0, 0, Math.PI / 2])); for (const s of [-1, 1]) p.push(part(cyl(0.011, 0.011, 0.012, 12), D, [s * 0.138, 0.232, 0], [0, 0, Math.PI / 2]));
  let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; p.push(part(sph(0.118, 24, 8), 0xeaf3fb, [0, 0.176, 0], [0, 0, 0], [1, 0.16, 1])); for (let i = 0; i < 84; i++) { const a = R() * 6.283, s = 0.008 + R() * R() * 0.020, d = Math.sqrt(R()) * (0.121 - s); p.push(part(sph(s, 9, 6), i % 5 ? 0xfbfdff : 0xdcebf8, [Math.cos(a) * d, 0.181 + R() * 0.012 + (0.12 - d) * 0.14, Math.sin(a) * d], [0, 0, 0], [1, 0.85, 1])); } const g = merge(p); g.scale(1.18, 1, 1.18); return g;      // (wide enough for the mop's head to stand in)
}
