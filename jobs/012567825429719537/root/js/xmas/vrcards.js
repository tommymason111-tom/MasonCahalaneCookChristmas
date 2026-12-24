// Christmas cards, gift tags and paper for the headset menus: painted on canvases once, hung in Nan's hallway (vrhall.js).
// Everything is sized in metres and painted at PX dots to the metre, which is as sharp as a Quest 3 can show at arm's length.
import * as THREE from 'three';

export const PX = 1400;
export const INK = '#3b1a16', RED = '#a8182a', GREEN = '#1f5a3c', GOLD = '#c9973a', PLUM = '#4f3a86', CREAM = '#fbf4e6';
export const TITLE = '"Mountains of Christmas", Georgia, serif', TEXT = 'Fredoka, "Trebuchet MS", sans-serif';
let _s = 11; const R = () => (_s = (_s * 16807) % 2147483647) / 2147483647;

export function paint(w, h, draw, k = PX) {
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.scale(k / 1000, k / 1000);      // (draw in millimetres)
  draw(g, w * 1000, h * 1000); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// the biggest letters that fit the width
export function fit(g, s, x, y, max, size, font, weight = 600, align = 'center') { g.textAlign = align; g.textBaseline = 'middle'; do { g.font = `${weight} ${size}px ${font}`; size *= 0.96; } while (g.measureText(s).width > max && size > 4); g.fillText(s, x, y); return size; }
export function wrap(g, s, x, y, max, size, font = TEXT, weight = 500, align = 'center', gap = 1.28) { g.textAlign = align; g.textBaseline = 'middle'; g.font = `${weight} ${size}px ${font}`; let line = '', n = 0; for (const w of s.split(' ')) { if (g.measureText(line + w).width > max && line) { g.fillText(line.trim(), x, y + n++ * size * gap); line = ''; } line += w + ' '; } g.fillText(line.trim(), x, y + n * size * gap); return n + 1; }
// thick card: a warm sheet with a bit of tooth, a gold foil edge
export function paper(g, w, h, { base = CREAM, r = 7, edge = GOLD, inset = 6 } = {}) {
  rr(g, 0, 0, w, h, r); g.fillStyle = base; g.fill(); g.save(); g.clip(); const gr = g.createLinearGradient(0, 0, w * 0.6, h); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(120,80,40,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 60; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(110,80,50,0.05)'; g.fillRect(R() * w, R() * h, 0.5 + R() * 1.6, 0.5 + R() * 0.8); } g.restore();
  if (edge) foil(g, () => rr(g, inset, inset, w - inset * 2, h - inset * 2, Math.max(1, r - 2)), w, h, 1.6);
}
export function foil(g, path, w, h, lw = 1.6) { const f = g.createLinearGradient(0, 0, w, h); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, ['#b8862c', '#f3dc98', '#c9973a', '#8f6420'][i % 4]); g.strokeStyle = f; g.lineWidth = lw; path(); g.stroke(); }
export function holly(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (const a of [-0.62, 0.62]) { g.save(); g.rotate(a); const f = g.createLinearGradient(0, -20, 0, 0); f.addColorStop(0, '#2f8250'); f.addColorStop(1, '#174a2e'); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); for (const k of [-1, 1]) { const P = k < 0 ? [[-5, -3], [-3.4, -6], [-7, -9], [-3.6, -12], [-5, -16], [-1.4, -17.5], [0, -22]] : [[1.4, -17.5], [5, -16], [3.6, -12], [7, -9], [3.4, -6], [5, -3], [0, 0]]; for (const [px, py] of P) g.quadraticCurveTo(px * 0.72, py + (k < 0 ? 1.6 : 1.6), px, py); } g.fill(); g.strokeStyle = 'rgba(200,235,200,0.45)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -19); g.stroke(); g.restore(); }
  for (const [bx, by] of [[-2.6, 1], [2.6, 1.2], [0, -2.4]]) { const b = g.createRadialGradient(bx - 1, by - 1.1, 0.2, bx, by, 3); b.addColorStop(0, '#ff9a92'); b.addColorStop(0.3, '#d3202f'); b.addColorStop(1, '#7c0d18'); g.fillStyle = b; g.beginPath(); g.arc(bx, by, 2.9, 0, 7); g.fill(); } g.restore();
}
export function flake(g, x, y, r, c) { g.save(); g.translate(x, y); g.strokeStyle = c; g.lineWidth = r * 0.12; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); for (const q of [0.45, 0.72]) { g.moveTo(0, -r * q); g.lineTo(-r * 0.24, -r * (q + 0.22)); g.moveTo(0, -r * q); g.lineTo(r * 0.24, -r * (q + 0.22)); } g.stroke(); } g.restore(); }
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
export function icon(g, name, x, y, s, c) { const o = document.createElement('canvas'); o.width = o.height = 128; const q = o.getContext('2d'); q.translate(64, 64); q.scale(5, 5); q.fillStyle = q.strokeStyle = c; if (!ICON[name]) return; ICON[name](q); g.drawImage(o, x - s * 0.64, y - s * 0.64, s * 1.28, s * 1.28); }
export const BOX = {
  person(g, x, y, w, h, it, hot) {
    const n = h * 0.27, ph = h - n; g.save(); rr(g, x, y, w, ph, 4); g.clip(); const f = g.createLinearGradient(0, y, 0, y + ph); f.addColorStop(0, it.color); f.addColorStop(1, 'rgba(255,240,220,0.9)'); g.fillStyle = f; g.fillRect(x, y, w, ph); for (let i = 0; i < 7; i++) flake(g, x + w * (0.08 + R() * 0.84), y + ph * (0.06 + R() * 0.5), w * (0.03 + R() * 0.03), 'rgba(255,255,255,0.5)'); if (it.img) { const s = Math.min(w * 1.02, ph * 1.02); g.drawImage(it.img, x + (w - s) / 2, y + ph - s, s, s); } g.restore();
    const sub = hot && it.sub; g.fillStyle = hot ? RED : INK; fit(g, it.name, x + w / 2, y + ph + n * (sub ? 0.40 : 0.56), w * 0.96, n * (sub ? 0.66 : 0.86), TITLE, 700); if (sub) { g.fillStyle = '#6d4d3e'; fit(g, it.sub, x + w / 2, y + ph + n * 0.85, w, n * 0.33, TEXT, 600); }      // (their little joke shows on the one you're pointing at)
  },
  photo(g, x, y, w, h, it, hot) { const n = h * 0.33, ph = h - n; pic(g, it.img, x, y, w, ph, 4); foil(g, () => rr(g, x, y, w, ph, 4), w, ph, 1); g.fillStyle = hot ? RED : INK; fit(g, it.name, x + w / 2, y + ph + n * 0.40, w * 0.96, n * 0.50, TITLE, 700); g.fillStyle = '#7a5a4a'; fit(g, it.sub, x + w / 2, y + ph + n * 0.82, w * 0.96, n * 0.27, TEXT, 500); },
  button(g, x, y, w, h, it, hot) { const s = Math.min(h * 0.62, w * 0.2); rr(g, x, y, w, h, Math.min(h * 0.24, 9)); const c = it.color || RED, f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, hot ? '#e0394a' : c); f.addColorStop(1, hot ? '#a8182a' : c); g.fillStyle = f; g.fill(); foil(g, () => rr(g, x + 2, y + 2, w - 4, h - 4, Math.min(h * 0.2, 7)), w, h, 1.2); icon(g, it.icon, x + h * 0.5, y + h / 2, s, '#fff6e2'); g.fillStyle = '#fff6e2'; fit(g, it.name, x + h * 0.5 + (w - h * 0.5) / 2 + s * 0.1, y + h * (it.sub ? 0.38 : 0.53), w - h * 1.05, h * (it.sub ? 0.40 : 0.44), TEXT, 600); if (it.sub) { g.fillStyle = 'rgba(255,246,226,0.86)'; fit(g, it.sub, x + h * 0.5 + (w - h * 0.5) / 2 + s * 0.1, y + h * 0.74, w - h * 1.05, h * 0.21, TEXT, 500); } },
  big(g, x, y, w, h, it, hot) { const s = Math.min(w, h) * 0.42; g.fillStyle = hot ? '#c81c31' : (it.color || RED); rr(g, x, y, w, h, 5); g.fill(); g.save(); g.clip(); for (let i = 0; i < 9; i++) flake(g, x + R() * w, y + R() * h, w * (0.03 + R() * 0.04), 'rgba(255,255,255,0.13)'); g.restore(); foil(g, () => rr(g, x + 3, y + 3, w - 6, h - 6, 4), w, h, 1.2); icon(g, it.icon, x + w / 2, y + h * 0.38, s, '#fff6e2'); g.fillStyle = '#fff6e2'; fit(g, it.name, x + w / 2, y + h * 0.74, w * 0.86, h * 0.17, TITLE, 700); if (it.sub) { g.fillStyle = 'rgba(255,246,226,0.86)'; fit(g, it.sub, x + w / 2, y + h * 0.89, w * 0.86, h * 0.075, TEXT, 500); } },
};
export function title(g, x, y, w, big, small) { g.fillStyle = RED; const s = fit(g, big, x, y, w, 60, TITLE, 700); if (small) { g.fillStyle = '#7a5a4a'; fit(g, small, x, y + s * 0.92, w * 0.96, s * 0.4, TEXT, 500); } return s; }

