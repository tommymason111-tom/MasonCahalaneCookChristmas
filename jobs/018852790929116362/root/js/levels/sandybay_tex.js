// Sandy Bay's canvas textures: everything drawn in code (no image files). The materials of a modern park home and a
// manicured resort: engineered-wood lap siding (white over a light-grey band), concrete interlocking roof tiles,
// composite decking, greige carpet, light-oak vinyl planks, charcoal slatted panelling, white tongue-and-groove,
// marble-effect tiles, artificial turf and lawn, block paving, tarmac, the white sea wall, sand, the Sandy Bay sign.
import * as THREE from 'three';
import { onLeave } from '../pace.js';
import { canvasTex, FONT } from '../textures.js';

let _s = 12345;
onLeave(() => { _s = 12345; });      // (the same house comes out just the same every time)
const R = () => (_s = (_s * 16807) % 2147483647) / 2147483647;
const seed = (n) => { _s = n; };
const rgb = (c, k = 1, a = 1) => { const v = new THREE.Color(c); return `rgba(${Math.round(v.r * 255 * k)},${Math.round(v.g * 255 * k)},${Math.round(v.b * 255 * k)},${a})`; };
const rep = (t, clampV = false) => { t.wrapS = THREE.RepeatWrapping; t.wrapT = clampV ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; return t; };
const speckle = (g, w, h, n, cols, sz = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(R() * w, R() * h, sz, sz); } };

// ---------------------------------------------------------------- the home's outside
// LAP SIDING ("CanExel"): one picture covers a wall from the skirting (y = 0.7) to 3.7 m above it, 2 m wide (repeats
// across). Boards 150 mm, each with the shadow line of the board above. band = the height (m) of light-grey boards at
// the bottom (0 = all white); base / grey = the colours.
export const SIDING_Y0 = 0.7, SIDING_H = 3.7, SIDING_W = 2.0;
export function sidingTex({ band = 0.9, base = '#f1f1ee', grey = '#bfc3c4' } = {}) {
  seed(band * 100 + 7);
  const W = 256, H = 1024, px = H / SIDING_H, bh = 0.15 * px;
  return rep(canvasTex(W, H, (g) => {
    for (let i = 0; i * bh < H + bh; i++) {
      const yb = H - i * bh, col = i * 0.15 < band - 0.01 ? grey : base;
      g.fillStyle = col; g.fillRect(0, yb - bh, W, bh);
      const gr = g.createLinearGradient(0, yb - bh, 0, yb);                     // each board leans out at its bottom edge
      gr.addColorStop(0, 'rgba(0,0,0,0.20)'); gr.addColorStop(0.12, 'rgba(0,0,0,0.05)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.94, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)');
      g.fillStyle = gr; g.fillRect(0, yb - bh, W, bh);
      g.fillStyle = 'rgba(40,40,45,0.38)'; g.fillRect(0, yb - bh, W, 2);         // the shadow under the board above
      for (let j = 0; j < 14; j++) { g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,0.025)' : 'rgba(255,255,255,0.05)'; g.fillRect(R() * W, yb - bh + 3 + R() * (bh - 6), 20 + R() * 60, 1); }   // the faint embossed grain
      if (i % 3 === 1) { const x = (i * 97) % W; g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(x, yb - bh, 1, bh); }   // a butt joint now and then
    }
  }), true);
}
// grey brick-effect skirting round the chassis
export function skirtTex() {
  seed(31);
  return rep(canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#5f6264'; g.fillRect(0, 0, w, h);
    const bw = 64, bh = 21;
    for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) { const x = c * bw + (r % 2) * bw / 2, y = r * bh, v = R() * 22 - 11;
      g.fillStyle = `rgb(${132 + v},${135 + v},${138 + v})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 2, y + 2, bw - 4, 2); }
    speckle(g, w, h, 500, ['rgba(0,0,0,0.12)', 'rgba(255,255,255,0.08)']);
  }));
}
// CONCRETE INTERLOCKING ROOF TILES, charcoal: 1 m square, 4 courses of 250 mm, tiles 333 mm wide (in line, not staggered)
export function roofTileTex(base = [63, 66, 70]) {
  seed(77);
  return rep(canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
    const ch = h / 4, cw = w / 3;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = c * cw, y = r * ch, v = R() * 12 - 6;
      const gr = g.createLinearGradient(0, y, 0, y + ch); gr.addColorStop(0, `rgb(${base[0] - 14 + v},${base[1] - 14 + v},${base[2] - 13 + v})`); gr.addColorStop(0.85, `rgb(${base[0] + 8 + v},${base[1] + 8 + v},${base[2] + 9 + v})`); gr.addColorStop(1, `rgb(${base[0] + 16 + v},${base[1] + 16 + v},${base[2] + 17 + v})`);
      g.fillStyle = gr; g.fillRect(x + 1, y, cw - 2, ch);
      // the interlock: a raised roll down one side of each tile, a channel down the other
      g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x + cw * 0.62, y, cw * 0.1, ch); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + cw * 0.72, y, 3, ch);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y, 2, ch);
      g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(x, y + ch - 7, cw, 7);       // the shadow of this tile's nose on the course below
      g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, y + ch - 10, cw, 3);
    }
    speckle(g, w, h, 2600, ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.10)', 'rgba(140,150,150,0.08)'], 2);
  }));
}
// natural slate (the clubhouse), slate grey
export function slateTex() {
  seed(91);
  return rep(canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#3f4044'; g.fillRect(0, 0, w, h);
    const ch = h / 6, cw = w / 4;
    for (let r = 0; r < 6; r++) for (let c = -1; c < 5; c++) { const x = c * cw + (r % 2) * cw / 2, y = r * ch, v = R() * 16 - 8;
      g.fillStyle = `rgb(${77 + v},${78 + v},${82 + v})`; g.fillRect(x + 2, y, cw - 3, ch - 3);
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(x, y + ch - 4, cw, 4); }
    speckle(g, w, h, 1500, ['rgba(255,255,255,0.05)', 'rgba(0,0,0,0.1)']);
  }));
}
// COMPOSITE DECKING: dark grey boards 140 mm wide along u (1 m square), grooved edges, an embossed woodgrain
export function deckTex(base = [92, 92, 92]) {
  seed(55);
  return rep(canvasTex(512, 512, (g, w, h) => {
    const n = 7, bw = h / n;
    for (let i = 0; i < n; i++) { const y = i * bw, v = R() * 10 - 5;
      g.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v + 1})`; g.fillRect(0, y, w, bw);
      for (let j = 0; j < 40; j++) { g.strokeStyle = R() < 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.06)'; g.lineWidth = 1 + R(); const yy = y + 4 + R() * (bw - 8); g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + R() * 4 - 2, w * 0.7, yy + R() * 4 - 2, w, yy); g.stroke(); }
      for (let k = 0; k < 4; k++) { const yy = y + bw * (0.2 + k * 0.2); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, yy, w, 2); }   // the ribbed top
      g.fillStyle = 'rgba(15,15,15,0.85)'; g.fillRect(0, y + bw - 4, w, 4);      // the gap between boards
      g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(0, y, w, 2);
      if (i % 3 === 0) { g.fillStyle = 'rgba(10,10,10,0.6)'; g.fillRect((i * 173) % w, y, 3, bw); }
    }
  }));
}

