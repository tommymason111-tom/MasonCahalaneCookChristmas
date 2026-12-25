// PICTURES OPENED OUT OF THE WAY (an iPhone or an iPad). createImageBitmap() is how every picture that isn't packed for the chip is opened: Safari does the opening on the page itself, so a big one that
// came while you were playing was a stop. A worker opens it instead and hands it over, nothing copied, exactly as it would have been. Every other browser does this by itself already.
//   (nobody asks for this: once this file's in, createImageBitmap() on a file is done this way. It's tried on a tiny picture first: if what comes back isn't right, or it's slow to answer, it's opened on the page as before)
const APPLE = typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)));
const WORK = 'onmessage = async (e) => { const [n, b, o] = e.data; try { const p = await (o ? createImageBitmap(b, o) : createImageBitmap(b)); postMessage([n, p], [p]); } catch (x) { postMessage([n, null]); } }';
export const said = { aside: 0, here: 0 };
if (APPLE && typeof createImageBitmap === 'function' && typeof Worker === 'function' && !/[?&]nopicaside/.test(location.search)) {
  const real = self.createImageBitmap.bind(self), asked = new Map(); let W = null, n = 0, idle = 0, good = null;
  const letGo = () => { clearTimeout(idle); if (W) W.terminate(); W = null; for (const done of [...asked.values()]) done(null); asked.clear(); };
  // (null: it couldn't be done there. Let go of once there's been nothing for it to do for a bit)
  const aside = (b, o) => new Promise((yes) => { try {
    clearTimeout(idle); if (!W) { const u = URL.createObjectURL(new Blob([WORK], { type: 'text/javascript' })); W = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 5000); W.onerror = letGo;
      W.onmessage = (e) => { const [k, p] = e.data, f = asked.get(k); if (f) f(p); else if (p && p.close) p.close(); if (!asked.size) { clearTimeout(idle); idle = setTimeout(letGo, 8000); } }; }
    const k = ++n, late = setTimeout(() => { good = Promise.resolve(false); letGo(); }, 8000); asked.set(k, (p) => { clearTimeout(late); asked.delete(k); yes(p); }); W.postMessage(o ? [k, b, o] : [k, b]); } catch (e) { yes(null); } });
  // (four spots of colour, there and back)
  const tryIt = async () => { const C = [[230, 30, 40], [20, 200, 60], [40, 60, 220], [250, 240, 230]], c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d', { willReadFrequently: true }), at = (i) => [(i & 1) * 4, (i >> 1) * 4]; C.forEach((q, i) => { g.fillStyle = `rgb(${q})`; g.fillRect(...at(i), 4, 4); });
    const b = await new Promise(r => c.toBlob(r, 'image/png')), p = b && await aside(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (!p || p.width !== 8) return false; g.clearRect(0, 0, 8, 8); g.drawImage(p, 0, 0); p.close(); return C.every((q, i) => { const [x, y] = at(i), d = g.getImageData(x + 1, y + 1, 1, 1).data; return q.every((v, k) => Math.abs(v - d[k]) < 14); }); };
  self.createImageBitmap = async (src, ...a) => { if (!(src instanceof Blob) || a.length > 1 || typeof a[0] === 'number') return real(src, ...a); if (!good) good = tryIt().catch(() => false);
    if (await good) { const p = await aside(src, a[0]); if (p) { said.aside++; return p; } } said.here++; return real(src, ...a); };
}
