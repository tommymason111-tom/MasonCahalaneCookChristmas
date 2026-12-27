// Canvas-drawn textures: posters, labels, signs, wallpaper, the can label...
// Drawing them at load time means no image files and very little memory.
import * as THREE from 'three';
import { ver, drawKept, keep } from './piccache.js';

// cache: { id, file } for a picture that's slow to paint (worked out pixel by pixel): kept on the device after the first
// time (piccache.js) and drawn back from there. id must say everything the picture depends on (its arguments); file is the
// module that paints it, whose fingerprint is part of the key
export function canvasTex(...a) { const t = performance.now(), r = canvasTex0(...a); globalThis.__w && __w.add('painting', t); return r; }
function canvasTex0(w, h, draw, { repeat = null, mips = true, cache = null } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (cache) { const grp = `tex|${cache.file}|${cache.id}|${w}x${h}`, key = grp + '|' + ver(cache.file, 'js/textures.js');
    if (!drawKept(key, c)) { draw(g, w, h); keep(key, grp, c); } }
  else draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (!mips) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

export const FONT = '"Arial Black", "Impact", "Helvetica Neue", Arial, sans-serif';

// Word-wrap text inside a box, shrinking the font until it fits.
export function fitText(g, text, x, y, maxW, maxH, startSize, { color = '#111', font = FONT, lineGap = 1.12, align = 'center', minSize = 10 } = {}) {
  // (the biggest that fits, going down in twos: found by halving, not by trying every one. Measuring in a size that's not been used yet is slow)
  const n = Math.max(0, Math.ceil((startSize - minSize) / 2)), at = (i) => startSize - 2 * i; let size = at(n), lines = null, last = null;
  const fits = (i) => { const s = at(i); g.font = `900 ${s}px ${font}`; const L = wrap(g, text, maxW); if (i === n - 1) last = L; return L.length * s * lineGap <= maxH && L.every(l => g.measureText(l).width <= maxW) ? L : null; };
  let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1, L = fits(m); if (L) { hi = m; lines = L; } else lo = m + 1; }
  if (lo < n) { size = at(lo); g.font = `900 ${size}px ${font}`; } else { lines = last; g.font = `900 ${at(n - 1)}px ${font}`; }
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  const total = lines.length * size * lineGap;
  const ax = align === 'center' ? x + maxW / 2 : x;
  lines.forEach((l, i) => g.fillText(l, ax, y + (maxH - total) / 2 + size * lineGap * (i + 0.5)));
  return total <= maxH + 1 && lines.every(l => g.measureText(l).width <= maxW + 1);
}
// would this text fit a sign of this many pixels at a readable size? (no drawing)
const _mc = document.createElement('canvas').getContext('2d');
export function signFits(text, w, h, size, minSize) {
  const padX = w * 0.06, padY = Math.min(h * 0.14, w * 0.06), maxW = w - padX * 2, maxH = h - padY * 2;
  if (size < minSize) return false; const s = size - 2 * Math.floor((size - minSize) / 2);      // (if it fits at any size it fits at the smallest: that's the only one to try)
  _mc.font = `900 ${s}px ${FONT}`; const lines = wrap(_mc, text, maxW); return lines.length * s * 1.12 <= maxH && lines.every(l => _mc.measureText(l).width <= maxW);
}

function wrap(g, text, maxW) {
  const out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const test = line ? line + ' ' + word : word;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = word; }
      else line = test;
    }
    out.push(line);
  }
  return out;
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}

