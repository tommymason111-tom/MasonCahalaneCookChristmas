// A FEW TOO MANY: every beer (or glass of anything with booze in it) you finish makes the house wobblier, up to six of them, and it
// wears off by itself about half a minute after the last. A coffee, some water or a soft drink takes one off. Nobody's told: it's there
// to be found. It never stops you doing anything: you can always walk about and use whatever you like.
//   - on a phone or a computer: one last go over the finished picture (look.js calls it, only while you've had one): a slow swirl, waves,
//     a second picture drifting out from the first and back, the colours coming apart towards the edges, heavy eyelids after five;
//     and the camera rolls slowly from side to side, and in and out. You wander a little as you walk
//   - in a headset, and on a screen without the finishing touches: nothing that moves the floor, the walls or how your head turns, because
//     that's what makes people ill. Everybody sways like jelly on their own two feet, more the further off they are; the ones near
//     you and all the little lights are seen double, drifting apart and back; pictures and patterns go soft; and a warm glow comes and goes round the
//     edges. All of it's a handful of draws, made with the house, so nothing's built the moment you drink
// Six is the most. How strong each one is: HOW. How long it lasts: LAST.
import * as THREE from 'three';
import { fxBus } from '../audio.js';
import { WIND } from '../wind.js';
import { postOn } from '../quality.js';

const HOW = [0, 0.11, 0.25, 0.42, 0.6, 0.8, 1], LAST = (n) => 26 + n * 2, fade = (left) => THREE.MathUtils.smoothstep(left, 0, 6);      // (28 seconds after one, 38 after six: the last six of them fading)
const smooth = THREE.MathUtils.smoothstep, sin = Math.sin, any = (a) => a[Math.floor(Math.random() * a.length)];
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _s = new THREE.Vector3();
// the house as it'd be turned a touch about your head (yaw, and tipped about _w, the line through your ears), and s times as far off
const round = (H, yaw, tip, s, o) => { _q.setFromAxisAngle(_up, yaw).multiply(_q2.setFromAxisAngle(_w, tip)); _v.copy(H).applyQuaternion(_q).multiplyScalar(-s).add(H); return o.makeRotationFromQuaternion(_q).scale(_s.setScalar(s)).setPosition(_v); };

// GOING SOFT: every picture on a matt or shiny thing (walls, floors, furniture) is read from its smaller copies, which is a blur that costs
// nothing. A number in the shaders they already have (nought, which is just as they always were, unless you've had a few)
{ const C = THREE.ShaderChunk, own = '\n#ifndef XM_SOFT\n#define XM_SOFT\nuniform float xmSoft;\n#endif\n';
  const put = (k, a, b) => { if (C[k].includes(a)) C[k] = C[k].replace(a, b); else console.warn('tipsy: no ' + a); };
  put('map_pars_fragment', 'uniform sampler2D map;', 'uniform sampler2D map;' + own); put('map_fragment', 'texture2D( map, vMapUv )', 'texture2D( map, vMapUv, xmSoft )');
  put('emissivemap_pars_fragment', 'uniform sampler2D emissiveMap;', 'uniform sampler2D emissiveMap;' + own); put('emissivemap_fragment', 'texture2D( emissiveMap, vEmissiveMapUv )', 'texture2D( emissiveMap, vEmissiveMapUv, xmSoft )'); }
const SOFTENS = new Set(['MeshLambertMaterial', 'MeshPhongMaterial', 'MeshStandardMaterial', 'MeshPhysicalMaterial']);      // (not the ones that light themselves: cards, notes and names can always be read)

