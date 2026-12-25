// JIMMY'S FOUR BADGES, drawn (his own heroes: suit.js). The same drawing's on the chest of each suit (tools/suits/ stamps it on), on the wrist card and on the trunk, so they always match.
//   badge(g, S, id)      on a canvas's pencil g, S dots square
const TAU = Math.PI * 2, star = (g, x, y, n, R, r, a = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + i * Math.PI / n - Math.PI / 2, k = i % 2 ? r : Array.isArray(R) ? R[(i / 2) % R.length] : R; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); };
const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); }, disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const DRAW = {
  // a cracker going bang: the two halves flying apart, a burst between them
  mighty(g) {
    disc(g, 0, 0, 100, '#e0b354'); disc(g, 0, 0, 95, '#6b1226'); disc(g, 0, 0, 84, '#f5ead0'); g.save(); g.beginPath(); g.arc(0, 0, 84, 0, TAU); g.clip();
    g.fillStyle = '#ecdcb6'; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 90, i * TAU / 16, (i + 0.5) * TAU / 16); g.fill(); } g.rotate(-0.42);
    star(g, 0, 0, 11, [62, 47, 56, 44], 25, 0.1); g.fillStyle = '#c98a1e'; g.fill(); star(g, 0, 0, 11, [56, 42, 50, 39], 23, 0.1); g.fillStyle = '#f7c13e'; g.fill(); star(g, 0, 0, 9, [30, 24], 13, 0.3); g.fillStyle = '#fffaf0'; g.fill();
    for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.translate(21, 0); g.rotate(0.1 * s);
      poly(g, [[0, -18], [5, -10], [0, -5], [6, 1], [0, 7], [5, 12], [0, 18], [34, 18], [34, -18]]); g.fillStyle = '#8e1a34'; g.fill(); g.fillStyle = '#f5ead0'; g.fillRect(11, -18, 6, 36); g.fillRect(23, -18, 6, 36); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(6, -15, 28, 6); g.fillStyle = 'rgba(50,0,12,0.3)'; g.fillRect(3, 10, 31, 8);
      poly(g, [[34, -18], [41, -8], [41, 8], [34, 18]]); g.fillStyle = '#6b1226'; g.fill(); g.fillStyle = '#e0b354'; g.fillRect(39, -9.5, 5, 19);
      poly(g, [[44, -8], [62, -21], [58, -14], [66, -11], [59, -5], [67, 0], [59, 5], [66, 11], [58, 14], [62, 21], [44, 8]]); g.fillStyle = '#8e1a34'; g.fill(); g.strokeStyle = 'rgba(50,0,12,0.45)'; g.lineWidth = 1.6; for (const y of [-6, 0, 6]) { g.beginPath(); g.moveTo(45, y * 0.6); g.lineTo(58, y * 1.7); g.stroke(); } g.restore(); }
    for (const [x, y, r, c] of [[-14, -54, 4, '#8e1a34'], [20, -58, 5, '#2f7a52'], [38, -44, 3.5, '#e0b354'], [-40, 46, 4.5, '#2f7a52'], [10, 60, 4.5, '#8e1a34'], [-12, 52, 3.5, '#e0b354'], [36, 44, 4, '#2f7a52'], [-42, -40, 3.5, '#e0b354']]) { g.save(); g.translate(x, y); g.rotate(x); g.fillStyle = c; g.fillRect(-r, -r * 0.6, r * 2, r * 1.2); g.restore(); } g.restore(); },
  // a bauble with a zigzag
  tinsel(g) {
    disc(g, 0, 0, 100, '#dfe6ea'); disc(g, 0, 0, 95, '#0c3a2a'); g.strokeStyle = 'rgba(223,230,234,0.55)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 87, 0, TAU); g.stroke();
    g.strokeStyle = '#dfe6ea'; g.lineWidth = 5; g.beginPath(); g.arc(0, -66, 9, 0, TAU); g.stroke(); g.fillStyle = '#c3ccd2'; g.fillRect(-15, -58, 30, 15); g.fillStyle = '#8f9aa2'; for (let i = 0; i < 5; i++) g.fillRect(-14 + i * 6.4, -58, 2.4, 15);
    const k = g.createRadialGradient(-20, -10, 4, 0, 12, 58); k.addColorStop(0, '#5fd39a'); k.addColorStop(0.45, '#1f8f5c'); k.addColorStop(1, '#0a4a31'); disc(g, 0, 12, 56, k); g.save(); g.beginPath(); g.arc(0, 12, 56, 0, TAU); g.clip();
    const zig = (y, h) => { g.beginPath(); for (let i = 0; i <= 6; i++) g[i ? 'lineTo' : 'moveTo'](-63 + i * 21, y + (i % 2 ? -h : h)); }; g.lineJoin = 'miter'; g.miterLimit = 9; zig(12, 13); g.strokeStyle = '#073422'; g.lineWidth = 23; g.stroke(); g.strokeStyle = '#eef3f5'; g.lineWidth = 15; g.stroke(); g.strokeStyle = '#aeb9c0'; g.lineWidth = 2; g.stroke();
    for (let i = 0; i < 5; i++) { disc(g, -42 + i * 21, i % 2 ? -21 : -13, 3, '#dfe6ea'); disc(g, -42 + i * 21, i % 2 ? 38 : 46, 3, '#dfe6ea'); } g.restore(); g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(-24, -16, 12, 6.5, -0.7, 0, TAU); g.fill(); disc(g, -36, 0, 3, 'rgba(255,255,255,0.6)'); },
  // a snowflake with half of it missing: that half's gone to a few loose dots
  snow(g) {
    disc(g, 0, 0, 100, '#f4f3ff'); disc(g, 0, 0, 95, '#271650'); const k = g.createRadialGradient(-25, 0, 5, 0, 0, 90); k.addColorStop(0, '#4b2f8c'); k.addColorStop(1, '#271650'); disc(g, 0, 0, 90, k);
    const arm = (L) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); for (const [at, r] of [[0.36, 0.2], [0.6, 0.24], [0.82, 0.13]]) for (const s of [-1, 1]) { g.moveTo(0, -L * at); g.lineTo(s * L * r, -L * (at + r * 0.75)); } g.stroke(); }; g.lineCap = 'round'; g.lineJoin = 'round'; g.save(); g.beginPath(); g.rect(-100, -100, 103, 200); g.clip(); g.strokeStyle = '#fbfbff'; g.lineWidth = 8; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); arm(72); g.restore(); } g.beginPath(); for (let i = 0; i <= 6; i++) g[i ? 'lineTo' : 'moveTo'](Math.sin(i * TAU / 6) * 18, -Math.cos(i * TAU / 6) * 18); g.stroke(); g.restore();
    for (const [x, y, r] of [[13, -60, 4.4], [14, -34, 3.6], [13, 4, 4], [15, 34, 3.8], [13, 62, 4.2], [27, -46, 3.3], [30, -14, 3.4], [29, 20, 3.2], [28, 50, 3.2], [43, -34, 2.6], [46, 4, 2.6], [43, 38, 2.4], [58, -18, 2], [60, 24, 1.9], [71, 2, 1.6]]) disc(g, x, y, r, '#fbfbff'); },
  // half a sun coming up over a rooftop
  sunny(g) {
    disc(g, 0, 0, 100, '#ffffff'); disc(g, 0, 0, 95, '#e8720c'); g.save(); g.beginPath(); g.arc(0, 0, 86, 0, TAU); g.clip(); const k = g.createLinearGradient(0, -86, 0, 30); k.addColorStop(0, '#fff6df'); k.addColorStop(1, '#ffd98a'); g.fillStyle = k; g.fillRect(-90, -90, 180, 180);
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 9; g.save(); g.translate(0, 14); g.rotate(a + Math.PI / 2); poly(g, [[-5.5, -47], [0, i % 2 ? -78 : -92], [5.5, -47]]); g.fillStyle = i % 2 ? '#ffab2e' : '#f2820f'; g.fill(); g.restore(); }
    disc(g, 0, 14, 40, '#f2820f'); disc(g, 0, 14, 34, '#ffc23c'); disc(g, 0, 14, 25, '#ffdf7d'); g.fillStyle = '#ffffff'; poly(g, [[-90, 58], [0, 12], [90, 58], [90, 90], [-90, 90]]); g.fill(); g.fillStyle = '#b4520a'; poly(g, [[-90, 55], [0, 9], [90, 55], [90, 69], [0, 23], [-90, 69]]); g.fill(); g.fillStyle = '#c75f0f'; g.fillRect(34, 6, 15, 30); g.fillStyle = '#8f3f06'; g.fillRect(31, 2, 21, 7);
    g.fillStyle = '#f7efe2'; poly(g, [[-90, 69], [0, 23], [90, 69], [90, 90], [-90, 90]]); g.fill(); g.fillStyle = '#e8720c'; g.beginPath(); g.arc(0, 57, 12, Math.PI, 0); g.lineTo(12, 80); g.lineTo(-12, 80); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 45); g.lineTo(0, 80); g.moveTo(-12, 62); g.lineTo(12, 62); g.stroke(); g.restore(); },
};
export function badge(g, S, id) { if (!DRAW[id]) return; g.save(); g.translate(S / 2, S / 2); g.scale(S / 206, S / 206); DRAW[id](g); g.restore(); }