// PAPER: a notice somebody's printed and stuck up. The grain of the sheet, a little light and shade across it where it doesn't lie quite flat, the crease
// where it was folded in half, its edges a touch darker, and (tape: how wide in pixels) a bit of clear tape over each top corner
let GRAIN = null;
function grain() { if (GRAIN) return GRAIN; const c = document.createElement('canvas'), n = c.width = c.height = 128, g = c.getContext('2d'), im = g.createImageData(n, n); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n * n; i++) { const v = r() < 0.5 ? 0 : 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = r() * (v ? 16 : 11); } g.putImageData(im, 0, 0);
  for (let i = 0; i < 70; i++) { const x = r() * n, y = r() * n, a = r() * 6.3, l = 3 + r() * 7; g.strokeStyle = i % 2 ? 'rgba(90,70,40,0.07)' : 'rgba(255,255,255,0.12)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 1.5, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } return GRAIN = c; }
const light = (bg) => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(bg || ''); if (!m) return false; const s = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1], v = (i) => parseInt(s.slice(i, i + 2), 16); return v(0) * 0.3 + v(2) * 0.59 + v(4) * 0.11 > 190; };
function onPaper(g, w, h, bg, tape) { if (!light(bg)) return;
  const wave = g.createLinearGradient(0, 0, w, h * 0.35); wave.addColorStop(0, 'rgba(60,45,30,0.07)'); wave.addColorStop(0.22, 'rgba(255,255,255,0.22)'); wave.addColorStop(0.55, 'rgba(60,45,30,0.035)'); wave.addColorStop(0.8, 'rgba(255,255,255,0.16)'); wave.addColorStop(1, 'rgba(60,45,30,0.09)'); g.fillStyle = wave; g.fillRect(0, 0, w, h);
  const tall = h > w * 0.75, mid = tall ? h / 2 : w / 2, c = tall ? g.createLinearGradient(0, mid - 9, 0, mid + 9) : g.createLinearGradient(mid - 9, 0, mid + 9, 0); c.addColorStop(0, 'rgba(70,55,40,0)'); c.addColorStop(0.46, 'rgba(70,55,40,0.10)'); c.addColorStop(0.54, 'rgba(255,255,255,0.35)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; tall ? g.fillRect(0, mid - 9, w, 18) : g.fillRect(mid - 9, 0, 18, h);
  g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(80,65,45,0.16)'; g.lineWidth = Math.max(2, w * 0.006); g.strokeRect(0, 0, w, h);
  if (tape) for (const s of [0, 1]) { g.save(); g.translate(s ? w : 0, 0); g.rotate(s ? Math.PI / 4 : -Math.PI / 4); g.fillStyle = 'rgba(236,226,190,0.62)'; g.fillRect(-tape, -tape * 0.12, tape * 2, tape * 0.62); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-tape, tape * 0.02, tape * 2, tape * 0.1); g.strokeStyle = 'rgba(120,100,60,0.18)'; g.lineWidth = 1.5; g.strokeRect(-tape, -tape * 0.12, tape * 2, tape * 0.62); g.restore(); } }

// A simple sign/poster: background, optional border, wrapped text.
export function signTex(text, { w = 512, h = 512, bg = '#fff8e7', fg = '#1a1a1a', border = '#c0392b', size = 72, title = null, titleColor = '#c0392b', minSize = 10, paper = false, tape = 0 } = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); if (paper) onPaper(g, w, h, bg, tape);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(8, w * 0.03); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
    const pad = w * 0.08, padX = w * 0.06, padY = Math.min(h * 0.14, w * 0.06);
    if (title) {
      fitText(g, title, pad, pad, w - pad * 2, h * 0.28, size * 1.4, { color: titleColor });
      fitText(g, text, pad, h * 0.32, w - pad * 2, h * 0.6, size, { color: fg });
    } else fitText(g, text, padX, padY, w - padX * 2, h - padY * 2, size, { color: fg, minSize });
  });
}