// ---------------------------------------------------------------- the last go over the picture (phones and computers)
const PASS_VS = 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const PASS_FS = `
uniform sampler2D tPic; uniform float uT, uK, uAspect, uLid; uniform vec2 uApart; uniform float uTwo; varying vec2 vUv;
void main() {
  float small = min(1.0, uAspect), kk = uK * uK;
  vec2 mid = vec2(0.5 + 0.09 * sin(uT * 0.31), 0.5 + 0.07 * sin(uT * 0.23 + 1.7));      // (the middle of the swirl wanders)
  vec2 p = (0.5 + (vUv - 0.5) * (1.0 - 0.05 * uK) - mid) * vec2(uAspect, 1.0); float r = length(p) / small;
  float a = (0.10 * uK + 0.42 * kk) * sin(uT * 0.47) * exp(-r * r * 3.2), cs = cos(a), sn = sin(a); p = vec2(p.x * cs - p.y * sn, p.x * sn + p.y * cs);
  float am = small * (0.007 * uK + 0.020 * kk);
  p.x += am * (sin(p.y / small * 5.0 + uT * 1.10) + 0.5 * sin(p.y / small * 11.0 - uT * 0.83)); p.y += am * (0.8 * sin(p.x / small * 4.3 - uT * 0.91) + 0.4 * sin(p.x / small * 9.0 + uT * 1.27));
  vec2 uv = mid + p / vec2(uAspect, 1.0), d = vUv - 0.5; float e = dot(d, d) * 2.0;      // (e: nought in the middle, one in the corners)
  float soft = uK * (0.35 + 1.9 * e) * (0.75 + 0.45 * sin(uT * 0.71)); vec2 ca = d * (0.016 * uK + 0.030 * kk) * (0.15 + e);
  vec3 c = vec3(texture2D(tPic, uv + ca, soft).r, texture2D(tPic, uv, soft).g, texture2D(tPic, uv - ca, soft).b);
  if (uTwo > 0.003) { vec2 g = uApart / vec2(max(1.0, uAspect), 1.0 / small); c = mix(c, vec3(texture2D(tPic, uv + g + ca, soft + 0.5).r, texture2D(tPic, uv + g, soft + 0.5).gb), uTwo); }
  // the warm glow: in from the edges, a breath in and out; colours a touch richer
  float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, 1.0 + 0.22 * uK);
  float w = smoothstep(0.12, 0.95, e) * (0.16 + 0.30 * uK) * smoothstep(0.0, 0.1, uK) * (0.8 + 0.2 * sin(uT * 1.3)); c = mix(c, mix(vec3(1.0, 0.66, 0.34), vec3(0.95, 0.45, 0.52), 0.5 + 0.5 * sin(uT * 0.4 + d.x * 5.0)) * (0.25 + 0.85 * l), w);
  // heavy eyelids: they droop now and then, and never all the way
  if (uLid > 0.002) { float y = abs(d.y) * 2.0 + 0.16 * d.x * d.x * 4.0; c *= 1.0 - 0.86 * smoothstep(1.06 - 0.44 * uLid, 1.32 - 0.44 * uLid, y); }
  gl_FragColor = vec4(c, 1.0);
}`;
// (look.js: live, while there's any of it. The house's own picture goes into pic() in place of the screen, and draw() puts it there. Kept from one house to the next)
const PASS = {
  live: false, rt: null, t: 0, k: 0,
  mat: new THREE.ShaderMaterial({ vertexShader: PASS_VS, fragmentShader: PASS_FS, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { tPic: { value: null }, uT: { value: 0 }, uK: { value: 0 }, uAspect: { value: 1 }, uLid: { value: 0 }, uApart: { value: new THREE.Vector2() }, uTwo: { value: 0 } } }),
  ready: false,
  warm(r, look) { if (this.ready || this.busy) return; this.busy = true; const rt = r.getRenderTarget(), on = look.quad.material, go = () => { this.ready = true; }; r.setRenderTarget(null); look.quad.material = this.mat; r.compileAsync(look.scene, look.cam).then(go, go); look.quad.material = on; r.setRenderTarget(rt); },
  pic(w, h) {
    if (this.rt && (this.rt.width !== w || this.rt.height !== h)) this.free();
    if (!this.rt) { const rt = this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping });
      rt.texture.colorSpace = THREE.SRGBColorSpace; rt.isXRRenderTarget = true; rt.texture.internalFormat = 'RGBA8'; }      // (kept as a screen shows it, so the pass before needs no other shader: look.js build)
    return this.rt;
  },
  draw(look, target) { const u = this.mat.uniforms; u.tPic.value = this.rt.texture; u.uAspect.value = this.rt.width / this.rt.height; look.pass(this.mat, target); },
  free() { if (this.rt) this.rt.dispose(); this.rt = null; this.mat.uniforms.tPic.value = null; },
};

