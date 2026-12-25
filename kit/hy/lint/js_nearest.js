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
