// TWO BRIGHT STARS: outside, look up at the sky for a little while and, some days, a soft patch of evening comes over just there. Two bright stars come out, side by side, then all the rest,
// and they join up, star to star, into Max and Archie: the family's two dogs, who aren't here any more and are very much loved. They look at you, and wag their tails. A few soft bells, a
// kind word, and then it's an ordinary blue day again; the two bright stars are the last to go.
//
// Not every time, and not often (CHANCE, REST): it's a little thing that happens now and then in an ordinary day. Both houses, every game, a screen or a headset. It's part of the sky: it
// keeps still up there, behind the trees and the roofs, and nothing in the garden changes. All one drawing, only there while it's happening.
//
// The dogs themselves are their own photographs turned to starlight (tools/starlight.py -> assets/stars/dogs.webp); everything here about where their stars are is in those photographs' dots.
import * as THREE from 'three';
import { fxBus } from '../../audio.js'; import { step, picture } from '../../pace.js';
import { made } from '../made.js';

const LOOK = 2.6, UP = 0.42, CHANCE = 0.45, REST = 260, AGAIN = 18;      // (seconds looking up before it might; how far up that is; how likely, each look; how long till it could again; and between looks)
const GOLD = [1, 0.84, 0.5], ROSE = [1, 0.5, 0.45], WHITE = [1, 1, 1], ICE = [0.86, 0.9, 1];
// x, y: where in the patch each is, and s its size (one dot of the photograph); base: the dot its paws are at. stars: [x, y, how big, colour]; lines: star to star; tail: the picture of it (its root in its own 512 square, and where on the dog that goes)
const DOGS = [
  { x: -0.305, y: -0.36, s: 0.00088, base: 765, two: 18, stars: [[250, 125, 3.4], [425, 78, 3.2], [530, 170, 3], [578, 250, 3], [596, 470, 4], [560, 505, 2.4], [545, 640, 2.8], [470, 755, 3.4], [385, 695, 2.4], [300, 690, 2.4], [195, 765, 3.4], [158, 640, 2.8], [118, 530, 3.6], [50, 430, 4], [115, 265, 3.2], [222, 408, 3.6], [412, 383, 3.8], [313, 487, 4.2], [257, 603, 6.5, GOLD]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 0], [15, 17], [16, 17], [12, 18], [18, 5]], tail: { at: [470, 130], root: [80, 480], size: 330, from: 1, stars: [[495, 20, 2.8], [545, -60, 3], [625, -90, 3.2], [690, -50, 3.8]] }, wag: [0.30, 9.2] },
  { x: 0.295, y: -0.36, s: 0.00094, base: 850, two: 19, stars: [[250, 72, 3.4], [375, 95, 3], [455, 180, 3], [515, 345, 3], [565, 430, 3], [614, 560, 3.2], [618, 730, 3.2], [575, 840, 2.6], [140, 840, 2.6], [95, 630, 3], [130, 445, 3], [92, 372, 3], [62, 262, 3.4], [137, 197, 4.2], [165, 140, 2.8], [292, 215, 4.4], [380, 260, 2.6], [440, 585, 3.8], [370, 535, 4, ROSE], [200, 690, 6.5, ICE]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 0], [14, 15], [2, 16], [16, 17], [17, 3], [10, 18], [18, 17], [10, 19]], tail: { at: [590, 800], root: [60, 430], size: 330, from: 6, stars: [[660, 806, 2.6], [738, 772, 3], [796, 697, 3], [822, 607, 3.8]] }, wag: [0.24, 6.4] } ];
// when each thing's all there, and when it's gone (seconds): the evening, the two bright stars, the others, the lines, the dogs themselves, their tails going
const WHEN = { uSky: [0, 3.4, 35.5, 40], uTwo: [1.0, 2.8, 37.5, 41], uStar: [2.8, 6.4, 34, 37], uLine: [5.4, 10, 32, 34.5], uPic: [8.6, 12, 30.5, 34], uWag: [11, 12.5, 31, 33] }, SAY = 11.6, END = 41.2;
const clamp = THREE.MathUtils.clamp, ss = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, _d = new THREE.Vector3();

