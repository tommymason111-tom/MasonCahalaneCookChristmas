// THE PHONE, AS YOU SEE IT: its shape (held sideways, on a little pink stand you hold it by), and everything on its screen. The screen's one flat piece with one shader: what the camera sees, a picture
// that's just been taken shrinking into the corner, the ones it's kept, sliding across, and its buttons over the top (a drawing, only drawn again when one of them changes).
import * as THREE from 'three';
import { Shape } from '../dream/leap_shape.js';
import { SHOW } from './phone_roll.js';

export const W = 0.172, H = 0.0968, UP = 0.128, FRONT = 0.0035;      // (its screen, in metres; UP: from the middle of your fist to the middle of it; FRONT: how far forward its screen is)
// where things are on it: across, up, from the bottom left, 0 to 1. The little picture in the corner; the button that turns the camera round; the shutter; and, looking at pictures, back to the camera
export const THUMB = [0.028, 0.05, 0.2, 0.2], FLIP = [0.925, 0.85], SNAP = [0.925, 0.5], BACK = [0.075, 0.85];
const CW = 512, CH = 288;

export function body() {
  const S = new Shape(1500), PINK = 0xe8a0b4, DARK = 0x1d1e24, w = W + 0.014, h = H + 0.012, d = 0.0095, U = UP; S.wear('plain', DARK); for (const y of [-1, 1]) S.box(0, U + y * (H / 2 + 0.003), 0, w, 0.006, d); for (const x of [-1, 1]) S.box(x * (W / 2 + 0.0035), U, 0, 0.007, H, d);
  S.wear('plain', PINK); for (const y of [-1, 1]) { S.pipe([-w / 2, U + y * (h / 2 + 0.001), -0.0005], [w / 2, U + y * (h / 2 + 0.001), -0.0005], 0.0062, 0.0062, 8); } for (const x of [-1, 1]) S.pipe([x * (w / 2 + 0.001), U - h / 2, -0.0005], [x * (w / 2 + 0.001), U + h / 2, -0.0005], 0.0062, 0.0062, 8); for (const x of [-1, 1]) for (const y of [-1, 1]) S.ball(x * (w / 2 + 0.001), U + y * (h / 2 + 0.001), -0.0005, 0.0062, 0.0062, 0.0062, 8, 6);
  S.wear('plain', PINK).box(0, U, -0.0039, W, H, 0.001);
  // (its two cameras and the flash, at the back; a hole for the one that looks at you, at the front)
  S.wear('plain', 0x2a2b33).box(-W / 2 + 0.019, U + H / 2 - 0.014, -0.0075, 0.034, 0.024, 0.006); for (const x of [-0.0085, 0.0055]) S.wear('plain', 0x0c0d12).into(-W / 2 + 0.019 + x, U + H / 2 - 0.014, -0.0105, 0, 1, -Math.PI / 2).turned([[0.0057, 0], [0.0057, 0.002], [0, 0.002]], 14, (j) => (j > 1 ? 0x2a3a66 : 0x0c0d12)).out(); S.wear('plain', 0xfff3cf).box(-W / 2 + 0.0325, U + H / 2 - 0.009, -0.0106, 0.0032, 0.0032, 0.0012); S.wear('plain', 0x2a3a66).box(W / 2 + 0.0035, U, d / 2 + 0.0002, 0.0026, 0.0026, 0.0006);
  // (a heart on the back of its case)
  S.wear('plain', 0xfff4f7).into(0.03, U - 0.004, -0.0046, Math.PI); { const c = S.v(0, 0.002, 0, 0, 0, 1), n = 26, r = 0.00115; let was = -1, a = -1; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), q = S.v(-x * r, y * r, 0, 0, 0, 1); if (was >= 0) S.tri(c, was, q); else a = q; was = q; } } S.out();
  S.wear('plain', PINK).box(0, U - h / 2 - 0.011, 0, 0.05, 0.012, 0.02).pipe([0, U - h / 2 - 0.02, 0], [0, 0.055, 0], 0.0085, 0.0085, 10).ball(0, 0.052, 0, 0.0125, 0.0125, 0.0125, 12, 8); S.wear('plain', 0xf4c4d0).turned([[0.013, -0.05], [0.0152, -0.044], [0.0148, 0.04], [0.012, 0.046], [0.006, 0.047]], 16); for (let i = 0; i < 4; i++) S.wear('plain', PINK).hoop(0, -0.03 + i * 0.018, 0, 0.0151, 0.0012, 16, 5); S.wear('plain', PINK); for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 1.0472; S.bent([[Math.sin(a) * 0.008, -0.045, Math.cos(a) * 0.008], [Math.sin(a) * 0.03, -0.072, Math.cos(a) * 0.03], [Math.sin(a) * 0.043, -0.088, Math.cos(a) * 0.043]], [0.006, 0.0055, 0.005], 7, true); }
  const geo = S.geo('phone'); for (const a of ['lay', 'part', 'uv']) geo.deleteAttribute(a); return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true })); }      // (transparent: only so it can be drawn after everybody's speech bubbles while you're holding it: phone.js)