// ---------------------------------------------------------------- what they say. The first lot after a couple, the second once you're really going
const SAY = {
  joan: [['You\'ve got lovely rosy cheeks, darling.', 'Had a little tipple, have we, love? It\'s Christmas!', 'Cheers, my love. Mind the rug.'], ['Come and sit by me, sweetheart, before you topple over.', 'You\'re a happy one tonight, aren\'t you, darling?', 'Hold on to me, love. I\'ve got you.']],
  karen: [['Had enough, have we?', 'If you spill that, you\'re mopping it.', 'Somebody\'s having a nice Christmas!'], ['You are swaying. Stay away from the clean glasses.', 'Right, sit down, before I have to hoover round you.', 'Have some water, you. A big one.']],
  paul: [['Pace yourself. They were three for two, not free.', 'Had enough, have we?', 'You\'ve gone a bit wonky. I can fix that. I\'ve got tape.'], ['You\'re steering like a shopping trolley off the car boot.', 'Which one of me are you looking at? The handsome one\'s on the left.', 'You\'re walking in cursive, mate.']],
  lisa: [['Easy, tiger. There\'s a whole dinner to come.', 'How many\'s that? Actually, don\'t tell me.'], ['I\'ve seen straighter trolleys at Asda.', 'Right, that\'s you on the squash.', 'Bless you. You\'re talking to the lamp.']],
  michael: [['Cheers! Merry Christmas!', 'Good stuff, that, isn\'t it?', 'Save one for me, will you?'], ['Best seat in the house, this. Come and have a sit down.', 'You\'re having a better Christmas than me, and I\'ve had two puddings.', 'Cheers! Again!']],
  sophie: [['Ooh, somebody\'s on form tonight!', 'I know that look. Water, now.'], ['You\'re more fun than my girls, and that\'s saying something.', 'Hand me your phone. No texting anybody.', 'Okay, party animal. Crisps. Eat some crisps.']],
  jimmy: [['Are you lagging? You look like you\'re lagging.', 'Had enough, have we?'], ['Your ping is terrible right now.', 'Someone\'s frame rate\'s gone.', 'If you\'re seeing two of me, that\'s a lot of me.']],
  charli: [['Somebody\'s merry!', 'I\'ve seen that walk on a night boat in Thailand.'], ['Speaking as somebody in insurance: please sit down.', 'Been there. Got the stamp in my passport.', 'You\'re leaning. No, the house isn\'t. You are.']],
  tommy: [['You all right? You\'ve gone a bit wobbly.', 'Cheers! Go steady, though.'], ['Stand still a sec, Tasha\'s got to see this.', 'You\'re walking like the floor\'s a bouncy castle.', 'How are you doing that with your face?']],
};
const COFFEE = ['Shall I pop the kettle on, love? A nice coffee\'ll sort you out.', 'I\'ll make you a coffee, darling. Two sugars, and a biscuit.', 'There\'s coffee in the kitchen, sweetheart. Have one for me.'];
const BETTER = { joan: ['That\'s it, love. Feeling better?', 'There we are. Good as new, darling.'], karen: ['Good. And another one of those.'], lisa: ['Sensible. Finally.'], paul: ['That\'ll straighten you out.'], sophie: ['Hydrate! Good.'], jimmy: ['Rebooting...'], charli: ['Wise move.'], tommy: ['Good shout.'], michael: ['Good for you, that.'] };

// HIC: up with a squeak, and shut off dead. Everyone's own pitch
const DEEP = new Set(['paul', 'michael', 'tommy', 'jimmy']);
function hic(me) {
  const B = fxBus(); if (!B) return; const { ctx, out } = B, t = ctx.currentTime + 0.01, k = 0.93 + Math.random() * 0.14, f = DEEP.has(me) ? 150 : 255;
  const all = ctx.createGain(); all.gain.value = 0.5; all.connect(out); const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * k, t); o.frequency.exponentialRampToValueAtTime(f * 2.15 * k, t + 0.075);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.012); g.gain.setValueAtTime(0.9, t + 0.07); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.092); o.connect(g);
  for (const [fr, q, v] of [[430, 3, 1], [2150, 6, 0.75], [3100, 7, 0.3]]) { const b = ctx.createBiquadFilter(), n = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = fr * (DEEP.has(me) ? 0.9 : 1.08); b.Q.value = q; n.gain.value = v; g.connect(b); b.connect(n); n.connect(all); }
  if (B.noise) for (const [at, len, fr, v] of [[-0.004, 0.05, 1900, 0.35], [0.088, 0.025, 900, 0.5]]) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), n = ctx.createGain(); s.buffer = B.noise; b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 1.4; n.gain.setValueAtTime(v, t + at); n.gain.exponentialRampToValueAtTime(0.0001, t + at + len); s.connect(b); b.connect(n); n.connect(all); s.start(t + at, Math.random()); s.stop(t + at + len + 0.02); }
  o.start(t); o.stop(t + 0.1); o.onended = () => setTimeout(() => { try { all.disconnect(); } catch (e) {} }, 80);
}

