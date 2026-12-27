// Christmas cards, gift tags and paper for the headset menus: painted on canvases once, hung in Nan's hallway (vrhall.js).
// Everything is sized in metres and painted at PX dots to the metre, which is as sharp as a Quest 3 can show at arm's length.
// LIFELIKE, AND CHEAP: each is thick card in one draw, with a gilt bevel, and one little shader of its own (LOOK) that no lamp in the hall is worked out for. What's printed says how deep
// it's pressed: that's kept in the picture's see-through part (which a solid card has no other use for): 1 is the paper, 0.88 ink pressed into it, 0.5 real gold foil. The shader shades the
// edges of whatever's pressed, and the foil shows a small picture of the hall behind you (HALLWAY), so it catches the light as your head moves.
import * as THREE from 'three';

export const PX = 1400;
export const INK = '#3b1a16', RED = '#a8182a', GREEN = '#1f5a3c', GOLD = '#c9973a', PLUM = '#4f3a86', CREAM = '#fbf4e6';
export const TITLE = '"Mountains of Christmas", Georgia, serif', TEXT = 'Fredoka, "Trebuchet MS", sans-serif';
let _s = 11; const R = () => (_s = (_s * 16807) % 2147483647) / 2147483647;

export function paint(w, h, draw, k = PX) {
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.scale(k / 1000, k / 1000);      // (draw in millimetres)
  draw(g, w * 1000, h * 1000); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.redrawn = true; return t;      // (redrawn: some of them are painted on again: picsgo.js)
}
// (the same for a solid card (cardMesh): what's pressed and what's foil go in as it's drawn. Flat pictures inside a house (vrparts.js: sheet) must stay solid all over, so only in here)
let SOLID = false; export const solid = (f) => { const was = SOLID; SOLID = true; try { return f(); } finally { SOLID = was; } };
export const print = (w, h, draw, k = PX) => solid(() => paint(w, h, draw, k));
const INKED = 0.12, GILT = 0.5;
function press(g, f, k = INKED) { if (!SOLID) return; g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = `rgba(0,0,0,${k})`; f(); g.restore(); }
// a bit of paper to fill things with: soft clouds and little fibres. tint: its light and dark; tooth: how rough it is to the light
let GR = null; function grain() {
  if (GR) return GR; const N = 256, one = document.createElement('canvas'), mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }; one.width = one.height = 64; const q = one.getContext('2d'), I = q.createImageData(64, 64), D = I.data; for (let i = 0; i < 4096; i++) { const v = R() - 0.5, o = i * 4; D[o] = v > 0 ? 255 : 104; D[o + 1] = v > 0 ? 255 : 74; D[o + 2] = v > 0 ? 250 : 40; D[o + 3] = Math.abs(v) * 2 * 255; } q.putImageData(I, 0, 0);
  const lay = (g, L) => { for (const [n, a] of L) { g.globalAlpha = a; g.imageSmoothingQuality = 'high'; const s = N / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) g.drawImage(one, x * s, y * s, s, s); } g.globalAlpha = 1; };
  const a = mk(), g = a.getContext('2d'); lay(g, [[1, 0.05], [2, 0.045], [4, 0.03]]); g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = 12 + R() * (N - 24), y = 12 + R() * (N - 24), t = R() * 6.28, l = 3 + R() * 7; g.strokeStyle = R() < 0.6 ? 'rgba(255,255,255,0.16)' : 'rgba(120,86,48,0.10)'; g.lineWidth = 0.6 + R() * 0.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * l, y + Math.sin(t) * l, x + Math.cos(t + 0.7) * l * 1.6, y + Math.sin(t + 0.7) * l * 1.6); g.stroke(); }
  const b = mk(), h = b.getContext('2d'); lay(h, [[2, 0.045], [4, 0.04]]); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#000'; h.fillRect(0, 0, N, N); return GR = { tint: a, tooth: b };
}
function fibres(g, k = 1) { const G = grain(), W = g.canvas.width, H = g.canvas.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = k; g.fillStyle = g.createPattern(G.tint, 'repeat'); g.fillRect(0, 0, W, H); if (SOLID) { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.createPattern(G.tooth, 'repeat'); g.fillRect(0, 0, W, H); } g.restore(); }
export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// the biggest letters that fit the width (pressed into the card, on a solid one)
function sized(g, s, max, size, font, weight, align) { g.textAlign = align; g.textBaseline = 'middle'; let z; do { z = size; g.font = `${weight} ${z}px ${font}`; size *= 0.96; } while (g.measureText(s).width > max && size > 4); return z; }
export function fit(g, s, x, y, max, size, font, weight = 600, align = 'center') { const z = sized(g, s, max, size, font, weight, align), f = () => g.fillText(s, x, y); f(); press(g, f); return z * 0.96; }
// the same with a fine edge of gold foil round it, for the big words
export function gilded(g, s, x, y, max, size, font = TITLE, weight = 700, lw = 0.055) { const z = sized(g, s, max, size, font, weight, 'center'), f = () => g.fillText(s, x, y), e = () => g.strokeText(s, x, y); g.save(); g.lineJoin = 'round'; g.lineWidth = z * lw; g.strokeStyle = golden(g, x - max / 2, y - z / 2, max, z); e(); press(g, e, GILT); f(); press(g, f); g.restore(); return z * 0.96; }
export function wrap(g, s, x, y, max, size, font = TEXT, weight = 500, align = 'center', gap = 1.28) { g.textAlign = align; g.textBaseline = 'middle'; g.font = `${weight} ${size}px ${font}`; let line = '', n = 0; for (const w of s.split(' ')) { if (g.measureText(line + w).width > max && line) { g.fillText(line.trim(), x, y + n++ * size * gap); line = ''; } line += w + ' '; } g.fillText(line.trim(), x, y + n * size * gap); return n + 1; }
// thick card: a warm sheet with a bit of tooth, a gold foil edge
export function paper(g, w, h, { base = CREAM, r = 7, edge = GOLD, inset = 6 } = {}) {
  g.save(); g.fillStyle = base; if (SOLID) g.fillRect(0, 0, w, h); else { rr(g, 0, 0, w, h, r); g.fill(); g.clip(); } const gr = g.createLinearGradient(0, 0, w * 0.6, h); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(120,80,40,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); fibres(g); g.restore();
  if (edge) foil(g, () => rr(g, inset, inset, w - inset * 2, h - inset * 2, Math.max(1, r - 2)), w, h, 1.6);
}
const golden = (g, x, y, w, h) => { const f = g.createLinearGradient(x, y, x + w, y + h); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, SOLID ? ['#d9a63f', '#f0cf7c', '#dcab48', '#c99436'][i % 4] : ['#b8862c', '#f3dc98', '#c9973a', '#8f6420'][i % 4]); return f; };
export function foil(g, path, w, h, lw = 1.6) { g.strokeStyle = golden(g, 0, 0, w, h); g.lineWidth = lw; path(); g.stroke(); press(g, () => { path(); g.stroke(); }, GILT); }
const gild = (g, path, w, h) => { g.fillStyle = golden(g, 0, 0, w, h); path(); g.fill(); press(g, () => { path(); g.fill(); }, GILT); };
// THE REAL BITS (assets/menu/bits.webp, made by tools/cards): a sprig of fir, holly with berries, and the wood of the pegs. Nothing waits for it: whatever's painted before it's come has the
// drawn holly on, and `when` is told, to have another go
let BITS = null; const waiting = []; export const when = (f) => { if (BITS) f(BITS); else waiting.push(f); };
export function bits(img) { if (!img || BITS) return; const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; BITS = { img, tex: t }; WOOD.value = t; for (const f of waiting.splice(0)) f(BITS); }
export const hasBits = () => !!BITS;
export function holly(g, x, y, s, rot = 0) {
  if (BITS) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.imageSmoothingQuality = 'high'; g.globalAlpha = 0.6; g.drawImage(BITS.img, 188, 476, 160, 70, -16, -21, 33, 29); g.globalAlpha = 1; g.drawImage(BITS.img, 0, 476, 184, 158, -17.5, -24, 35, 30); g.restore(); return; }
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (const a of [-0.62, 0.62]) { g.save(); g.rotate(a); const f = g.createLinearGradient(0, -20, 0, 0); f.addColorStop(0, '#2f8250'); f.addColorStop(1, '#174a2e'); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); for (const k of [-1, 1]) { const P = k < 0 ? [[-5, -3], [-3.4, -6], [-7, -9], [-3.6, -12], [-5, -16], [-1.4, -17.5], [0, -22]] : [[1.4, -17.5], [5, -16], [3.6, -12], [7, -9], [3.4, -6], [5, -3], [0, 0]]; for (const [px, py] of P) g.quadraticCurveTo(px * 0.72, py + (k < 0 ? 1.6 : 1.6), px, py); } g.fill(); g.strokeStyle = 'rgba(200,235,200,0.45)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -19); g.stroke(); g.restore(); }
  for (const [bx, by] of [[-2.6, 1], [2.6, 1.2], [0, -2.4]]) { const b = g.createRadialGradient(bx - 1, by - 1.1, 0.2, bx, by, 3); b.addColorStop(0, '#ff9a92'); b.addColorStop(0.3, '#d3202f'); b.addColorStop(1, '#7c0d18'); g.fillStyle = b; g.beginPath(); g.arc(bx, by, 2.9, 0, 7); g.fill(); } g.restore();
}
export function flake(g, x, y, r, c) { g.save(); g.translate(x, y); g.strokeStyle = c; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.moveTo(0, 0); g.lineTo(0, -r); for (const q of [0.45, 0.72]) { g.moveTo(0, -r * q); g.lineTo(-r * 0.24, -r * (q + 0.22)); g.moveTo(0, -r * q); g.lineTo(r * 0.24, -r * (q + 0.22)); } } g.stroke(); g.restore(); }
// a picture trimmed to fill its box, corners rounded
export function pic(g, img, x, y, w, h, r = 4, pos = 0.5) { g.save(); rr(g, x, y, w, h, r); g.clip(); if (img) { const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s; g.drawImage(img, x + (w - iw) / 2, y + (h - ih) * pos, iw, ih); } g.restore(); }

