// PULL THE PLUG: there's a great big bath plug at the bottom of the swimming pool (Sandy Bay: Nan's old house hasn't one), on a chain up to a little buoy that says please don't.
//
//   A HEADSET     duck down and squeeze the plug, or squeeze its chain or the buoy anywhere, and pull
//   A SCREEN      in the water near it the SIT button says DIVE (C on a keyboard), or tap the buoy, the chain or the plug: down you go, and out it comes
//
// Round and round goes the water, down and away. Then something comes up out of the hole: an octopus in a Christmas hat, who gives you a wave and some chocolate coins, takes your
// hand if you hold one out, and would like the plug back, please. In it goes, and the pool fills up again. About three quarters of a minute, start to finish.
//
// The water's levels/park_pool.js's (fill(): how high it is); the octopus is plug_octo.js's; the models are tools/things/plug.py's, fetched once you're walking up to the pool.
import * as THREE from 'three';
import * as things from '../../things.js';
import { fxBus, sfx } from '../../audio.js';
import { FOODS } from '../../config.js';
import { EXTRA_GEO } from '../../foods.js';
import { part } from '../../geo.js';
import { step } from '../../pace.js';
import { WET, DEEP, RY } from '../../levels/park_pool.js';
import { Octo, ARMS } from './plug_octo.js';

// (a chocolate coin in gold foil: a milled edge and a raised rim, and a star on it. hidden: it's the octopus's, so an eaten one isn't put out again round the house)
FOODS.choccoin = { label: 'Chocolate coin', chonk: 5, bites: 1, radius: 0.028, mass: 0.02, xmas: true, sweet: true, hidden: true };
EXTRA_GEO.choccoin = () => { const N = 48, P = [], I = [], ring = (r, y, mill = 0) => { for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, q = r - (i % 2 ? mill : 0); P.push(Math.cos(a) * q, y, Math.sin(a) * q); } }, star = (r0, r1, y) => { for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, k = Math.abs(((i / N * 5) % 1) * 2 - 1); P.push(Math.cos(a) * (r1 + (r0 - r1) * k), y, Math.sin(a) * (r1 + (r0 - r1) * k)); } };
  const L = [[0.001, 0.0034], ['s', 0.0034], ['s2', 0.0024], [0.0225, 0.0024], [0.0245, 0.0036], [0.0275, 0.0030], [0.0282, 0.0018, 1], [0.0282, -0.0018, 1], [0.0275, -0.0030], [0.0245, -0.0036], [0.0225, -0.0024], [0.001, -0.0024]]; for (const [r, y, m] of L) if (r === 's') star(0.0155, 0.0072, y); else if (r === 's2') star(0.0168, 0.0083, y); else ring(r, y, m ? 0.0009 : 0);
  for (let k = 0; k < L.length - 1; k++) for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N; I.push(a, a + N, b, b, a + N, b + N); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const q = g.toNonIndexed(); q.computeVertexNormals(); return part(q, 0xf2b51e); };

const AT = [-1.8, -3.0], SEEN = 60, BEADS = 46, CHAIN = 1.72, TIE = [0.62, 0.30], ASIDE = [0.80, 0.86, 2.2];      // (the pool's own frame: where the hole is. TIE: where the buoy floats, off it; ASIDE: how far off the plug and the buoy lie once it's out, and how far round from where you're stood: never in front of who comes up)
const T = { drain: 11, dark: 1.8, up: 2.6, hello: 12, ask: 4.6, down: 1.5, fill: 8.5 }, NEXT = { drain: 'dark', dark: 'up', up: 'hello', hello: 'ask', ask: 'down', down: 'fill' }, ALL = Object.values(T).reduce((a, b) => a + b, 0);
const clamp = THREE.MathUtils.clamp, ease = (k) => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _ray = new THREE.Ray(), _near = new THREE.Vector3();

