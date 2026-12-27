// counts what the page is holding in pictures: unpacked bitmaps, canvases, and everything on the graphics chip
(() => {
  const T = window.__mem = { bmp: 0, cv: 0, tex: 0, rb: 0, buf: 0, peak: 0, peakAt: '', peakParts: null, refs: [], all: new Set() };
  const last = () => { const m = performance.getEntriesByType('mark'); return m.length ? m[m.length - 1].name : 'menu'; };
  const bump = () => { const t = T.bmp + T.cv + T.tex + T.rb + T.buf; if (t > T.peak) { T.peak = t; T.peakAt = last(); T.peakParts = { bmp: T.bmp, cv: T.cv, tex: T.tex, rb: T.rb, buf: T.buf }; } };
  const FR = new FinalizationRegistry((h) => { if (h.live) { h.live = false; T[h.k] -= h.b; } });
  const oc = window.createImageBitmap; window.createImageBitmap = async function (...a) { const b = await oc.apply(this, a); const h = { live: true, k: 'bmp', b: b.width * b.height * 4, s: b.width + 'x' + b.height, at: (new Error().stack || '').split('\n').slice(2, 5).map(x => x.trim().replace(/^at /, '').replace(/https?:\/\/[^/]*\//, '').slice(0, 70)).join(' < ') }; T.all.add(h); T.bmp += h.b; bump(); b.__h = h; FR.register(b, h); return b; };
  const cl = ImageBitmap.prototype.close; ImageBitmap.prototype.close = function () { const h = this.__h; if (h && h.live) { h.live = false; T.bmp -= h.b; } return cl.call(this); };
  const gc = HTMLCanvasElement.prototype.getContext; const CVS = new WeakMap();
  const recv = (c) => { const h = CVS.get(c); if (!h) return; const b = c.width * c.height * 4; if (h.live) { T.cv += b - h.b; h.b = b; bump(); } };
  HTMLCanvasElement.prototype.getContext = function (k, o) { const r = gc.call(this, k, o); if (r && !CVS.has(this)) { const h = { live: true, k: 'cv', b: 0, at: (new Error().stack || '').split('\n').slice(2, 5).map(x => x.trim().replace(/^at /, '').replace(/https?:\/\/[^/]*\//, '').slice(0, 60)).join(' < ') }; T.all.add(h); CVS.set(this, h); FR.register(this, h); recv(this); } return r; };
  for (const k of ['width', 'height']) { const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k); Object.defineProperty(HTMLCanvasElement.prototype, k, { ...d, set(v) { d.set.call(this, v); recv(this); } }); }
  const pm = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m, tr) { for (const x of Array.isArray(tr) ? tr : []) { const h = x && x.__h; if (h && h.live) { h.live = false; T.bmp -= h.b; } } return pm.apply(this, arguments); };
  const P = WebGL2RenderingContext.prototype, bound = new Map(), texs = new WeakMap(); let unit = 0;
  const wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { const r = o.apply(this, a); try { f.call(this, a, r); } catch (e) {} return r; }; };
  const face = (t) => (t >= 0x8515 && t <= 0x851a ? 0x8513 : t);
  wrap('activeTexture', (a) => { unit = a[0]; });
  wrap('bindTexture', (a) => { bound.set(unit + ':' + a[0], a[1]); });
  const cur = (t) => bound.get(unit + ':' + face(t));
  T.lost = []; const LR = new FinalizationRegistry((m) => { if (m.gone) return; let b = 0; for (const x of m.lv.values()) b += x; T.lost.push([m.w + 'x' + m.h, b, m.at]); });
  const setT = (t, key, b, w, h) => { if (!t) return; let m = texs.get(t); if (!m) { texs.set(t, m = { lv: new Map(), w: 0, h: 0, at: (new Error().stack || '').split('\n').slice(3, 14).map(x => x.trim().replace(/^at /, '').replace(/https?:\/\/[^/]*\//, '').replace(/\?v=\w+/, '').slice(0, 60)).filter(x => !/three|track/.test(x)).join(' < ') }); T.refs.push(new WeakRef(t)); LR.register(t, m); } const was = m.lv.get(key) || 0; m.lv.set(key, b); T.tex += b - was; if (key === 'mip') return bump(); if (w > m.w) { m.w = w; m.h = h; } bump(); };
  const bpp = (f) => ({ 0x881a: 8, 0x8814: 16, 0x822d: 2, 0x822e: 4, 0x8229: 1, 0x822b: 2, 0x822f: 4, 0x8230: 8, 0x81a5: 2, 0x81a6: 4, 0x88f0: 4, 0x8cac: 4, 0x8c3a: 4 }[f] || 4);
  const sz = (o) => o.videoWidth || o.naturalWidth || o.width, szh = (o) => o.videoHeight || o.naturalHeight || o.height;
  wrap('texImage2D', (a) => { let w, h; if (a.length >= 9) { w = a[3]; h = a[4]; } else { w = sz(a[5]); h = szh(a[5]); } setT(cur(a[0]), a[0] + ':' + a[1], w * h * bpp(a[2]), w, h); });
  const AB = [[4,4],[5,4],[5,5],[6,5],[6,6]], astc = (f) => AB[f - 0x93b0] || AB[f - 0x93d0];
  wrap('texStorage2D', (a) => { const q = astc(a[2]); if (q) { let b = 0; for (let i = 0; i < a[1]; i++) b += Math.ceil(Math.max(1, a[3] >> i) / q[0]) * Math.ceil(Math.max(1, a[4] >> i) / q[1]) * 16; return setT(cur(a[0]), 'st', b, a[3], a[4]); } let b = 0, w = a[3], h = a[4]; for (let i = 0; i < a[1]; i++) { b += Math.max(1, w >> i) * Math.max(1, h >> i) * bpp(a[2]); } if (a[0] === 0x8513) b *= 6; setT(cur(a[0]), 'st', b, w, h); });
  wrap('texStorage3D', (a) => { let b = 0; for (let i = 0; i < a[1]; i++) b += Math.max(1, a[3] >> i) * Math.max(1, a[4] >> i) * a[5] * bpp(a[2]); setT(cur(a[0]), 'st', b, a[3], a[4]); });
  wrap('texImage3D', (a) => setT(cur(a[0]), a[0] + ':' + a[1], a[3] * a[4] * a[5] * bpp(a[2]), a[3], a[4]));
  // (what really went, and in which part of the loading: [part, size, whose] -> megabytes, how many goes, how long the page was held)
  T.went = new Map(); const went = (b, what, ms) => { const k = last().slice(3) + '|' + what, w = T.went.get(k) || [0, 0, 0]; w[0] += b; w[1]++; w[2] += ms || 0; T.went.set(k, w); }, whose = (t) => { const m = t && texs.get(t); return m ? m.w + 'x' + m.h + ' ' + m.at.slice(0, 90) : '?'; };
  for (const n of ['compressedTexSubImage2D', 'texSubImage2D', 'texImage2D', 'compressedTexImage2D', 'bufferData', 'bufferSubData']) { const o = P[n]; P[n] = function (...a) { const t0 = performance.now(), r = o.apply(this, a), ms = performance.now() - t0; try { if (n[0] === 'b') { const d = n === 'bufferData' ? a[1] : a[2]; went(typeof d === 'number' ? 0 : d ? d.byteLength : 0, 'shapes', ms); } else if (n === 'compressedTexSubImage2D') went(a[7].byteLength, whose(cur(a[0])), ms); else if (n === 'compressedTexImage2D') went(a[6].byteLength, whose(cur(a[0])), ms); else if (n === 'texSubImage2D') went(a.length >= 9 ? a[4] * a[5] * bpp(a[6]) : sz(a[6]) * szh(a[6]) * 4, whose(cur(a[0])), ms); else if (a.length < 9) went(sz(a[5]) * szh(a[5]) * 4, whose(cur(a[0])), ms); else if (a[8]) went(a[3] * a[4] * bpp(a[2]), whose(cur(a[0])), ms); } catch (e) {} return r; }; }
  T.wentBy = (from) => { const by = new Map(); for (const [k, w] of T.went) { const [st, what] = k.split('|'); let e = by.get(st); if (!e) by.set(st, e = [0, 0, []]); e[0] += w[0]; e[1] += w[2]; e[2].push([w[0], w[1], what]); } return [...by].filter(e => e[1][0] > 3e5).map(([st, e]) => `${st} ${(e[0] / 1048576).toFixed(1)} MB in ${Math.round(e[1])} ms: ` + e[2].sort((a, b) => b[0] - a[0]).slice(0, 7).map(x => `${(x[0] / 1048576).toFixed(1)} (${x[1]}) ${x[2]}`).join(' ; ')); };
  T.progs = new Set(); { const c = P.createProgram, d = P.deleteProgram; P.createProgram = function () { const p = c.call(this); T.progs.add(p); return p; }; P.deleteProgram = function (p) { T.progs.delete(p); return d.call(this, p); }; }
  wrap('compressedTexSubImage2D', () => {}); wrap('compressedTexImage2D', (a) => setT(cur(a[0]), a[0] + ':' + a[1], a[6].byteLength, a[3], a[4]));
  wrap('generateMipmap', (a) => { const t = cur(a[0]), m = t && texs.get(t); if (m && !m.lv.has('st')) setT(t, 'mip', Math.round(m.w * m.h * 4 / 3), 0, 0); });
  wrap('deleteTexture', (a) => { const m = a[0] && texs.get(a[0]); if (m) { m.gone = 1; for (const b of m.lv.values()) T.tex -= b; texs.delete(a[0]); } });
  const rbs = new WeakMap(); let rb = null; wrap('bindRenderbuffer', (a) => { rb = a[1]; });
  const setR = (b) => { if (!rb) return; T.rb += b - (rbs.get(rb) || 0); rbs.set(rb, b); bump(); };
  wrap('renderbufferStorage', (a) => setR(a[2] * a[3] * bpp(a[1]))); wrap('renderbufferStorageMultisample', (a) => setR(a[1] * a[3] * a[4] * bpp(a[2])));
  wrap('deleteRenderbuffer', (a) => { if (a[0]) { T.rb -= rbs.get(a[0]) || 0; rbs.delete(a[0]); } });
  const bfs = new WeakMap(), bb = {}; wrap('bindBuffer', (a) => { bb[a[0]] = a[1]; });
  wrap('bufferData', (a) => { const b = typeof a[1] === 'number' ? a[1] : a[1] ? a[1].byteLength : 0, o = bb[a[0]]; if (!o) return; T.buf += b - (bfs.get(o) || 0); bfs.set(o, b); bump(); });
  wrap('deleteBuffer', (a) => { if (a[0]) { T.buf -= bfs.get(a[0]) || 0; bfs.delete(a[0]); } });
  T.bigTex = () => { const out = {}; for (const w of T.refs) { const t = w.deref(), m = t && texs.get(t); if (!m) continue; let b = 0; for (const x of m.lv.values()) b += x; const k = m.w + 'x' + m.h; const o = out[k] = out[k] || [0, 0]; o[0]++; o[1] += b; } return Object.entries(out).sort((a, b) => b[1][1] - a[1][1]).slice(0, 12).map(([k, [n, b]]) => k + ' x' + n + ' = ' + Math.round(b / 1048576) + 'MB').join('; '); };
  T.sizeOf = (t) => { const m = texs.get(t); if (!m) return null; let b = 0; for (const x of m.lv.values()) b += x; return m.w + "x" + m.h + "=" + Math.round(b / 1024) + "k"; };
  T.live = (k) => { const o = {}; for (const h of T.all) { if (!h.live || h.k !== k || !h.b) continue; const n = h.at; (o[n] = o[n] || [0, 0]); o[n][0]++; o[n][1] += h.b; } return Object.entries(o).sort((a, b) => b[1][1] - a[1][1]).slice(0, 14).map(([n, [c, b]]) => '    ' + (b / 1048576).toFixed(1) + 'MB x' + c + '  ' + n).join('\n'); };
  T.now = () => ({ bmp: T.bmp, cv: T.cv, tex: T.tex, rb: T.rb, buf: T.buf, total: T.bmp + T.cv + T.tex + T.rb + T.buf });
})();