const VERT = `attribute vec4 a, b; attribute vec3 c; uniform float uS, uT, uWag; uniform vec4 uRoot[2], uNeck[2]; varying vec2 vUv, vP; varying vec4 vA; varying vec3 vC;
  void main() { vUv = uv; vA = a; vC = c; vec2 p = position.xy; vP = p;
    if (a.z >= 0.0) { int d = int(a.z + 0.5); vec4 R = uRoot[d], N = uNeck[d];
      if (a.w > 0.5) { vec2 q = p - R.xy; float far = length(q), an = uWag * R.z * sin(uT * R.w - far * 5.0) * smoothstep(0.0, 0.22, far); p = R.xy + mat2(cos(an), sin(an), -sin(an), cos(an)) * q; }
      // (a head goes over to one side a little, and back; and they breathe)
      vec2 h = p - N.xy; float w = smoothstep(0.0, N.z * 1.2, h.y + N.z * 0.35) * (1.0 - a.w), an = 0.075 * uWag * sin(uT * 0.62 + float(d) * 2.4) * w; p = N.xy + mat2(cos(an), sin(an), -sin(an), cos(an)) * h; p.y += 0.0035 * uWag * sin(uT * 1.9 + float(d)) * smoothstep(-0.5, 0.2, p.y); }
    p = (p + b.xy) * (a.x < 0.5 ? max(uS, 0.62) : uS); vec4 g = projectionMatrix * modelViewMatrix * vec4(normalize(vec3(p, -1.0)) * 29.0, 1.0); gl_Position = g; gl_Position.z = g.w * 0.99997; }`;
const FRAG = `uniform sampler2D tDogs; uniform float uT, uSky, uTwo, uStar, uLine, uPic; varying vec2 vUv, vP; varying vec4 vA; varying vec3 vC;
  void main() { vec4 o;
    if (vA.x < 0.5) { float k = vA.y * uSky, d = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5; o = vec4((vC + d / 160.0) * k, k); }
    else if (vA.x < 1.5) { vec4 t = texture2D(tDogs, vUv); float k = smoothstep(0.0, 0.45, uPic * 1.45 - vA.y) * (0.90 + 0.10 * sin(uT * 1.3 + vP.x * 5.0)); o = vec4(t.rgb * k, t.a * 0.74 * k); }
    else if (vA.x < 2.5) { float k = smoothstep(0.0, 0.03, uLine * 1.04 - vA.y - vUv.x * 0.05), e = 1.0 - abs(vUv.y); o = vec4(vec3(0.52, 0.72, 1.0) * k * (0.62 * smoothstep(0.45, 0.85, e) + 0.20 * e * e), 0.0); }
    else { vec2 q = vUv; float r2 = dot(q, q), k = vA.y < -0.5 ? uTwo : smoothstep(0.0, 0.16, uStar * 1.16 - vA.y), tw = 0.80 + 0.20 * sin(uT * (1.4 + 2.2 * fract(vA.y * 37.0)) + vA.y * 60.0), big = vA.y < -0.5 ? 1.0 : 0.55;
      float v = exp(-r2 * 60.0) * 1.5 + 0.17 / (1.0 + r2 * 60.0) * max(0.0, 1.0 - r2) + big * 0.5 * (exp(-abs(q.x) * 26.0) * exp(-abs(q.y) * 4.5) + exp(-abs(q.y) * 26.0) * exp(-abs(q.x) * 4.5)) * max(0.0, 1.0 - r2); o = vec4(vC * v * k * tw, 0.0); }
    if (o.a < 0.002 && dot(o.rgb, vec3(1.0)) < 0.004) discard; gl_FragColor = vec4(pow(max(o.rgb, 0.0), vec3(2.2)), o.a);
    #include <colorspace_fragment>
  }`;

