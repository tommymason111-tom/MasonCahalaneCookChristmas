// JIMMY'S FOUR BADGES, drawn (his own heroes: suit.js). The same drawing's on the chest of each suit (tools/suits/ stamps it on), on the wrist card and on the trunk, so they always match.
//   badge(g, S, id)      on a canvas's pencil g, S dots square
const TAU = Math.PI * 2;
const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); }, disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const rim = (g, edge, dark, light) => { disc(g, 0, 0, 100, edge); const k = g.createRadialGradient(-28, -34, 6, 0, 0, 96); k.addColorStop(0, light); k.addColorStop(1, dark); disc(g, 0, 0, 93, k); };
const block = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const DRAW = {
  // a clenched fist, going like the clappers: speed lines behind it
  mighty(g) {
    rim(g, '#eef2f7', '#153c82', '#3f7bdc'); g.save(); g.beginPath(); g.arc(0, 0, 90, 0, TAU); g.clip(); g.rotate(-0.2); g.lineCap = 'round'; g.strokeStyle = '#dfe8f4';
    for (const [x, y, l, w] of [[-34, -46, 34, 6], [-44, -28, 40, 8], [-40, 44, 40, 8], [-24, 60, 34, 6]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x - l, y); g.stroke(); }
    const fill = (c) => { g.fillStyle = c; g.fill(); g.lineWidth = 4.5; g.strokeStyle = '#12305f'; g.lineJoin = 'round'; g.stroke(); };
    block(g, -92, -17, 62, 46, 6); fill('#2f67c4'); block(g, -42, -22, 16, 56, 6); fill('#c9d4e2'); block(g, -30, -36, 62, 76, 20); fill('#ffffff');
    for (let i = 0; i < 4; i++) { block(g, 10 - (i === 3 ? 4 : 0), -40 + i * 20.5, 46 - (i === 3 ? 6 : i === 0 ? 3 : 0), 21, 10); fill('#ffffff'); } g.save(); g.translate(-6, 14); g.rotate(-0.42); block(g, -14, -10, 50, 20, 10); fill('#ffffff'); g.restore();
    g.strokeStyle = '#b9c6d8'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(24, -36 + i * 20.5); g.lineTo(24, -26 + i * 20.5); g.stroke(); } g.restore(); },
  // a coil of rope with a hook on the end
  tinsel(g) {
    rim(g, '#cdd4da', '#363d47', '#6d7885'); g.strokeStyle = '#c62f36'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 85, 0, TAU); g.stroke(); g.lineCap = 'round'; g.lineJoin = 'round';
    // (a rope along a path: dark edge, silver, and the lay of it across)
    const rope = (P, w) => { const go = () => { g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); }; go(); g.strokeStyle = '#20262e'; g.lineWidth = w + 5; g.stroke(); go(); g.strokeStyle = '#d5dbe1'; g.lineWidth = w; g.stroke(); g.strokeStyle = '#87929e'; g.lineWidth = 2.4; let run = 0; for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x, y] = P[i], l = Math.hypot(x - x0, y - y0) || 1; run += l; if (run < 8) continue; run = 0; const ux = (x - x0) / l, uy = (y - y0) / l, h = w * 0.42; g.beginPath(); g.moveTo(x - uy * h - ux * 3, y + ux * h - uy * 3); g.lineTo(x + uy * h + ux * 3, y - ux * h + uy * 3); g.stroke(); } };
    const ring = (cx, cy, rx, ry, a0, a1) => Array.from({ length: 73 }, (_, i) => { const a = a0 + (a1 - a0) * i / 72; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    for (const [x, y, r] of [[-12, -10, 49], [-6, -2, 45], [-12, 4, 48]]) rope(ring(x, y, r, r * 0.86, 0.4, 0.4 + TAU), 11); rope([...ring(0, 2, 44, 36, 2.4, 0.5 - 0.1), ...Array.from({ length: 12 }, (_, i) => [40 + i * 0.9, 17 + i * 1.6])].slice(-60), 11);
    for (const [y0, y1] of [[-58, -26]]) { g.strokeStyle = '#20262e'; g.lineWidth = 19; g.beginPath(); g.moveTo(-12, y0); g.lineTo(-10, y1); g.stroke(); g.strokeStyle = '#c62f36'; g.lineWidth = 14; g.stroke(); }
    g.save(); g.translate(50, 36); g.rotate(-0.12); const hook = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 16); g.arc(-15, 18, 15, 0, 2.75); }; hook(); g.strokeStyle = '#20262e'; g.lineWidth = 15; g.stroke(); hook(); g.strokeStyle = '#f2f5f8'; g.lineWidth = 9; g.stroke(); poly(g, [[-36, 26], [-32, 8], [-20, 22]]); g.fillStyle = '#f2f5f8'; g.fill(); g.strokeStyle = '#20262e'; g.lineWidth = 3; g.stroke(); g.restore(); },
  // a puff of smoke with a gap in the middle: he was there a moment ago
  snow(g) {
    rim(g, '#f4f3ff', '#2b1a5c', '#6a49bd'); const B = [[-44, 12, 25], [-34, -20, 27], [-4, -40, 27], [30, -28, 27], [47, 4, 24], [34, 34, 25], [2, 46, 24], [-28, 38, 23]];
    for (const [x, y, r] of B) disc(g, x, y, r + 5, '#23144d'); for (const [x, y, r] of B) disc(g, x, y, r, '#b9c0cf'); for (const [x, y, r] of B) disc(g, x - 3, y - 5, r * 0.84, '#dfe3eb'); for (const [x, y, r] of B) disc(g, x - 6, y - 9, r * 0.52, '#ffffff');
    disc(g, 1, 3, 25, '#23144d'); const k = g.createRadialGradient(1, 3, 2, 1, 3, 24); k.addColorStop(0, '#7a59cf'); k.addColorStop(1, '#3a2478'); disc(g, 1, 3, 21, k);
    for (const [x, y, r] of [[-66, 40, 6], [66, -34, 6], [64, 42, 5], [-60, -48, 5]]) disc(g, x, y, r, '#dfe3eb'); },
  // the sun coming up
  sunny(g) {
    rim(g, '#fffdf5', '#d9600a', '#ff9d2e'); g.save(); g.beginPath(); g.arc(0, 0, 88, 0, TAU); g.clip(); for (let i = 0; i < 9; i++) { g.save(); g.translate(0, 26); g.rotate((i - 4) * Math.PI / 9.4); poly(g, [[-7.5, -52], [0, i % 2 ? -82 : -98], [7.5, -52]]); g.fillStyle = '#ffd93d'; g.fill(); g.restore(); }
    g.beginPath(); g.arc(0, 26, 43, Math.PI, 0); g.closePath(); const k = g.createRadialGradient(-10, 4, 4, 0, 26, 46); k.addColorStop(0, '#fffbe0'); k.addColorStop(1, '#ffcf1f'); g.fillStyle = k; g.fill(); g.lineCap = 'round'; g.strokeStyle = '#fffdf5'; for (const [w, y, l] of [[8, 34, 62], [6, 49, 44], [5, 62, 26]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-l, y); g.lineTo(l, y); g.stroke(); } g.restore(); },
};
export function badge(g, S, id) { if (!DRAW[id]) return; g.save(); g.translate(S / 2, S / 2); g.scale(S / 206, S / 206); DRAW[id](g); g.restore(); }
