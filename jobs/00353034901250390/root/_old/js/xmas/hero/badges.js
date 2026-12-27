// JIMMY'S FOUR BADGES, drawn (his own heroes: suit.js). The same drawing's on the chest of each suit (tools/suits/ stamps it on), on the wrist card and on the trunk, so they always match.
//   badge(g, S, id)      on a canvas's pencil g, S dots square
const TAU = Math.PI * 2, star = (g, x, y, n, R, r, a = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + i * Math.PI / n - Math.PI / 2, k = i % 2 ? r : Array.isArray(R) ? R[(i / 2) % R.length] : R; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); };
const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); }, disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
// (a cord along whatever line's been drawn: dark round it, silver-grey, the twist of it across)
const cord = (g, path, w) => { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [k, c] of [[w + 5, '#12171c'], [w, '#c3ccd3'], [w * 0.42, '#edf1f4']]) { path(); g.strokeStyle = c; g.lineWidth = k; g.stroke(); } g.lineCap = 'butt'; g.setLineDash([2.2, 5]); path(); g.strokeStyle = 'rgba(38,46,54,0.62)'; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
const DRAW = {
  // a clenched fist, going like the clappers: speed lines behind it
  mighty(g) {
    disc(g, 0, 0, 100, '#c3ccd5'); disc(g, 0, 0, 95, '#1c3d72'); disc(g, 0, 0, 84, '#f6f8fa'); g.save(); g.beginPath(); g.arc(0, 0, 84, 0, TAU); g.clip(); g.rotate(0.98);
    for (const [x, a, b, w, c] of [[-46, 30, 96, 5, '#aab6c2'], [-34, 8, 104, 7, '#2c5fa8'], [-20, 64, 110, 5, '#aab6c2'], [0, 70, 112, 8, '#2c5fa8'], [20, 64, 110, 5, '#aab6c2'], [34, 12, 104, 7, '#2c5fa8'], [47, 34, 96, 5, '#aab6c2']]) { poly(g, [[x, a], [x + w / 2, a + 12], [x + w / 2, b], [x - w / 2, b], [x - w / 2, a + 12]]); g.fillStyle = c; g.fill(); }
    const rr = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); g.strokeStyle = '#10264a'; g.lineWidth = 5; g.stroke(); }; g.translate(0, -20);
    rr(-19, 26, 38, 34, 5, '#2c5fa8'); rr(-24, 50, 48, 14, 5, '#ffffff'); rr(-35, -26, 70, 62, 17, '#2c5fa8'); for (let i = 0; i < 4; i++) { rr(-38 + i * 19, -46 + [5, 0, 1, 7][i], 19, 45 - [5, 0, 1, 7][i], 8.5, '#3d78c9'); g.fillStyle = 'rgba(255,255,255,0.42)'; g.beginPath(); g.roundRect(-34 + i * 19, -41 + [5, 0, 1, 7][i], 8, 12, 4); g.fill(); }
    g.save(); g.translate(-32, 14); g.rotate(-0.16); rr(0, -8, 52, 20, 10, '#3d78c9'); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.roundRect(8, -4, 26, 5, 2.5); g.fill(); g.restore(); g.restore(); },
  // a coil of rope, tied at the top, with a hook on the end of it
  tinsel(g) {
    disc(g, 0, 0, 100, '#d5dce1'); disc(g, 0, 0, 95, '#232a31'); const k = g.createRadialGradient(-20, -25, 6, 0, 0, 92); k.addColorStop(0, '#56616c'); k.addColorStop(1, '#2a323a'); disc(g, 0, 0, 87, k); g.save(); g.translate(-12, 2);
    cord(g, () => { g.beginPath(); g.moveTo(4, -50); g.bezierCurveTo(46, -58, 70, -30, 66, 14); }, 9);
    for (const [x, y, a, b, q] of [[-3, 3, 47, 58, 0.24], [2, 5, 44, 56, -0.16], [-1, 3, 33, 50, 0.05]]) cord(g, () => { g.beginPath(); g.ellipse(x, y, a, b, q, 0, TAU); }, 10);
    for (let i = 0; i < 4; i++) cord(g, () => { g.beginPath(); g.moveTo(-19, -40 - i * 8 + 2); g.lineTo(19, -40 - i * 8 - 3); }, 7);
    for (const [w, c] of [[16, '#12171c'], [10.5, '#e8eef2']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.arc(66, 19, 6, 0, TAU); g.moveTo(66, 28); g.lineTo(66, 46); g.arc(53, 46, 13, 0, Math.PI * 0.98); g.lineTo(43, 40); g.stroke(); } g.restore(); },
  // a puff of smoke, and a gap in the middle of it where somebody was
  snow(g) {
    disc(g, 0, 0, 100, '#f4f3ff'); disc(g, 0, 0, 95, '#271650'); const k = g.createRadialGradient(-25, -20, 5, 0, 0, 90); k.addColorStop(0, '#4b2f8c'); k.addColorStop(1, '#271650'); disc(g, 0, 0, 90, k); g.save(); g.beginPath(); g.arc(0, 0, 90, 0, TAU); g.clip();
    const P = [[-52, 34, 24], [-24, 46, 24], [8, 48, 25], [38, 44, 23], [60, 28, 18], [-38, 8, 25], [36, 12, 26], [-12, 24, 24], [16, 26, 22], [-30, -20, 23], [26, -20, 24], [-4, -34, 24], [18, -48, 15], [2, -58, 11], [30, -62, 7], [42, -46, 6], [-66, 14, 9], [66, 2, 7]], all = (d, c, o = 0) => { g.fillStyle = c; for (const [x, y, r] of P) { g.beginPath(); g.arc(x + o * r * 0.22, y - Math.abs(o) * r * 0.26, Math.max(1, r + d), 0, TAU); g.fill(); } };
    all(4.5, '#160a33'); all(0, '#9ea3cc'); all(-4, '#d5d8ee', -1); all(-10, '#ffffff', -1.4);
    // (the gap: its own soft edge, and the curl of the smoke round about)
    const G = [[-3, -10, 9], [-9, -1, 9], [5, 1, 10], [-3, 9, 9]]; g.fillStyle = '#160a33'; for (const [x, y, r] of G) { g.beginPath(); g.arc(x, y, r + 3.5, 0, TAU); g.fill(); } g.fillStyle = '#3b2578'; for (const [x, y, r] of G) { g.beginPath(); g.arc(x, y, r - 1, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(94,98,150,0.75)'; g.lineWidth = 3.2; g.lineCap = 'round'; for (const [x, y, r, a, b] of [[-52, 34, 12, 0.2, 3.4], [8, 50, 13, 3.4, 6.4], [42, 40, 12, 2.6, 5.6], [-36, -18, 12, 1.8, 4.8], [38, 6, 13, 4.6, 7.4], [6, -42, 12, 2.8, 5.6]]) { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); } g.restore(); },
  // the sun coming up
  sunny(g) {
    disc(g, 0, 0, 100, '#ffffff'); disc(g, 0, 0, 95, '#e8720c'); g.save(); g.beginPath(); g.arc(0, 0, 86, 0, TAU); g.clip(); const k = g.createLinearGradient(0, -86, 0, 40); k.addColorStop(0, '#fff8e6'); k.addColorStop(1, '#ffe09a'); g.fillStyle = k; g.fillRect(-90, -90, 180, 180);
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 9; g.save(); g.translate(0, 24); g.rotate(a + Math.PI / 2); poly(g, [[-5.5, -53], [0, i % 2 ? -80 : -95], [5.5, -53]]); g.fillStyle = i % 2 ? '#ffb52e' : '#f2820f'; g.fill(); g.restore(); }
    g.beginPath(); g.arc(0, 24, 45, Math.PI, 0); g.closePath(); g.fillStyle = '#f2820f'; g.fill(); g.beginPath(); g.arc(0, 24, 38, Math.PI, 0); g.closePath(); g.fillStyle = '#ffc52e'; g.fill(); g.beginPath(); g.arc(0, 24, 27, Math.PI, 0); g.closePath(); g.fillStyle = '#ffe07a'; g.fill();
    g.fillStyle = '#e8720c'; for (const [y, w, h] of [[24, 78, 7], [38, 58, 6.5], [51, 40, 6], [63, 23, 5.5]]) { g.beginPath(); g.roundRect(-w, y, w * 2, h, h / 2); g.fill(); } g.restore(); },
};
// (every word of how they're drawn: for whatever's been made from them beforehand, to know if it's still right: wardrobe.js)
export const how = () => [star, poly, disc, cord, ...Object.values(DRAW)].join('\n');
export function badge(g, S, id) { if (!DRAW[id]) return; g.save(); g.translate(S / 2, S / 2); g.scale(S / 206, S / 206); DRAW[id](g); g.restore(); }