// (a little at a time: all in one go it held up the picture you were looking at the sky in)
export async function shape() {
  const P = [], U = [], A = [], B = [], C = [], I = [], v = (x, y, u, w, a, b, c) => { P.push(x, y, 0); U.push(u, w); A.push(...a); B.push(...b, 0, 0); C.push(...c); return P.length / 3 - 1; }, quad = (i) => I.push(i, i + 1, i + 2, i, i + 2, i + 3); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  // soft clouds of light, for the evening to be made of
  const G = Array.from({ length: 400 }, rnd), n1 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, q = (a, b) => G[(((a % 20) + 20) % 20) * 20 + ((b % 20) + 20) % 20], u = f * f * (3 - 2 * f), w = g * g * (3 - 2 * g); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w; }, fog = (x, y) => n1(x * 3 + 4, y * 3 + 9) * 0.55 + n1(x * 7 + 1, y * 7) * 0.3 + n1(x * 15, y * 15 + 3) * 0.15;
  { const NX = 56, NY = 44, W = 1.42, H = 1.12, m = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k); for (let j = 0; j <= NY; j++) { await step(); for (let i = 0; i <= NX; i++) { const x = (i / NX * 2 - 1) * W, y = (j / NY * 2 - 1) * H, r = Math.hypot(x / W, y / H) + (fog(x + 3, y) - 0.5) * 0.30, al = (1 - ss(0.52, 0.97, r)) * 0.955 * (i && j && i < NX && j < NY ? 1 : 0), band = Math.exp(-(((y - 0.42 * x - 0.10) / 0.26) ** 2)) * ss(0.38, 0.75, fog(x, y)); let c = m([0.035, 0.055, 0.165], [0.13, 0.13, 0.33], ss(-0.15, -0.95, y)); c = m(c, [0.34, 0.30, 0.56], ss(0.42, 0.95, r) * 0.75); c = m(c, [0.27, 0.30, 0.52], band * 0.42); v(x, y, 0, 0, [0, al, -1, 0], [0, 0], c); } }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const q = j * (NX + 1) + i; I.push(q, q + 1, q + NX + 2, q, q + NX + 2, q + NX + 1); } }
  const at = (D, x, y) => [D.x + (x - 330) * D.s, D.y + (D.base - y) * D.s], star = (p, r, t0, dog, tail, c) => { const i = P.length / 3; for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v(p[0], p[1], u, w, [3, t0, dog, tail], [u * r, w * r], c); quad(i); };
  const small = []; for (let i = 0; i < 330; i++) { const x = (rnd() * 2 - 1) * 1.12, y = (rnd() * 2 - 1) * 0.86; if (Math.hypot(x / 1.12, y / 0.86) < 1) small.push([x, y, 0.010 + 0.016 * rnd() ** 3, rnd(), rnd()]); } for (const q of small) star(q, q[2], q[3] * 0.98, -1, 0, [0.78, 0.88, 1].map((k, i) => (k + (1 - k) * q[4]) * (0.35 + 0.6 * q[4]) * (1 - ss(0.46, 0.80, Math.hypot(q[0] / 1.42, q[1] / 1.12)))));      // (none out in the blue)
  await step();
  // each dog: its tail, then itself in front (a grid, so its head can go over to one side), in photograph dots
  DOGS.forEach((D, d) => { const T = D.tail, L = T.size, x0 = T.at[0] - T.root[0] / 512 * L, y0 = T.at[1] - T.root[1] / 512 * L, sheet = (x, y, w, h, n, u0, v0, u1, v1, tail) => { const s = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = i / n, b = j / n, p = at(D, x + a * w, y + b * h); v(p[0], p[1], u0 + (u1 - u0) * a, v0 + (v1 - v0) * b, [1, tail ? 0.35 + 0.65 * a : b * 0.75, d, tail], [0, 0], [1, 1, 1]); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = s + j * (n + 1) + i; I.push(q, q + 1, q + n + 2, q, q + n + 2, q + n + 1); } }, e = 1 / 1024; sheet(x0, y0, L, L, 14, 0.75 + e, d * 0.5 + 2 * e, 1 - e, d * 0.5 + 0.5 - 2 * e, 1); sheet(0, 0, 660, 880, 16, d * 0.375 + e, 0, d * 0.375 + 0.375 - e, 1, 0); });
  await step();
  DOGS.forEach((D, d) => { const N = D.stars.length, S = [...D.stars, ...D.tail.stars], F = D.lines.concat(D.tail.stars.map((q, i) => [i ? N + i - 1 : D.tail.from, N + i]));
    F.forEach(([i, j], k) => { const p = at(D, S[i][0], S[i][1]), q = at(D, S[j][0], S[j][1]), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, g = Math.min(0.011, l * 0.2), w = 0.0042, t = k / F.length * 0.94, s = P.length / 3; for (const [e, m] of [[0, -1], [1, -1], [1, 1], [0, 1]]) { const o = e ? q : p, z = e ? -g : g, on = e ? j : i; v(o[0], o[1], e, m, [2, t, d, on >= N ? 1 : 0], [ux * z - uy * w * m, uy * z + ux * w * m], [1, 1, 1]); } quad(s); });
    S.forEach((q, i) => { const two = i === D.two; star(at(D, q[0], q[1]), q[2] * (two ? 0.0125 : 0.0098), two ? -1 : 0.1 + 0.75 * rnd(), d, i >= N ? 1 : 0, q[3] || WHITE); }); });
  await step(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('b', new THREE.Float32BufferAttribute(B, 4)); g.setAttribute('c', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}

// ---- soft bells, a long way up: a slow little tune of its own, with an echo. And, very far off, one happy bark (Max always did have something to say)
const TUNE = [[1.1, 79], [2.0, 83], [3.6, 74], [4.4, 79], [5.2, 81], [6.0, 86], [7.6, 83], [8.4, 79], [9.2, 76], [10.0, 81], [11.6, 79], [11.6, 71], [12.4, 83], [13.2, 86], [14.8, 88], [15.6, 86], [16.4, 83], [18.0, 81], [18.8, 83], [19.6, 79], [21.2, 76], [21.2, 72], [22.0, 79], [22.8, 81], [24.4, 83], [25.2, 81], [26.0, 79], [27.6, 74], [28.4, 78], [29.2, 81], [30.8, 79], [30.8, 67], [32.4, 74], [34.8, 79], [38.2, 83], [39.6, 79]];
class Bells {
  start() { const B = fxBus(); if (!B || this.on) return; const { ctx, out } = B, g = ctx.createGain(), d = ctx.createDelay(1), f = ctx.createGain(), l = ctx.createBiquadFilter(); g.gain.value = 1; d.delayTime.value = 0.42; f.gain.value = 0.46; l.type = 'lowpass'; l.frequency.value = 2400; g.connect(out); g.connect(d); d.connect(l); l.connect(f); f.connect(d); l.connect(out); this.on = { ctx, g, d, f, l, B }; }
  note(m, loud = 1) { const A = this.on; if (!A) return; const { ctx, g } = A, t = ctx.currentTime, hz = 440 * 2 ** ((m - 69) / 12); for (const [k, v, len] of [[1, 0.050, 2.6], [2.005, 0.018, 1.5], [4.2, 0.006, 0.5]]) { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'sine'; o.frequency.value = hz * k; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v * loud, t + 0.012); e.gain.exponentialRampToValueAtTime(0.0002, t + len); o.connect(e); e.connect(g); o.start(t); o.stop(t + len + 0.05); } }
  woof(hz, wait = 0, loud = 1) { const A = this.on; if (!A) return; const { ctx, g } = A, t = ctx.currentTime + wait, o = ctx.createOscillator(), e = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz * 0.8, t); o.frequency.linearRampToValueAtTime(hz * 1.15, t + 0.04); o.frequency.exponentialRampToValueAtTime(hz * 0.6, t + 0.15); f.type = 'lowpass'; f.frequency.value = 850; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.055 * loud, t + 0.02); e.gain.exponentialRampToValueAtTime(0.0005, t + 0.17); o.connect(f); f.connect(e); e.connect(g); o.start(t); o.stop(t + 0.2); }
  stop() { const A = this.on; if (!A) return; this.on = null; const t = A.ctx.currentTime; A.g.gain.setTargetAtTime(0, t, 0.25); A.f.gain.setTargetAtTime(0, t, 0.4); setTimeout(() => { for (const n of [A.g, A.d, A.f, A.l]) try { n.disconnect(); } catch (e) {} }, 2600); }
}