// ---------------------------------------------------------------- inside
// greige carpet (0.5 m square): a soft twist pile
export function carpetTex(base = [184, 176, 164]) {
  seed(3);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = R() * 34 - 17; g.fillStyle = `rgba(${base[0] + v},${base[1] + v},${base[2] + v - 2},0.55)`; g.fillRect(R() * w, R() * h, 1.5, 1.5); }
    for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(90,80,70,0.12)'; g.fillRect(R() * w, R() * h, 2, 1); }
  }, { cache: { id: 'carpet' + base, file: 'js/levels/sandybay_tex.js' } }));
}
// light-oak-effect vinyl planks: 1.2 m square tile, planks 180 mm x 1.2 m staggered, grain and knots
export function vinylTex() {
  seed(17);
  return rep(canvasTex(512, 512, (g, w, h) => {
    const n = 7, ph = h / n, cols = [[185, 146, 95], [192, 154, 102], [176, 138, 88], [198, 160, 108], [181, 142, 92]];
    for (let r = 0; r < n; r++) { const off = [0, 0.5, 0.25, 0.75, 0.4, 0.9, 0.15][r] * w;
      for (let s = -1; s < 2; s++) { const x0 = off + s * w, c = cols[(r * 3 + s + 5) % cols.length];
        g.fillStyle = `rgb(${c.join(',')})`; g.fillRect(x0, r * ph, w, ph);
        for (let j = 0; j < 26; j++) { g.strokeStyle = `rgba(${R() < 0.5 ? '110,75,40' : '220,190,140'},${0.10 + R() * 0.15})`; g.lineWidth = 0.6 + R() * 1.4; const yy = r * ph + 2 + R() * (ph - 4); g.beginPath(); g.moveTo(x0, yy); g.bezierCurveTo(x0 + w * 0.3, yy + R() * 6 - 3, x0 + w * 0.6, yy + R() * 6 - 3, x0 + w, yy + R() * 4 - 2); g.stroke(); }
        if (R() < 0.5) { const kx = x0 + R() * w, ky = r * ph + ph / 2; g.fillStyle = 'rgba(100,60,25,0.35)'; g.beginPath(); g.ellipse(kx, ky, 6, 3, 0, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(60,40,20,0.45)'; g.fillRect(x0, r * ph, 2, ph); }
      g.fillStyle = 'rgba(60,40,20,0.4)'; g.fillRect(0, r * ph, w, 2); g.fillStyle = 'rgba(255,240,210,0.15)'; g.fillRect(0, r * ph + 2, w, 1); }
  }));
}
// charcoal vertical slatted acoustic panel (0.6 m square): oak-less, matt charcoal slats on black felt
export function slatTex(slat = [84, 87, 92]) {
  seed(23);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#121214'; g.fillRect(0, 0, w, h);
    const n = 10, sw = w / n;
    for (let i = 0; i < n; i++) { const x = i * sw, v = R() * 8 - 4, gr = g.createLinearGradient(x, 0, x + sw * 0.72, 0);
      gr.addColorStop(0, `rgb(${slat[0] + 14 + v},${slat[1] + 14 + v},${slat[2] + 14 + v})`); gr.addColorStop(0.5, `rgb(${slat[0] + v},${slat[1] + v},${slat[2] + v})`); gr.addColorStop(1, `rgb(${slat[0] - 12 + v},${slat[1] - 12 + v},${slat[2] - 12 + v})`);
      g.fillStyle = gr; g.fillRect(x + sw * 0.14, 0, sw * 0.72, h);
      for (let j = 0; j < 8; j++) { g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(x + sw * 0.14 + R() * sw * 0.6, R() * h, 1, 30 + R() * 60); } }
  }));
}
// white tongue-and-groove ceiling boards (1 m square), boards 100 mm
export function tngTex(base = '#fbf2f2') {
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += h / 10) { g.fillStyle = 'rgba(120,105,80,0.22)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(0, y + 2, w, 1); }
  }));
}
// marble-effect tiles: white/beige marble with soft grey veins. cols x rows tiles in the 1 m square
export function marbleTex({ base = '#f2efe9', vein = 'rgba(120,118,115,', cols = 2, rows = 4, grout = 'rgba(150,145,135,0.6)' } = {}) {
  seed(cols * 13 + rows);
  return rep(canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { const gr = g.createRadialGradient(R() * w, R() * h, 0, R() * w, R() * h, 60 + R() * 120); gr.addColorStop(0, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    for (let i = 0; i < 9; i++) { let x = R() * w, y = R() * h; g.strokeStyle = vein + (0.15 + R() * 0.3) + ')'; g.lineWidth = 0.6 + R() * 1.8; g.beginPath(); g.moveTo(x, y);
      for (let j = 0; j < 14; j++) { x += R() * 50 - 15; y += R() * 40 - 20; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = grout; for (let c = 0; c <= cols; c++) g.fillRect(c * w / cols - 1, 0, 2, h); for (let r = 0; r <= rows; r++) g.fillRect(0, r * h / rows - 1, w, 2);
  }));
}
// a feature wallpaper-free paint finish is plain colour; this is the grey shiplap (horizontal boards, 1 m square)
export function shiplapTex(base = [188, 186, 180]) {
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += h / 6) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y + 3, w, 1); }
  }));
}