// ---- solid things to hang them on
// (not tone mapped: the ink stays the colour it was painted, and the writing stays crisp)
const cardMat = (map) => new THREE.MeshStandardMaterial({ map, color: 0xe6e4e0, roughness: 0.7, envMapIntensity: 0.35, toneMapped: false });
let SH = null; const shadowMat = () => SH || (SH = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(11px)'; g.fillStyle = 'rgba(40,18,10,0.62)'; g.fillRect(26, 26, 76, 76); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
export function roundRectShape(w, h, r) { const s = new THREE.Shape(), a = -w / 2, b = -h / 2; s.moveTo(a + r, b); s.lineTo(-a - r, b); s.quadraticCurveTo(-a, b, -a, b + r); s.lineTo(-a, -b - r); s.quadraticCurveTo(-a, -b, -a - r, -b); s.lineTo(a + r, -b); s.quadraticCurveTo(a, -b, a, -b - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b); return s; }
export function tagShape(w, h, cut = 0.2) { const s = new THREE.Shape(), a = w / 2, b = h / 2, c = w * cut; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b - c); s.lineTo(a - c, b); s.lineTo(-a + c, b); s.lineTo(-a, b - c); s.lineTo(-a, -b); const hole = new THREE.Path(); hole.absarc(0, b - w * 0.075, w * 0.036, 0, Math.PI * 2, true); s.holes.push(hole); return s; }
// a piece of card with a picture on its front, a touch of thickness and a soft shadow behind
export function cardMesh(tex, w, h, { shape = roundRectShape(w, h, 0.007), side = 0xd8c6a8, shadow = 0.02, glow = 0 } = {}) {
  const grp = new THREE.Group(), geo = new THREE.ExtrudeGeometry(shape, { depth: 0.0022, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0006, bevelSegments: 1, curveSegments: 10 }), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const m = new THREE.Mesh(geo, [cardMat(tex), new THREE.MeshStandardMaterial({ color: side, roughness: 0.7 })]); if (glow) { m.material[0].emissive.set(0xffffff); m.material[0].emissiveMap = tex; m.material[0].emissiveIntensity = glow; } grp.add(m); grp.card = m;
  if (shadow) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.62, h * 1.62), shadowMat()); s.position.set(0.012, -0.018, -shadow); grp.add(s); } return grp;
}
// a gold glow round whatever you're pointing at
let HG = null; export function hotGlow(w, h, back = 0.045) { if (!HG) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (const [b, l, a] of [[15, 26, 0.9], [5, 12, 1]]) { g.filter = `blur(${b}px)`; g.strokeStyle = `rgba(255,186,48,${a * 0.85})`; g.lineWidth = l; g.strokeRect(40, 40, 176, 176); } HG = new THREE.CanvasTexture(c); HG.colorSpace = THREE.SRGBColorSpace; } const k = 256 / 176, m = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k), new THREE.MeshBasicMaterial({ map: HG, transparent: true, depthWrite: false, toneMapped: false })); m.position.z = -back; m.scale.setScalar(1 + back * 0.7); return m; }
// a flat ribbon along a curve
export function ribbonGeo(pts, w, up = new THREE.Vector3(0, 1, 0), n = 60) { const c = new THREE.CatmullRomCurve3(pts), P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); for (const s of [-0.5, 0.5]) { P.push(p.x + up.x * s * w, p.y + up.y * s * w, p.z + up.z * s * w); U.push(i / n * 12, s + 0.5); } if (i < n) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
