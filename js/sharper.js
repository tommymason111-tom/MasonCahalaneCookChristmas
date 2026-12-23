// A FULL-SIZE PICTURE IN PLACE OF ITS SMALL ONE, WITH NOBODY SEEING IT HAPPEN (phones and headsets: famtex.js, things.js, xmas/teddybody.js)
//
// All at once it held up the picture (the things' is 26 MB on its own), and a face went from soft to sharp in one jump. So: its whole place on
// the graphics chip is made first, with only the small levels in it, and the chip's told to look no further than those. The big levels go up a
// strip at a time, one strip a picture. Then how sharp the chip's allowed to go slides up over a quarter of a second: it blends from each level
// to the next anyway, for anything getting nearer, so it costs nothing extra, then or afterwards.
//
//   await unzip(blob)      its bytes, unzipped off to one side (at the bottom)
//   await sharper(renderer, t, hi, lo, { block, pace, fade, alive })
//     t: the texture (CompressedTexture); hi, lo: its levels, biggest first ({ width, height, data }); block: how many dots across an ASTC block is
//     pace: the wait for the next picture; fade: seconds (0: nobody's looking); alive(): is it still wanted? Says true if it got there
import * as THREE from 'three';
const STRIP = 524288;      // (half a megabyte a picture: 8 MB is in within a quarter of a second at 72 a second)
export async function sharper(renderer, t, hi, lo, { block, pace = null, fade = 0.25, alive = () => true } = {}) {
  const gl = renderer.getContext(), st = renderer.state, P = renderer.properties, ext = gl.getExtension('WEBGL_compressed_texture_astc'), fmt = ext[`COMPRESSED_${t.colorSpace === THREE.SRGBColorSpace ? 'SRGB8_ALPHA8' : 'RGBA'}_ASTC_${block}x${block}_KHR`], n = hi.length;
  // (called off halfway, say, and pace won't wait any more: it's still a strip at a time)
  const rest = async () => { if (!pace) return; try { await pace(); } catch (e) { await new Promise(r => setTimeout(r, 14)); } };
  t.dispose(); t.image = { width: hi[0].width, height: hi[0].height }; t.mipmaps = hi.concat(lo); t.source.dataReady = false; t.needsUpdate = true;
  try { renderer.initTexture(t); } finally { t.source.dataReady = true; t.mipmaps = []; }
  const at = P.get(t).__webglTexture, on = () => { st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); }, ok = () => alive() && P.get(t).__webglTexture === at;
  on(); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, n); lo.forEach((m, i) => gl.compressedTexSubImage2D(gl.TEXTURE_2D, n + i, 0, 0, m.width, m.height, fmt, m.data));
  for (let k = n - 1; k >= 0; k--) { const m = hi[k], row = Math.ceil(m.width / block) * 16, rows = Math.ceil(m.height / block), each = Math.max(1, Math.floor(STRIP / row));
    for (let y = 0; y < rows; y += each) { await rest(); if (!ok()) return false; on(); const to = Math.min(rows, y + each); gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, y * block, m.width, Math.min(m.height, to * block) - y * block, fmt, m.data.subarray(y * row, to * row)); } }
  const sharp = (l) => { on(); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MIN_LOD, l); };
  if (!ok()) return false; sharp(fade && pace ? n : -1000); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
  if (fade && pace) for (const t0 = performance.now(); ;) { await rest(); if (!ok()) return false; const k = (performance.now() - t0) / 1000 / fade; if (k >= 1) { sharp(-1000); break; } sharp(n * (1 - k)); }
  return true;
}

// A BIG PAINTED PICTURE (a canvas: a photo wall, a sign), A STRIP AT A TIME. One can be 15 MB, and the chip took it all between two pictures of the hallway.
// Its place is made first, empty, then each strip's copied into a little canvas and sent, one a rest. Says false if it isn't one (or it's small): send it as usual
let strip = null;
export async function inStrips(renderer, t, pace) {
  const c = t.image, gl = renderer.getContext(), st = renderer.state, P = renderer.properties; if (typeof HTMLCanvasElement === 'undefined' || !(c instanceof HTMLCanvasElement) || c.width * c.height < 786432 || c.width > 2048 || c.height > 4096 || t.format !== THREE.RGBAFormat || t.type !== THREE.UnsignedByteType || t.isCubeTexture || P.get(t).__webglTexture || !t.source.dataReady || !t.version) return false;
  const v = t.version; t.source.dataReady = false; try { renderer.initTexture(t); } finally { t.source.dataReady = true; } const at = P.get(t).__webglTexture; if (!at) return false;
  if (!strip) strip = document.createElement('canvas').getContext('2d'); const W = c.width, H = c.height, each = Math.max(64, Math.floor(524288 / W)), mine = () => P.get(t).__webglTexture === at && t.version === v;
  for (let y = 0; y < H; y += each) { if (y) await pace(); if (!mine()) return true; const h = Math.min(each, H - y), s = strip; if (s.canvas.width !== W || s.canvas.height !== h) { s.canvas.width = W; s.canvas.height = h; } s.globalCompositeOperation = 'copy'; s.drawImage(c, 0, y, W, h, 0, 0, W, h);
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, t.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, t.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, t.unpackAlignment); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    st.texSubImage2D(gl.TEXTURE_2D, 0, 0, t.flipY ? H - y - h : y, gl.RGBA, gl.UNSIGNED_BYTE, s.canvas); }
  if (t.generateMipmaps && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter) { st.bindTexture(gl.TEXTURE_2D, at); gl.generateMipmap(gl.TEXTURE_2D); } return true;
}

// AND UNZIPPED OUT OF THE WAY: unzip(blob) gives back its bytes (an ArrayBuffer), as new Response(stream).arrayBuffer() would. On the page the biggest
// (43 MB) held up a picture for over a tenth of a second; a worker does it instead and hands the memory over as it is, with no copy made. It's let go of
// once there's been nothing for it to do for a bit. (No workers to be had, or one that's gone wrong or gone quiet: done here, as it always was)
const here = (blob) => new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const WORK = "onmessage = async (e) => { const [n, b] = e.data; try { const a = await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); postMessage([n, a], [a]); } catch (x) { postMessage([n, null]); } }";
let W = null, count = 0, idle = 0; const asked = new Map();
const letGo = () => { if (W) W.terminate(); W = null; for (const [, no] of asked.values()) no(); asked.clear(); };
export async function unzip(blob) {
  try { return await new Promise((done, no) => {
    clearTimeout(idle); if (!W) { const u = URL.createObjectURL(new Blob([WORK], { type: 'text/javascript' })); W = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 5000); W.onerror = letGo;
      W.onmessage = (e) => { const [n, a] = e.data, q = asked.get(n); asked.delete(n); if (!asked.size) { clearTimeout(idle); idle = setTimeout(letGo, 3000); } if (q) a ? q[0](a) : q[1](); }; }
    const n = ++count, late = setTimeout(() => asked.has(n) && letGo(), 8000); asked.set(n, [(a) => { clearTimeout(late); done(a); }, () => { clearTimeout(late); no(); }]); W.postMessage([n, blob]); }); } catch (e) { return here(blob); }
}
