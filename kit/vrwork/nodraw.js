// the graphics chip pretended away: every draw is counted but not done (this machine draws in software, hundreds of times
// slower than a headset's chip), so what's timed is the processor's side only. window.__draw = { n, tris }; __draw.on = true draws for real
{ const D = window.__draw = { n: 0, tris: 0, on: false, up: 0 }; const P = WebGL2RenderingContext.prototype;
  const T = (m, c) => m === 4 ? c / 3 : m === 5 || m === 6 ? Math.max(0, c - 2) : 0;
  const w = (k, f) => { const o = P[k]; P[k] = function (...a) { D.n++; D.tris += f(...a); if (D.on) return o.apply(this, a); }; };
  w('drawElements', (m, c) => T(m, c)); w('drawArrays', (m, f, c) => T(m, c)); w('drawElementsInstanced', (m, c, t, o, i) => T(m, c) * i); w('drawArraysInstanced', (m, f, c, i) => T(m, c) * i); w('drawRangeElements', (m, s, e, c) => T(m, c));
  const X = P.getExtension; P.getExtension = function (n) { const e = X.call(this, n); if (n === 'WEBGL_multi_draw' && e && !e.__w) { e.__w = 1; for (const k of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL', 'multiDrawElementsInstancedWEBGL', 'multiDrawArraysInstancedWEBGL']) { const o = e[k]; e[k] = function (...a) { const cnt = k.includes('Elements') ? a[1] : a[3]; let t = 0; for (const c of cnt) t += c / 3; D.n++; D.tris += t; if (D.on) return o.apply(this, a); }; } } return e; }; }