// ---------------------------------------------------------------- the grounds
// a neat, vivid green lawn (looks almost artificial), 2 m square with faint mower stripes
export function lawnTex(base = [95, 168, 58], stripes = true) {
  seed(base[0]);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
    if (stripes) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, 0, w / 2, h); }
    for (let i = 0; i < 5200; i++) { const v = R() * 40 - 20; g.fillStyle = `rgba(${base[0] + v},${base[1] + v * 1.2},${base[2] + v * 0.6},0.7)`; g.fillRect(R() * w, R() * h, 1, 2 + R() * 2); }
  }, { cache: { id: 'lawn' + base + stripes, file: 'js/levels/sandybay_tex.js' } }));
}
// block paving (stretcher bond, 200 x 100 mm), pale grey; 1 m square
export function pavingTex(base = [185, 183, 177]) {
  seed(9);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = 'rgb(140,138,132)'; g.fillRect(0, 0, w, h);
    const bw = w / 5, bh = h / 10;
    for (let r = 0; r < 10; r++) for (let c = -1; c < 6; c++) { const x = c * bw + (r % 2) * bw / 2, y = r * bh, v = R() * 18 - 9;
      g.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`; g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3); }
    speckle(g, w, h, 1200, ['rgba(0,0,0,0.07)', 'rgba(255,255,255,0.08)'], 1.5);
  }));
}
// pale concrete slabs (600 mm), 1.2 m square
export function slabTex(base = [214, 210, 200]) {
  seed(4);
  return rep(canvasTex(256, 256, (g, w, h) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const v = R() * 10 - 5; g.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`; g.fillRect(c * w / 2, r * h / 2, w / 2, h / 2); }
    speckle(g, w, h, 2500, ['rgba(0,0,0,0.06)', 'rgba(255,255,255,0.1)'], 1.5);
    g.fillStyle = 'rgba(90,88,80,0.5)'; g.fillRect(0, 0, w, 2); g.fillRect(0, h / 2 - 1, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w / 2 - 1, 0, 2, h);
  }));
}
// dark tarmac (4 m square)
export function tarmacTex() {
  seed(66);
  return rep(canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#3e3f41'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 16000, ['rgba(90,90,92,0.6)', 'rgba(20,20,22,0.5)', 'rgba(120,118,112,0.35)'], 1.5);
    for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(25,25,27,0.35)'; g.lineWidth = 1; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let j = 0; j < 8; j++) { x += R() * 40 - 20; y += R() * 40 - 20; g.lineTo(x, y); } g.stroke(); }
  }));
}
// smooth white-painted concrete (the sea wall), 2 m square: faint board marks and weathering
export function renderTex(base = [242, 242, 238]) {
  seed(13);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 1800, ['rgba(0,0,0,0.025)', 'rgba(255,255,255,0.4)'], 2);
    for (let y = 0; y < h; y += 64) { g.fillStyle = 'rgba(0,0,0,0.03)'; g.fillRect(0, y, w, 1); }
  }));
}
export function sandTex() {
  seed(29);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#e2c17e'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 9) { g.strokeStyle = 'rgba(160,120,60,0.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); g.stroke(); }
    speckle(g, w, h, 4000, ['rgba(255,255,255,0.18)', 'rgba(120,90,50,0.16)', 'rgba(80,70,60,0.12)'], 1.5);
  }));
}
// a clipped hedge (privet), 1 m square
export function hedgeTex(base = [52, 92, 40]) {
  seed(41);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = `rgb(${base[0] - 22},${base[1] - 30},${base[2] - 18})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) { const v = R() * 50 - 22; g.fillStyle = `rgb(${base[0] + v},${base[1] + v * 1.3},${base[2] + v * 0.5})`; g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 3, 2 + R() * 2, R() * 3, 0, 7); g.fill(); }
  }, { cache: { id: 'hedge' + base, file: 'js/levels/sandybay_tex.js' } }));
}
// red-orange facing brick (the clubhouse piers), 1 m square
export function brickTex(base = [168, 87, 58]) {
  seed(37);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d8cfc0'; g.fillRect(0, 0, w, h);
    const bw = w / 4.4, bh = h / 13.3;
    for (let r = 0; r < 14; r++) for (let c = -1; c < 6; c++) { const x = c * bw + (r % 2) * bw / 2, y = r * bh, v = R() * 26 - 13;
      g.fillStyle = `rgb(${base[0] + v},${base[1] + v * 0.7},${base[2] + v * 0.5})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); }
    speckle(g, w, h, 900, ['rgba(0,0,0,0.12)'], 2);
  }));
}
// the pool's water (looked at from above: turquoise with caustic ripples)
export function poolTex() {
  seed(61);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#3fa7d6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(220,250,255,${0.15 + R() * 0.2})`; g.lineWidth = 1 + R() * 2; g.beginPath(); const x = R() * w, y = R() * h; g.moveTo(x, y); g.bezierCurveTo(x + 20, y - 10, x + 30, y + 14, x + 50, y + 2); g.stroke(); }
  }));
}

