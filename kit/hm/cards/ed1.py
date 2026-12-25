p='js/xmas/vrcards.js'; t=open(p).read()
def r(a,b):
    global t; assert t.count(a)==1,(a[:80],t.count(a)); t=t.replace(a,b)
def cut(a,b,new):
    global t; assert t.count(a)==1 and t.count(b)==1,(a[:60],t.count(a),b[:60],t.count(b)); i=t.index(a); j=t.index(b); assert i<j; t=t[:i]+new+t[j:]
r("""// Everything is sized in metres and painted at PX dots to the metre, which is as sharp as a Quest 3 can show at arm's length.
""","""// Everything is sized in metres and painted at PX dots to the metre, which is as sharp as a Quest 3 can show at arm's length.
// LIFELIKE, AND CHEAP: each is thick card in one draw, with a gilt bevel, and one little shader of its own (LOOK) that no lamp in the hall is worked out for. What's printed says how deep
// it's pressed: that's kept in the picture's see-through part (which a solid card has no other use for): 1 is the paper, 0.88 ink pressed into it, 0.5 real gold foil. The shader shades the
// edges of whatever's pressed, and the foil shows a small picture of the hall behind you (HALLWAY), so it catches the light as your head moves.
""")
cut("export function paint(w, h, draw, k = PX) {","export const rr =","""export function paint(w, h, draw, k = PX) {
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.scale(k / 1000, k / 1000);      // (draw in millimetres)
  draw(g, w * 1000, h * 1000); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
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
  const a = mk(), g = a.getContext('2d'); lay(g, [[1, 0.075], [2, 0.07], [4, 0.05]]); g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = 12 + R() * (N - 24), y = 12 + R() * (N - 24), t = R() * 6.28, l = 3 + R() * 7; g.strokeStyle = R() < 0.6 ? 'rgba(255,255,255,0.16)' : 'rgba(120,86,48,0.10)'; g.lineWidth = 0.6 + R() * 0.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * l, y + Math.sin(t) * l, x + Math.cos(t + 0.7) * l * 1.6, y + Math.sin(t + 0.7) * l * 1.6); g.stroke(); }
  const b = mk(), h = b.getContext('2d'); lay(h, [[2, 0.075], [4, 0.06]]); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#000'; h.fillRect(0, 0, N, N); return GR = { tint: a, tooth: b };
}
function fibres(g, k = 1) { const G = grain(), W = g.canvas.width, H = g.canvas.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = k; g.fillStyle = g.createPattern(G.tint, 'repeat'); g.fillRect(0, 0, W, H); if (SOLID) { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.createPattern(G.tooth, 'repeat'); g.fillRect(0, 0, W, H); } g.restore(); }
""")
# the biggest letters: pressed
r("size *= 0.96; } while (g.measureText(s).width > max && size > 4); g.fillText(s, x, y); return size; }","size *= 0.96; } while (g.measureText(s).width > max && size > 4); g.fillText(s, x, y); press(g, () => g.fillText(s, x, y)); return size; }\n// the same with a fine edge of gold foil round it, for the big words\nexport function gilded(g, s, x, y, max, size, font, weight, lw) { const c = g.fillStyle; g.save(); g.fillStyle = 'rgba(0,0,0,0)'; const was = SOLID; SOLID = false; const z = fit(g, s, x, y, max, size, font, weight) / 0.96; SOLID = was; g.font = `${weight} ${z}px ${font}`; g.lineJoin = 'round'; const f = () => g.strokeText(s, x, y); g.strokeStyle = golden(g, x - max / 2, y - z / 2, max, z); g.lineWidth = lw; f(); press(g, f, GILT); g.fillStyle = c; g.fillText(s, x, y); if (SOLID) { g.globalCompositeOperation = 'destination-over'; } g.restore(); if (SOLID) { g.save(); g.font = `${weight} ${z}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; press(g, () => g.fillText(s, x, y)); g.restore(); } return z * 0.96; }")
cut("// thick card: a warm sheet with a bit of tooth","export function holly(","""// thick card: a warm sheet with a bit of tooth, a gold foil edge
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
""")
r("export function holly(g, x, y, s, rot = 0) {\n  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);","export function holly(g, x, y, s, rot = 0) {\n  if (BITS) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.imageSmoothingQuality = 'high'; g.save(); g.filter = `blur(${(g.getTransform().a * 0 + 5)}px)`; g.globalAlpha = 0.34; g.drawImage(BITS.img, 188, 434, 160, 68, -13, -21, 26, 27); g.restore(); g.drawImage(BITS.img, 0, 434, 184, 158, -17.5, -24, 35, 30); g.restore(); return; }\n  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);")
open(p,'w').write(t)
