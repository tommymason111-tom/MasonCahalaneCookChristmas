// WHAT'S WRITTEN ON THE LEAP (the dream: leap_set.js): one sheet for all its signs, and the big screen on the beach that says whatever it's told.
import * as THREE from 'three';
const FONT = '"Arial Black", "Arial", sans-serif';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// words as big as they'll go in a box, with an edge round them
function words(g, text, x, y, w, h, fill, edge = '#10131c', thick = 0.12) { let s = h; do { g.font = `900 ${s}px ${FONT}`; s -= 2; } while (g.measureText(text).width > w && s > 10); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * thick * 2; g.strokeStyle = edge; g.strokeText(text, x, y + s * 0.04); if (Array.isArray(fill)) { const q = g.createLinearGradient(0, y - s / 2, 0, y + s / 2); fill.forEach((c, i) => q.addColorStop(i / (fill.length - 1), c)); fill = q; } g.fillStyle = fill; g.fillText(text, x, y + s * 0.04); }
// (an arrowhead pointing up)
const head = (g, x, y, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - w * 0.6); g.lineTo(x + w * 0.62, y + w * 0.1); g.lineTo(x + w * 0.27, y + w * 0.1); g.lineTo(x + w * 0.27, y + w * 0.6); g.lineTo(x - w * 0.27, y + w * 0.6); g.lineTo(x - w * 0.27, y + w * 0.1); g.lineTo(x - w * 0.62, y + w * 0.1); g.closePath(); g.fill(); };
// (snow and stars over a colour, so no board's flat)
function back(g, x, y, w, h, a, b, seed = 3) { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x, y, w, h); let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < w * h / 2600; i++) { g.globalAlpha = 0.12 + r() * 0.4; g.beginPath(); g.arc(x + r() * w, y + r() * h, 0.8 + r() * 2.2, 0, 7); g.fill(); } g.globalAlpha = 1; }
// where each is on the sheet: [x, y, w, h]
export const ART = { ramp: [0, 0, 1024, 256], go: [0, 256, 1024, 163], hold: [0, 420, 1024, 163], party: [0, 584, 1024, 176], xmas: [0, 762, 640, 110], tuck: [0, 874, 320, 150], ices: [322, 874, 318, 150], star: [642, 762, 190, 190], face: [834, 762, 190, 190] };
// (one board at a time: `for (const _ of sheet(done))` stops for breath after each, and done(texture) comes with the last)
export function* sheet(done) {
  const [c, g] = canvas(1024, 1024); g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024); yield;
  { back(g, 0, 0, 1024, 256, '#22408f', '#0c1838'); words(g, 'ESCAPE RAMP', 512, 128, 720, 190, ['#fff6c8', '#ffd23a', '#ff8a1a'], '#0a0f20', 0.09); for (const x of [72, 952]) { head(g, x, 128, 118, '#35ff6a'); } g.strokeStyle = '#ffd98a'; g.lineWidth = 6; g.strokeRect(6, 6, 1012, 244); } yield;
  { back(g, 0, 256, 1024, 163, '#1c8a50', '#0a4026', 5); words(g, 'FOOT DOWN!', 512, 338, 700, 140, ['#ffffff', '#d8ffe0']); for (const x of [84, 172, 852, 940]) head(g, x, 338, 84, '#ffe23a'); } yield;
  { back(g, 0, 420, 1024, 163, '#c81e2c', '#6a0a16', 7); words(g, 'HOLD ON TIGHT!', 512, 502, 760, 130, ['#ffffff', '#ffe6c0']); for (const x of [66, 958]) head(g, x, 502, 90, '#ffe23a'); } yield;
  { back(g, 0, 584, 1024, 176, '#7a1fa0', '#2a0c55', 9); words(g, 'SANDY BAY BEACH PARTY', 512, 672, 960, 130, ['#fff2b0', '#ffc83a', '#ff7ab8'], '#1a0630', 0.08); } yield;
  { back(g, 0, 762, 640, 110, '#d01c2a', '#8a0e1a', 11); words(g, 'MERRY CHRISTMAS', 320, 817, 590, 84, '#ffffff', '#5a0810', 0.07); } yield;
  { back(g, 0, 874, 320, 150, '#fff3d8', '#ffe0b0', 13); words(g, 'MINCE PIES', 160, 916, 280, 54, '#b01c28', '#fff', 0.05); words(g, 'FREE!', 160, 978, 200, 62, '#177a42', '#fff', 0.05); } yield;
  { back(g, 322, 874, 318, 150, '#dff4ff', '#a8ddf8', 15); words(g, 'ICE CREAM', 481, 916, 280, 54, '#d0387c', '#fff', 0.05); words(g, 'IN DECEMBER', 481, 978, 280, 40, '#1c5aa0', '#fff', 0.05); } yield;
  { const [x, y, w] = ART.star; back(g, x, y, w, w, '#ffd84a', '#ffab1a', 17); } yield;
  { const [x, y, w] = ART.face; back(g, x, y, w, w, '#1c2b52', '#101a36', 19); } yield;
  done(texture(c));
}
export class Screen {
  constructor() { [this.c, this.g] = canvas(512, 256); this.tex = texture(this.c); this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; this.mat = new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }); this.text = null; this.say('LAND HERE!'); }
  // (one or two lines, as big as they'll go; it's only drawn again when the words change)
  say(text) { text = String(text ?? ''); if (text === this.text) return; this.text = text; const g = this.g, q = g.createRadialGradient(256, 128, 20, 256, 128, 300); q.addColorStop(0, '#4a2cc0'); q.addColorStop(0.55, '#241066'); q.addColorStop(1, '#0a0526'); g.fillStyle = q; g.fillRect(0, 0, 512, 256); g.save(); g.translate(256, 128); g.globalAlpha = 0.20; for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.fillStyle = i & 1 ? '#ff4aa0' : '#3ad0ff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(330, -26); g.lineTo(330, 26); g.fill(); } g.restore();
    let L = text.split('\n'); if (L.length === 1 && text.length > 11 && text.includes(' ')) { const w = text.split(' '); let best = 1e9, k = 1; for (let i = 1; i < w.length; i++) { const d = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (d < best) { best = d; k = i; } } L = [w.slice(0, k).join(' '), w.slice(k).join(' ')]; } const h = 200 / L.length; L.forEach((t, i) => words(g, t, 256, 128 + (i - (L.length - 1) / 2) * h, 470, Math.min(150, h * 0.92), ['#ffffff', '#fff2a8', '#ffc02a'], '#1a0838', 0.09));
    g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < 256; y += 4) g.fillRect(0, y, 512, 1); this.tex.needsUpdate = true; }
  dispose() { this.tex.dispose(); }
}