// the warm glow round the edges of your view: a ring, clear in the middle, its colour worked out at its corners only
const RING_VS = `uniform float uT, uA; varying vec4 vC; void main() { float a = atan(position.y, position.x), r = length(position.xy), s = smoothstep(0.80, 2.0, r);
  vec3 c = mix(vec3(0.95, 0.52, 0.16), vec3(0.88, 0.26, 0.40), 0.5 + 0.5 * sin(a + uT * 0.5)); c = mix(c, vec3(0.42, 0.40, 0.90), 0.45 * uA * (0.5 + 0.5 * sin(a * 2.0 - uT * 0.37)));
  vC = vec4(c, uA * s * (0.84 + 0.16 * sin(uT * 1.3 + a * 3.0))); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const RING_FS = 'varying vec4 vC; void main() { gl_FragColor = vC; }';
const PEOPLE = 3;      // (how many are seen double at once, at most: whoever's nearest)

export class Tipsy {
  // look: the finishing touches (look.js)
  constructor(game, look) {
    this.g = game; this.look = look; this.r = game.renderer; this.level = 0; this.left = 0; this.k = 0; this.up = 0; this.t = 0; this.on = false; this.hicT = 0; this.jolt = 0; this.sayT = 0; this.lidT = 5; this.lid = 0; this.at = 0;
    this.softened = new Set(); this.who = []; this.whoT = 0; this.kitOn = false; this.kit = null; this.hx = this.hz = this.rz = null; look.after = PASS; look.m.tipsy = PASS.mat; PASS.live = false;
    // (on a screen with the finishing touches, the last pass's shader's ready before it's wanted. Everywhere else it's the things below, built and drawn with the house)
    if (postOn()) PASS.warm(this.r, look); else this.build();
  }

  // YOU'VE FINISHED A DRINK. def: what it was (config.js FOODS): booze: true counts
  drink(def) {
    if (!def || !(def.drink || def.booze)) return; const P = this.g.player; if (P.drive) return;
    if (def.booze || def.spirit) { this.level = Math.min(6, this.level + 1); this.left = LAST(this.level); this.up = this.k; if (!this.on) { this.on = true; this.t = Math.random() * 20; this.sayT = 6; this.hx = null; } this.hicT = 2.2 + Math.random() * 1.5; if (this.level > 1) this.sayT = Math.min(this.sayT, 3.5 + Math.random() * 3); return; }
    if (!this.on || !this.level) return;
    this.better = 1.6; if (--this.level <= 0) this.soon(3);
  }
  // sober, at once (another game, another house, a start again)
  clear() { this.level = 0; this.left = 0; this.k = this.up = 0; if (this.on) this.off(); }
  // (n seconds left, at most: from however strong it is now, without a jump)
  soon(n) { if (this.left <= n) return; this.left = n; this.up = this.k / fade(n); }

  // (once a picture, last of all. Nothing whatever while you've had none)
  update(dt) {
    if (!this.on) return; const g = this.g, P = g.player, r = this.r, xr = r.xr.isPresenting, post = !xr && this.look.enabled;
    if (P.drive) this.soon(1.2);      // (never at the wheel: a lungful of fresh air)
    this.t += dt; this.left -= dt; const goal = HOW[this.level]; this.up += (goal - this.up) * Math.min(1, dt * (goal > this.up ? 0.9 : 0.7)); const k = this.k = this.up * fade(this.left);
    if (this.left <= 0) { this.clear(); return; }
    const t = this.t; WIND.strength.value *= 1 + 1.5 * k;      // (the trees join in)
    this.hiccup(dt, k, xr); this.talk(dt, k);
    this.jelly(dt, k, xr, post);
    if (!xr) this.view(dt, k, t, post);
    if (post) { const u = PASS.mat.uniforms, apart = 0.35 + 0.65 * (0.5 + 0.5 * sin(t * 0.62)); if (!PASS.ready) PASS.warm(r, this.look); PASS.live = PASS.ready && k > 0.004; u.uT.value = t; u.uK.value = k; u.uLid.value = this.lid; u.uTwo.value = 0.46 * smooth(k, 0.16, 0.5); u.uApart.value.set((0.018 + 0.062 * k) * apart * Math.cos(t * 0.21), (0.018 + 0.062 * k) * apart * 0.45 * sin(t * 0.33)); if (this.kitOn) this.hide(); }
    else { if (PASS.live) { PASS.live = false; PASS.free(); } this.world(dt, k, t, xr); }
  }

  // on a screen: the camera rolls and comes in and out, slowly; your feet wander as you walk; your eyelids go
  view(dt, k, t, post) {
    const P = this.g.player, c = this.g.camera; if (!P.flatMode) return;
    this.jolt *= Math.exp(-dt * 11); if (c.rotation.z === this.rz) { c.rotation.z -= this.roll; c.rotation.x -= this.nod; }      // (still as it was left: nothing's set it afresh, so the last one comes off first)
    this.roll = (0.03 * k + 0.15 * k * k) * (sin(t * 0.53) + 0.35 * sin(t * 0.91 + 1)); this.nod = this.jolt; c.rotation.z += this.roll; c.rotation.x += this.nod; this.rz = c.rotation.z;
    c.zoom = 1 + (post ? 0.05 : 0.09) * k * (0.6 + sin(t * 0.37)); c.updateProjectionMatrix();
    if (this.hx != null && dt > 0 && !P.seat && !P.seatAnim && !P.stunned) { const dx = P.head.x - this.hx, dz = P.head.z - this.hz, d = Math.hypot(dx, dz); if (d / dt > 0.4 && d / dt < 12) { const s = 0.24 * k * sin(t * 0.8); P.rig.position.x += -dz * s; P.rig.position.z += dx * s; } }
    this.hx = P.head.x; this.hz = P.head.z;
    if (k > 0.66) { if ((this.lidT -= dt) < 0) { const u = -this.lidT / 1.7; this.lid = u < 1 ? sin(u * Math.PI) * smooth(k, 0.66, 0.95) : 0; if (u >= 1) this.lidT = 5 + Math.random() * 5; } } else { this.lid *= Math.exp(-dt * 5); this.lidT = 4; }
  }

  // HICCUPS: one in the first few seconds, then every so often, oftener the more you've had
  hiccup(dt, k, xr) {
    if ((this.hicT -= dt) > 0 || k < 0.02) return; const n = this.level, P = this.g.player; this.hicT = Math.max(2.6, 15 - n * 2) * (0.7 + Math.random() * 0.6); hic(this.g.me);
    if (Math.random() < 0.3 && n > 3) this.hicT = 0.55;      // (two together)
    _v.copy(P.head).addScaledVector(P.fwd, 0.75); _v.y -= 0.16; this.g.words.show(n > 4 ? any(['HIC!', 'HIC-UP!', 'Pardon!']) : 'hic!', _v, '#ffd9a0', 0.09, 0.8, 'eat');
    if (xr) { for (const h of P.hands) if (h.pulse) h.pulse(0.2, 25); } else if (P.headBob !== false) this.jolt = 0.012 + 0.02 * k;
  }

  // somebody near you says something, now and then
  talk(dt, k) {
    if (this.better) { this.better -= dt; if (this.better <= 0) { this.better = 0; const c = this.near(); if (c && BETTER[c.id]) c.say(any(BETTER[c.id])); this.sayT = Math.max(this.sayT, 9); } }
    if ((this.sayT -= dt) > 0 || this.level < 2 || k < 0.1 || (this.g.G && this.g.G.over)) return; const c = this.near(); if (!c) { this.sayT = 1.5; return; }
    const L = SAY[c.id], S = c.id === 'joan' && this.level > 2 && !this.offered ? COFFEE : L && L[this.level > 3 ? 1 : 0]; if (!S) { this.sayT = 3; return; }
    let s = any(S); if (s === this.said) s = any(S); if (c.say(s)) { this.said = s; if (S === COFFEE) this.offered = true; else if (c.id === 'joan') this.offered = false; this.sayT = 13 + Math.random() * 9; } else this.sayT = 2;
  }
  near() { let b = null, bd = 4.5; const H = this.g.player.head; for (const c of this.g.cast) { if (!c.rag || !c.rag.mesh || c.rag.mode !== 'anim' || c.disposed || c.speakT > 0) continue; const dx = c.rag.root.x - H.x, dz = c.rag.root.z - H.z, d = Math.hypot(dx, dz) * (Math.random() * 0.5 + 0.75); if (d < bd && dx * this.g.player.fwd.x + dz * this.g.player.fwd.z > 0) { bd = d; b = c; } } return b; }

  // JELLY: everybody (and Teddy) leans, stretches and settles, from their own feet up, so they never leave the floor. It's only how they're drawn:
  // where they are, and what you can take hold of, doesn't change. One small sum each, put in where their shape's already placed in the house: no new shader
  jelly(dt, k, xr, post) {
    if ((this.whoT -= dt) <= 0) { this.whoT = 0.5; this.gather(); } const H = this.g.player.head, t = this.t, much = post ? 0.6 : 1;
    for (const w of this.who) { const o = w.root(), f = w.floor(), d = Math.min(7, Math.hypot(o.x - H.x, o.z - H.z)), a = Math.min(0.25, k * (0.03 + 0.03 * k + (0.017 + 0.014 * k) * d)) * much * (w.s += (w.much() - w.s) * Math.min(1, dt * 4)), p = w.ph;
      const lx = a * (sin(t * 1.13 + p) * 0.7 + sin(t * 0.51 + p * 2.3) * 0.5), lz = a * (sin(t * 0.97 + p * 1.7) * 0.6 + sin(t * 0.43 + p) * 0.5), sy = 1 + (0.035 + 0.045 * k) * k * much * sin(t * 1.9 + p * 3), s = 1 - (sy - 1) * 0.6;
      w.A.set(s, lx, 0, o.x - s * o.x - lx * f, 0, sy, 0, f - sy * f, 0, lz, s, o.z - s * o.z - lz * f, 0, 0, 0, 1); }
  }
  gather() {
    const add = (key, rag, meshes, root, floor, much, small) => { let w = this.who.find(q => q.key === key); if (!w) this.who.push(w = { key, rag, A: new THREE.Matrix4(), ph: Math.random() * 6.28, meshes: [], root, floor, much, small, s: 0 }); w.seen = true;
      for (const m of meshes) if (!w.meshes.includes(m)) { w.meshes.push(m); const A = w.A; m.updateMatrixWorld = function (f) { THREE.SkinnedMesh.prototype.updateMatrixWorld.call(this, f); this.bindMatrixInverse.multiply(A); }; } };
    for (const w of this.who) w.seen = false;
    for (const c of this.g.cast) { const R = c.rag; if (!R || !R.mesh || !R._skin) continue; const u = R.paint && R.paint.uFloor; add(c, R, R._skin, () => R.root, () => u && u.value > -1e3 ? u.value : 0, () => R.mode === 'anim' ? c.seated ? 0.6 : 1 : 0.25); }
    const td = this.g.teddy, B = td && td.body; if (B && B.mesh && B.mesh.isSkinnedMesh && B.root) add(td, null, [B.mesh], () => B.root.position, () => B.root.position.y, () => 1.6, true);
    for (let i = this.who.length - 1; i >= 0; i--) if (!this.who[i].seen) { this.still(this.who[i]); this.who.splice(i, 1); }
  }
  still(w) { w.gone = true; for (const m of w.meshes) delete m.updateMatrixWorld; }

  // ---------------- the headset's (and a screen without the finishing touches): made with the house, out of sight
  build() {
    if (this.kit) return; const K = this.kit = {}, g = this.g, R = K.root = new THREE.Group(); R.name = 'tipsy'; R.visible = false; R.userData.drawAhead = R.userData.live = true;
    const own = (o, order) => { o.frustumCulled = false; o.renderOrder = order; o.raycast = () => {}; o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; o.castShadow = o.receiveShadow = false; o.name = 'tipsy'; return o; };
    // all the little lights again, twice: one lot a touch red, one a touch blue (the same shader as their own glow: glow.js)
    const src = g.room.kitLights && g.room.kitLights.halos, m0 = src && src.mesh; K.lights = []; K.src = m0;
    if (m0) { const L = src.list.filter(l => l[3] < 0.62), n = L.length, at = new Float32Array(n * 3), size = new Float32Array(n), G0 = m0.geometry; L.forEach((l, i) => { at.set([l[0], l[1], l[2]], i * 3); size[i] = l[3] * 1.15; }); const A = new THREE.InstancedBufferAttribute(at, 3), Z = new THREE.InstancedBufferAttribute(size, 1);
      if (n) for (const [cr, cg, cb] of [[1.15, 0.6, 0.5], [0.5, 0.75, 1.2]]) { const G = new THREE.InstancedBufferGeometry(), col = new Float32Array(n * 3); L.forEach((l, i) => col.set([l[4] * cr, l[5] * cg, l[6] * cb], i * 3)); G.index = G0.index; G.setAttribute('position', G0.attributes.position); G.setAttribute('uv', G0.attributes.uv); G.setAttribute('iPos', A); G.setAttribute('iSize', Z); G.setAttribute('iColor', new THREE.InstancedBufferAttribute(col, 3)); G.instanceCount = n;
        const M = m0.material.clone(); for (const u of ['uPic', 'uTime', 'uMist', 'uSun', 'uDay', 'uSky']) M.uniforms[u] = m0.material.uniforms[u]; M.defaultAttributeValues = m0.material.defaultAttributeValues; const m = own(new THREE.Mesh(G, M), 3);      // (the same picture, not a copy of it)
        K.lights.push(m); R.add(m); } }
    // whoever's near you, again: their own shape, bones and picture, seen through. (A scrap of nothing till then, so its shader's ready)
    const G = new THREE.BufferGeometry(); for (const [n, s, a] of [['position', 3, [0, -60, 0, 0, -60, 0.01, 0.01, -60, 0]], ['uv', 2, [0, 0, 0, 1, 1, 0]], ['skinWeight', 4, [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]]]) G.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(12), 4)); G.setIndex([0, 1, 2]);
    const map = K.map = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true; const bones = new THREE.Skeleton([new THREE.Bone()]); K.none = { G, bones }; K.people = []; K.shapes = new Map();
    for (let i = 0; i < PEOPLE; i++) { const m = own(new THREE.SkinnedMesh(G, new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.3, depthWrite: false })), 2); m.skeleton = bones; m.updateMatrixWorld = () => {}; K.people.push({ m, w: null, k: 0, bones }); R.add(m); }
    // the glow round the edges: goes about with your head
    const E = K.ring = own(new THREE.Mesh(new THREE.RingGeometry(0.80, 2.7, 48, 4), new THREE.ShaderMaterial({ vertexShader: RING_VS, fragmentShader: RING_FS, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uT: { value: 0 }, uA: { value: 0 } } })), 9000); E.userData.withEye = true; E.matrixAutoUpdate = E.matrixWorldAutoUpdate = true; E.position.z = -1; E.visible = false; g.camera.add(E);
    g.scene.add(R);
  }
  world(dt, k, t, xr) {
    if (!this.kit) { if (this.making) return; this.making = true; this.build(); const go = () => { this.making = false; }; this.r.compileAsync(this.kit.root, this.g.camera, this.g.scene).then(() => this.r.compileAsync(this.kit.ring, this.g.camera, this.g.scene)).then(go, go); return; }      // (a phone that's just had to drop its finishing touches: built off to the side, and there when it's ready)
    if (this.making) return; const K = this.kit, g = this.g, P = g.player, H = P.head; this.kitOn = true; K.root.visible = K.ring.visible = true;
    // one of everything a little round to the left of you, one to the right, drifting out and back: how far apart is an angle, so it's the same however far off they are
    const apart = 0.35 + 0.65 * (0.5 + 0.5 * sin(t * 0.62)); _w.set(-P.fwd.z, 0, P.fwd.x).normalize();
    const th = (0.006 + 0.026 * k) * apart, lit = smooth(k, 0.13, 0.55), src = K.src && K.src.material.uniforms;
    for (let i = 0; i < K.lights.length; i++) { const m = K.lights[i]; m.visible = lit > 0.01 && K.src.visible; if (!m.visible) continue; round(H, i ? -th : th, (0.002 + 0.010 * k) * sin(t * 0.41 + i * 2.2), 0.995, m.matrixWorld); const u = m.material.uniforms; u.uIntensity.value = src.uIntensity.value * 1.5 * lit; u.uFlicker.value = src.uFlicker.value; }
    this.double(dt, k, t, apart);
    const E = K.ring, a = E.material.uniforms, c = g.camera, h = xr ? 1 : Math.tan(c.fov * Math.PI / 360) / c.zoom; a.uT.value = t; a.uA.value = (0.16 + 0.34 * k) * smooth(k, 0, 0.1); const b = 1.0 - 0.10 * k + 0.05 * k * sin(t * 1.3); if (xr) E.scale.set(b, b, 1); else E.scale.set(h * c.aspect * b, h * b, 1);
    this.soften(k < 0.12 ? 0 : 3.1 * k * (0.72 + 0.28 * sin(t * 0.71)));
  }
  double(dt, k, t, apart) {
    const K = this.kit, H = this.g.player.head, F = this.g.player.fwd, n = k < 0.2 ? 0 : k < 0.5 ? 1 : k < 0.7 ? 2 : PEOPLE, W = this.g.scene.userData.walls, xr = this.r.xr.isPresenting;
    for (const w of this.who) { w.d = 99; if (w.small || !w.rag || !w.rag.mesh || !w.rag.mesh.visible || !w.rag.mesh.material.map) continue; const dx = w.root().x - H.x, dz = w.root().z - H.z, d = Math.hypot(dx, dz); if (d < 0.7 || d > 7 || dx * F.x + dz * F.z < d * 0.45 * Math.hypot(F.x, F.z)) continue; if (xr && W && W.ready && W.hides(w.rag.mesh, w.rag.mesh.material)) continue; w.d = d - (w.has ? 0.6 : 0); }      // (whoever's got one already keeps it, unless somebody's properly nearer)
    for (let i = 0; i < this.who.length; i++) { const w = this.who[i]; let nearer = 0; for (const o of this.who) if (o.d < w.d) nearer++; w.two = w.d < 90 && nearer < n; }
    for (const p of K.people) { if (!p.w) continue; if (p.w.gone) this.lone(p); else if (!p.w.two) { p.k -= dt * 3; if (p.k <= 0) this.lone(p); } else p.k = Math.min(1, p.k + dt * 2); }
    for (const w of this.who) if (w.two && !w.has) { let p = null; for (const q of K.people) if (!q.w) { p = q; break; } if (!p) break; p.w = w; w.has = true; p.k = 0; const R = w.rag, L = R.qlod && R.qlod.levels; p.m.geometry = this.shape(L && L.length ? L[Math.min(1, L.length - 1)].geo : R.mesh.geometry); p.m.skeleton = R.mesh.skeleton; p.m.bindMatrix.copy(R.mesh.bindMatrix); p.m.bindMatrixInverse.identity(); p.m.material.map = R.mesh.material.map; p.side = K.people.indexOf(p) % 2 ? -1 : 1; }
    for (const p of K.people) { p.m.visible = !!p.w && p.k > 0.01; if (!p.m.visible) continue; round(H, (0.010 + 0.030 * k + 0.020 * k * k) * apart * p.side, 0.008 * k * sin(t * 0.41), 1.012, p.m.matrixWorld).multiply(p.w.A); p.m.material.opacity = p.k * (0.16 + 0.30 * k); p.m.material.color.setRGB(0.70 + 0.10 * sin(t * 0.5) * k, 0.64, 0.64 - 0.10 * sin(t * 0.5) * k); }
  }
  // somebody's shape again, plain: the very same numbers on the graphics card, without the belly's (the shader that's been made ready does without)
  shape(G) { const K = this.kit; let g = K.shapes.get(G); if (!g) { g = new THREE.BufferGeometry(); g.index = G.index; for (const n of ['position', 'uv', 'skinIndex', 'skinWeight']) g.setAttribute(n, G.attributes[n]); K.shapes.set(G, g); } return g; }
  lone(p) { if (p.w) p.w.has = false; p.w = null; p.k = 0; p.m.visible = false; p.m.geometry = this.kit.none.G; p.m.skeleton = p.bones; p.m.material.map = this.kit.map; }      // (nobody's shape or picture kept hold of)
  hide() { this.kitOn = false; const K = this.kit; if (!K) return; K.root.visible = K.ring.visible = false; for (const p of K.people) this.lone(p); this.soften(0, true); }

  // how soft (0: as it always is). A few shaders a picture, going round, so it's never a wait. People hardly at all: their picture's in pieces, and
  // its smaller copies run one piece's colour into the next (blotchy faces)
  soften(v, now = false) {
    const r = this.r, gl = r.getContext(), S = this.softened, q = Math.round(v * 16) / 16; if (!q && !S.size) return;
    const set = (p) => { try { r.state.useProgram(p.program); p.getUniforms().map.xmSoft.setValue(gl, p.xmFolk ? Math.min(q, 0.6) : q); } catch (e) {} if (q) S.add(p); else S.delete(p); p.xmSoft = q; };
    if (!q) { let n = 0; for (const p of S) { if (p.program) set(p); else S.delete(p); if (!now && ++n >= 12) break; } return; }
    const L = r.info.programs; for (let i = 0, n = 0; i < 40 && n < 6 && i < L.length; i++) { const p = L[this.at = (this.at + 1) % L.length]; if (p.xmSoft === q || p.xmSoft === null || !p.program || (p.isReady && !p.isReady())) continue; if (p.xmSoft === undefined && (!SOFTENS.has(p.type) || !p.getUniforms().map.xmSoft)) { p.xmSoft = null; continue; } if (p.xmSoft === undefined) p.xmFolk = !!p.getUniforms().map.boneTexture; set(p); n++; }
  }

  // all of it away, and everything exactly as it was
  off() {
    this.on = false; this.k = this.up = this.lid = this.jolt = 0; this.better = 0; this.offered = false; for (const w of this.who) this.still(w); this.who.length = 0; this.whoT = 0; this.hx = null;
    const c = this.g.camera; if (c.rotation.z === this.rz && !this.r.xr.isPresenting) { c.rotation.z -= this.roll; c.rotation.x -= this.nod; } this.rz = null; if (c.zoom !== 1 && !this.r.xr.isPresenting) { c.zoom = 1; c.updateProjectionMatrix(); } PASS.live = false; PASS.free(); this.hide();
  }
  dispose() { this.clear(); const K = this.kit; if (K) { K.root.removeFromParent(); K.ring.removeFromParent(); for (const g of K.shapes.values()) g.dispose(); K.shapes.clear(); } this.kit = null; }
}