const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
// (uTurn: what it's showing was seen a moment ago. It's turned to where the phone's pointing now, so it moves as smoothly as your hand does. Everything's already the way a screen shows it)
const FS = `uniform sampler2D tLive, tA, tB, tUI; uniform mat3 uTurn; uniform float uOn, uWhite, uRoll, uSlide, uShrink, uHave, uUI; uniform vec4 uThumb; varying vec2 vUv;
${SHOW}
float corner(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() { vec2 u = vUv; vec3 c = vec3(0.03, 0.032, 0.045);
  if (uRoll > 0.5) { float x = u.x - uSlide; if (x < -0.012) c = photo(tB, vec2(x + 1.012, u.y)); else if (x > 1.012) c = photo(tB, vec2(x - 1.012, u.y)); else if (x > 0.0 && x < 1.0) c = photo(tA, vec2(x, u.y)); }
  else if (uOn > 0.0) { vec3 p = uTurn * vec3(u * 2.0 - 1.0, 1.0); c = mix(c, texture2D(tLive, clamp(p.xy / p.z * 0.5 + 0.5, 0.002, 0.998)).rgb, uOn); }
  vec4 k = texture2D(tUI, u) * uUI; c = c * (1.0 - k.a) + k.rgb;
  if (uHave > 0.5 && uRoll < 0.5) { vec4 R = mix(vec4(0.0, 0.0, 1.0, 1.0), uThumb, uShrink); vec2 q = (u - R.xy) / R.zw, s = vec2(1.7778, 1.0), hf = R.zw * s * 0.5; float d = corner((q - 0.5) * R.zw * s, hf, 0.03 * uShrink), e = fwidth(d) + 0.0005, edge = 0.011 * uShrink;
    if (d < edge + e) { vec3 v = vec3(0.0); if (uShrink > 0.6) { vec2 f = fwidth(q) / 3.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) v += photo(tA, q + f * vec2(float(i), float(j))); v /= 9.0; } else v = photo(tA, q);
      v = mix(v, vec3(1.0), uShrink * smoothstep(-e, e, d)); c = mix(v, c, smoothstep(edge - e, edge + e, d)); } }
  gl_FragColor = vec4(mix(c, vec3(1.0), uWhite), 1.0); }`;