export default class Stars {
  constructor(E) { this.E = E; this.up = 0; this.rest = 25; this.luck = CHANCE; this.tried = false; this.t = -1; this.kit = null; this.going = null; this.dead = false; this.away = 0; }
  // fetched the first time you look up (there's time: it's a while before anything happens)
  async bring() {
    const f = await fetch(new URL('../../../assets/stars/dogs.webp', import.meta.url).href); if (!f.ok) throw new Error('dogs ' + f.status); const b = await createImageBitmap(await f.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = new THREE.Texture(b), bin = () => { t.dispose(); b.close(); }; if (this.dead) { bin(); return; } t.flipY = false; t.needsUpdate = true; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace;      // (unpacked out of the way, not as it's sent to the chip. Top row first. Its colours are used just as they are)
    const V4 = THREE.Vector4, at = (D, x, y) => [D.x + (x - 330) * D.s, D.y + (D.base - y) * D.s], u = { tDogs: { value: t }, uS: { value: 1 }, uT: { value: 0 }, uRoot: { value: DOGS.map(D => new V4(...at(D, ...D.tail.at), ...D.wag)) }, uNeck: { value: DOGS.map((D, i) => { const [x, y, r] = i ? [330, 560, 420] : [330, 590, 420]; return new V4(...at(D, x, y), r * D.s, 0); }) } }; for (const k in WHEN) u[k] = { value: 0 };
    const M = await made('stars'), s = M ? await M.shape('stars') : await shape(); if (this.dead) { s.dispose(); bin(); return; }
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true, toneMapped: false }), o = new THREE.Mesh(s, m); o.name = 'two bright stars'; o.renderOrder = -96; o.frustumCulled = false; o.raycast = () => {}; o.userData.live = true; o.rotation.order = 'YXZ';
    await picture(); if (!this.dead) { this.E.o.renderer.initTexture(t); await this.E.ready(o); } if (this.dead) { s.dispose(); m.dispose(); bin(); return; } this.kit = { o, u, t, m, bells: new Bells() };
  }
  // are you out of doors, with nothing over you?
  get out() { const g = this.E.g, h = g.player.head; return !(g.room.indoors && g.room.indoors(h.x, h.z)); }
  update(dt) {
    if (this.t >= 0) { this.show(dt); return; } if (this.rest > 0) this.rest -= dt; const E = this.E; if (E.calm) { this.up = 0; return; }
    E.o.camera.getWorldDirection(_d); if (_d.y < Math.sin(UP)) { this.up = 0; this.tried = false; return; } if (this.tried) return; this.up += dt; if (this.up < 0.5 || !this.out) return;
    if (!this.going) this.going = this.bring().catch(e => console.warn('stars', e)); if (this.up < LOOK || !this.kit) return; this.tried = true; if (this.rest > 0) return;
    // (not today? A little likelier next time)
    if (Math.random() > this.luck) { this.luck += 0.2; this.rest = AGAIN; return; } this.begin();
  }
  begin() {
    const E = this.E, K = this.kit, R = E.g.room.skyRefs; if (!K || !R || !R.sky || !R.sky.parent) return; this.luck = CHANCE; E.o.camera.getWorldDirection(_d); const flat = E.g.player.flatMode, across = 1 / E.o.camera.projectionMatrix.elements[0], S = flat ? clamp(across * 0.94 / 0.79, 0.34, 1) : 0.86;      // (a phone held upright's a narrow window: all of it a bit smaller, so they're both in)
    K.u.uS.value = S; const pitch = Math.asin(clamp(_d.y, -1, 1)); K.o.rotation.set(clamp(pitch, 0.30 + 0.42 * S, 1.12), Math.atan2(-_d.x, -_d.z), 0); K.o.position.set(0, 0, 0); R.sky.parent.add(K.o); K.o.updateMatrixWorld(true); this.t = 0; this.away = 0; this.n = 0; this.said = this.quick = false; K.bells.start(); E.run(this, END + 3, {});
  }
  show(dt) {
    const K = this.kit, E = this.E; this.t += dt; const t = this.t; if (this.quick) { this.fast -= dt * 1.6; if (this.fast <= 0) { this.gone(); return; } }
    // (looked away for good? It doesn't hang about)
    if (!this.quick && t < 30) { E.o.camera.getWorldDirection(_d); this.away = _d.y < 0.05 ? this.away + dt : 0; if (this.away > 9) this.t = 30.4; }
    const q = this.quick ? this.fast : 1; for (const k in WHEN) { const W = WHEN[k]; K.u[k].value = q * (t < W[2] ? ss(W[0], W[1], t) : 1 - ss(W[2], W[3], t)); } K.u.uT.value = t; if (this.quick) return;
    while (this.n < TUNE.length && TUNE[this.n][0] <= t) { if (TUNE[this.n][0] > t - 0.5) K.bells.note(TUNE[this.n][1]); this.n++; }
    if (!this.said && t >= SAY) { this.said = true; K.bells.woof(560, 0.1); K.bells.woof(600, 0.36, 0.8); K.bells.woof(250, 1.5, 0.9); E.found('stars'); E.tell('⭐', 'Max and Archie', 'Good boys, both of them. Still keeping an eye on everybody.', 7); }
    if (t >= END) this.E.stop(this);
  }
  gone() { this.t = -1; this.up = 0; this.quick = false; const K = this.kit; if (K) { K.o.removeFromParent(); K.bells.stop(); } }
  // (stopped early: it goes softly, but it goes)
  off() { if (this.t < 0) return; this.rest = REST; this.tried = true; if (this.t >= END) this.gone(); else { this.quick = true; this.fast = 1; this.kit.bells.stop(); } }
  reset() { if (this.t >= 0) { this.rest = REST; this.gone(); } }
  dispose() { this.dead = true; if (this.t >= 0) this.gone(); const K = this.kit; this.kit = null; if (K) { K.o.geometry.dispose(); K.m.dispose(); K.t.dispose(); if (K.t.image.close) K.t.image.close(); } }
}
