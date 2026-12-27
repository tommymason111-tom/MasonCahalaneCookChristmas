// THE NEAREST FIRST, WITH NOTHING MADE. The browser's own sort asks which of two is nearer over and over, and every answer's a number wrapped up and thrown away: a few hundred trees were forty thousand
// bytes a go, as you turned your head. This puts the first n things in a list in the order of their `d`, the smallest first and any the same left as they were: the very same order the browser's gives.
let K = new Float64Array(1024), K2 = new Float64Array(1024), O = new Array(1024).fill(null), O2 = new Array(1024).fill(null);
export function nearestFirst(L, n = L.length) {
  if (n < 2) return; if (K.length < n) { const m = n * 2; K = new Float64Array(m); K2 = new Float64Array(m); O = new Array(m).fill(null); O2 = new Array(m).fill(null); }
  let a = K, b = K2, p = O, q = O2, sorted = true; for (let i = 0; i < n; i++) { const o = L[i]; a[i] = o.d; p[i] = o; if (i && a[i] < a[i - 1]) sorted = false; }
  if (!sorted) {
    for (let s = 0; s < n; s += 8) { const e = s + 8 < n ? s + 8 : n; for (let i = s + 1; i < e; i++) { const d = a[i], o = p[i]; let j = i - 1; while (j >= s && a[j] > d) { a[j + 1] = a[j]; p[j + 1] = p[j]; j--; } a[j + 1] = d; p[j + 1] = o; } }      // (eight at a time by hand, then two lots at a time run together)
    for (let w = 8; w < n; w *= 2) { for (let s = 0; s < n; s += 2 * w) { const m = s + w < n ? s + w : n, e = s + 2 * w < n ? s + 2 * w : n; let i = s, j = m, k = s; while (i < m && j < e) { if (a[j] < a[i]) { b[k] = a[j]; q[k++] = p[j++]; } else { b[k] = a[i]; q[k++] = p[i++]; } } while (i < m) { b[k] = a[i]; q[k++] = p[i++]; } while (j < e) { b[k] = a[j]; q[k++] = p[j++]; } }
      const t = a; a = b; b = t; const u = p; p = q; q = u; }
    for (let i = 0; i < n; i++) L[i] = p[i]; }
  for (let i = 0; i < n; i++) O[i] = O2[i] = null;      // (nobody's kept hold of)
}
// WHAT'S DRAWN BEFORE WHAT. three.js puts everything it's about to draw in order with the browser's own sort, every picture: that copies the whole list, twice, and lets go of it. This gives the very same order
// (the first of these numbers that isn't the same for two things decides it, and two the same all through stay as they were), out of lists that are kept. W: how many numbers for each thing.
let V = new Float64Array(0), AT = new Int32Array(0), AT2 = new Int32Array(0), T = [];
const room = (n, W) => { if (AT.length < n) { AT = new Int32Array(n * 2); AT2 = new Int32Array(n * 2); T = new Array(n * 2).fill(null); } if (V.length < n * W) V = new Float64Array(n * W * 2); };
function before(i, j, W) { let a = i * W, b = j * W; for (const e = a + W; a < e; a++, b++) { const x = V[a], y = V[b]; if (x !== y) return x < y; } return false; }
function inOrder(L, n, W) {
  let p = AT, q = AT2, sorted = true; for (let i = 0; i < n; i++) { p[i] = i; T[i] = L[i]; if (i && sorted && before(i, i - 1, W)) sorted = false; }
  if (!sorted) {
    for (let s = 0; s < n; s += 8) { const e = s + 8 < n ? s + 8 : n; for (let i = s + 1; i < e; i++) { const o = p[i]; let j = i - 1; while (j >= s && before(o, p[j], W)) { p[j + 1] = p[j]; j--; } p[j + 1] = o; } }
    for (let w = 8; w < n; w *= 2) { for (let s = 0; s < n; s += 2 * w) { const m = s + w < n ? s + w : n, e = s + 2 * w < n ? s + 2 * w : n; let i = s, j = m, k = s; while (i < m && j < e) q[k++] = before(p[j], p[i], W) ? p[j++] : p[i++]; while (i < m) q[k++] = p[i++]; while (j < e) q[k++] = p[j++]; } const t = p; p = q; q = t; }
    for (let i = 0; i < n; i++) L[i] = T[p[i]]; }
  for (let i = 0; i < n; i++) T[i] = null; }
// a list of what's to be drawn (three.js's: each with its order, its material, how far off it is). seen through: the furthest first. Otherwise shader by shader (rank: which shader a material's in; kind: what kind of thing)
export function drawOrder(L, through, rank, kind) { const n = L.length; if (n < 2) return; const W = through ? 4 : 7; room(n, W);
  for (let i = 0; i < n; i++) { const o = L[i]; let k = i * W; V[k++] = o.groupOrder; V[k++] = o.renderOrder; if (!through) { const m = o.material, s = m.__shader; V[k++] = s === undefined || s === null ? rank(m) : s; V[k++] = m.id; V[k++] = kind(o.object); V[k++] = o.z; } else V[k++] = -o.z; V[k] = o.id; }
  inOrder(L, n, W); }
// and the many drawn as one (a BatchedMesh's), nearest first, or furthest first for what's seen through
export function byDepth(L, through) { const n = L.length; if (n < 2) return; room(n, 1); for (let i = 0; i < n; i++) V[i] = through ? -L[i].z : L[i].z; inOrder(L, n, 1); }