// ---- the plughole's noise: a gurgle that gets worse, and a great long slurp to finish
class Gurgle {
  start() { const B = fxBus(); if (!B || this.on) return; const { ctx, out, noise } = B, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), r = ctx.createBufferSource(), rf = ctx.createBiquadFilter(), rg = ctx.createGain(); n.buffer = r.buffer = noise; n.loop = r.loop = true; f.type = 'bandpass'; f.frequency.value = 300; f.Q.value = 5; g.gain.value = 0; l.type = 'triangle'; l.frequency.value = 5; lg.gain.value = 130; l.connect(lg); lg.connect(f.frequency); n.connect(f); f.connect(g); g.connect(out); rf.type = 'lowpass'; rf.frequency.value = 700; rg.gain.value = 0; r.connect(rf); rf.connect(rg); rg.connect(out); for (const o of [n, l, r]) o.start(); this.on = { ctx, n, f, g, l, r, rg }; this.blip = 0; }
  // k: how far gone it is, 0 to 1; loud: how near you are
  set(k, loud, dt) { const A = this.on; if (!A) return; const t = A.ctx.currentTime; A.f.frequency.setTargetAtTime(240 + 420 * k, t, 0.15); A.l.frequency.setTargetAtTime(4 + 9 * k, t, 0.2); for (const [q, v] of [[A.g.gain, (0.5 + 1.3 * k) * loud], [A.rg.gain, 0.16 * (1 - 0.6 * k) * loud]]) { q.cancelScheduledValues(t); q.setTargetAtTime(v, t, 0.12); q.setTargetAtTime(0, t + 0.45, 0.12); } if ((this.blip -= dt) < 0) { this.blip = 0.09 + 0.22 * Math.random() * (1.4 - k); blub(1, 0.22 * loud, 120 + 260 * Math.random()); } }
  slurp(loud) { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.Q.value = 7; f.frequency.setValueAtTime(320, t); f.frequency.exponentialRampToValueAtTime(1500, t + 1.25); l.frequency.setValueAtTime(17, t); l.frequency.linearRampToValueAtTime(34, t + 1.2); lg.gain.value = 190; l.connect(lg); lg.connect(f.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(2.2 * loud, t + 0.25); g.gain.setValueAtTime(2.2 * loud, t + 1.1); g.gain.linearRampToValueAtTime(0, t + 1.32); n.connect(f); f.connect(g); g.connect(out); for (const o of [n, l]) { o.start(t); o.stop(t + 1.4); } }
  stop() { const A = this.on; if (!A) return; this.on = null; const t = A.ctx.currentTime; for (const g of [A.g, A.rg]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.12); } for (const o of [A.n, A.l, A.r]) try { o.stop(t + 0.8); } catch (e) {} }
}
// (how an octopus talks)
function blub(n = 3, loud = 0.4, hz = 210) { const B = fxBus(); if (!B) return; const { ctx, out } = B; for (let i = 0; i < n; i++) { const t = ctx.currentTime + i * 0.13, o = ctx.createOscillator(), g = ctx.createGain(), f = hz * (1 + 0.35 * Math.sin(i * 2.3)); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.4, t + 0.085); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.12); } }

export default class Plug {
  constructor(E) { this.E = E; this.kit = null; this.going = null; this.dead = false; this.phase = null; this.t = 0; this.time = 0; this.dive = null; this.word = null; this.coins = []; this.level = WET; this.seen = null; this.held = null; }
  get pool() { const K = this.E.g.room.park; return K ? K.pool : null; }
  get flat() { return this.E.g.player.flatMode; }