// MONSTOR Mango Loco can label (parody brand): orange/yellow sun pattern + green claw.
export function canLabelTex() {
  return canvasTex(512, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ffb300'); grad.addColorStop(0.5, '#ff7a00'); grad.addColorStop(1, '#ff4f00');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    // sun rays
    g.save(); g.translate(w * 0.75, h * 0.55);
    for (let i = 0; i < 16; i++) {
      g.rotate(Math.PI / 8);
      g.fillStyle = i % 2 ? 'rgba(255,240,120,0.55)' : 'rgba(255,200,40,0.35)';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(200, -22); g.lineTo(200, 22); g.fill();
    }
    g.fillStyle = '#ffe94d'; g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill();
    g.restore();
    // flowers
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 55, y = i % 2 ? 30 : h - 30;
      g.fillStyle = i % 3 ? '#ff2d7a' : '#22c3ff';
      for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 9, y + Math.sin(k * 1.26) * 9, 7, 0, 7); g.fill(); }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    }
    // green claw marks
    g.strokeStyle = '#39ff14'; g.lineWidth = 14; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(60 + i * 34, 60); g.quadraticCurveTo(80 + i * 34, 130, 66 + i * 34, 200); g.stroke(); }
    g.font = `900 64px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = '#111'; g.strokeText('MONSTOR', w * 0.5, h * 0.36);
    g.fillStyle = '#fff'; g.fillText('MONSTOR', w * 0.5, h * 0.36);
    g.font = `900 40px ${FONT}`; g.lineWidth = 8; g.strokeText('MANGO LOCO', w * 0.5, h * 0.66);
    g.fillStyle = '#ffe94d'; g.fillText('MANGO LOCO', w * 0.5, h * 0.66);
  });
}

// Wallpaper with a soft fake ambient-occlusion gradient at floor and ceiling.
export function wallTex() {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#e9dcc6'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(160,130,95,0.12)';
    for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h);
    const ao = g.createLinearGradient(0, 0, 0, h);
    ao.addColorStop(0, 'rgba(60,40,20,0.35)'); ao.addColorStop(0.12, 'rgba(60,40,20,0)');
    ao.addColorStop(0.85, 'rgba(60,40,20,0)'); ao.addColorStop(1, 'rgba(60,40,20,0.45)');
    g.fillStyle = ao; g.fillRect(0, 0, w, h);
  });
}

export function floorTex() {
  return canvasTex(512, 512, (g, w, h) => {
    const plank = 64;
    for (let y = 0; y < h; y += plank) {
      for (let x = -((y / plank) % 2) * 128; x < w; x += 256) {
        const v = 150 + Math.floor(Math.random() * 30);
        g.fillStyle = `rgb(${v},${Math.floor(v * 0.68)},${Math.floor(v * 0.42)})`;
        g.fillRect(x, y, 256, plank);
        g.strokeStyle = 'rgba(60,35,15,0.6)'; g.lineWidth = 3; g.strokeRect(x, y, 256, plank);
        g.strokeStyle = 'rgba(90,55,25,0.18)'; g.lineWidth = 1;
        for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x, y + 10 + k * 10); g.bezierCurveTo(x + 80, y + 5 + k * 11, x + 160, y + 15 + k * 9, x + 256, y + 10 + k * 10); g.stroke(); }
      }
    }
  }, { repeat: [3, 3] });
}

// Soft round shadow blob (used under Tommy).
export function blobTex() {
  return canvasTex(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(0,0,0,0.55)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
}

// Blinds light stripes on the floor (fake projected "cookie" from section 39.1).
export function stripesTex() {
  return canvasTex(256, 256, (g, w, h) => {
    for (let y = 0; y < h; y += 32) {
      const grad = g.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(255,217,160,0)'); grad.addColorStop(0.2, 'rgba(255,217,160,0.55)');
      grad.addColorStop(0.8, 'rgba(255,217,160,0.55)'); grad.addColorStop(1, 'rgba(255,217,160,0)');
      g.fillStyle = grad; g.fillRect(0, y + 4, w, 18);
    }
  }, { mips: true });
}

// Vertical fade used for the sunbeam volumes and Tommy's spotlight cone.
export function beamTex() {
  return canvasTex(64, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(255,255,255,0.9)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    const side = g.createLinearGradient(0, 0, w, 0);
    side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(0.3, 'rgba(0,0,0,0)');
    side.addColorStop(0.7, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = side; g.fillRect(0, 0, w, h);
  });
}