// ---- the things you can pick, drawn into any box (so the same art makes a hanging card, a gift tag or a page of the big card)
export const ICON = {      // little drawings for buttons: 20 mm square, centred on 0,0
  play(g) { g.beginPath(); g.moveTo(-6, -9); g.lineTo(10, 0); g.lineTo(-6, 9); g.closePath(); g.fill(); },
  help(g) { g.font = `700 21px ${TEXT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 1); },
  chair(g) { g.lineWidth = 2.8; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, -9); g.lineTo(-5, 2); g.lineTo(6, 2); g.moveTo(-5, 2); g.lineTo(-6, 9); g.moveTo(6, 2); g.lineTo(7, 9); g.stroke(); },
  next(g) { for (const [x, s] of [[-6, 0.82], [4, 1]]) { g.beginPath(); g.arc(x, -4.5 * s, 3.9 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, 7, 6.4 * s, 6 * s, 0, Math.PI, 0); g.fill(); } },
  again(g) { g.lineWidth = 2.8; g.beginPath(); g.arc(0, 0, 7.5, -0.6, 4.4); g.stroke(); g.beginPath(); g.moveTo(9.8, -9.6); g.lineTo(9.4, 0.2); g.lineTo(1.4, -4.6); g.fill(); },
  home(g) { g.beginPath(); g.moveTo(-10, 0); g.lineTo(0, -9); g.lineTo(10, 0); g.lineTo(7, 0); g.lineTo(7, 9); g.lineTo(-7, 9); g.lineTo(-7, 0); g.fill(); },
  back(g) { g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -8); g.lineTo(0, -3); g.lineTo(9, -3); g.lineTo(9, 3); g.lineTo(0, 3); g.lineTo(0, 8); g.fill(); },
  pin(g) { g.beginPath(); g.arc(0, -3, 6.6, 0, 7); g.moveTo(-5.6, 0); g.lineTo(0, 10); g.lineTo(5.6, 0); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, -3, 2.4, 0, 7); g.fill(); g.restore(); },
  on(g) { g.save(); g.scale(-1, 1); ICON.back(g); g.restore(); },
  board(g) { g.save(); rr(g, -7.5, -8, 15, 18, 2); g.fill(); g.globalCompositeOperation = 'destination-out'; rr(g, -4.6, -4.4, 9.2, 11.4, 1); g.fill(); g.restore(); rr(g, -3.6, -10, 7.2, 4.4, 1.4); g.fill(); g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-2.6, 1.6); g.lineTo(-0.6, 3.8); g.lineTo(2.9, -1); g.stroke(); },
  beach(g) { g.save(); g.rotate(0.22); g.beginPath(); g.arc(0, -1, 9, Math.PI, 0); g.quadraticCurveTo(6, -3.4, 3, -1); g.quadraticCurveTo(0, -3.4, -3, -1); g.quadraticCurveTo(-6, -3.4, -9, -1); g.fill(); g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, 8); g.stroke(); g.restore(); g.beginPath(); g.ellipse(-1.5, 9, 8.5, 2, 0, 0, 7); g.fill(); },
  cards(g) { g.save(); g.rotate(-0.16); rr(g, -10, -7, 11, 15, 1.6); g.fill(); g.restore(); g.save(); g.rotate(0.14); g.globalAlpha *= 0.75; rr(g, 0, -8, 11, 15, 1.6); g.fill(); g.restore(); },
};
export function icon(g, name, x, y, s, c) { const o = document.createElement('canvas'), n = Math.min(384, Math.max(128, Math.round(s * 1.28 * g.getTransform().a / 32) * 32)); o.width = o.height = n; const q = o.getContext('2d'); q.translate(n / 2, n / 2); q.scale(n / 25.6, n / 25.6); q.fillStyle = q.strokeStyle = c; if (!ICON[name]) return; ICON[name](q); const f = () => g.drawImage(o, x - s * 0.64, y - s * 0.64, s * 1.28, s * 1.28); f(); press(g, () => { g.globalAlpha = INKED; f(); }); }
// a window cut in the card with its edge on a slope: a photo stuck in behind it, darker along the top and left, light along the bottom and right
function mount(g, x, y, w, h, r = 4) { g.save(); rr(g, x, y, w, h, r); g.clip(); g.lineWidth = 5; for (const [c, dx, dy] of [['rgba(40,16,6,0.10)', 1.6, 2], ['rgba(40,16,6,0.20)', 0.4, 0.6]]) { g.strokeStyle = c; rr(g, x + dx - 2, y + dy - 2, w + 6, h + 6, r + 1); g.stroke(); } g.restore(); g.lineWidth = 1.3; g.strokeStyle = 'rgba(255,252,240,0.95)'; rr(g, x - 0.6, y - 0.6, w + 1.2, h + 1.2, r + 0.6); g.stroke(); g.lineWidth = 0.7; g.strokeStyle = 'rgba(120,80,40,0.35)'; rr(g, x - 1.5, y - 1.5, w + 3, h + 3, r + 1.4); g.stroke(); press(g, () => { g.lineWidth = 2; rr(g, x - 0.6, y - 0.6, w + 1.2, h + 1.2, r + 0.6); g.stroke(); }, 0.06); }
// a curl of foil in each corner
function curls(g, x, y, w, h, s) { const p = () => { for (const [cx, cy, a, b] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { g.save(); g.translate(cx, cy); g.scale(a * s, b * s); g.beginPath(); g.moveTo(-1.5, 15); g.quadraticCurveTo(13, 13, 15, -1.5); g.stroke(); g.beginPath(); for (const [q, z, d] of [[4.6, 4.6, 1.7], [9.4, 2.4, 0.9], [2.4, 9.4, 0.9]]) { g.moveTo(q + d, z); g.arc(q, z, d, 0, 7); } g.fill(); g.restore(); } }; g.strokeStyle = g.fillStyle = golden(g, x, y, w, h); g.lineWidth = 0.85; g.lineCap = 'round'; p(); press(g, p, GILT); }
export const BOX = {
  person(g, x, y, w, h, it, hot) {
    const n = h * 0.27, ph = h - n; g.save(); rr(g, x, y, w, ph, 4); g.clip(); const f = g.createLinearGradient(0, y, 0, y + ph); f.addColorStop(0, it.color); f.addColorStop(1, 'rgba(255,240,220,0.9)'); g.fillStyle = f; g.fillRect(x, y, w, ph); for (let i = 0; i < 7; i++) flake(g, x + w * (0.08 + R() * 0.84), y + ph * (0.06 + R() * 0.5), w * (0.03 + R() * 0.03), 'rgba(255,255,255,0.5)'); if (it.img) { const s = Math.min(w * 1.02, ph * 1.02); g.imageSmoothingQuality = 'high'; g.drawImage(it.img, x + (w - s) / 2, y + ph - s, s, s); } g.restore(); mount(g, x, y, w, ph);
    const sub = hot && it.sub; g.fillStyle = hot ? RED : INK; fit(g, it.name, x + w / 2, y + ph + n * (sub ? 0.42 : 0.57), w * 0.96, n * (sub ? 0.64 : 0.84), TITLE, 700); if (sub) { g.fillStyle = '#6d4d3e'; fit(g, it.sub, x + w / 2, y + ph + n * 0.85, w, n * 0.33, TEXT, 600); }      // (their little joke shows on the one you're pointing at)
  },
  photo(g, x, y, w, h, it, hot) { const n = h * 0.33, ph = h - n; g.imageSmoothingQuality = 'high'; pic(g, it.img, x, y, w, ph, 4); mount(g, x, y, w, ph); foil(g, () => rr(g, x - 3, y - 3, w + 6, ph + 6, 6), w, ph, 1); g.fillStyle = hot ? RED : INK; fit(g, it.name, x + w / 2, y + ph + n * 0.40, w * 0.96, n * 0.50, TITLE, 700); g.fillStyle = '#7a5a4a'; fit(g, it.sub, x + w / 2, y + ph + n * 0.82, w * 0.96, n * 0.27, TEXT, 500); },
  button(g, x, y, w, h, it, hot) {
    const s = Math.min(h * 0.62, w * 0.2), c = hot ? '#c22436' : it.color || RED, all = () => { rr(g, x, y, w, h, Math.min(h * 0.24, 9)); }; g.fillStyle = c; if (SOLID) g.fillRect(x, y, w, h); else { all(); g.fill(); }
    // (thick coloured card: a little light along the top of it, darker along the bottom)
    g.save(); all(); g.clip(); const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, 'rgba(255,236,205,0.20)'); f.addColorStop(0.5, 'rgba(255,236,205,0.02)'); f.addColorStop(1, 'rgba(20,6,0,0.20)'); g.fillStyle = f; g.fillRect(x, y, w, h); if (SOLID) fibres(g, 0.55); g.restore();
    foil(g, () => rr(g, x + 3, y + 3, w - 6, h - 6, Math.min(h * 0.2, 7)), w, h, 1.3); icon(g, it.icon, x + h * 0.5, y + h / 2, s, '#fff6e2'); g.fillStyle = '#fff6e2'; fit(g, it.name, x + h * 0.5 + (w - h * 0.5) / 2 + s * 0.1, y + h * (it.sub ? 0.38 : 0.53), w - h * 1.05, h * (it.sub ? 0.40 : 0.44), TEXT, 600); if (it.sub) { g.fillStyle = 'rgba(255,246,226,0.9)'; fit(g, it.sub, x + h * 0.5 + (w - h * 0.5) / 2 + s * 0.1, y + h * 0.74, w - h * 1.05, h * 0.21, TEXT, 500); }
  },
  // a sheet of coloured card laid on the cream: snowflakes pressed into it, a gold frame, and the picture in a gold ring
  big(g, x, y, w, h, it, hot) {
    const s = Math.min(w, h) * 0.40, c = hot ? '#c81c31' : (it.color || RED), cx = x + w / 2, cy = y + h * 0.37, rad = s * 0.80; g.fillStyle = 'rgba(50,22,6,0.105)'; for (let i = 0; i < 6; i++) { const q = 0.4 + i * 0.95; rr(g, x - q + 0.4, y - q + 1.4, w + q * 2, h + q * 2, 5 + q); g.fill(); } g.fillStyle = c; rr(g, x, y, w, h, 5); g.fill();
    g.save(); rr(g, x, y, w, h, 5); g.clip(); const f = g.createRadialGradient(cx, cy, 0, cx, y + h * 0.5, h * 0.68); f.addColorStop(0, 'rgba(255,220,180,0.17)'); f.addColorStop(0.55, 'rgba(255,220,180,0.02)'); f.addColorStop(1, 'rgba(12,2,6,0.30)'); g.fillStyle = f; g.fillRect(x, y, w, h); fibres(g, 0.5);
    const L = Array.from({ length: 13 }, () => [x + R() * w, y + R() * h, w * (0.028 + R() * 0.045)]).filter(([a, b, q]) => Math.hypot(a - cx, b - cy) > rad + q && !(b > y + h * 0.62 && Math.abs(a - cx) < w * 0.36)), all = () => { for (const [a, b, q] of L) flake(g, a, b, q, SOLID ? g.strokeStyle : 'rgba(255,255,255,0.13)'); }; if (SOLID) { g.strokeStyle = 'rgba(255,240,220,0.13)'; all(); press(g, all, 0.10); } else all(); g.restore();
    foil(g, () => rr(g, x + 5, y + 5, w - 10, h - 10, 4), w, h, 2.4); foil(g, () => rr(g, x + 9.2, y + 9.2, w - 18.4, h - 18.4, 2.4), w, h, 0.9); curls(g, x + 12.5, y + 12.5, w - 25, h - 25, w / 265);
    g.fillStyle = 'rgba(20,0,4,0.16)'; const disc = () => { g.beginPath(); g.arc(cx, cy, rad, 0, 7); }; disc(); g.fill(); press(g, () => { disc(); g.fill(); }, 0.05); foil(g, disc, w, h, 3); foil(g, () => { g.beginPath(); g.arc(cx, cy, rad - 4.5, 0, 7); }, w, h, 0.7);
    icon(g, it.icon, cx + (it.icon === 'play' ? s * 0.0 : 0), cy, s, '#fff6e2'); g.fillStyle = '#fff6e2'; gilded(g, it.name, cx, y + h * 0.745, w * 0.80, h * 0.165); if (it.sub) { g.fillStyle = 'rgba(255,246,226,0.95)'; fit(g, it.sub, cx, y + h * 0.885, w * 0.80, h * 0.07, TEXT, 600); }
  },
};
export function title(g, x, y, w, big, small) { g.fillStyle = RED; const s = fit(g, big, x, y, w, 60, TITLE, 700); if (small) { g.fillStyle = '#7a5a4a'; fit(g, small, x, y + s * 0.92, w * 0.96, s * 0.4, TEXT, 500); } return s; }

// ---- THE REAL ONES (assets/menu/cards/*.webp): each card modelled in thick board, cloth, foil and oak, hung in the same hallway, lit by its lamps and photographed straight on (tools/cards).
// Nothing waits for them: what's painted above shows till they've come, and stays if they don't. Their see-through part says where they're gold (0.5), as the painted ones' does
const REAL = new Map(), KEPT = new Map(), SNAPS = ['tommy', 'charli', 'joan', 'karen', 'paul', 'lisa', 'michael', 'sophie', 'jimmy'], DRAWN_ON = ['print', 'bokeh', 'hangry', 'fling', 'roam']; let asked = null;
export const got = (...n) => n.every(k => REAL.has(k));
export const fetchReal = () => asked || (asked = (async () => { for (const n of ['play', 'banner_start', 'help', 'comfort', 'book', 'print', 'bokeh', 'banner_who', 'back', 'sandybay', 'tewkes', 'banner_house', 'hangry', 'fling', 'roam', 'banner_what', 'howback', 'hownext']) try { const f = await fetch(`./assets/menu/cards/${n}.webp`); if (f.ok) REAL.set(n, await createImageBitmap(await f.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(DRAWN_ON.includes(n) ? {} : { imageOrientation: 'flipY' }) })); } catch (e) {} })());
const lit = (t, gloss = 0) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.lit = 1; t.gloss = gloss; return t; };
export function real(n) { let t = KEPT.get(n); if (!t) { t = lit(new THREE.Texture(REAL.get(n))); t.flipY = false; t.needsUpdate = true; KEPT.set(n, t); } return t; }
const sheetOf = (n, w, h, draw, gloss) => { const b = REAL.get(n), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0); g.scale(b.width / w / 1000, b.height / h / 1000); draw(g, w * 1000, h * 1000); return lit(new THREE.CanvasTexture(c), gloss); };
const PEN = '#3a1d14';
// a game's: the few words under its name written on, which change
export const written = (it, w, h, off) => (it.sub || off ? sheetOf(it.id, w, h, (g, W, H) => { const ph = (H - 22) * 0.67, n = (H - 22) * 0.33; if (off) { g.fillStyle = 'rgba(214,196,170,0.62)'; rr(g, 13, 13, W - 26, ph, 3); g.fill(); } g.fillStyle = '#5b3a29'; fit(g, off || it.sub, W / 2, 13 + ph + n * 0.82, (W - 26) * 0.96, n * 0.27, TEXT, 600); }) : real(it.id));
// somebody's photo: glossy, with a white border and their name in pen. It was taken in this hallway: the tree and its lights are a long way out of focus behind them, in their own colour. hot: their little joke's on it too
export const snap = (it, w, h, hot) => sheetOf('print', w, h, (g, W, H) => {
  const x = 13, y = 13, ww = W - 26, hh = H - 22, n = hh * 0.27, ph = hh - n, i = SNAPS.indexOf(it.id), b = REAL.get('bokeh'), q = b.width / 3, k = ww / ph, cw = k > 1 ? q - 4 : (q - 4) * k, ch = k > 1 ? (q - 4) / k : q - 4; g.save(); rr(g, x, y, ww, ph, 1.2); g.clip(); g.drawImage(b, (i % 3) * q + (q - cw) / 2, Math.floor(i / 3) * q + (q - ch) / 2, cw, ch, x, y, ww, ph);
  if (it.img) { const s = Math.min(ww * 1.02, ph * 1.02); g.drawImage(it.img, x + (ww - s) / 2, y + ph - s, s, s); } g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fff0da'; g.fillRect(x, y, ww, ph); g.restore(); g.strokeStyle = 'rgba(70,40,20,0.35)'; g.lineWidth = 0.5; rr(g, x, y, ww, ph, 1.2); g.stroke();
  const sub = hot && it.sub; g.save(); g.translate(x + ww / 2, y + ph + n * (sub ? 0.40 : 0.56)); g.rotate(-0.018 + (i % 3) * 0.012); g.fillStyle = hot ? '#a3142a' : PEN; fit(g, it.name, 0, 0, ww * 0.94, n * (sub ? 0.62 : 0.82), TITLE, 700); g.restore(); if (sub) { g.fillStyle = '#5b3a29'; fit(g, it.sub, x + ww / 2, y + ph + n * 0.84, ww, n * 0.32, TEXT, 600); } }, 1);

// ---- solid things to hang them on
// THE HALL BEHIND YOU, as a small round picture (as it'd look in a gold bauble): what foil, satin and steel show. Its blurred versions do for satin
const ENV = { value: null }, SHIFT = { value: new THREE.Vector2() }, WOOD = { value: null };
function hallway() {
  if (ENV.value) return; const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, N); for (const [k, v] of [[0, '#ffe9c4'], [0.26, '#e2b478'], [0.42, '#a87542'], [0.52, '#6b4422'], [0.70, '#3c2410'], [1, '#1c0f06']]) f.addColorStop(k, v); g.fillStyle = f; g.fillRect(0, 0, N, N);
  g.globalCompositeOperation = 'lighter'; const dab = (x, y, r, a, col = '255,226,170') => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(0.3, `rgba(${col},${a * 0.55})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  dab(94, 72, 22, 0.9); dab(30, 60, 17, 0.55, '255,214,150'); dab(64, 40, 26, 0.45); for (let i = 0; i < 26; i++) { const u = i / 25, s = Math.abs(((u * 4) % 1) - 0.5) * 2; dab(4 + u * 120, 52 - s * s * 11 + (i % 3), 4.2, 1, '255,240,205'); } for (let i = 0; i < 20; i++) dab(8 + R() * 112, 60 + R() * 34, 2.4 + R() * 2, 0.55);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(24,12,6,0.55)'; for (const [x, y, w, h] of [[56, 66, 13, 62], [12, 70, 8, 58], [108, 88, 14, 40]]) { g.filter = 'blur(3px)'; g.fillRect(x, y, w, h); } g.filter = 'none';
  const t = ENV.value = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; const w = document.createElement('canvas'); w.width = w.height = 1; const q = w.getContext('2d'); q.fillStyle = '#e8dcc6'; q.fillRect(0, 0, 1, 1); if (!WOOD.value) { WOOD.value = new THREE.CanvasTexture(w); WOOD.value.colorSpace = THREE.SRGBColorSpace; }
}
// (what's made once for all of them, a bit at a time)
export const FIRST = [grain, hallway];
// (the pointer's light: foil slides a little as it goes by. x, y: where it is, in metres)
export const shine = (x, y) => SHIFT.value.set(x * 0.05, (y - 1.6) * 0.05);
const SEEN = 'vec3 seen(vec3 r, float soft) { return texture2D(env, r.xy * 0.72 * inversesqrt(max(1.0 + r.z, 0.12)) + 0.5 + shift, soft).rgb; }';
// (how: 1 for a real one (its light's in it already), and how glossy it is. over: a change from one picture to another, 0 to 1)
const LOOK = {
  vertexShader: `attribute vec2 edge; varying vec2 vU, vE; varying vec3 vN, vV; void main() { vU = uv; vE = edge; vN = normal; vV = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D map, was, env; uniform vec2 dot1, shift, how, had; uniform float over; uniform mat4 modelMatrix; varying vec2 vU, vE; varying vec3 vN, vV; ${SEEN}
vec3 shown(vec4 t, float above, vec2 how) { float flat_ = 1.0 - max(vE.x, vE.y), up = (above - t.a) * flat_ * (1.0 - how.x);      // (how much higher it is a dot nearer the light, which is above and a bit to the right)
  float foil = max(vE.x, smoothstep(0.80, 0.58, t.a) * flat_); vec2 b = (vU - 0.5) * flat_; vec3 v = normalize(vV), n = normalize(vN + vec3(b.x * 0.16, b.y * -0.12, 0.0) + vec3(0.35, 0.9, 0.0) * -up * (0.7 + foil * 0.6)), w = normalize(mat3(modelMatrix) * n), e = seen(normalize(mat3(modelMatrix) * reflect(-v, n)), mix(4.5 - how.y * 2.0, 0.4, foil));
  float real = how.x * flat_, l = mix(0.96 + 0.30 * w.y + 0.10 * w.x + 0.06 * w.z, 0.985 + 0.16 * w.y + 0.05 * w.x, real); vec3 c = mix(t.rgb, vec3(0.80, 0.68, 0.50), vE.y) * mix(vec3(0.83, 0.71, 0.58), vec3(1.0), real) * (l - up * 1.7) + e * (0.012 + how.y * (0.035 + 0.55 * pow(1.0 - max(dot(n, v), 0.0), 3.0))), au = mix(t.rgb, vec3(0.80, 0.50, 0.14), vE.x);
  return mix(c, mix(au * (0.20 + e * 2.0) + e * e * 0.14, t.rgb * (0.66 + e * 0.85) + e * e * 0.07, real), foil); }
void main() { vec3 c = shown(texture2D(map, vU), texture2D(map, vU + dot1).a, how); if (over < 1.0) c = mix(shown(texture2D(was, vU), texture2D(was, vU + dot1).a, had), c, over);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}` };
// (its picture can be changed for another the same size: .map, or .change for one that comes up over the other)
function cardMat(tex) {
  hallway(); const d = new THREE.Vector2(), u = { map: { value: null }, was: { value: null }, env: ENV, shift: SHIFT, dot1: { value: d }, how: { value: new THREE.Vector2() }, had: { value: new THREE.Vector2() }, over: { value: 1 } }, m = new THREE.ShaderMaterial({ ...LOOK, uniforms: u, toneMapped: false }); m.name = 'card';
  Object.defineProperties(m, { map: { get: () => u.map.value, set: (t) => { u.map.value = t; u.over.value = 1; u.was.value = null; if (t && t.image) { d.set(0.5 / t.image.width, 1.35 / t.image.height); u.how.value.set(t.lit ? 1 : 0, t.gloss || 0); } }, enumerable: false }, emissiveMap: { get: () => null, set: () => {} } });
  m.change = (t) => { const old = u.map.value, h = u.how.value.clone(); m.map = t; u.was.value = old; u.had.value.copy(h); u.over.value = 0; }; m.on = (dt) => { if (u.over.value < 1) u.over.value = Math.min(1, u.over.value + dt / 0.9); if (u.over.value >= 1) u.was.value = null; return u.over.value >= 1; }; m.map = tex; return m;
}
let SH = null; const shadowMat = () => SH || (SH = Object.assign(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(11px)'; g.fillStyle = 'rgba(38,18,8,0.60)'; g.fillRect(26, 26, 76, 76); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }), { shared: true }));
// soft shadows, as soft all the way round whatever size the card is. list: [[where it is (a Matrix4), w, h, how soft, how far behind it, how faint (0.1 hardly, 0.25 nearly all of it)]]: all in one draw
export function shadows(list, back = 0.02, soft = 0.046) {
  const P = [], U = [], I = [], v = new THREE.Vector3(), K = [0, 0.35, 0.65, 1]; list.forEach(([m, w, h, e = soft, out = back, f = 0], q) => { const c = e * 1.73, KU = f ? [0, f, f, 0] : K, KV = f ? [1, 1 - f, 1 - f, 1] : [1, 0.65, 0.35, 0], X = [-w / 2 - e, -w / 2 - e + c, w / 2 + e - c, w / 2 + e], Y = [h / 2 + e, h / 2 + e - c, -h / 2 - e + c, -h / 2 - e], o = q * 16; for (let i = 0; i < 16; i++) { v.set(X[i & 3] + out * 0.5, Y[i >> 2] - out * 0.9, -out); if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z); U.push(KU[i & 3], KV[i >> 2]); } for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const a = o + y * 4 + x; I.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const o = new THREE.Mesh(g, shadowMat()); o.renderOrder = -1; return o;
}
export function roundRectShape(w, h, r) { const s = new THREE.Shape(), a = -w / 2, b = -h / 2; s.moveTo(a + r, b); s.lineTo(-a - r, b); s.quadraticCurveTo(-a, b, -a, b + r); s.lineTo(-a, -b - r); s.quadraticCurveTo(-a, -b, -a - r, -b); s.lineTo(a + r, -b); s.quadraticCurveTo(a, -b, a, -b - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b); return s; }
export function tagShape(w, h, cut = 0.2) { const s = new THREE.Shape(), a = w / 2, b = h / 2, c = w * cut; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b - c); s.lineTo(a - c, b); s.lineTo(-a + c, b); s.lineTo(-a, b - c); s.lineTo(-a, -b); const hole = new THREE.Path(); hole.absarc(0, b - w * 0.075, w * 0.036, 0, Math.PI * 2, true); s.holes.push(hole); return s; }
// handmade paper, torn along a rule: its edge wanders a millimetre or two
function deckled(w, h) { const L = [], go = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.0065); for (let i = 0; i < n; i++) L.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, y0 === y1]); }, a = w / 2 - 0.0012, b = h / 2 - 0.0012; go(-a, -b, a, -b); go(a, -b, a, b); go(a, b, -a, b); go(-a, b, -a, -b); let k = 0; return L.map(([x, y, flat]) => { k = k * 0.55 + (R() - 0.5) * 0.0021; return flat ? new THREE.Vector2(x, y + k) : new THREE.Vector2(x + k, y); }); }
// THICK CARD, cut on a slope: its front, the slope (gilt, or torn paper), its cut side and its back, in one piece. edge: how gilt each corner of it is, and how much bare cut paper
function thick(outs, holes, w, h, torn, T = 0.0044, B = 0.0021) {
  if (THREE.ShapeUtils.isClockWise(outs)) outs = outs.slice().reverse(); holes = holes.map(q => (THREE.ShapeUtils.isClockWise(q) ? q : q.slice().reverse())); const P = [], N = [], U = [], E = [], I = [], add = (x, y, z, nx, ny, nz, gilt, cut) => { P.push(x, y, z); N.push(nx, ny, nz); U.push(x / w + 0.5, y / h + 0.5); E.push(gilt, cut); return P.length / 3 - 1; };
  const ways = (q) => q.map((p, i) => { const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length], l1 = Math.hypot(p.x - a.x, p.y - a.y) || 1, l2 = Math.hypot(b.x - p.x, b.y - p.y) || 1, x = (p.y - a.y) / l1 + (b.y - p.y) / l2, y = -(p.x - a.x) / l1 - (b.x - p.x) / l2, l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
  const rings = [outs, ...holes], W = rings.map(ways), inn = rings.map((q, k) => q.map((p, i) => new THREE.Vector2(p.x - W[k][i][0] * B, p.y - W[k][i][1] * B))), F = THREE.ShapeUtils.triangulateShape(inn[0], inn.slice(1)), all = inn.flat(), out = rings.flat();
  for (const p of all) add(p.x, p.y, T, 0, 0, 1, 0, 0); for (const f of F) I.push(...f); const bk = P.length / 3; for (const p of out) add(p.x, p.y, 0, 0, 0, -1, 0, 1); for (const f of F) I.push(bk + f[0], bk + f[2], bk + f[1]);
  rings.forEach((q, k) => { const n = q.length, s = Math.SQRT1_2, st = P.length / 3; for (let i = 0; i <= n; i++) { const j = i % n, p = q[j], a = inn[k][j], [x, y] = W[k][j]; add(a.x, a.y, T, x * s, y * s, s, torn ? 0 : 1, torn ? 0.35 : 0); add(p.x, p.y, T - B, x * s, y * s, s, torn ? 0 : 1, torn ? 0.9 : 0); add(p.x, p.y, T - B, x, y, 0, 0, 1); add(p.x, p.y, 0, x, y, 0, 0, 1); } for (let i = 0; i < n; i++) { const a = st + i * 4, b = a + 4; I.push(a, a + 1, b, b, a + 1, b + 1, a + 2, a + 3, b + 2, b + 2, a + 3, b + 3); } });
  const g = new THREE.BufferGeometry(); for (const [k, L, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['edge', E, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(L, n)); g.setIndex(I); g.addGroup(0, I.length, 0); return g;
}
// A PHOTO: thin, and curled a little from hanging up, its bottom coming forward and the corners most
function curled(w, h, T = 0.0011) {
  const nx = 6, ny = 9, P = [], N = [], U = [], E = [], I = [], z = (u, v) => 0.0022 + 0.012 * v ** 2.2 + 0.0055 * u * u * v * v, add = (u, v, back, n, cut) => { P.push(u * w / 2, (0.5 - v) * h, z(u, v) - (back ? T : 0)); N.push(...n); U.push(u / 2 + 0.5, 1 - v); E.push(0, cut); return P.length / 3 - 1; }, nrm = (u, v, s) => { const a = -(0.0110 * u * v * v) / (w / 2), b = (0.0264 * v ** 1.2 + 0.011 * u * u * v) / h, l = Math.hypot(a, b, 1) * s; return [a / l, b / l, 1 / l]; };
  for (const s of [1, -1]) { const st = P.length / 3; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) add(x / nx * 2 - 1, y / ny, s < 0, nrm(x / nx * 2 - 1, y / ny, s), s < 0 ? 1 : 0); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = st + y * (nx + 1) + x, b = a + nx + 1; s > 0 ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, a + 1, b + 1, b); } }
  const side = (n, at, dir) => { const st = P.length / 3; for (let i = 0; i <= n; i++) { const [u, v] = at(i / n); add(u, v, 0, dir, 1); add(u, v, 1, dir, 1); } for (let i = 0; i < n; i++) { const a = st + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }; side(ny, k => [-1, 1 - k], [-1, 0, 0]); side(ny, k => [1, k], [1, 0, 0]); side(nx, k => [1 - 2 * k, 1], [0, -1, 0]); side(nx, k => [2 * k - 1, 0], [0, 1, 0]);
  const g = new THREE.BufferGeometry(); for (const [k, L, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['edge', E, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(L, n)); g.setIndex(I); g.addGroup(0, I.length, 0); return g;
}
// a piece of card with a picture on its front (painted by print), and a soft shadow behind. torn: handmade paper, with a rough edge; photo: a thin glossy print
export function cardMesh(tex, w, h, { shape = roundRectShape(w, h, 0.007), shadow = 0.02, torn = false, photo = false } = {}) {
  const grp = new THREE.Group(), S = torn ? { shape: deckled(w, h), holes: [] } : shape.extractPoints(8), dd = (q) => q.filter((p, i) => { const b = q[(i + 1) % q.length]; return Math.hypot(p.x - b.x, p.y - b.y) > 1e-5; }), m = new THREE.Mesh(photo ? curled(w, h) : thick(dd(S.shape), S.holes.map(dd), w, h, torn), [cardMat(tex)]); grp.add(m); grp.card = m;
  if (shadow) grp.add(shadows([[null, w, h]], shadow)); return grp;
}
// ---- what they hang from: satin ribbon, and wooden pegs with a steel spring. All of a screen's in one piece, and one shader.
// THE SATIN: the room's light on it is worked out once for each corner as it's made (glow3: the lamp, the ceiling's bounce, the tree and the fairy lights), its back duller than its front. What moves
// as your head does is its sheen, and that's worked out at the corners too: light runs off thread in a band across the way it's woven (way: which way that is), so it slides along the ribbon as you
// look about, and there's nothing fine in it to shimmer. way.w: how light its back is next to its front; nought for the pegs and anything that isn't ribbon
const LAMP3 = [1.565, 1.163, -2.26], TREE3 = [-1.165, 1.35, -1.96], TOP3 = [0.01, 2.36, -0.8];      // (where the hall's lights are, x, y, z: the table lamp, the tree and the ceiling)
const ROPE = {
  vertexShader: `attribute vec2 gloss; attribute vec4 way; uniform vec2 shift; varying vec2 vU, vG; varying vec3 vN, vV, vC, vS; varying float vB;
float band(vec3 t, vec3 h, float n) { float d = dot(t, h); return pow(max(1.0 - d * d, 0.0), n); }
void main() { vec4 p = modelMatrix * vec4(position, 1.0); vU = uv; vG = gloss; vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - p.xyz; float cloth = step(0.01, way.w); vB = mix(1.0, way.w, cloth);
  float l = 0.30 + 0.42 * (0.5 + 0.5 * dot(vN, vec3(0.30, 0.84, 0.45))) + 0.24 * max(vN.z, 0.0); vC = color * mix(l * vec3(1.0, 0.90, 0.76), vec3(1.0), cloth); vS = vec3(0.0);
  if (cloth > 0.5) { vec3 v = normalize(vV), t = normalize(mat3(modelMatrix) * way.xyz), q = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, n = vN * sign(dot(vN, v)), a = vec3(${LAMP3}) + q - p.xyz, b = vec3(${TREE3}) + q - p.xyz, c = vec3(${TOP3}) + q - p.xyz; float la = length(a), lb = length(b); a /= la; b /= lb; c = normalize(c + vec3(shift * 3.0, 0.0));
    vS = vec3(1.0, 0.66, 0.38) * band(t, normalize(a + v), 26.0) * max(dot(n, a) + 0.25, 0.0) / (0.35 + la * la) * 1.9 + vec3(1.0, 0.56, 0.26) * band(t, normalize(b + v), 40.0) * max(dot(n, b) + 0.25, 0.0) / (0.35 + lb * lb) * 1.1 + vec3(1.0, 0.84, 0.66) * band(t, normalize(c + v), 12.0) * max(dot(n, c) + 0.35, 0.0) * 0.34; vS *= vG.x; }
  gl_Position = projectionMatrix * viewMatrix * p; }`,
  fragmentShader: `uniform sampler2D map, env; uniform vec2 shift; varying vec2 vU, vG; varying vec3 vN, vV, vC, vS; varying float vB; ${SEEN}
void main() { float f = gl_FrontFacing ? 1.0 : -1.0, back = gl_FrontFacing ? 1.0 : vB; vec3 n = normalize(vN * f), v = normalize(vV), e = seen(reflect(-v, n), vG.y); vec3 c = vC * back * mix(vec3(1.0), texture2D(map, vU).rgb, step(0.0001, vU.x));
  float cloth = step(0.001, 1.0 - vB); gl_FragColor = vec4(c + vS * (vec3(0.38, 0.034, 0.026) + 0.026) * back * back + mix(e * vG.x * (c * 1.6 + 0.025), e * e * vG.x * (c * 0.9 + 0.006), cloth), 1.0);
  #include <colorspace_fragment>
}` };
let RM = null; export const ropeMat = () => { hallway(); return RM || (RM = Object.assign(new THREE.ShaderMaterial({ ...ROPE, uniforms: { map: WOOD, env: ENV, shift: SHIFT }, vertexColors: true, side: THREE.DoubleSide, toneMapped: false }), { name: 'ribbon and pegs', shared: true })); };
// the hall's light on a bit of cloth: where it is, and which way it faces
const glow3 = (p, n) => { let R_ = 0, G_ = 0, B_ = 0; const lamp = ([x, y, z], k, [r, g, b], wrap, soft) => { const a = x - p.x, c = y - p.y, d = z - p.z, l = Math.hypot(a, c, d), s = k * Math.max(0, (n.x * a + n.y * c + n.z * d) / l + wrap) / (1 + wrap) / (soft + l * l); R_ += s * r; G_ += s * g; B_ += s * b; }; lamp(LAMP3, 0.62, [1, 0.72, 0.42], 0.35, 0.45); lamp(TREE3, 0.34, [1, 0.62, 0.30], 0.5, 0.5); lamp(TOP3, 0.42, [1, 0.86, 0.70], 0.6, 0.5); lamp([0, 1.5, 1.6], 1.3, [1, 0.88, 0.76], 0.4, 1.5); return [R_ + 0.14, G_ + 0.12, B_ + 0.10]; };
const DYE = [0.300, 0.0085, 0.0140], ACROSS = [-1, -0.955, -0.88, -0.80, -0.42, 0, 0.42, 0.80, 0.88, 0.955, 1];      // (deep Christmas red; and where its corners are across it: close together at each edge, for the woven selvedge)
export class Rope {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.G = []; this.W = []; this.I = []; }
  add(p, n, c, gloss = 0, soft = 4, u = 0, v = 0, w = null, back = 0) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.C.push(c[0], c[1], c[2]); this.G.push(gloss, soft); this.U.push(u, v); if (w) this.W.push(w.x, w.y, w.z, back); else this.W.push(0, 0, 0, 0); return this.P.length / 3 - 1; }
  // any plain shape, put somewhere, all one colour
  put(geo, m, c, gloss, soft) { const p = geo.attributes.position, n = geo.attributes.normal, st = this.P.length / 3, a = new THREE.Vector3(), b = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < p.count; i++) this.add(a.fromBufferAttribute(p, i).applyMatrix4(m), b.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(), c, gloss, soft); const I = geo.index; if (I) for (let i = 0; i < I.count; i++) this.I.push(st + I.getX(i)); else for (let i = 0; i < p.count; i++) this.I.push(st + i); }
  // (made a bit at a time: yield*)
  // SATIN RIBBON along some points, w wide (a number, or w(k) along it), n steps. up(k, t): which way across it goes. o: { roll(p, k): how far it's turned over; pinch(p, k): 0 to 1, gathered into little folds; dim(p, k): how much light gets to it; wave(p, k, s): how far it ripples in and out; sheen; notch: its end cut to a swallowtail }
  *satin(pts, w, n, up, { roll = () => 0, pinch = () => 0, dim = () => 1, notch = 0, seed = 1, lie = 0.06, bend = 0.5, wave = null, sheen = 1 } = {}) {
    const cv = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', bend), K = ACROSS.length, st = this.P.length / 3, S = [], Q = []; cv.arcLengthDivisions = n * 4;
    for (let i = 0; i <= n; i++) { const k = i / n, p = cv.getPointAt(k), t = cv.getTangentAt(k), u = up(k, t).clone(); u.addScaledVector(t, -t.dot(u)).normalize(); u.applyAxisAngle(t, roll(p, k)); const out = new THREE.Vector3().crossVectors(t, u).normalize(), g = pinch(p, k), wide = (typeof w === 'number' ? w : w(k)) * (1 - 0.16 * g) / 2, row = [];
      for (const s of ACROSS) { const e = Math.max(0, Math.abs(s) - 0.86) / 0.14, z = lie * wide * (1 - s * s) + g * wide * 0.17 * Math.sin(s * 6.5 + seed + k * 9) * (1 - 0.4 * s * s) + (wave ? wave(p, k, s) : 0) + 0.00035 * (e > 0 ? Math.sin(Math.min(1, e) * Math.PI) : 0); row.push(p.clone().addScaledVector(u, s * wide).addScaledVector(out, z).addScaledVector(t, i === n ? -notch * (1 - Math.abs(s)) : 0)); } Q.push(row); S.push([p, t, dim(p, k)]); if (i % 24 === 23) yield; }
    const a = new THREE.Vector3(), b = new THREE.Vector3(), nn = new THREE.Vector3(), back = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { if (i % 14 === 13) yield; for (let j = 0; j < K; j++) { a.subVectors(Q[Math.min(n, i + 1)][j], Q[Math.max(0, i - 1)][j]); b.subVectors(Q[i][Math.min(K - 1, j + 1)], Q[i][Math.max(0, j - 1)]); nn.crossVectors(a, b).normalize(); const L = glow3(S[i][0], nn), M = glow3(S[i][0], back.copy(nn).negate()), e = Math.abs(ACROSS[j]), k = (e > 0.99 ? 0.90 : e > 0.90 ? 1.05 : e > 0.84 ? 0.80 : 1) * S[i][2]; this.add(Q[i][j], nn, DYE.map((c, q) => c * L[q] * k), (e > 0.84 ? 0.5 : 1) * S[i][2] * sheen, 3.2, 0, 0, S[i][1], Math.min(0.98, Math.max(0.05, 0.50 * M[0] / L[0]))); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < K - 1; j++) { const q = st + i * K + j, d = q + K; this.I.push(q, d, q + 1, q + 1, d, d + 1); }
  }
  // A TIED BOW, at the end of a ribbon. m: where, facing +z: two loops, the knot, and two loose tails cut to a swallowtail
  *bow(m, seed = 1) {
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(m), D3 = (x, y, z) => new THREE.Vector3(x, y, z).transformDirection(m), wid = 0.027, near = (k) => 0.55 + 0.45 * Math.min(1, k * 5), ends = (k) => near(Math.min(k, 1 - k));
    for (const s of [-1, 1]) { const P = [], tilt = 0.10 + 0.10 * Math.sin(seed * 3 + s), sz = 0.084 + 0.007 * Math.sin(seed * 5 + s * 2); for (let i = 0; i <= 14; i++) { const u = i / 14 * Math.PI * 2, d = (1 - Math.cos(u)) / 2, q = sz * d, a = tilt + Math.sin(u) * 0.46 * Math.sqrt(d); P.push(V3(s * q * Math.cos(a), q * Math.sin(a) + 0.004 * d, 0.012 + 0.012 * d - 0.012 * Math.sin(u))); } yield* this.satin(P, (k) => wid * (0.40 + 0.60 * Math.min(1, Math.sin(k * Math.PI) * 1.7)), 26, (k) => D3(0.15 * s, 0.62, 0.78 - 0.5 * Math.abs(k * 2 - 1)), { pinch: (p, k) => 1 - Math.min(1, Math.min(k, 1 - k) * 5), dim: (p, k) => ends(k), sheen: 0.55, seed: seed + s }); }
    for (const [s, l, x, q] of [[-1, 0.190, 0.040, 0], [1, 0.160, 0.056, 1]]) { const P = []; for (let i = 0; i <= 7; i++) { const k = i / 7; P.push(V3(s * (0.003 + x * k + 0.010 * Math.sin(k * 6 + seed + q)), -0.004 - l * k, 0.013 + 0.010 * Math.sin(k * 5 + seed * 2 + q) * k - 0.003 * k)); } yield* this.satin(P, (k) => wid * (0.42 + 0.58 * Math.min(1, k * 3)), 15, () => D3(1, 0, 0.22 * s), { pinch: (p, k) => 1 - Math.min(1, k * 4), dim: (p, k) => near(k), sheen: 0.5, notch: wid * 0.42, seed: seed + q, roll: (p, k) => -0.35 * s * k }); }
    const K3 = []; for (let i = 0; i <= 8; i++) { const a = -1.35 + i / 8 * 2.7; K3.push(V3(0.0012 * Math.sin(a * 2), Math.sin(a) * 0.0165, 0.008 + Math.cos(a) * 0.0190)); } yield* this.satin(K3, 0.021, 9, () => D3(-1, 0.1, 0), { lie: 0.35, dim: () => 0.92, sheen: 0.7, seed, pinch: () => 0.4 });
  }
  // A PEG: two bits of beech that taper to a rounded end, a groove across for the wire, and its spring. m: where (the middle of it, facing +z)
  peg(m, seed = 0) {
    const W = 0.0052, S = [[-0.0335, 0.0010, 0.0030], [-0.0310, 0.0004, 0.0046], [-0.0150, 0.0004, 0.0052], [-0.0010, 0.0004, 0.0054], [0.0008, 0.0004, 0.0042], [0.0034, 0.0004, 0.0042], [0.0052, 0.0006, 0.0054], [0.0200, 0.0024, 0.0060], [0.0325, 0.0044, 0.0064], [0.0340, 0.0052, 0.0060]], v = new THREE.Vector3(), nn = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m), wood = [0.78, 0.55, 0.32], ed = 0.0008;
    for (const d of [1, -1]) { const face = (a, b, c, e, x, y, z, k, us) => { nn.set(x, y, z).applyMatrix3(nm).normalize(); const i = [a, b, c, e].map((q, j) => this.add(v.set(q[0], q[1], q[2] * d).applyMatrix4(m), nn, wood.map(s => s * k[j >> 1 ? 1 : 0]), 0.10, 4, (352 + 4 + (us[j] + (seed * 37) % 60) % 118) / 512, 1 - (504 + (q[1] + 0.034) * 1750) / 640)); this.I.push(i[0], i[1], i[2], i[2], i[1], i[3]); };
      for (let i = 0; i + 1 < S.length; i++) { const [y0, b0, f0] = S[i], [y1, b1, f1] = S[i + 1], l = Math.hypot(y1 - y0, f1 - f0), ny = -(f1 - f0) / l, nz = (y1 - y0) / l, dark = (y) => (y > -0.0012 && y < 0.0055 ? 0.62 : y < -0.030 ? 0.86 : 1), k = [dark((y0 * 3 + y1) / 4), dark((y0 + y1 * 3) / 4)], z0 = f0, z1 = f1;
        face([-W + ed, y0, z0], [W - ed, y0, z0], [-W + ed, y1, z1], [W - ed, y1, z1], 0, ny, nz * d, k, [0, 22, 0, 22]); for (const s of [-1, 1]) { face([s * (W - ed), y0, z0], [s * W, y0, z0 - ed], [s * (W - ed), y1, z1], [s * W, y1, z1 - ed], s * 0.7, ny, nz * d * 0.7, k.map(q => q * 1.06), [22, 24, 22, 24]); face([s * W, y0, z0 - ed], [s * W, y0, b0], [s * W, y1, z1 - ed], [s * W, y1, b1], s, 0, 0, k.map(q => q * 0.84), [26, 38, 26, 38]); } }
      { const [y, b, f] = S[S.length - 1]; face([-W, y, f], [W, y, f], [-W, y, b], [W, y, b], 0, 1, 0, [0.95, 0.7], [40, 62, 40, 62]); const [y2, b2, f2] = S[0]; face([-W, y2, f2], [W, y2, f2], [-W, y2, b2], [W, y2, b2], 0, -1, 0, [0.6, 0.5], [40, 62, 40, 62]); } }
    // the spring: its wire across the front and the back in the groove, and the coil between, that shows at each side
    const steel = [0.34, 0.34, 0.35], one = WIRE || (WIRE = { bar: new THREE.CylinderGeometry(0.00085, 0.00085, 0.0122, 6, 1, true).rotateZ(Math.PI / 2), coil: new THREE.TorusGeometry(0.0029, 0.0008, 5, 9).rotateY(Math.PI / 2) }), mm = new THREE.Matrix4(); for (const z of [0.0049, -0.0049]) this.put(one.bar, mm.makeTranslation(0, 0.0021, z).premultiply(m), steel, 1.5, 0.8); for (const x of [-0.0062, 0.0062]) this.put(one.coil, mm.makeTranslation(x, 0.0021, 0).premultiply(m), steel, 1.5, 0.8);
  }
  mesh() { const g = new THREE.BufferGeometry(); for (const [k, L, n] of [['position', this.P, 3], ['normal', this.N, 3], ['uv', this.U, 2], ['color', this.C, 3], ['gloss', this.G, 2], ['way', this.W, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(L, n)); g.setIndex(this.I); return new THREE.Mesh(g, ropeMat()); }
}
let WIRE = null;
// THE SPRIG on the PLAY card: fir lying on it and holly in front of that, so it has some depth to it with two eyes, and its shadow. w: how wide
export function sprig(w) {
  const P = [], U = [], I = [], sheet = (x, y, ww, hh, z, bend, [a, b, c, d]) => { const n = 10, st = P.length / 3; for (let i = 0; i <= n; i++) for (const j of [0, 1]) { const u = i / n; P.push(x + (u - 0.5) * ww, y + (j - 0.5) * hh, z - bend * (2 * u - 1) ** 2 - (j ? 0 : bend * 0.4)); U.push((a + u * c) / 512, 1 - (b + (1 - j) * d) / 640); if (i < n && j) { const q = st + i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }, h = w * 238 / 512, k = 632 / 512;
  sheet(0.004, -0.013, w * k, h * 358 / 238, 0.0150, 0, [188, 476, 160, 70]); sheet(0, 0, w, h, 0.024, 0.009, [0, 0, 512, 238]); sheet(0, 0, w, h, 0.036, 0.006, [0, 238, 512, 238]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: BITS.tex, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 1; return m;
}
// ---- the loading lights: coloured glass bulbs, dull till they're lit (on: 0 to 1, each its own)
const GLASS = {
  vertexShader: `attribute float on; varying float vO; varying vec3 vN, vV, vC; void main() { mat4 M = modelMatrix * instanceMatrix; vec4 p = M * vec4(position, 1.0); vO = on; vC = instanceColor; vN = mat3(M) * normal; vV = cameraPosition - p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
  fragmentShader: `uniform sampler2D env; uniform vec2 shift; varying float vO; varying vec3 vN, vV, vC; ${SEEN}
void main() { vec3 n = normalize(vN), v = normalize(vV); float f = max(dot(n, v), 0.0), rim = pow(1.0 - f, 3.0); vec3 e = seen(reflect(-v, n), 0.6), off = vC * (0.07 + 0.16 * f + 0.10 * max(n.y, 0.0)) + e * (0.10 + rim * 0.7) + pow(e, vec3(4.0)) * 0.5, lit = mix(vC * 0.95, vec3(1.0, 0.86, 0.62), pow(f, 2.6) * 0.86) + vC * 0.25 + e * rim * 0.2;
  gl_FragColor = vec4(mix(off, lit, vO), 1.0);
  #include <colorspace_fragment>
}` };
export const glassMat = () => { hallway(); return Object.assign(new THREE.ShaderMaterial({ ...GLASS, uniforms: { env: ENV, shift: SHIFT }, toneMapped: false }), { name: 'bulbs' }); };
// a gold glow round whatever you're pointing at
let HG = null; export function hotGlow(w, h, back = 0.045) { if (!HG) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (const [b, l, a] of [[15, 26, 0.9], [5, 12, 1]]) { g.filter = `blur(${b}px)`; g.strokeStyle = `rgba(255,186,48,${a * 0.85})`; g.lineWidth = l; g.strokeRect(40, 40, 176, 176); } HG = new THREE.CanvasTexture(c); HG.colorSpace = THREE.SRGBColorSpace; } const k = 256 / 176, m = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k), new THREE.MeshBasicMaterial({ map: HG, transparent: true, depthWrite: false, toneMapped: false })); m.position.z = -back; m.scale.setScalar(1 + back * 0.7); return m; }
// a flat ribbon along a curve
export function ribbonGeo(pts, w, up = new THREE.Vector3(0, 1, 0), n = 60) { const c = new THREE.CatmullRomCurve3(pts), P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); for (const s of [-0.5, 0.5]) { P.push(p.x + up.x * s * w, p.y + up.y * s * w, p.z + up.z * s * w); U.push(i / n * 12, s + 0.5); } if (i < n) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