  // ---------------- its things, fetched as you come up to the pool
  async bring() {
    await things.extra('plug'); if (this.dead) return; const E = this.E, G = new THREE.Group(), K = { G }; G.name = 'the pool plug'; G.userData.live = true; this.pool.world(AT[0], AT[1], G.position); G.position.y = 0;
    const add = (id) => { const o = things.build(id); o.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); G.add(o); return o; }; K.hole = add('pl-hole'); K.hole.position.y = DEEP; K.hole.rotation.y = RY; K.hole.traverse(q => { q.castShadow = false; }); K.plug = add('pl-plug'); K.buoy = add('pl-buoy');
    await step(); const bead = things.parts('pl-bead')[0]; K.chain = new THREE.InstancedMesh(bead[0], bead[1], BEADS); K.chain.frustumCulled = false; G.add(K.chain);
    // (the whirlpool: a funnel with streaks winding down it)
    { const L = []; for (let i = 0; i <= 14; i++) { const r = lerp(0.17, 1.55, (i / 14) ** 1.6); L.push(new THREE.Vector2(r, -((0.17 / r) ** 1.15 - (0.17 / 1.55) ** 1.15) / (1 - (0.17 / 1.55) ** 1.15))); } const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 46; i++) { const x = (i * 97) % 256, w = 60 + (i * 53) % 120, a = 0.30 + ((i * 37) % 10) / 16, y0 = (i * 29) % 128; for (const o of [-256, 0, 256]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1 + (i % 4); g.lineCap = 'round'; g.beginPath(); g.moveTo(x + o, y0); g.lineTo(x + o + w, y0 + 34); g.stroke(); } }
      g.globalCompositeOperation = 'destination-over'; const b = g.createLinearGradient(0, 0, 0, 128); b.addColorStop(0, 'rgba(20,120,170,0.5)'); b.addColorStop(0.5, 'rgba(6,62,110,0.9)'); b.addColorStop(1, 'rgba(2,20,40,1)'); g.fillStyle = b; g.fillRect(0, 0, 256, 128); const f = g.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(0.5, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(0, 0, 256, 128); const t = K.tex = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 3; t.colorSpace = THREE.SRGBColorSpace; K.whirl = new THREE.Mesh(new THREE.LatheGeometry(L, 48), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false })); K.whirl.renderOrder = 4; K.whirl.visible = false; K.whirl.name = 'whirlpool'; G.add(K.whirl); }
    await step();
    // (being under the water: everything goes blue. It's just a tint: nothing moves)
    K.blue = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshBasicMaterial({ color: 0x0a76b4, transparent: true, opacity: 0.45, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); K.blue.renderOrder = 60; K.blue.visible = false; K.blue.frustumCulled = false; G.add(K.blue);
    K.octo = await Octo.slowly(things, step); if (this.dead) { this.scrap(K); return; } K.octo.mesh.position.y = DEEP; K.octo.mesh.visible = false; G.add(K.octo.mesh); K.gurgle = new Gurgle(); await E.ready(G); if (this.dead) { this.scrap(K); return; } E.g.items.spawn && FOODS.choccoin; this.kit = K; this.away(); E.g.scene.add(G); things.sharpen(E.o.renderer, { pace: () => new Promise(r => setTimeout(r, 40)) }).catch(() => {});
  }
  // the plug in its hole, the buoy on its chain, nobody about
  away() { const K = this.kit; if (!K) return; K.plug.position.set(0, DEEP + 0.004, 0); K.plug.rotation.set(0, 0.5, 0); K.buoy.position.set(TIE[0], this.level, TIE[1]); K.octo.mesh.visible = K.whirl.visible = K.blue.visible = false; K.octo.up = 0; this.bx = TIE[0]; this.bz = TIE[1]; this.links(true); }

  // ---------------- every picture
  update(dt) {
    const P = this.pool; if (!P) return; const h = this.E.g.player.head, K = this.kit; if (!this.at) this.at = P.world(AT[0], AT[1], new THREE.Vector3()); const dx = h.x - this.at.x, dz = h.z - this.at.z, d2 = dx * dx + dz * dz, on = d2 < SEEN * SEEN;
    if (!this.going) { if (on && P.g && this.E.g.room.park.built) this.going = this.bring().catch(e => console.warn('plug', e)); return; } if (!K) return;
    if (K.G.visible !== on) K.G.visible = on; if (!on) { if (this.phase || this.dive) this.E.stop(this); if (this.coins.length) this.sweep(); this.word = null; return; }
    this.time += dt; const calm = this.E.calm; if (calm && (this.phase || this.dive)) { this.E.stop(this); this.stop(); } const x = dx, z = dz, d = Math.sqrt(d2), inIt = (this.E.g.player.floorY || 0) < WET - 0.3 && P.near(h.x, h.z, 0.4);
    // the DIVE button; and hands, in a headset
    const free = !this.phase && !this.dive && !calm; this.word = free && this.flat && inIt && d < 2.6 ? 'DIVE' : null; if (free && !this.flat && d < 3.5) this.hands(dt); else if (this.held) this.held = null;
    if (this.dive) this.diving(dt, x, z); if (this.phase) this.run(dt, x, z, d);
    // your head's under
    const blue = this.level > DEEP + 0.05 && h.y < this.level - 0.02 && P.near(h.x, h.z, 0); if (K.blue.visible !== blue) K.blue.visible = blue; if (blue) { const c = this.E.o.camera; c.getWorldPosition(_p); K.blue.position.set(_p.x - K.G.position.x, _p.y, _p.z - K.G.position.z); }
    if (d2 < 30 * 30) this.bob(dt, x, z);
  }
  // the buoy: up and down on the water, out of your way if you wade into it, down on the tiles when there's none
  bob(dt, x, z) {
    const b = this.kit.buoy, t = this.time; let ax = TIE[0], az = TIE[1]; if (this.phase && this.phase !== 'fill') { ax = Math.sin(this.pb0) * ASIDE[1]; az = Math.cos(this.pb0) * ASIDE[1]; } const ux = this.bx - x, uz = this.bz - z, u = Math.hypot(ux, uz), feet = this.E.g.player.floorY || 0; if (u < 0.72 && feet < WET - 0.3) { ax = x + ux / (u || 1) * 0.75; az = z + uz / (u || 1) * 0.75; } const k = 1 - Math.exp(-2.6 * dt); this.bx += (ax - this.bx) * k; this.bz += (az - this.bz) * k;
    const wet = clamp((this.level - DEEP) / 0.3, 0, 1), pull = this.held ? this.held.pull : 0; b.position.set(this.bx, Math.max(DEEP + 0.056, this.level + wet * Math.sin(t * 1.5) * 0.014) - pull * 0.05, this.bz); b.rotation.set(wet * Math.sin(t * 1.1) * 0.05, 0.25 + wet * Math.sin(t * 0.23) * 0.5, wet * Math.cos(t * 1.3) * 0.05); this.links();
  }
  // the chain, from the ring on the plug to underneath the buoy: straight if it's tight, a curve if it isn't, along the floor if there's plenty to spare
  links() {
    const K = this.kit, C = K.chain, A = _a.set(0, 0.325, 0).applyQuaternion(K.plug.quaternion).add(K.plug.position), B = _b.copy(K.buoy.position); B.y -= 0.03; const far = Math.min(CHAIN, A.distanceTo(B)), sag = 0.62 * Math.sqrt(Math.max(0, CHAIN * CHAIN - far * far)) * 0.8;
    for (let i = 0; i < BEADS; i++) { const s = i / (BEADS - 1), w = 4 * s * (1 - s); _p.lerpVectors(A, B, s); _p.y = Math.max(DEEP + 0.013, _p.y - sag * w); if (_p.y < DEEP + 0.02) { _p.x += Math.sin(s * 19) * 0.03 * w; _p.z += Math.cos(s * 16) * 0.03 * w; } C.setMatrixAt(i, _m.compose(_p, _q.identity(), ONE)); } C.instanceMatrix.needsUpdate = true;
  }

  // ---------------- pulling it
  // how near a spot (in the world) is to the plug, its chain or the buoy
  reach(p) { const K = this.kit, G = K.G.position; _near.set(p.x - G.x, p.y, p.z - G.z); let d = Math.max(0, _v.copy(K.plug.position).setY(DEEP + 0.15).distanceTo(_near) - 0.16); d = Math.min(d, Math.max(0, _v.copy(K.buoy.position).distanceTo(_near) - 0.24)); const A = _a.set(0, DEEP + 0.33, 0), B = _b.copy(K.buoy.position).sub(A), k = clamp(_v.copy(_near).sub(A).dot(B) / B.lengthSq(), 0, 1); return Math.min(d, _v.copy(A).addScaledVector(B, k).distanceTo(_near)); }
  hands(dt) { for (const h of this.E.g.player.hands) { const on = h.sel || h.sq, was = h._plug; h._plug = on; if (!h.tracked) continue; const H = this.held;
      if (H && H.h === h) { if (!on || h.held) { this.held = null; continue; } H.t += dt; H.pull = clamp(Math.max((h.pos.y - H.y) / 0.14, h.pos.distanceTo(H.p) / 0.22, H.t / 1.1), 0, 1); if (H.t % 0.12 < dt) h.pulse(0.15 + 0.4 * H.pull, 30); this.kit.plug.position.y = DEEP + 0.004 + 0.03 * H.pull; this.kit.plug.rotation.z = Math.sin(this.time * 40) * 0.03 * H.pull; if (H.pull >= 1) { h.pulse(1, 160); this.held = null; this.pop(); return; } }
      else if (on && !was && !H && !h.held && this.reach(h.pos) < 0.22) { this.held = { h, t: 0, y: h.pos.y, p: h.pos.clone(), pull: 0 }; h.pulse(0.4, 50); sfx('hit_metal', h.pos, 0.2); } }
    if (!this.held && this.kit.plug.position.y !== DEEP + 0.004) { this.kit.plug.position.y = DEEP + 0.004; this.kit.plug.rotation.z = 0; } }
  // (a screen: the button, or a tap)
  sit() { if (!this.word) return false; this.under(); return true; }
  tap(ray) {
    const K = this.kit; if (!K || !K.G.visible) return false; if (this.phase) { if (this.phase !== 'hello') return false; _v.set(0, DEEP + 0.55, 0).add(K.G.position); if (ray.distanceToPoint(_v) > 0.42) return false; this.poke(); return true; }
    if (this.dive || this.E.calm) return false; let hit = false; for (let i = 0; i <= 8 && !hit; i++) { _v.lerpVectors(_a.set(0, DEEP + 0.1, 0), K.buoy.position, i / 8); if (i === 8) _v.y += 0.25; _v.add(K.G.position); if (ray.distanceToPoint(_v) < (i === 8 ? 0.32 : i ? 0.13 : 0.28) && _v.distanceTo(ray.origin) < 4.5) hit = true; } if (!hit) return false;
    if (this.pool.wet || (this.E.g.player.floorY || 0) < WET - 0.3) this.under(); else this.E.o.touch.hint('You\'d have to get in'); return true;
  }
  under() { const p = this.E.g.player; if (this.dive || this.phase || this.E.calm) return; this.dive = { t: 0, done: false, pitch: p.flatPitch }; this.pool.splash(p.head.x, p.head.z, 0.5); }
  // under you go: your eyes go down and look at it, it comes out, and up you come. (Only ever on a screen: in a headset it's you who ducks)
  diving(dt, x, z) { const D = this.dive, p = this.E.g.player; D.t += dt; const t = D.t, k = t < 0.8 ? ease(t / 0.8) : t < 1.9 ? 1 : 1 - ease(clamp((t - 1.9) / 0.8, 0, 1)); p.camLift = -0.98 * k; if (t < 1.7) { const want = Math.atan2(x, z) - p.rig.rotation.y, q = 1 - Math.exp(-5 * dt); p.flatYaw += turnTo(want - p.flatYaw) * q; p.flatPitch += (-0.62 - p.flatPitch) * q; } else p.flatPitch += (-0.3 - p.flatPitch) * (1 - Math.exp(-3 * dt)); if (!D.done && t > 1.0) { const u = clamp((t - 1.0) / 0.45, 0, 1); this.kit.plug.position.y = DEEP + 0.004 + 0.035 * u; this.kit.plug.rotation.z = Math.sin(t * 42) * 0.04 * u; if (u >= 1) { D.done = true; this.pop(); } } if (t > 2.7) { p.camLift = 0; this.dive = null; } }
  // out it comes
  pop() { this.E.run(this, ALL + 6, { icon: '🛁', title: 'You pulled the plug!', line: 'There goes the pool. Hang on, what\'s down there?', secs: 5 }); if (!this.E.on.has(this)) return; { const h = this.E.g.player.head, a = Math.atan2(h.x - this.at.x, h.z - this.at.z); this.pa0 = a - ASIDE[2]; this.pb0 = a + ASIDE[2]; } this.phase = 'drain'; this.t = 0; this.level = WET; this.waited = 0; const K = this.kit; K.gurgle.start(); sfx('pool_plop', this.world(_p, 0, 0, 0.2), 1); blub(5, 0.5, 150); this.gave = this.asked = this.hi = false; }
  world(out, x, y, z) { const G = this.kit.G.position; return out.set(G.x + x, DEEP + y, G.z + z); }

  // ---------------- what happens then
  run(dt, x, z, d) {
    const K = this.kit, O = K.octo, L = T[this.phase]; this.t += dt; const k = clamp(this.t / L, 0, 1), loud = clamp(1.25 - d / 14, 0, 1); let next = this.t >= L;
    // the plug: hauled off to one side
    if (this.phase === 'drain') { const u = ease(clamp(this.t / 1.1, 0, 1)); K.plug.position.set(Math.sin(this.pa0) * ASIDE[0] * u, DEEP + 0.004 + 0.42 * Math.sin(Math.PI * u) * (1 - 0.25 * u), Math.cos(this.pa0) * ASIDE[0] * u); K.plug.rotation.set(0.7 * Math.sin(Math.PI * u), 0.5 + 1.1 * u, 0.5 * Math.sin(Math.PI * u));
      this.fill(lerp(WET, DEEP, Math.pow(k, 0.92))); const q = this.level - DEEP; K.whirl.visible = this.t > 0.6; K.whirl.position.y = this.level + 0.006; const w = clamp((this.t - 0.6) / 1.6, 0, 1) * clamp(q / 0.5, 0.25, 1); K.whirl.scale.set(0.35 + 0.65 * w, Math.max(0.02, q * clamp((this.t - 0.4) / 1.2, 0, 1)), 0.35 + 0.65 * w); K.whirl.rotation.y -= dt * (2 + 3 * k); K.tex.offset.x -= dt * 0.25; K.gurgle.set(k, loud, dt); this.suck(dt); if (!this.slurped && k > 0.9) { this.slurped = true; K.gurgle.slurp(loud); } if (next) { K.whirl.visible = false; K.gurgle.stop(); this.slurped = false; } }
    // quiet. Then the odd bubble. (Stood right over the hole? It waits a bit for you to step back)
    else if (this.phase === 'dark') { if (this.t - dt < 0.7 && this.t >= 0.7) blub(3, 0.5 * loud, 130); if (d < 0.95 && this.waited < 7) { if (!this.waited) this.E.tell('🫧', 'Something\'s coming up!', 'Stand back a bit', 3); this.waited += dt; this.more(dt); this.t = Math.min(this.t, L - 0.2); next = false; } if (next) { O.mesh.visible = true; O.mesh.rotation.y = Math.atan2(x, z); O.up = 0; for (let i = 0; i < 7; i++) O.arm(i, 0.4, 0.4, ARMS[i], 0); O.snap(); } }
    else if (this.phase === 'up') { const s = this.t; for (let i = 0; i < 7; i++) this.rest(i, clamp((s - i * 0.13) / 0.7, 0, 1)); const u = clamp((s - 1.3) / 0.75, 0, 1); O.up = u < 1 ? 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2 : 1; O.up = u ? O.up : 0; if (!this.hi && u > 0.35) { this.hi = true; sfx('pool_plop', this.world(_p, 0, 0.3, 0), loud); blub(4, 0.5 * loud, 240); } }
    else if (this.phase === 'hello') { if (this.t - dt === 0 || !this.gave && this.t > 0.6) { if (!this.gave) { this.gave = true; this.E.tell('🐙', 'Merry Christmas!', 'Have some chocolate coins', 4); blub(6, 0.45 * loud, 260); for (let i = 0; i < 9; i++) this.coin(i); } } O.up = 1; for (let i = 0; i < 7; i++) this.rest(i, 1); this.wave(2); this.shake(dt); O.happy = damp(O.happy, this.t < 4 || this.t < (this.fun || 0) ? 1 : 0.15, 3, dt); }
    // the plug, please: the nearest arm goes over and picks it up, and brings it back
    else if (this.phase === 'ask') { if (!this.asked) { this.asked = true; O.happy = 0; this.E.tell('🐙', 'Could I have my plug back, please?', 'It\'s ever so draughty down here', 4); blub(5, 0.45 * loud, 200); const a = turnTo(this.pa0 - O.mesh.rotation.y); this.by = ARMS.reduce((b, q, i) => Math.abs(turnTo(q - a)) < Math.abs(turnTo(ARMS[b] - a)) ? i : b, 0); this.pa = a; this.pd = ASIDE[0]; }
      for (let i = 0; i < 7; i++) this.rest(i, 1); const s = this.t, lift = ease(clamp((s - 2.2) / 1.6, 0, 1)), y = 0.30 + 0.62 * lift, r = lerp(this.pd, 0.52, lift); if (s < 2.2) O.arm(this.by, this.pd, s < 1.1 ? 0.75 : 0.32, this.pa, 1); else { O.arm(this.by, r, y, this.pa, 1); O.arms[this.by].d = r; O.arms[this.by].h = y; O.arms[this.by].t = this.pa; const a = this.pa + O.mesh.rotation.y; K.plug.position.set(Math.sin(a) * r, DEEP + y - 0.30, Math.cos(a) * r); K.plug.rotation.set(0, 1.6 + lift * 0.5, 0.18 * Math.sin(s * 5) * lift); } }
    // in it goes, and down comes the plug on top
    else if (this.phase === 'down') { const u = clamp(this.t / 0.75, 0, 1); O.up = 1 - u * u; for (let i = 0; i < 7; i++) O.arm(i, 0.35, 0.5, ARMS[i], i === this.by ? 1 - clamp((this.t - 0.75) / 0.4, 0, 1) : 1 - clamp(this.t / 0.6, 0, 1)); const v = clamp((this.t - 0.6) / 0.45, 0, 1), a = this.pa + O.mesh.rotation.y, r = lerp(0.52, 0, ease(clamp(this.t / 0.8, 0, 1))); K.plug.position.set(Math.sin(a) * r, DEEP + 0.004 + lerp(0.62, 0, v * v), Math.cos(a) * r); K.plug.rotation.set(0, 2.1, 0); if (!this.thud && v >= 1) { this.thud = true; O.mesh.visible = false; sfx('hit_metal', this.world(_p, 0, 0.1, 0), 0.6 * loud); sfx('thud', _p, 0.7 * loud); } if (next) { this.thud = false; O.mesh.visible = false; sfx('wade', null, 0.5 * loud); this.E.tell('🌊', 'The pool\'s filling up again', '', 3); } }
    else if (this.phase === 'fill') { this.fill(lerp(DEEP, WET, ease(k))); if ((this.pour = (this.pour || 0) - dt) < 0) { this.pour = 0.4; sfx('wade', null, 0.30 * loud); if (this.level < WET - 0.05) { const a = Math.random() * 6.28; this.pool.ring(this.at.x + Math.cos(a) * 2, this.at.z + Math.sin(a) * 2, 0.2, 1.8, 0.5); } } if (next) { this.E.stop(this); return; } }
    if (O.mesh.visible) { O.look.yaw = turnTo(Math.atan2(x, z) - O.mesh.rotation.y); O.look.pitch = Math.atan2(this.E.g.player.head.y - (DEEP + 0.5), Math.max(0.5, d)); O.pose(dt); }
    if (next && this.phase) { this.phase = NEXT[this.phase]; this.t = 0; }
  }
  // (what an arm does when it's nothing to do: over the rim and about)
  rest(i, k) { const t = this.time; this.kit.octo.arm(i, 0.72 + 0.10 * Math.sin(t * 0.9 + i * 2.1), 0.16 + 0.10 * Math.sin(t * 1.3 + i * 1.3), ARMS[i] + 0.12 * Math.sin(t * 0.7 + i), k); this.kit.octo.arms[i].wave = 0; }
  wave(i) { const O = this.kit.octo; O.arm(i, 0.66, 1.02, 1.22 + 0.18 * Math.sin(this.time * 5), 1); O.arms[i].wave = 1; }
  // your hand held out: an arm comes and takes it
  shake(dt) { if (this.flat) return; const O = this.kit.octo, G = this.kit.G.position; let best = null, bd = 1.15; for (const h of this.E.g.player.hands) { if (!h.tracked || h.held) continue; const x = h.pos.x - G.x, z = h.pos.z - G.z, d = Math.hypot(x, z); if (d < bd && d > 0.3 && h.pos.y < DEEP + 1.15) { bd = d; best = h; } } if (!best) { this.shook = 0; return; }
    const x = best.pos.x - G.x, z = best.pos.z - G.z, a = turnTo(Math.atan2(x, z) - O.mesh.rotation.y), y = best.pos.y - DEEP; O.arm(1, Math.hypot(x, z), Math.max(0.05, y + 0.02 * Math.sin(this.time * 9)), a, 1); if (O.tipOf(1).distanceTo(best.pos) < 0.22 && (this.shook = (this.shook || 0) - dt) <= 0) { this.shook = 0.16; best.pulse(0.45, 60); if (!this.met) { this.met = true; blub(4, 0.5, 300); this.fun = this.t + 1.5; } } }
  poke() { if (this.t < (this.fun || 0)) return; this.fun = this.t + 1.2; blub(4, 0.5, 280); this.kit.octo.shut = 0.2; if (this.coins.length < 14) this.coin(this.coins.length); }
  coin(i) { const I = this.E.g.items, a = i * 2.4 + 0.4, v = 0.7 + 0.35 * ((i * 0.37) % 1), it = I.spawn('choccoin', this.world(new THREE.Vector3(), Math.sin(a) * 0.12, 0.72, Math.cos(a) * 0.12), new THREE.Vector3(Math.sin(a) * v, 2.4 + 0.8 * ((i * 0.61) % 1), Math.cos(a) * v)); if (it) this.coins.push(it); }
  // (what's floating is drawn towards the hole, and then left on the tiles)
  suck(dt) { for (const it of this.pool.afloat) { _v.set(this.at.x - it.pos.x, 0, this.at.z - it.pos.z); const d = _v.length(); if (d < 0.5 || d > 9) continue; _v.multiplyScalar(1 / d); const q = 0.8 * dt / (0.6 + d * 0.35); it.vel.x += (_v.x + _v.z * 0.9) * q; it.vel.z += (_v.z - _v.x * 0.9) * q; } }
  fill(y) { this.level = y; this.pool.fill(y); }
  more(dt) { const s = this.E.on.get(this); if (s) s.t += dt; }

  // ---------------- and everything back as it was
  stop() { const p = this.E.g.player; if (this.dive) { this.dive = null; p.camLift = 0; } this.held = null; if (this.phase || this.level !== WET) { this.phase = null; this.level = WET; if (this.pool) this.pool.fill(null); } if (this.kit) { this.kit.gurgle.stop(); this.slurped = this.thud = false; this.away(); } this.word = null; }
  off() { this.stop(); }
  sweep() { const I = this.E.g.items; for (const it of this.coins) if (!it.dead && it.type === 'choccoin' && I.items.includes(it) && !it.heldBy) { if (this.pool) this.pool.afloat.delete(it); it.remoteOwner = null; I.remove(it); } this.coins.length = 0; }
  reset() { this.stop(); this.sweep(); }
  scrap(K) { K.G.removeFromParent(); if (K.octo) K.octo.dispose(); K.chain.dispose(); K.whirl.geometry.dispose(); K.whirl.material.dispose(); K.tex.dispose(); K.blue.geometry.dispose(); K.blue.material.dispose(); things.drop('plug'); }
  dispose() { this.dead = true; this.reset(); if (this.kit) this.scrap(this.kit); this.kit = null; this.at = null; }
}
