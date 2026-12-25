// THE SELECTION BOX: a round purple tub of Heroes (the owner's picture), its lid on. One shape and one picture for the lot: the label
// goes twice round the side, so there's a front whichever way it's stood, and the lid has its own. The label's drawn here, letters and
// all (no lettering that might not be on a phone or a headset), once, the first time there's a tub about.
import * as THREE from 'three';

const N = 1024, SIDE = 208, LID = 800, TAU = Math.PI * 2, PURPLE = '#5f3cab', RIM = '#6e4bbd', DEEP = '#41208a', GOLD = '#e8c67a';
const star = (g, x, y, R, r = R * 0.5, a0 = -Math.PI / 2) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = a0 + i * Math.PI / 5, q = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };

// ---- the letters: HEROES, thick and white, a star in the O. One high, from x; how wide it was
const BAR = 0.27, ARM = 0.225;
const LET = {
  H: (g) => { g.rect(0, 0, BAR, 1); g.rect(0.56, 0, BAR, 1); g.rect(0.2, 0.385, 0.42, 0.23); g.fill(); return 0.83; },
  E: (g) => { g.rect(0, 0, BAR, 1); for (const y of [0, 0.3875, 1 - ARM]) g.rect(0.2, y, y > 0.3 && y < 0.5 ? 0.38 : 0.45, ARM); g.fill(); return 0.65; },
  R: (g) => { g.rect(0, 0, BAR, 1); g.fill(); g.beginPath(); g.moveTo(0.2, 0); g.lineTo(0.44, 0); g.bezierCurveTo(0.86, 0, 0.86, 0.66, 0.44, 0.66); g.lineTo(0.2, 0.66); g.lineTo(0.2, 0.45); g.lineTo(0.42, 0.45); g.bezierCurveTo(0.55, 0.45, 0.55, 0.21, 0.42, 0.21); g.lineTo(0.2, 0.21); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0.3, 0.6); g.lineTo(0.58, 0.56); g.lineTo(0.82, 1); g.lineTo(0.51, 1); g.closePath(); g.fill(); return 0.82; },
  O: (g, hole) => { g.arc(0.53, 0.5, 0.53, 0, TAU); g.fill(); if (hole) { g.fillStyle = hole; star(g, 0.53, 0.515, 0.34, 0.15); g.fill(); } return 1.06; },
  S: (g) => { g.lineWidth = 0.235; g.moveTo(0.62, 0.2); g.bezierCurveTo(0.5, 0.09, 0.13, 0.08, 0.13, 0.3); g.bezierCurveTo(0.13, 0.52, 0.6, 0.45, 0.6, 0.7); g.bezierCurveTo(0.6, 0.93, 0.2, 0.93, 0.05, 0.78); g.stroke(); return 0.72; },
};
const GAP = 0.055, WIDE = 0.83 + 0.65 + 0.82 + 1.06 + 0.65 + 0.72 + GAP * 5;
function heroes(g, cx, y, h) {
  for (const [dx, dy, col, hole] of [[0.05, 0.07, '#26105a', null], [0, 0, '#ffffff', DEEP]]) { let x = cx - WIDE * h / 2;
    for (const c of 'HEROES') { g.save(); g.translate(x + dx * h, y + dy * h); g.scale(h, h); g.fillStyle = g.strokeStyle = col; g.beginPath(); const w = LET[c](g, hole); g.restore(); x += (w + GAP) * h; } }
}
// ---- the gold handwriting over it: each letter one line of the pen (its own height 1, up is up), and how far on the next one starts
const PEN = [
  ['M1.5 1.45C1.55 2.1 1 2.15 .6 1.6C.1 .95 .1 .08 .7 0C1.1-.03 1.4 .15 1.65 .5', 1.6],
  ['M.95 .85C.7 1.1 .2 1 .1 .5C.05 .1 .3-.1 .55 .1C.8 .3 .95 .7 1 .98C.9 .5 .85 .05 1.05 0C1.2 0 1.3 .2 1.4 .42', 1.3],
  ['M.95 .85C.7 1.1 .2 1 .1 .5C.05 .1 .3-.1 .55 .1C.8 .3 1.05 1.1 1.2 2.15C1.1 1.3 .85 .05 1.1 0C1.25 0 1.35 .2 1.45 .42', 1.4],
  ['M0 .42C.35 .9 .65 1.6 .6 2C.55 2.35 .32 1.95 .26 1.35C.2 .6 .15 0 .5 0C.92 0 1.02 .6 .86 .88C.95 .72 1.15 .75 1.4 .95', 1.3],
  ['M.1 .95C.05 .5 .05 0 .4 0C.7 .05 .85 .5 .95 .95C.9 .5 .85 0 1.1 0C1.25 0 1.35 .2 1.42 .42', 1.3],
  ['M.1 .4C.25 .7 .3 .95 .35 1.08C.42 .85 .62 .88 .78 .88C.68 .5 .6 0 .85 0C1 0 1.1 .2 1.2 .42', 1.1],
  ['M.1 .95C.05 .5 .1 .1 .4 .1C.7 .15 .85 .6 .95 .95C.85 .3 .7-.9 .3-.95C-.15-.95 .1-.35 1.5 .35', 1.4],
];
function script(g, cx, y, h, col = GOLD) {      // y: the line it's written on; h: how tall a small letter is
  const wide = PEN.reduce((s, p) => s + p[1], 0); g.save(); g.translate(cx, y); g.transform(h, 0, 0.28 * h, -h, 0, 0); g.translate(-wide / 2, 0); g.strokeStyle = col; g.lineWidth = 0.2; g.lineCap = g.lineJoin = 'round';
  for (const [d, on] of PEN) { g.stroke(new Path2D(d)); g.translate(on, 0); } g.restore();
}
function small(g, s, cx, y, px, gap, col = GOLD) { g.fillStyle = col; g.font = `700 ${px}px Fredoka, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const w = [...s].map(c => g.measureText(c).width), all = w.reduce((a, b) => a + b, 0) + gap * (s.length - 1); let x = cx - all / 2; [...s].forEach((c, i) => { g.fillText(c, x + w[i] / 2, y); x += w[i] + gap; }); }

// ---- the little bars printed round it: a wrapper with crimped ends, its name, a shine along the top; some with an end torn off
const SWEETS = {
  crunchie: { a: '#ffcf2e', b: '#e88a10', band: '#d3202c', t: 'crunchie', u: 'bits', c: '#fff', torn: '#d98a2a' }, twirl: { a: '#43208f', b: '#2c1269', t: 'Twirl', c: '#ffd83a' },
  dairy: { a: '#3f1f8c', b: '#2a1068', t: 'DAIRY', u: 'MILK', c: '#fff' }, decker: { a: '#f08420', b: '#c85a10', band: '#2a2f86', t: 'DOUBLE', u: 'DECKER', c: '#fff', torn: '#4a2412' },
  fudge: { a: '#f2a82a', b: '#d87a16', band: '#7a2a9a', t: 'Fudge', c: '#fff' }, egg: { a: '#e03040', b: '#a0142c', t: 'CREME EGG', u: 'TWISTED', c: '#ffe04a', twist: true },
};
function bar(g, k, x, y, w, rot) {
  const s = SWEETS[k], h = w * 0.44, e = w * 0.085, z = 7; g.save(); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(20,4,60,.55)'; g.shadowBlur = w * 0.07; g.shadowOffsetY = w * 0.035;
  const shape = () => { g.beginPath(); const L = -w / 2, T = -h / 2; for (let i = 0; i <= z; i++) g.lineTo(L + (i % 2 ? 0 : e * 0.5), T + h * i / z); g.quadraticCurveTo(0, h / 2 + h * 0.07, w / 2, h / 2); for (let i = z; i >= 0; i--) g.lineTo(w / 2 - (i % 2 ? 0 : e * 0.5), T + h * i / z); g.quadraticCurveTo(0, T - h * 0.07, L, T); g.closePath(); };
  const p = g.createLinearGradient(0, -h / 2, 0, h / 2); p.addColorStop(0, s.a); p.addColorStop(0.55, s.a); p.addColorStop(1, s.b); shape(); g.fillStyle = p; g.fill(); g.shadowColor = 'transparent'; g.save(); shape(); g.clip();
  if (s.twist) { g.strokeStyle = 'rgba(70,20,120,.85)'; g.lineWidth = h * 0.13; for (const q of [-1, 1]) for (let i = 1; i < 4; i++) { g.beginPath(); g.arc(q * w * 0.5, 0, h * 0.24 * i, 0, TAU); g.stroke(); } }
  if (s.band) { g.fillStyle = s.band; g.beginPath(); g.ellipse(0, 0, w * 0.4, h * 0.36, 0, 0, TAU); g.fill(); }
  if (s.torn) { g.fillStyle = '#efe6dc'; g.beginPath(); g.moveTo(w * 0.31, -h); for (let i = 0; i <= 8; i++) g.lineTo(w * (0.31 + (i % 2) * 0.04), -h * 0.55 + h * 1.1 * i / 8); g.lineTo(w, h); g.lineTo(w, -h); g.fill(); g.fillStyle = '#4a2412'; g.fillRect(w * 0.36, -h * 0.46, w, h * 0.92); g.fillStyle = s.torn; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(w * (0.4 + (i * 37 % 9) / 90), h * (-0.36 + (i * 53 % 12) / 16.5), h * 0.075, 0, TAU); g.fill(); } }
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-w * 0.05, -h * 0.4, w * 0.42, h * 0.09, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) g.fillRect(q * w * 0.5 - q * e * (0.55 + i * 0.4) - w * 0.004, -h, w * 0.008, h * 2);
  const cx = s.torn ? -w * 0.07 : 0, fit = (t, px, y0) => { g.font = `italic 900 ${px}px "Arial Black", Arial, sans-serif`; const m = g.measureText(t).width, m1 = w * (s.torn ? 0.6 : 0.72); if (m > m1) g.font = `italic 900 ${px * m1 / m}px "Arial Black", Arial, sans-serif`; g.lineJoin = 'round'; g.strokeStyle = 'rgba(30,6,60,.6)'; g.lineWidth = h * 0.07; g.strokeText(t, cx, y0); g.fillStyle = s.c; g.fillText(t, cx, y0); };
  g.textAlign = 'center'; g.textBaseline = 'middle'; if (s.u) { fit(s.t, h * 0.36, -h * 0.13); fit(s.u, h * 0.34, h * 0.2); } else fit(s.t, h * 0.5, h * 0.03); g.restore(); g.restore();
}
// the big star behind the name, a shade off the purple, with a fine gold line round it, and creases all over like a cut stone
function ground(g, w, h, cx, cy, R, tilt, r = R * 0.5) {
  const p = g.createRadialGradient(cx, cy, R * 0.1, cx, cy, Math.max(w, h) * 0.62); p.addColorStop(0, '#6b47ba'); p.addColorStop(0.55, PURPLE); p.addColorStop(1, '#52309c'); g.fillStyle = p; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(150,120,220,.16)'; g.lineWidth = 1.5; for (let i = 0; i < 46; i++) { const x = (i * 397) % w, y = (i * 211) % h, a = i * 2.4, l = 60 + (i * 53) % 90; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.lineTo(x + Math.cos(a + 1.1) * l, y + Math.sin(a + 1.1) * l); g.stroke(); }
  star(g, cx, cy, R, r, tilt); g.fillStyle = DEEP; g.globalAlpha = 0.72; g.fill(); g.globalAlpha = 1; g.strokeStyle = GOLD; g.lineWidth = 2.2; g.stroke();
}
// ---- down the right-hand side of the picture, where there was nothing: what's inside (choctub.js). A bar of each kind, whole (its wrapper right out to its
// corners), the foils the Quality Street come in, the inside of the tub (light at the top, dark at the bottom), and NAN'S, for the lid of hers
export const BARS = ['crunchie', 'twirl', 'dairy', 'decker', 'fudge', 'egg'], FOILS = ['#7a2a9a', '#d8a628', '#d01f3c', '#158a45', '#1f5fd0', '#ea7a1c', '#e8509a', '#8a5a2c'];
const SX = LID + 8, box = (x, y, w, h) => [x / N, 1 - (y + h) / N, (x + w) / N, 1 - y / N];      // (u0, v0, u1, v1)
export const PLAIN = [(LID + 20) / N, 1 - 20 / N], NANS = box(SX + 44, 4, 164, 62), INSIDE = box(SX, 730, 200, 78), barUV = (k) => box(SX + 4, 76 + k * 88 + 3, 200, 78), foilUV = (k) => box(SX + (k % 4) * 52 + 2, 606 + (k >> 2) * 62 + 2, 44, 54);
function spare(g) {
  BARS.forEach((k, i) => { const x = SX + 4, y = 76 + i * 88, s = SWEETS[k], p = g.createLinearGradient(0, y, 0, y + 84); p.addColorStop(0, s.a); p.addColorStop(0.55, s.a); p.addColorStop(1, s.b); g.save(); g.beginPath(); g.rect(x - 4, y, 208, 84); g.clip(); g.fillStyle = p; g.fillRect(x - 4, y, 208, 84);
    const torn = s.torn; s.torn = 0; bar(g, k, x + 100, y + 42, 200, 0); s.torn = torn; g.restore(); });
  FOILS.forEach((c, i) => { const x = SX + (i % 4) * 52, y = 606 + (i >> 2) * 62; g.save(); g.beginPath(); g.rect(x, y, 48, 58); g.clip(); g.fillStyle = c; g.fillRect(x, y, 48, 58);
    const p = g.createLinearGradient(x, y, x + 48, y + 10); [[0, 0], [0.22, 0.12], [0.34, 0.6], [0.44, 0.1], [0.62, 0], [0.74, 0.34], [0.84, 0.04], [1, 0]].forEach(([q, a]) => p.addColorStop(q, `rgba(255,255,255,${a})`)); g.fillStyle = p; g.fillRect(x, y, 48, 58);
    for (let k = 0; k < 13; k++) { g.strokeStyle = k % 2 ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.2)'; g.lineWidth = 1 + (k % 3) * 0.5; g.beginPath(); g.moveTo(x + (k * 23) % 48, y + (k * 31) % 58); g.lineTo(x + (k * 37 + 9) % 48, y + (k * 17 + 20) % 58); g.stroke(); } g.restore(); });      // (creased all over)
  { const p = g.createLinearGradient(0, 726, 0, 812); p.addColorStop(0, '#6a46b8'); p.addColorStop(0.35, '#4a2a8c'); p.addColorStop(1, '#1c0c40'); g.fillStyle = p; g.fillRect(SX - 6, 726, 214, 86); }
  g.save(); g.translate(SX + 126, 35); g.fillStyle = '#4b1a86'; g.beginPath(); g.roundRect ? g.roundRect(-82, -31, 164, 62, 10) : g.rect(-82, -31, 164, 62); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke(); g.fillStyle = '#ffd84a'; g.font = '700 44px Fredoka, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("NAN'S", 0, 2, 146); g.restore();
}
export function tubLabel() {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = RIM; g.fillRect(0, 0, N, N);
  // the lid, from above
  g.save(); g.beginPath(); g.rect(0, 0, LID, LID); g.clip(); const m = LID / 2; ground(g, LID, LID, m, m + 20, 480, -Math.PI / 2 + 0.12);
  for (const [k, x, y, w, r] of [['egg', 0.29, 0.21, 150, -0.3], ['twirl', 0.52, 0.13, 150, 0.12], ['decker', 0.74, 0.235, 168, 0.32], ['crunchie', 0.23, 0.75, 172, 0.28], ['dairy', 0.5, 0.855, 162, -0.08], ['fudge', 0.765, 0.745, 160, -0.32]]) bar(g, k, x * LID, y * LID, w, r);
  script(g, m - 12, 306, 36); heroes(g, m, 330, 122); small(g, 'SHARE GOOD TIMES', m, 506, 27, 7); g.restore();
  // round the side: half of it, with the name in the middle
  g.save(); g.translate(0, N - SIDE); g.beginPath(); g.rect(0, 0, N, SIDE); g.clip(); ground(g, N, SIDE, N / 2, SIDE * 0.62, 330, -Math.PI / 2, 205);
  for (const [k, x, y, w, r] of [['egg', 0.07, 0.42, 116, 0.35], ['crunchie', 0.2, 0.68, 138, -0.2], ['twirl', 0.8, 0.7, 118, 0.2], ['decker', 0.925, 0.44, 132, -0.25]]) bar(g, k, x * N, y * SIDE, w, r);
  script(g, N / 2 - 6, 70, 20); heroes(g, N / 2, 82, 74); small(g, 'SHARE GOOD TIMES', N / 2, 186, 17, 5);
  const s = g.createLinearGradient(0, 0, 0, SIDE); s.addColorStop(0, 'rgba(16,2,50,.45)'); s.addColorStop(0.09, 'rgba(16,2,50,0)'); s.addColorStop(0.88, 'rgba(16,2,50,0)'); s.addColorStop(1, 'rgba(16,2,50,.4)'); g.fillStyle = s; g.fillRect(0, 0, N, SIDE); g.restore();
  spare(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---- the tub: turned like a pot, 56 round. Its front (the middle of the label, the tab on the lid) faces +Z
const SEG = 56, R = 0.0725, Y0 = -0.0277, Y1 = 0.0277;
export function tubGeo() {
  const P = [], U = [], I = [], plain = PLAIN;      // (plain: the lid's own purple, off to the side of the picture)
  // a band from one ring to the next: rows of [radius, height, its v on the label (none: plain)]
  const spin = (rows, side) => { const at = P.length / 3; rows.forEach(([r, y, v, tab]) => { for (let i = 0; i <= SEG; i++) { const t = i / SEG, a = t * TAU + Math.PI, f = Math.max(0, 1 - Math.abs(t - 0.5) * SEG / 3.2), dy = tab ? -0.0042 * Math.min(1, f * 2.2) : 0;
      P.push(Math.sin(a) * r, y + dy, Math.cos(a) * r); if (side) { const u = (t * 2 + 0.5) % 1; U.push(u, v); } else if (v === 'lid') U.push((LID / 2 + Math.sin(a) * r / LR * LID * 0.5) / N, 1 - (LID / 2 + Math.cos(a) * r / LR * LID * 0.5) / N); else U.push(...plain); } });
    for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < SEG; i++) { const a = at + k * (SEG + 1) + i, b = a + SEG + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } };
  const LR = 0.0665, yl = Y1 - 0.0088;      // (the lid's picture; where the rim comes down to)
  // underneath, and the curve up to the side
  spin([[0.00001, Y0 + 0.0012], [0.056, Y0 + 0.0012], [0.0575, Y0], [0.0605, Y0], [0.0628, Y0 + 0.0012], [0.0638, Y0 + 0.0036]]);
  // the side, twice round: two halves, so the picture doesn't run backwards over the join
  const at = P.length / 3, H = SEG / 2, rows = [[0.0638, Y0 + 0.0036, 0], [0.0655, -0.012, 0.34], [0.0672, 0.004, 0.68], [0.0687, yl + 0.0005, 1]];
  for (const half of [0, 1]) rows.forEach(([r, y, v]) => { for (let i = 0; i <= H; i++) { const a = (i / H - 0.5 + half) * Math.PI; P.push(Math.sin(a) * r, y, Math.cos(a) * r); U.push(0.002 + 0.996 * i / H, (v * (SIDE - 4) + 2) / N); } });
  for (const half of [0, 1]) for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < H; i++) { const a = at + half * rows.length * (H + 1) + k * (H + 1) + i, b = a + H + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  // the lid: under its rim, round it, over the raised edge and down on to the top
  spin([[0.0680, yl, null, 1], [0.0716, yl, null, 1], [0.0724, yl + 0.0009, null, 1], [R, Y1 - 0.0024], [0.0720, Y1 - 0.0008], [0.0706, Y1], [0.0690, Y1 - 0.0001], [0.0676, Y1 - 0.0012], [LR, Y1 - 0.0022]]);
  spin([[LR, Y1 - 0.0022, 'lid'], [0.035, Y1 - 0.0019, 'lid'], [0.00001, Y1 - 0.0018, 'lid']]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); seams(g); g.computeBoundingSphere(); return g;
}
// (the same spot made twice for its picture shades as one, wherever the two sides of it face nearly the same way: no line down the join)
function seams(g) {
  const p = g.attributes.position, n = g.attributes.normal, M = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e5)).join(); (M.get(k) || M.set(k, []).get(k)).push(i); }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), out = n.array.slice(); for (const L of M.values()) if (L.length > 1) for (const i of L) { b.set(0, 0, 0); a.fromBufferAttribute(n, i); for (const j of L) { const d = a.x * n.getX(j) + a.y * n.getY(j) + a.z * n.getZ(j); if (d > 0.7) b.set(b.x + n.getX(j), b.y + n.getY(j), b.z + n.getZ(j)); } b.normalize(); out.set([b.x, b.y, b.z], i * 3); } n.array.set(out);
}
let geo = null, mat = null;
export const tubMat = () => { tubMesh(); return mat; }, tubShape = () => { tubMesh(); return geo; };
export function tubMesh() { if (!geo) { geo = tubGeo(); mat = new THREE.MeshPhongMaterial({ map: tubLabel(), shininess: 60, specular: 0x4a4458 }); } return new THREE.Mesh(geo, mat); }