export class Screen {
  constructor() {
    const cv = this.cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const T = this.tex = new THREE.CanvasTexture(cv); T.colorSpace = THREE.NoColorSpace; T.premultiplyAlpha = true; T.generateMipmaps = false; T.minFilter = THREE.LinearFilter; const B = this.blank = new THREE.DataTexture(new Uint8Array([12, 12, 16, 255]), 1, 1); B.needsUpdate = true;
    const U = this.u = { tLive: { value: B }, tA: { value: B }, tB: { value: B }, tUI: { value: T }, uTurn: { value: new THREE.Matrix3() }, uOn: { value: 0 }, uWhite: { value: 0 }, uRoll: { value: 0 }, uSlide: { value: 0 }, uShrink: { value: 1 }, uHave: { value: 0 }, uUI: { value: 1 }, uThumb: { value: new THREE.Vector4(...THUMB) } };
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, transparent: true })); this.mesh.position.set(0, UP, FRONT); this.mesh.name = 'phone screen'; this.shown = null; this.draw('lock'); }
  // its buttons, and what it says. what: 'lock' (stood on its stand), 'cam' or 'roll'; hint: a line along the bottom; n of all: which picture
  draw(what, hint = '', n = 0, all = 0) {
    const key = [what, hint, n, all].join('|'); if (key === this.shown) return; this.shown = key; const g = this.cv.getContext('2d'), w = CW, h = CH; g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
    const at = (p) => [p[0] * w, (1 - p[1]) * h], disc = (p, r, c = 'rgba(12,14,24,0.62)') => { const [x, y] = at(p); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); return [x, y]; };
    if (what === 'lock') { const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#ffb3cd'); k.addColorStop(0.55, '#ff7fae'); k.addColorStop(1, '#c9508f'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.16)'; for (const [x, y, r] of [[60, 230, 90], [470, 40, 110], [300, 300, 60]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.fillStyle = '#fff'; g.font = '600 25px Fredoka, sans-serif'; g.fillText('Christmas Day', w / 2, 44); camera(g, w / 2, 134, 1.75, '#fff', '#ff6ba0'); g.font = '600 38px Fredoka, sans-serif'; g.fillText('Say cheese!', w / 2, 234); }
    if (what === 'cam') {
      { const [x, y] = disc(FLIP, 25); g.strokeStyle = '#fff'; g.lineWidth = 3.4; for (const a of [0, Math.PI]) { g.beginPath(); g.arc(x, y, 12.5, a + 0.35, a + 2.75); g.stroke(); const e = a + 2.75, ex = x + 12.5 * Math.cos(e), ey = y + 12.5 * Math.sin(e); g.beginPath(); g.moveTo(ex + 8 * Math.cos(e - 0.15), ey + 8 * Math.sin(e - 0.15)); g.lineTo(ex + 1.5 * Math.cos(e + 1.57), ey + 1.5 * Math.sin(e + 1.57)); g.lineTo(ex - 7 * Math.cos(e + 0.1), ey - 7 * Math.sin(e + 0.1)); g.stroke(); } }
      { const [x, y] = at(SNAP); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 6; g.strokeStyle = '#fff'; g.lineWidth = 4.5; g.beginPath(); g.arc(x, y, 27, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 20.5, 0, 7); g.fill(); g.shadowBlur = 0; }
    } else if (what === 'roll') {
      { const [x, y] = disc(BACK, 26); camera(g, x, y, 0.62, '#fff', '#2a2c38'); }
      if (n > 1) arrow(0.065, -1); if (n < all) arrow(0.935, 1); g.font = '600 22px Fredoka, sans-serif'; pill(`${n} of ${all}`, w / 2, (1 - 0.88) * h); }
    function arrow(x, d) { const [X, Y] = disc([x, 0.46], 25); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(X - d * 5, Y - 11); g.lineTo(X + d * 6, Y); g.lineTo(X - d * 5, Y + 11); g.stroke(); }
    function pill(s, x, y) { const q = g.measureText(s).width + 30; g.fillStyle = 'rgba(12,14,24,0.66)'; g.beginPath(); g.roundRect(x - q / 2, y - 18, q, 36, 18); g.fill(); g.fillStyle = '#fff'; g.fillText(s, x, y + 1); }
    if (hint) { g.font = '600 23px Fredoka, sans-serif'; pill(hint, w * (what === 'cam' && all ? 0.57 : 0.5), h - 30); } this.tex.needsUpdate = true; }
  // where on it a finger, or a tap, is: from the phone's own measurements
  static at(x, y) { return [x / W + 0.5, (y - UP) / H + 0.5]; }
  dispose() { this.tex.dispose(); this.blank.dispose(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
// a little camera
export function camera(g, x, y, k, c, eye) { g.fillStyle = c; g.beginPath(); g.roundRect(x - 29 * k, y - 17 * k, 58 * k, 40 * k, 8 * k); g.fill(); g.beginPath(); g.roundRect(x - 12 * k, y - 25 * k, 24 * k, 14 * k, 5 * k); g.fill(); g.fillStyle = eye; g.beginPath(); g.arc(x, y + 3 * k, 12.5 * k, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y + 3 * k, 7 * k, 0, 7); g.fill(); g.fillStyle = eye; g.beginPath(); g.arc(x + 21 * k, y - 9 * k, 2.8 * k, 0, 7); g.fill(); }