// ---------------------------------------------------------------- signs
// the scallop shell (a fan of ribs) at (cx, cy), radius r
function shell(g, cx, cy, r, col) {
  g.save(); g.fillStyle = col; g.strokeStyle = col;
  g.beginPath(); g.moveTo(cx, cy + r * 0.08);
  for (let i = 0; i <= 9; i++) { const a = Math.PI * (1.08 + i * 0.84 / 9) - 0.0, a2 = a + Math.PI * 0.84 / 18; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95); if (i < 9) g.quadraticCurveTo(cx + Math.cos(a2) * r * 1.07, cy + Math.sin(a2) * r * 1.02, cx + Math.cos(a + Math.PI * 0.84 / 9) * r, cy + Math.sin(a + Math.PI * 0.84 / 9) * r * 0.95); }
  g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.lineWidth = r * 0.035;
  for (let i = 1; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.84 / 9); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.97, cy + Math.sin(a) * r * 0.93); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
  g.fillRect(cx - r * 0.22, cy, r * 0.44, r * 0.12); g.beginPath(); g.moveTo(cx - r * 0.32, cy + r * 0.12); g.lineTo(cx + r * 0.32, cy + r * 0.12); g.lineTo(cx + r * 0.2, cy + r * 0.24); g.lineTo(cx - r * 0.2, cy + r * 0.24); g.fill();
  g.restore();
}
const SERIF = '"Georgia", "Times New Roman", serif';
// the SANDY BAY sign: turquoise, the white shell above the serif wordmark, a strapline
export function logoTex({ w = 1024, h = 640, bg = '#5ec8c8', fg = '#ffffff', line = 'A luxury residential resort', sub = '' } = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = Math.max(4, w * 0.006); g.strokeRect(w * 0.03, h * 0.04, w * 0.94, h * 0.92);
    shell(g, w / 2, h * 0.36, h * 0.2, fg);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `400 ${Math.round(h * 0.16)}px ${SERIF}`; const t = 'SANDY BAY'; g.save(); g.translate(w / 2, h * 0.58);
    const sp = h * 0.02; let tw = 0; for (const c of t) tw += g.measureText(c).width + sp; let x = -tw / 2; for (const c of t) { const cw = g.measureText(c).width; g.fillText(c, x + cw / 2, 0); x += cw + sp; } g.restore();
    g.font = `italic 400 ${Math.round(h * 0.075)}px ${SERIF}`; g.fillText(line, w / 2, h * 0.75);
    if (sub) { g.font = `700 ${Math.round(h * 0.06)}px Arial`; g.fillText(sub, w / 2, h * 0.87); }
  });
}
// a plain modern sign in the park's style: slate grey (or turquoise) panel, white serif / sans caps
export function parkSignTex(lines, { w = 768, h = 256, bg = '#4a4e55', fg = '#ffffff', shellCol = '#6dcfcf', serif = true } = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = shellCol; g.fillRect(0, h - h * 0.06, w, h * 0.06);
    const sh = h * 0.28; shell(g, h * 0.36, h * 0.52, sh, shellCol);
    g.fillStyle = fg; g.textAlign = 'left'; g.textBaseline = 'middle';
    const L = Array.isArray(lines) ? lines : [lines], n = L.length;
    L.forEach((t, i) => { const big = i === 0, size = big ? h * (n > 1 ? 0.26 : 0.34) : h * 0.14; g.font = `${big ? 400 : 700} ${Math.round(size)}px ${big && serif ? SERIF : 'Arial'}`;
      let s = size; while (g.measureText(t).width > w - h * 0.8 && s > 10) { s -= 2; g.font = `${big ? 400 : 700} ${Math.round(s)}px ${big && serif ? SERIF : 'Arial'}`; }
      g.fillText(t, h * 0.72, h * (n === 1 ? 0.5 : 0.36 + i * 0.3)); });
  });
}
// a street name plate (white, black letters, the shell)
export function streetTex(name) {
  return canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a1a1a'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    shell(g, 56, 70, 34, '#5ec8c8');
    g.fillStyle = '#1a1a1a'; g.font = `400 54px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name.toUpperCase(), w / 2 + 34, h / 2 + 2);
  });
}
// a big modern wall clock face (white, slim black hands and batons)
export function clockTex() {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#f7f6f2'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 2, 0, 7); g.fill();
    g.fillStyle = '#1e1e20'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(w / 2 + Math.sin(a) * w * 0.4, w / 2 - Math.cos(a) * w * 0.4); g.rotate(a); g.fillRect(-2, -10, 4, i % 3 ? 14 : 22); g.restore(); }
    g.strokeStyle = '#1e1e20'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + w * 0.2, w / 2 + w * 0.08); g.stroke();       // ~1:58
    g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 - w * 0.06, w / 2 - w * 0.36); g.stroke();
    g.fillStyle = '#c8102e'; g.fillRect(w / 2 - 1, w / 2 - w * 0.38, 2, w * 0.44);
    g.font = '700 14px Arial'; g.textAlign = 'center'; g.fillStyle = '#888'; g.fillText("NAN O'CLOCK", w / 2, w * 0.7);
  });
}
// the view on the telly: a Christmas film, paused
export function tvTex() {
  return canvasTex(512, 288, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#0d1a3a'); sky.addColorStop(1, '#3a4a7a'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#eef4ff'; g.fillRect(0, h * 0.78, w, h * 0.22);
    for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(R() * w, R() * h * 0.8, 1 + R() * 2, 0, 7); g.fill(); }
    g.fillStyle = '#5a2a1a'; g.fillRect(w * 0.55, h * 0.45, w * 0.3, h * 0.33); g.fillStyle = '#e8e8f0'; g.beginPath(); g.moveTo(w * 0.52, h * 0.47); g.lineTo(w * 0.7, h * 0.28); g.lineTo(w * 0.88, h * 0.47); g.fill();
    g.fillStyle = '#ffd36a'; g.fillRect(w * 0.6, h * 0.55, w * 0.06, h * 0.08); g.fillRect(w * 0.74, h * 0.55, w * 0.06, h * 0.08);
    g.fillStyle = '#1a3a1a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.3); g.lineTo(w * 0.3, h * 0.78); g.lineTo(w * 0.1, h * 0.78); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, h - 26, w, 26); g.fillStyle = '#fff'; g.font = '700 15px Arial'; g.fillText('❚❚  PAUSED · NAN HAS GONE TO FIND THE CHOCOLATES', 14, h - 9);
  });
}
// a framed abstract print (modern greige/teal/mustard shapes)
export function printTex(seedN = 1) {
  seed(seedN * 101);
  return canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#efebe4'; g.fillRect(0, 0, w, h);
    const C = ['#2f6d73', '#d9a441', '#b8ad9e', '#3a3d42', '#c9826b'];
    for (let i = 0; i < 5; i++) { g.fillStyle = C[(i + seedN) % C.length]; g.globalAlpha = 0.85; g.beginPath(); const x = 40 + R() * 170, y = 50 + R() * 220, r = 30 + R() * 60; if (i % 2) g.arc(x, y, r, 0, 7); else g.ellipse(x, y, r * 1.3, r * 0.6, R() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = '#3a3d42'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 260); g.bezierCurveTo(90, 180, 160, 300, 226, 120); g.stroke();
  });
}

// ---------------------------------------------------------------- the inside of Nan's home, from the family's photos
// a small hash for per-board / per-block variation (repeats with the picture)
const hsh = (a, b = 0, c = 0) => { let x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
// GREY OAK HERRINGBONE vinyl (the inner hall): blocks 0.6 x 0.1 m at 45 degrees. One picture is 1.697 m square (12 x 2
// of the pattern's own repeats), so tile = HERRING_M. Each block has its own shade, long wood grain along it with
// cathedral arches and pores, a soft bevel at its edges
export const HERRING_M = 12 * Math.SQRT2 * 0.1;
export function herringTex() {
  const N = 1024, Wb = 0.1, n = 6;
  return rep(canvasTex(N, N, (g) => {
    const img = g.createImageData(N, N), d = img.data, s2 = Math.SQRT2;
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
      const u = px / N * HERRING_M, v = py / N * HERRING_M, X = (u + v) / s2 / Wb, Y = (u - v) / s2 / Wb;
      const cx = Math.floor(X), cy = Math.floor(Y), dd = cx - cy, m = Math.floor((dd + n) / (2 * n)), xl = X - n * m, yl = Y + n * m, dl = dd - 2 * n * m;
      let t, along, across, type;
      if (dl >= 0) { type = 0; t = Math.floor(yl); along = (xl - t) / n; across = yl - t; } else { type = 1; t = Math.floor(xl); along = (yl - t - 1) / n; across = xl - t; }
      const id = ((t % 12) + 12) % 12, mm = ((m % 2) + 2) % 2, r1 = hsh(type, id, mm), r2 = hsh(id + 3.1, mm, type + 7), r3 = hsh(mm + 9, type, id + 2.2);
      const sh = 0.84 + r1 * 0.3;                                                                                     // the block's own shade
      const L = along * 0.6, A = across * 0.1;                                                                         // metres along / across the block
      const arch = Math.sin((A * 60 + Math.abs(Math.sin(L * 3.2 + r2 * 6)) * 2.2 * (0.5 + r3)) * 3.1 + r1 * 9);           // cathedral grain
      const fine = Math.sin(A * 1400 + Math.sin(L * 9 + r3 * 5) * 6) * 0.5 + Math.sin(A * 610 + r2 * 20) * 0.5;
      const pore = hsh(Math.floor(L * 900), Math.floor(A * 2600), id) > 0.93 ? -0.09 : 0;
      let k = sh * (1 + arch * 0.07 + fine * 0.035 + pore);
      const e = Math.min(across, 1 - across) * 0.1, f = Math.min(along, 1 - along) * 0.6;                                // the bevel
      if (e < 0.0025 || f < 0.0025) k *= 0.62; else if (e < 0.005 || f < 0.005) k *= 0.86;
      const q = (py * N + px) * 4, warm = 0.5 + r2 * 0.5;
      d[q] = Math.min(255, (122 + warm * 10) * k); d[q + 1] = Math.min(255, (116 + warm * 6) * k); d[q + 2] = Math.min(255, (108 + warm * 2) * k); d[q + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, { cache: { id: 'hall herring', file: 'js/levels/sandybay_tex.js' } }));
}
// LIGHT GREY-BEIGE OAK wide-plank laminate (the kitchen-diner, the living room, the front-door entry): 2.4 m square,
// boards 0.2 m x 1.2 m staggered, long soft grain, knots, a hairline bevel
export function plankTex() {
  const N = 1024, M = 2.4;
  return rep(canvasTex(N, N, (g) => {
    const img = g.createImageData(N, N), d = img.data, rows = 12, offs = [0, 0.37, 0.71, 0.18, 0.55, 0.88, 0.29, 0.64, 0.06, 0.45, 0.8, 0.22];
    for (let py = 0; py < N; py++) { const vz = py / N * M, r = Math.floor(vz / 0.2), across = vz / 0.2 - r;
      for (let px = 0; px < N; px++) { const ux = px / N * M + offs[r % rows] * 1.2, b = Math.floor(ux / 1.2), along = ux / 1.2 - b, id = ((b % 2) + 2) % 2;
        const r1 = hsh(r, id), r2 = hsh(r + 5, id + 2), A = across * 0.2, L = along * 1.2;
        const sh = 0.9 + r1 * 0.16;
        const arch = Math.sin((A * 38 + Math.abs(Math.sin(L * 1.6 + r2 * 5)) * 2.8) * 3.0 + r1 * 7);
        const fine = Math.sin(A * 900 + Math.sin(L * 5 + r2 * 9) * 4) * 0.5 + Math.sin(A * 420 + r1 * 13) * 0.5;
        const kx = (0.3 + r2 * 0.5) * 1.2, ky = 0.06 + r1 * 0.08, kd = Math.hypot((L - kx) / 0.035, (A - ky) / 0.012), knot = r2 > 0.55 && kd < 1 ? -0.25 * (1 - kd) : 0;
        let k = sh * (1 + arch * 0.045 + fine * 0.025 + knot);
        if (across < 0.012 || across > 0.988 || along < 0.002 || along > 0.998) k *= 0.8;
        const q = (py * N + px) * 4; d[q] = Math.min(255, 196 * k); d[q + 1] = Math.min(255, 189 * k); d[q + 2] = Math.min(255, 178 * k); d[q + 3] = 255; } }
    g.putImageData(img, 0, 0);
  }, { cache: { id: 'plank', file: 'js/levels/sandybay_tex.js' } }));
}
// light grey stone-effect sheet vinyl (the bathrooms), 1.5 m square: soft clouds and fine speckle
export function stoneVinylTex() {
  seed(71);
  return rep(canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#c3c1bd'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const x = R() * w, y = R() * h, r = 30 + R() * 90, gr = g.createRadialGradient(x, y, 0, x, y, r), c = R() < 0.5 ? '255,255,255' : '120,116,110';
      gr.addColorStop(0, `rgba(${c},${0.06 + R() * 0.06})`); gr.addColorStop(1, `rgba(${c},0)`); for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.save(); g.translate(ox, oy); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } }
    speckle(g, w, h, 9000, ['rgba(90,88,84,0.25)', 'rgba(255,255,255,0.35)', 'rgba(150,146,140,0.3)'], 1.5);
  }));
}
// large stone-effect wall tiles, 0.6 x 0.3 m, half-bond, light grout: 1.2 m square (2 x 4 tiles). dark = the bath wall
export function stoneTileTex(dark = false) {
  seed(dark ? 83 : 79);
  const base = dark ? [128, 129, 129] : [202, 198, 191];
  return rep(canvasTex(512, 512, (g, w, h) => {
    const tw = w / 2, th = h / 4;
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { const x0 = c * tw + (r % 2) * tw / 2, y0 = r * th, v = R() * 12 - 6;
      g.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`; g.fillRect(x0, y0, tw, th);
      for (let i = 0; i < 14; i++) { const x = x0 + R() * tw, y = y0 + R() * th, rr = 10 + R() * 40, gr = g.createRadialGradient(x, y, 0, x, y, rr), cc = R() < 0.5 ? '255,255,255' : '60,60,60';
        gr.addColorStop(0, `rgba(${cc},${0.05 + R() * 0.05})`); gr.addColorStop(1, `rgba(${cc},0)`); g.save(); g.beginPath(); g.rect(x0, y0, tw, th); g.clip(); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); g.restore(); }
      g.save(); g.beginPath(); g.rect(x0, y0, tw, th); g.clip(); speckle(g, w, h, 0, []); for (let i = 0; i < 500; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(40,40,40,0.12)'; g.fillRect(x0 + R() * tw, y0 + R() * th, 1.4, 1.4); } g.restore(); }
    g.fillStyle = dark ? 'rgba(215,215,212,0.9)' : 'rgba(236,233,228,0.95)';
    for (let r = 0; r <= 4; r++) g.fillRect(0, r * th - 1.5, w, 3);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) g.fillRect(c * tw + (r % 2) * tw / 2 - 1.5, r * th, 3, th);
  }));
}
// LIGHT OAK door veneer (Palermo-style doors): vertical grain, crown figure, 1 m square
export function oakDoorTex() {
  const N = 512;
  return rep(canvasTex(N, N, (g) => {
    const img = g.createImageData(N, N), d = img.data;
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) { const x = px / N, y = py / N, lane = Math.floor(x * 5), lx = x * 5 - lane, r1 = hsh(lane, 1), r2 = hsh(lane, 2);
      const crown = Math.sin((Math.abs(lx - 0.5) * 9 + Math.abs(Math.sin(y * 6.28 * (1 + r2) + r1 * 6)) * 1.6) * 3.4 + r1 * 5);
      const fine = Math.sin(x * 2600 + Math.sin(y * 31 + r1 * 4) * 3) * 0.5 + Math.sin(x * 900 + r2 * 11) * 0.5;
      const ray = hsh(Math.floor(x * 400), Math.floor(y * 60)) > 0.985 ? 0.06 : 0;
      const k = (0.94 + r1 * 0.08) * (1 + crown * 0.06 + fine * 0.03 + ray);
      const q = (py * N + px) * 4; d[q] = Math.min(255, 214 * k); d[q + 1] = Math.min(255, 158 * k); d[q + 2] = Math.min(255, 86 * k); d[q + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, { cache: { id: 'oakDoor', file: 'js/levels/sandybay_tex.js' } }));
}
// GREY textured eyelet curtain fabric (a woven slub with a faint lighter check), 0.5 m square
export function curtainTex() {
  seed(91);
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#a19e98'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '60,58,55'},${0.03 + R() * 0.05})`; g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '60,58,55'},${0.03 + R() * 0.04})`; g.fillRect(x, 0, 1, h); }
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(240,238,232,0.1)'; g.fillRect(0, i * 32 + 10, w, 3); g.fillRect(i * 32 + 18, 0, 3, h); }
    for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '235,233,228' : '80,78,74'},0.18)`; g.fillRect(R() * w, R() * h, 2 + R() * 7, 1.2); }
  }));
}
// a soft room reflection for mirrors and chrome (equirectangular): pale walls, a white ceiling with downlights, a grey
// floor, an oak door and a window
export function roomEnvTex() {
  seed(19);
  const t = canvasTex(1024, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#eeece8'); sky.addColorStop(0.3, '#dcd8d0'); sky.addColorStop(0.34, '#f4f4f2'); sky.addColorStop(0.36, '#b4ada2'); sky.addColorStop(0.6, '#a39c91'); sky.addColorStop(0.63, '#f2f2f0'); sky.addColorStop(0.65, '#6e6962'); sky.addColorStop(1, '#4e4a45');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) { const x = (i + 0.5) / 10 * w, y = h * 0.14 + (i % 2) * 24, gr = g.createRadialGradient(x, y, 0, x, y, 22); gr.addColorStop(0, 'rgba(255,255,250,1)'); gr.addColorStop(1, 'rgba(255,255,250,0)'); g.fillStyle = gr; g.fillRect(x - 26, y - 26, 52, 52); }
    // doors, a window, pictures, the floor's boards
    for (const [x0, ww, col] of [[0.06, 0.035, '#c8c2b6'], [0.78, 0.035, '#f0f0ee']]) { g.fillStyle = '#f7f7f5'; g.fillRect(w * (x0 - 0.004), h * 0.355, w * (ww + 0.008), h * 0.29); g.fillStyle = col; g.fillRect(w * x0, h * 0.365, w * ww, h * 0.28); }
    g.fillStyle = '#e8eef2'; g.fillRect(w * 0.58, h * 0.38, w * 0.1, h * 0.15); g.fillStyle = '#9aa0a6'; for (let i = 0; i < 14; i++) g.fillRect(w * 0.58, h * (0.38 + i * 0.011), w * 0.1, 2);
    for (const [x0, col] of [[0.22, '#2f6d73'], [0.3, '#b3142a'], [0.9, '#d9a441']]) { g.fillStyle = '#1e1f21'; g.fillRect(w * x0, h * 0.42, w * 0.05, h * 0.08); g.fillStyle = col; g.fillRect(w * x0 + 4, h * 0.42 + 4, w * 0.05 - 8, h * 0.08 - 8); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '0,0,0'},0.08)`; g.fillRect(R() * w, h * 0.66 + R() * h * 0.34, 40 + R() * 80, 3); }
  }, { mips: true });
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
}
// the bathroom's print: a soft pencil sketch of a hippo lying down and a tiny mouse beside it, on cream paper
export function hippoTex() {
  seed(5);
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f3eee2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(160,150,130,0.06)'; g.fillRect(R() * w, R() * h, 2, 2); }
    const pencil = (a) => `rgba(70,64,58,${a})`;
    for (let i = 0; i < 160; i++) { const x = 40 + R() * 440, y = 170 + R() * 26; g.strokeStyle = pencil(0.08 + R() * 0.12); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8 + R() * 30, y + R() * 3 - 1.5); g.stroke(); }
    // the hippo, lying down (a long rounded body, its big head on its front feet, little ears)
    g.save(); g.translate(205, 150);
    const body = new Path2D(); body.moveTo(-80, 25); body.bezierCurveTo(-95, -10, -70, -48, -20, -50); body.bezierCurveTo(30, -52, 70, -40, 85, -12); body.bezierCurveTo(95, 8, 92, 24, 80, 28); body.closePath();
    g.fillStyle = 'rgba(120,108,100,0.55)'; g.fill(body);
    for (let i = 0; i < 380; i++) { const a = R() * 6.28, rr = R(); const x = Math.cos(a) * 80 * rr, y = -14 + Math.sin(a) * 36 * rr; g.strokeStyle = pencil(0.12 + R() * 0.2); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 4 + R() * 3); g.stroke(); }
    g.strokeStyle = pencil(0.75); g.lineWidth = 1.6; g.stroke(body);
    g.beginPath(); g.ellipse(-62, 8, 30, 22, -0.1, 0, 7); g.fillStyle = 'rgba(140,124,116,0.6)'; g.fill(); g.stroke();   // the head
    g.beginPath(); g.ellipse(-84, 14, 14, 13, 0, 0, 7); g.fillStyle = 'rgba(150,130,124,0.6)'; g.fill(); g.stroke();      // the muzzle
    g.fillStyle = pencil(0.9); g.beginPath(); g.arc(-90, 10, 1.8, 0, 7); g.arc(-80, 9, 1.8, 0, 7); g.fill(); g.beginPath(); g.arc(-60, -2, 2.2, 0, 7); g.fill();
    for (const ex of [-56, -44]) { g.beginPath(); g.ellipse(ex, -14, 4, 6, 0.3, 0, 7); g.fillStyle = 'rgba(120,100,95,0.7)'; g.fill(); g.stroke(); }
    g.lineWidth = 1.2; for (const fx of [-40, 50]) { g.beginPath(); g.ellipse(fx, 26, 14, 5, 0, 0, 7); g.stroke(); }
    g.restore();
    // the little mouse, sat up looking at it
    g.save(); g.translate(355, 168); g.strokeStyle = pencil(0.8); g.lineWidth = 1.2; g.fillStyle = 'rgba(110,100,92,0.55)';
    g.beginPath(); g.ellipse(0, 0, 9, 12, 0.1, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(-3, -15, 6, 6, 0, 0, 7); g.fill(); g.stroke();
    for (const ex of [-8, 2]) { g.beginPath(); g.arc(ex, -21, 4, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(8, 8); g.bezierCurveTo(22, 12, 26, 2, 34, 6); g.stroke(); g.fillStyle = pencil(0.9); g.beginPath(); g.arc(-7, -15, 1.2, 0, 7); g.fill();
    g.restore();
    g.fillStyle = pencil(0.45); g.font = 'italic 11px Georgia'; g.fillText('the hippo & the mouse', 218, 236);
  });
}
// a pale sky through a roof window (afternoon)
export function skylightTex() {
  return canvasTex(128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc0e6'); gr.addColorStop(1, '#e4eef6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(R() * w, R() * h, 20 + R() * 20, 6 + R() * 6, 0, 0, 7); g.fill(); } });
}

// DARK CHARCOAL WOODGRAIN (the kitchen's units): strong horizontal grain, 1 m square. top = the worktop's (a touch darker
// and smoother)
export function kitchenWoodTex(top = false) {
  const N = 512;
  return rep(canvasTex(N, N, (g) => {
    const img = g.createImageData(N, N), d = img.data, base = top ? [74, 74, 76] : [88, 87, 88];
    for (let py = 0; py < N; py++) { const y = py / N, lane = Math.floor(y * 11), ly = y * 11 - lane, r1 = hsh(lane, top ? 3 : 1), r2 = hsh(lane, 5);
      for (let px = 0; px < N; px++) { const x = px / N;
        const arch = Math.sin((Math.abs(ly - 0.5) * 5 + Math.abs(Math.sin(x * 6.28 * (0.5 + r2 * 0.5) + r1 * 6)) * 0.5) * 3.2 + r1 * 4);
        const streak = Math.sin(y * (top ? 900 : 1300) + Math.sin(x * 11 + r1 * 7) * 0.7) * 0.5 + Math.sin(y * 420 + Math.sin(x * 5 + r2 * 3) * 0.9) * 0.5;
        const fleck = hsh(Math.floor(x * 300), Math.floor(y * 900)) > 0.96 ? (top ? 0.06 : 0.14) : 0;
        const k = (0.92 + r1 * 0.12) * (1 + arch * (top ? 0.03 : 0.045) + streak * (top ? 0.05 : 0.1) + fleck);
        const q = (py * N + px) * 4; d[q] = Math.min(255, base[0] * k); d[q + 1] = Math.min(255, base[1] * k); d[q + 2] = Math.min(255, base[2] * k); d[q + 3] = 255; } }
    g.putImageData(img, 0, 0);
  }, { cache: { id: 'kitchenWood' + (top ? 'Top' : ''), file: 'js/levels/sandybay_tex.js' } }));
}
// WHITE BEVELLED METRO TILES, 0.2 x 0.1 m in brick bond: 0.4 m square (2 x 4), soft bevel shading, light grey grout
export function metroTex() {
  return rep(canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#cfccc6'; g.fillRect(0, 0, w, h); const tw = w / 2, th = h / 4;
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { const x0 = c * tw + (r % 2) * tw / 2 + 2, y0 = r * th + 2, ww = tw - 4, hh = th - 4;
      const gr = g.createLinearGradient(x0, y0, x0, y0 + hh); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.12, '#f4f4f2'); gr.addColorStop(0.85, '#eeeeec'); gr.addColorStop(1, '#d4d4d0'); g.fillStyle = gr; g.fillRect(x0, y0, ww, hh);
      const gl = g.createLinearGradient(x0, 0, x0 + ww, 0); gl.addColorStop(0, 'rgba(255,255,255,0.7)'); gl.addColorStop(0.06, 'rgba(255,255,255,0)'); gl.addColorStop(0.94, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = gl; g.fillRect(x0, y0, ww, hh); }
  }));
}
// a RED/PINK POLKA-DOT tablecloth, 0.4 m square
export function polkaTex() {
  return rep(canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d8405e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(R() * w, R() * h, 2, 1); }
    g.fillStyle = '#fbeef0'; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.beginPath(); g.arc((c + (r % 2) * 0.5) * w / 8 + 8, r * h / 8 + 16, 4.5, 0, 7); g.fill(); } }));
}
// NAN'S DUVET: white with a tiny ditsy floral in dusty pink, grey and mauve, 0.5 m square
export function floralTex() {
  seed(141);
  return rep(canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f4f0ee'; g.fillRect(0, 0, w, h);
    const C = ['#c88a90', '#d9a2a6', '#8e8a94', '#a58aa6', '#b47a80', '#7a7f78'];
    for (let i = 0; i < 520; i++) { const x = R() * w, y = R() * h, c = C[i % C.length], r = 2.5 + R() * 3.5, n = 5;
      for (const ox of [0, x > w - 12 ? -w : 0]) for (const oy of [0, y > h - 12 ? -h : 0]) { g.fillStyle = c; for (let p = 0; p < n; p++) { const a = p / n * 6.28 + i; g.beginPath(); g.ellipse(x + ox + Math.cos(a) * r, y + oy + Math.sin(a) * r, r * 0.75, r * 0.5, a, 0, 7); g.fill(); }
        g.fillStyle = '#f2e6c8'; g.beginPath(); g.arc(x + ox, y + oy, r * 0.45, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(120,130,110,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + r); g.quadraticCurveTo(x + 4, y + r + 6, x + 1, y + r + 11); g.stroke(); }
    for (let i = 0; i < 400; i++) { g.fillStyle = C[i % C.length]; g.beginPath(); g.arc(R() * w, R() * h, 1.2, 0, 7); g.fill(); } }, { cache: { id: 'floral', file: 'js/levels/sandybay_tex.js' } }));
}
// the grey shimmery SATIN BED RUNNER: a fine vertical crinkle, 0.3 m square
export function satinTex() {
  seed(151);
  return rep(canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#7e7c78'); gr.addColorStop(0.5, '#8c8a86'); gr.addColorStop(1, '#7e7c78'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) { for (let y = 0; y < h; y += 4 + R() * 10) { g.fillStyle = `rgba(${R() < 0.55 ? '235,232,226' : '40,38,36'},${0.1 + R() * 0.25})`; g.fillRect(x, y, 1.4, 2 + R() * 9); } } }));
}
// DUSTY PINK CORDUROY: wide ribs, 0.25 m square
export function corduroyTex() {
  return rep(canvasTex(128, 128, (g, w, h) => { for (let x = 0; x < w; x++) { const t = (x % 11) / 11, v = Math.sin(t * Math.PI); g.fillStyle = `rgb(${Math.round(170 + v * 34)},${Math.round(120 + v * 26)},${Math.round(122 + v * 24)})`; g.fillRect(x, 0, 1, h); }
    for (let i = 0; i < 800; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(R() * w, R() * h, 1, 2); } }));
}
// the island's chopping board: black, ornate vintage "PREPARE" lettering (a made-up maker), a cream border
export function prepareTex() {
  return canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#121213'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8e2d2'; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 1.5; g.strokeRect(24, 24, w - 48, h - 48);
    g.fillStyle = '#e8e2d2'; g.textAlign = 'center'; g.font = '600 15px Georgia'; g.fillText('PANTRY & CO. · TRADITIONAL', w / 2, 70);
    g.font = '700 86px Georgia'; g.fillText('PREPARE', w / 2, 220); g.font = 'italic 18px Georgia'; g.fillText('est. Sandy Bay', w / 2, 260);
    g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 40, 110); g.bezierCurveTo(w / 2 + s * 110, 80, w / 2 + s * 160, 140, w / 2 + s * 200, 110); g.stroke(); g.beginPath(); g.arc(w / 2 + s * 205, 108, 6, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(w / 2 + s * 60, 290); g.bezierCurveTo(w / 2 + s * 120, 320, w / 2 + s * 170, 270, w / 2 + s * 210, 300); g.stroke(); }
    g.beginPath(); g.moveTo(w / 2 - 18, 120); g.lineTo(w / 2, 96); g.lineTo(w / 2 + 18, 120); g.lineTo(w / 2, 140); g.closePath(); g.stroke(); });
}
// the raised white word FAMILY (letters only, on clear)
export function familyWordTex() {
  return canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.font = '700 104px Georgia'; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillText('FAMILY', w / 2 + 4, 106); g.fillStyle = '#fbfbf9'; g.fillText('FAMILY', w / 2, 102); });
}
// the heart on Nan's door handle: white wood, pink handwriting
export function heartTex(lines = ["Nan's room", 'love you lots']) {
  return canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f8f6f2'; g.beginPath(); g.moveTo(128, 236); g.bezierCurveTo(10, 150, 0, 60, 70, 40); g.bezierCurveTo(110, 30, 128, 70, 128, 80); g.bezierCurveTo(128, 70, 146, 30, 186, 40); g.bezierCurveTo(256, 60, 246, 150, 128, 236); g.fill();
    g.strokeStyle = '#e8b8c4'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#d0607e'; g.textAlign = 'center'; g.font = 'italic 700 28px Georgia'; g.fillText(lines[0], 128, 118); g.font = 'italic 24px Georgia'; g.fillText(lines[1], 128, 152);
    g.fillStyle = '#e88aa0'; for (const [x, y] of [[80, 180], [176, 180], [128, 196]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } });
}

