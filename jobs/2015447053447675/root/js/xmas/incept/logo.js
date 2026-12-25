// WHAT COMES UP WHEN IT'S SWITCHED ON (inside.js): the dark, and the game's name in blocks dropping in a letter at a time, while the house behind it is being made. Stood still in front of you: it never moves with your head
import * as THREE from 'three';
import { Blocks, Movers, Bits, Look } from './blocks.js';
import { letter } from './art.js';

const NAMES = [null, { over: 'CHRISTMAS DAY AT', big: "NAN'S 64", under: '1 TO 9 PLAYERS. 1 PUDDING.', cols: [0xff4a52, 0x3cc45a, 0xffc92e, 0x58a8ff] }, { over: 'CHRISTMAS DAY AT', big: "NAN'S 8", under: 'HALF THE COLOURS. TWICE AS SLOW.', cols: [0xfff0c0, 0xe87ca4, 0xfff0c0, 0xe87ca4] }, { over: 'CHRISTMAS DAY AT', big: "NAN'S 1", under: '1 NAN.', cols: [0xffc76a, 0xffc76a, 0xffc76a, 0xffc76a] }];
const BACK = [0, 0x10143c, 0x20124e, 0x1c081c], K = 0.062, GAP = 0.05;

export class Logo {
  constructor(I, level) {
    this.I = I; const D = this.D = NAMES[level], L = this.look = new Look(I.art); L.tones(null, BACK[level], 30, 60, 0); this.t = 0; this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(BACK[level]); const B = new Blocks(I.art, 5200), n = this.n = D.big.length; let w = 0; this.at = []; for (const ch of D.big) { const thin = ch === "'" ? 2 : ch === ' ' ? 2.4 : 5; this.at.push([w + thin * K / 2, thin]); w += (thin + 0.85) * K; } this.w = w - 0.85 * K; this.at.forEach((a, i) => { a[0] -= this.w / 2; const ch = D.big[i], col = D.cols[i % D.cols.length]; if (ch === ' ') return; B.part = i; const rows = letter(ch), on = (x, y) => y >= 0 && y < 7 && x >= 0 && x < 5 && rows[y] & (16 >> x), left = ch === "'" ? 1.5 : 0;
      for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (on(x, y)) { const X = (x - 2.5 + (ch === "'" ? 0 : 0) - left * 0) * K, Y = (3 - y - 0.5) * K, dark = ((col >> 16 & 255) * 0.5 | 0) << 16 | ((col >> 8 & 255) * 0.5 | 0) << 8 | ((col & 255) * 0.55 | 0); let no = ''; if (on(x + 1, y)) no += 'r'; if (on(x - 1, y)) no += 'l'; if (on(x, y - 1)) no += 'u'; if (on(x, y + 1)) no += 'd'; B.box(X, X + K, Y, Y + K, -K * 1.1, K * 1.1, { c: dark, f: { c: col }, b: { c: col }, u: { c: col }, no }); } });
    this.M = new Movers(L, n); this.scene.add(this.M.build(B)); this.bits = new Bits(I.art, L, 200); this.scene.add(this.bits.mesh); this.tris = this.M.tris; this.flakes = Array.from({ length: 46 }, () => { const a = Math.random() * 6.28, r = 2.2 + Math.random() * 3.5; return [Math.cos(a) * r, Math.random() * 4.5, Math.sin(a) * r, 0.25 + Math.random() * 0.3]; }); this.done = false; this.p = new THREE.Vector3(); this.yaw = 0; }
  // stood in front of where you're looking, straight up
  place(eye, yaw) { this.yaw = yaw; this.p.set(eye.x - Math.sin(yaw) * 2.3, eye.y + 0.02, eye.z - Math.cos(yaw) * 2.3); this.floor = eye.y - 1.6; }
  update(dt) { this.t += dt; const t = Math.floor(this.t * 20) / 20, M = this.M, B = this.bits, c = Math.cos(this.yaw), s = Math.sin(this.yaw), k = this.I.narrow || 1; this.look.eye.copy(this.I.eye); B.begin();
    for (let i = 0; i < this.n; i++) { const u = Math.min(1, Math.max(0, (t - 0.12 - i * 0.07) / 0.38)), q = u < 1 ? 1 - Math.abs(Math.cos(u * Math.PI * 1.5)) * (1 - u) : 1, x = this.at[i][0] * k; if (u <= 0 || this.D.big[i] === ' ') { M.hide(i); continue; } const sway = Math.sin(this.t * 1.8 + i * 0.5) * 0.10; M.put(i, this.p.x + c * x, this.p.y + (1 - q) * 1.6 + GAP, this.p.z - s * x, this.yaw + sway + (1 - u) * 5, 0, 0, k); }
    if (t > 0.75) { B.say(this.D.over, this.p.x, this.p.y + 0.37 * k + GAP, this.p.z, 0.064 * k, 0xffffff); } if (t > 1.05) B.say(this.D.under, this.p.x, this.p.y - 0.36 * k + GAP, this.p.z, 0.044 * k, 0xc8d4ff);
    for (const f of this.flakes) { const y = this.floor + ((f[1] - this.t * f[3]) % 4.5 + 4.5) % 4.5; B.pic('solid', this.I.eye.x * 0 + this.p.x + s * 2.3 + f[0], y, this.p.z + c * 2.3 + f[2], 0.028, 0.028, 0xb8c4f0); } if (this.busy) { const n = Math.floor(this.t * 5) % 4; B.say('.'.repeat(n), this.p.x, this.p.y - 0.52 * k, this.p.z, 0.05, 0x8894d0); } B.end(); M.send(); }
  dispose() { this.M.dispose(); this.bits.dispose(); this.look.dispose(); this.scene = null; }
}