// THE FEATURE WALLPAPER (the TV wall): metallic silver-grey with soft vertical WAVES, a shimmering pleated look. 1 m square
export function waveWallTex() {
  const N = 512;
  return rep(canvasTex(N, N, (g) => {
    const img = g.createImageData(N, N), d = img.data;
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) { const x = px / N, y = py / N;
      const wv = x * 12 + Math.sin(y * Math.PI * 2 * 2 + x * 3) * 0.18;                    // 12 soft pleats a metre, gently waving
      const f = wv - Math.floor(wv), sh = Math.sin(f * Math.PI * 2), hi = Math.pow(Math.max(0, Math.sin(f * Math.PI * 2 - 0.6)), 6);
      const fine = Math.sin(y * 900 + x * 40) * 0.5 + Math.sin(x * 2200) * 0.5, n = hsh(Math.floor(x * 256), Math.floor(y * 256));
      const k = 0.86 + sh * 0.08 + hi * 0.18 + fine * 0.015 + (n - 0.5) * 0.04;
      const q = (py * N + px) * 4; d[q] = Math.min(255, 196 * k); d[q + 1] = Math.min(255, 192 * k); d[q + 2] = Math.min(255, 184 * k); d[q + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, { cache: { id: 'waveWall', file: 'js/levels/sandybay_tex.js' } }));
}
// THE STRIPED RUG: grey, charcoal, cream and mustard stripes (across), a soft pile. 2 m square
export function stripeRugTex() {
  seed(171);
  return rep(canvasTex(512, 512, (g, w, h) => {
    const C = ['#9a9a98', '#5a5b5d', '#d8d2c4', '#b8b6b2', '#c9a03a', '#6e6f71', '#e2ddd0', '#8a8a88', '#4a4b4d', '#c4c0b6', '#d0a844', '#a8a8a6'];
    let x = 0, i = 0; while (x < w) { const sw = 6 + R() * 26; g.fillStyle = C[i % C.length]; g.fillRect(x, 0, sw, h); x += sw; i++; }
    for (let j = 0; j < 30000; j++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '0,0,0'},0.06)`; g.fillRect(R() * w, R() * h, 1.5, 3); }
  }, { cache: { id: 'stripeRug', file: 'js/levels/sandybay_tex.js' } }));
}
// LAUREL HEDGE: big glossy dark-green leaves, clipped flat. 1 m square
export function laurelTex() {
  seed(181);
  return rep(canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#1c3a14'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1300; i++) { const x = R() * w, y = R() * h, L = 26 + R() * 30, a = R() * 6.28, c = 40 + R() * 50;
      for (const ox of [0, x > w - 40 ? -w : x < 40 ? w : 0]) for (const oy of [0, y > h - 40 ? -h : y < 40 ? h : 0]) { g.save(); g.translate(x + ox, y + oy); g.rotate(a);
        const gr = g.createLinearGradient(0, -L / 3, 0, L / 3); gr.addColorStop(0, `rgb(${30 + c * 0.4},${70 + c},${28 + c * 0.3})`); gr.addColorStop(1, `rgb(${20 + c * 0.2},${50 + c * 0.6},${18 + c * 0.2})`);
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, L / 2, L / 5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,230,170,0.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2, 0); g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(-L * 0.1, -L * 0.05, L / 4, L / 14, 0, 0, 7); g.fill(); g.restore(); } }
  }, { cache: { id: 'laurel', file: 'js/levels/sandybay_tex.js' } }));
}
// THE PATIO: charcoal block paving in a herringbone (0.2 x 0.1 m blocks), grey speckled. 1.6 m square
export function patioTex() {
  seed(191);
  return rep(canvasTex(1024, 1024, (g, w, h) => {
    const u = w / 16; g.fillStyle = '#2e2f31'; g.fillRect(0, 0, w, h);
    const brick = (x, y, bw, bh) => { const v = R() * 18 - 9; g.fillStyle = `rgb(${84 + v},${86 + v},${90 + v})`; g.fillRect(x * u + 1.5, y * u + 1.5, bw * u - 3, bh * u - 3);
      for (let i = 0; i < bw * bh * 26; i++) { g.fillStyle = R() < 0.6 ? 'rgba(225,225,222,0.7)' : 'rgba(30,30,32,0.5)'; g.fillRect(x * u + 2 + R() * (bw * u - 4), y * u + 2 + R() * (bh * u - 4), 1.6, 1.6); } };
    for (let y = -2; y < 18; y++) for (let x = -2; x < 18; x++) { const dd = (((x + y) % 4) + 4) % 4; if (dd === 0) brick(x, y, 2, 1); else if (dd === 2) brick(x, y, 1, 2); }
  }));
}
export { FONT };

// a fluffy bath mat: long-pile tufts, each lit from above and dark at its root (its own numbers: the rest of the house's pictures come out as they were)
const FLUFF = new Map(); onLeave(() => FLUFF.clear());
export function fluffyMat(k, w, h, d, x, y, z, col) {
  let t = FLUFF.get(col); if (!t) { let s = 4711; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, sh = (v) => 'rgb(' + [16, 8, 0].map(b => Math.min(255, Math.round((col >> b & 255) * v))) + ')';
    FLUFF.set(col, t = rep(canvasTex(256, 256, (g, W, H) => { g.fillStyle = sh(0.8); g.fillRect(0, 0, W, H); g.lineCap = 'round';
      for (let i = 0; i < 2600; i++) { const px = r() * W, py = r() * H, a = r() * 6.283, l = 5 + r() * 7, v = 0.84 + i / 2600 * 0.12 + r() * 0.08; for (const ox of [0, W, -W]) for (const oy of [0, H, -H]) { const X = px + ox, Y = py + oy; if (X < -14 || X > W + 14 || Y < -14 || Y > H + 14) continue;
        g.strokeStyle = sh(v * 0.93); g.lineWidth = 4.5; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * l * 0.6, Y + Math.sin(a) * l * 0.6, X + Math.cos(a + 0.7) * l, Y + Math.sin(a + 0.7) * l); g.stroke(); g.strokeStyle = sh(v * 1.07); g.lineWidth = 1.6; g.stroke(); } } }))); }
  return k.texBox(w, h, d, x, y, z, t, { tile: 0.26 });
}
