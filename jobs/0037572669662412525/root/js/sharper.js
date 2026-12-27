// A FULL-SIZE PICTURE IN PLACE OF ITS SMALL ONE, WITH NOBODY SEEING IT HAPPEN (phones and headsets: famtex.js, things.js, xmas/teddybody.js)
//
// All at once it held up the picture (the things' is 26 MB on its own), and a face went from soft to sharp in one jump. So the full-size one is made
// on the graphics chip on its own, where nothing's drawn with it, a strip at a time, one strip a picture. Once it's all there it takes the small one's place,
// and how sharp the chip's allowed to go slides up over a quarter of a second: it blends from each level to the next anyway, for anything getting nearer.
//
// (IT'S NEVER SHOWN TILL IT'S BEEN LOOKED AT. It used to be filled in while it was on show, with the chip told to look no further than the levels that were
// there (TEXTURE_BASE_LEVEL). Fine here; on Tommy's own device every object came out black and purple, which is what a chip shows for a picture with nothing in it.
// So nothing's asked of the chip now that every game doesn't ask of it, and 4096 spots of the new picture are held up against the small one by the device itself.
// If they don't match, it's sent again a whole level at a time, the way it always was before; if that's no good either, the small one stays: soft, but right)
//
//   await unzip(blob)      its bytes, unzipped off to one side (at the bottom)
//   await bits(blob)       the same, but only ever a bit of it at a time (at the bottom)
//   await sharper(renderer, t, hi, lo, { block, pace, fade, alive, from })
//     t: the texture (CompressedTexture); hi, lo: its levels, biggest first ({ width, height, data }); block: how many dots across an ASTC block is
//     pace: the wait for the next picture; fade: seconds (0: nobody's looking); alive(): is it still wanted? Says true if it got there
//     from: what bits() gave. hi's levels say where they are in it then ({ width, height, o, l }), and each strip's opened just before it's sent
import * as THREE from 'three';
import { piece, roomy } from './chipload.js'; import { keeping } from './spare.js'; import { whenFree } from './handsfull.js';
const STRIP = 524288;      // (half a megabyte a picture: 8 MB is in within a quarter of a second at 72 a second)
const WHOLE = 'xm_whole', TAKES = 'xm_strips'; let whole = false, takes = false; try { whole = localStorage.getItem(WHOLE) === '1'; takes = localStorage.getItem(TAKES) === '1'; } catch (e) {}      // (this device doesn't take strips, or it does: found out once, remembered)
export const how = { strips: 0, whole: 0, soft: 0, why: [], most: [0, 0, 0] }; try { window.__sharp = how; } catch (e) {}      // (how each one went, for the test report)
export async function sharper(renderer, t, hi, lo, { block, pace = null, fade = 0.25, alive = () => true, from = null } = {}) {
  const gl = renderer.getContext(), st = renderer.state, P = renderer.properties, ext = gl.getExtension('WEBGL_compressed_texture_astc'), fmt = ext[`COMPRESSED_${t.colorSpace === THREE.SRGBColorSpace ? 'SRGB8_ALPHA8' : 'RGBA'}_ASTC_${block}x${block}_KHR`], n = hi.length, all = hi.concat(lo);
  // (called off halfway, say, and pace won't wait any more: it's still a strip at a time)
  const next = async () => { if (!pace) return; try { await pace(); } catch (e) { await new Promise(r => setTimeout(r, 14)); } }, rest = () => (pace ? whenFree(next) : next());      // (never while he's got hold of somebody, or has just hit them: handsfull.js)
  if (!alive()) return false; if (!P.get(t).__webglTexture) renderer.initTexture(t); const was = P.get(t).__webglTexture, ok = () => alive() && !!was && P.get(t).__webglTexture === was;
  for (const strips of whole ? [false] : [true, false]) {
    if (!ok()) return false; const tex = gl.createTexture(), on = () => { st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, tex); }, off = () => { st.unbindTexture(); gl.deleteTexture(tex); };
    const wrap = (w) => (w === THREE.RepeatWrapping ? gl.REPEAT : w === THREE.MirroredRepeatWrapping ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE), fine = gl.getExtension('EXT_texture_filter_anisotropic');
    on(); gl.texStorage2D(gl.TEXTURE_2D, all.length, fmt, hi[0].width, hi[0].height); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap(t.wrapS)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap(t.wrapT));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (fine && t.anisotropy > 1) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(t.anisotropy, renderer.capabilities.getMaxAnisotropy()));
    // (the small one's levels, then its own: the smallest first, or, a bit at a time, in the order they're in the file. The bit's asked for first, then the wait for the next picture: it's there by then)
    try { for (let j = 0; j < all.length; j++) { const k = from && j >= all.length - n ? j - all.length + n : all.length - 1 - j, m = all[k], row = Math.ceil(m.width / block) * 16, rows = Math.ceil(m.height / block), each = strips ? Math.max(1, Math.floor(piece(STRIP) / row)) : rows, far = from && k < n;
      if (each >= rows) { const d = far ? await from.get(m.o, m.l) : m.data; if (k < n) { await rest(); if (!ok()) { off(); return false; } } on(); gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, 0, m.width, m.height, fmt, d); continue; }
      for (let y = 0; y < rows; y += each) { const to = Math.min(rows, y + each), d = far ? await from.get(m.o + y * row, (to - y) * row) : null; await rest(); if (!ok()) { off(); return false; } on(); gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, y * block, m.width, Math.min(m.height, to * block) - y * block, fmt, d || m.data.subarray(y * row, to * row)); } }
    } catch (e) { off(); throw e; }
    let good = null; try { good = await rightly(renderer, tex, t, n, rest); } catch (e) { how.why.push(String(e.message || e).slice(0, 80)); } if (!ok()) { off(); return false; }
    // (it couldn't be told: strips aren't to be trusted then, but whole levels are how it always went)
    if (good === false || (good === null && strips)) { off(); console.warn('sharper: ' + (strips ? 'strips' : 'whole') + (good === false ? ' came out wrong' : ' could not be checked')); continue; }
    const sharp = (l) => { st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, tex); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MIN_LOD, l); }, mine = () => alive() && P.get(t).__webglTexture === tex;
    if (fade && pace) sharp(n); P.get(t).__webglTexture = tex; st.unbindTexture(); gl.deleteTexture(was); t.image = { width: hi[0].width, height: hi[0].height }; t.mipmaps = []; if (!from) allSent(hi); how[strips ? 'strips' : 'whole']++; if (strips && !takes) { takes = true; try { localStorage.setItem(TAKES, '1'); } catch (e) {} }
    if (!strips && !whole) { whole = true; try { localStorage.setItem(WHOLE, '1'); } catch (e) {} }
    if (fade && pace) for (const t0 = performance.now(); ;) { await next(); if (!mine()) return false; const k = (performance.now() - t0) / 1000 / fade; if (k >= 1) { sharp(-1000); break; } sharp(n * (1 - k)); }
    return true;
  }
  how.soft++; return false;
}
// IS IT REALLY THERE? 4096 spots of each of its big levels next to the same spots of the small picture that's on show: purple (what a chip gives back for a block that isn't one),
// black where there's something, or simply nothing like it. Drawn into a little 64 x 64 of its own and read back without holding anything up. true, false, or null: couldn't tell
// (FAR: how many of the spots may be a quarter out; OFF: how far out they may be on the whole. A right one's nowhere near either)
let LOOK = null; const FAR = 800, OFF = 0.13;
// (AND WHEN IT'S ASKED FOR. three.js's own way asks the chip if it's done every four thousandths of a second, and each time it's asked, everything it's been given since has to be got through before it can say: on a phone
//  that was up to a twentieth of a second of one picture, as you walked in. So it's copied into a little store on the chip, left alone for three pictures, and then asked once: not done, and it's left for longer each time. (The four thousandths of a second: rest() can come straight back, behind a loading screen, and the chip only gets to say between one thing and the next))
function askBack(gl) { const b = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, 64 * 64 * 4, gl.STREAM_READ); gl.readPixels(0, 0, 64, 64, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); return { b, s }; }
async function readBack(gl, q, px, rest) {
  try { const t0 = performance.now(); for (let n = 3; ; n = Math.min(12, n * 2)) { for (let i = 0; i < n; i++) await Promise.all([rest(), new Promise(r => setTimeout(r, 4))]); const w = gl.clientWaitSync(q.s, 0, 0); if (w === gl.WAIT_FAILED) return false; if (w !== gl.TIMEOUT_EXPIRED) break; if (performance.now() - t0 > 4000) return false; }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, q.b); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); return true; } finally { gl.deleteBuffer(q.b); gl.deleteSync(q.s); } }
async function rightly(renderer, tex, t, n, rest) {
  if (!LOOK) { const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { hi: { value: null }, lo: { value: null }, n: { value: 1 } }, vertexShader: 'in vec3 position; void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
      fragmentShader: `precision highp float; precision highp int; precision highp sampler2D; uniform sampler2D hi; uniform sampler2D lo; uniform int n; out vec4 col;
void main() { vec2 uv = gl_FragCoord.xy / 64.0; float purple = 0.0, dark = 0.0, off = 0.0; vec3 b = textureLod( lo, uv, 0.0 ).rgb;
  for ( int l = 0; l < n; l ++ ) { ivec2 s = textureSize( hi, l ); vec3 a = texelFetch( hi, min( ivec2( uv * vec2( s ) ), s - 1 ), l ).rgb;
    if ( a.r > 0.97 && a.b > 0.97 && a.g < 0.03 && ! ( b.r > 0.6 && b.b > 0.6 && b.g < 0.4 ) ) purple = 1.0; if ( max( a.r, max( a.g, a.b ) ) < 0.004 && max( b.r, max( b.g, b.b ) ) > 0.3 ) dark = 1.0; off = max( off, dot( abs( a - b ), vec3( 0.3333 ) ) ); }
  col = vec4( purple, dark, off, 0.5 ); }` }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(); q.frustumCulled = false; s.add(q); for (const o of [q.geometry, m]) o.userData.keep = true;
    LOOK = { s, m, hi: new THREE.Texture(), cam: new THREE.Camera() }; }
  const L = LOOK, rt = new THREE.WebGLRenderTarget(64, 64, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), px = new Uint8Array(64 * 64 * 4), P = renderer.properties, gl = renderer.getContext();
  try { await rest(); try { await renderer.compileAsync(L.s, L.cam); } catch (e) {}      // (not in the same picture as the last strip)
    for (let go = 0; go < 4; go++) { await rest(); let q; const o = renderer.getRenderTarget(), xr = renderer.xr.enabled, hi = L.hi; if (!P.get(t).__webglTexture) return null; P.get(hi).__webglTexture = tex; L.m.uniforms.hi.value = hi; L.m.uniforms.lo.value = t; L.m.uniforms.n.value = n;
      renderer.xr.enabled = false; renderer.setRenderTarget(rt); try { renderer.render(L.s, L.cam); q = askBack(gl); } finally { renderer.setRenderTarget(o); renderer.xr.enabled = xr; P.get(hi).__webglTexture = undefined; L.m.uniforms.hi.value = L.m.uniforms.lo.value = null; }
      if (!await readBack(gl, q, px, rest)) return null;
      let drawn = 0, purple = 0, dark = 0, off = 0, far = 0; for (let i = 0; i < px.length; i += 4) { if (px[i + 3] > 100 && px[i + 3] < 155) drawn++; if (px[i] > 127) purple++; if (px[i + 1] > 127) dark++; off += px[i + 2] / 255; if (px[i + 2] > 64) far++; } if (drawn < 4096) continue;
      off /= 4096; const right = purple <= 4 && dark < 200 && far < FAR && off < OFF; if (right) { how.most[0] = Math.max(how.most[0], far); how.most[1] = Math.max(how.most[1], +off.toFixed(3)); how.most[2] = Math.max(how.most[2], dark); } else how.why.push(`${t.image && t.image.width} purple ${purple} dark ${dark} far ${far} off ${off.toFixed(3)}`); return right; }
    return null; } finally { rt.dispose(); }
}

// A BIG PAINTED PICTURE (a canvas: a photo wall, a sign), A STRIP AT A TIME. One can be 15 MB, and the chip took it all between two pictures of the hallway.
// Its place is made first, empty, then each strip's copied into a little canvas and sent, one a rest. Says false if it isn't one (or it's small): send it as usual
let strip = null;
//   mb: how much at a time
export async function inStrips(renderer, t, pace, mb = 2) {
  const c = t.image, gl = renderer.getContext(), st = renderer.state, P = renderer.properties; if (typeof HTMLCanvasElement === 'undefined' || !(c instanceof HTMLCanvasElement) || c.width * c.height < Math.min(786432, piece(1e9) / 4) || c.width > 4096 || c.height > 4096 || t.format !== THREE.RGBAFormat || t.type !== THREE.UnsignedByteType || t.isCubeTexture || P.get(t).__webglTexture || !t.source.dataReady || !t.version) return false;
  // (what's to be done once it's on the chip waits till it is: letting its canvas go (letgo.js), done as its empty place was made, would leave nothing to send)
  const v = t.version, W = c.width, H = c.height, after = t.onUpdate; t.onUpdate = null; t.source.dataReady = false; try { renderer.initTexture(t); } finally { t.source.dataReady = true; t.onUpdate = after; } const at = P.get(t).__webglTexture; if (!at) return false;
  if (!strip) strip = document.createElement('canvas').getContext('2d'); const each = () => Math.max(16, Math.floor(piece(mb * 1048576) / 4 / W)), mine = () => P.get(t).__webglTexture === at && t.version === v;
  for (let y = 0, h = 0; y < H; y += h) { if (y && !roomy()) await pace(); if (!mine()) return true; h = Math.min(each(), H - y); const s = strip; if (s.canvas.width !== W || s.canvas.height !== h) { s.canvas.width = W; s.canvas.height = h; } s.globalCompositeOperation = 'copy'; s.drawImage(c, 0, y, W, h, 0, 0, W, h);
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, t.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, t.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, t.unpackAlignment); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    st.texSubImage2D(gl.TEXTURE_2D, 0, 0, t.flipY ? H - y - h : y, gl.RGBA, gl.UNSIGNED_BYTE, s.canvas); }
  if (t.generateMipmaps && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter) { st.bindTexture(gl.TEXTURE_2D, at); gl.generateMipmap(gl.TEXTURE_2D); } if (after && t.onUpdate === after) after(t); return true;
}

// AND ONE THAT'S ON THE CHIP ALREADY AND HAS BEEN DRAWN ON AGAIN (a canvas): what's on it now, a strip a rest. (Nobody should be looking at it meanwhile: half of it's the old one)
export async function againInStrips(renderer, t, pace) {
  const c = t.image, P = renderer.properties, at = P.get(t).__webglTexture; if (!at || t.premultiplyAlpha || typeof createImageBitmap === 'undefined') { renderer.initTexture(t); return; } const v = t.version, b = await createImageBitmap(c, { imageOrientation: t.flipY ? 'flipY' : 'from-image', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), gl = renderer.getContext(), st = renderer.state, W = b.width, H = b.height;
  try { for (let y = 0, h = 0; y < H; y += h) { await pace(); if (P.get(t).__webglTexture !== at || t.version !== v) return; h = Math.min(H - y, Math.max(16, Math.floor(piece(1048576) / 4 / W)));
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { st.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, W, h, gl.RGBA, gl.UNSIGNED_BYTE, b); } finally { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); } }
    await pace(); if (P.get(t).__webglTexture !== at || t.version !== v) return; if (t.generateMipmaps && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter) { st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.generateMipmap(gl.TEXTURE_2D); } P.get(t).__version = v; P.get(t.source).__currentVersion = t.source.version; } finally { b.close(); } }

// THE SAME FOR A PICTURE THAT'S PACKED FOR THE CHIP (ASTC), and never been on it: a few rows of blocks at a time, but only on a device that's shown it puts them together right (sharper(), above:
// xm_strips). Anywhere else, a level a rest. Says false if it isn't one, or it's small
export async function packedInStrips(renderer, t, pace) {
  if (!t.isCompressedTexture || t.isCompressedArrayTexture || t.isCubeTexture || t.format === THREE.RGBAFormat || !t.mipmaps || !t.mipmaps.length || !t.mipmaps[0].data || !t.source.dataReady || !t.version) return false; const P = renderer.properties, gl = renderer.getContext(), st = renderer.state, L = t.mipmaps, big = L[0].data.byteLength;
  const at4 = /ASTC_(\d+)x(\d+)/.exec(Object.keys(THREE).find(k => k.startsWith('RGBA_ASTC_') && THREE[k] === t.format) || ''); if (!at4 || big < Math.min(1.5e6, piece(1e9)) || P.get(t).__webglTexture) return false;
  const v = t.version, after = t.onUpdate; t.onUpdate = null; t.source.dataReady = false; try { renderer.initTexture(t); } finally { t.source.dataReady = true; t.onUpdate = after; } const at = P.get(t).__webglTexture, mine = () => P.get(t).__webglTexture === at && t.version === v; if (!at) return false;
  const bw = +at4[1], bh = +at4[2], ext = gl.getExtension('WEBGL_compressed_texture_astc'), fmt = ext[`COMPRESSED_${t.colorSpace === THREE.SRGBColorSpace ? 'SRGB8_ALPHA8' : 'RGBA'}_ASTC_${bw}x${bh}_KHR`]; let first = true, off = null;
  for (let k = L.length - 1; k >= 0; k--) { const m = L[k], row = Math.ceil(m.width / bw) * 16, rows = Math.ceil(m.height / bh); for (let y = 0, each = 0; y < rows; y += each) { each = takes ? Math.max(1, Math.floor(piece(1048576) / row)) : rows; if (!first && !off && row * Math.min(each, rows) > 60000 && !roomy()) try { await pace(); } catch (e) { off = e; } first = false; if (!mine()) return true; const to = Math.min(rows, y + each);
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, y * bh, m.width, Math.min(m.height, to * bh) - y * bh, fmt, y || to < rows ? m.data.subarray(y * row, to * row) : m.data); } }
  if (after && t.onUpdate === after) after(t); if (off) throw off; return true;
}
// AND FOR ONE THAT'S A LIST OF NUMBERS (where the sun gets to in the park: eight megabytes), some rows of it at a time. Says false if it isn't one, or it's small
export async function numbersInStrips(renderer, t, pace, mb = 1) {
  const i = t.image, gl = renderer.getContext(), st = renderer.state, P = renderer.properties, each = { [THREE.RGBAFormat]: [4, gl.RGBA], [THREE.RGFormat]: [2, gl.RG], [THREE.RedFormat]: [1, gl.RED] }[t.format];
  if (!t.isDataTexture || !each || t.type !== THREE.UnsignedByteType || !(i && i.data instanceof Uint8Array) || i.data.byteLength !== i.width * i.height * each[0] || i.data.byteLength < 2e6 || t.mipmaps.length || t.flipY || P.get(t).__webglTexture || !t.source.dataReady || !t.version) return false;
  const v = t.version, W = i.width, H = i.height, data = i.data, after = t.onUpdate; t.onUpdate = null; t.source.dataReady = false; try { renderer.initTexture(t); } finally { t.source.dataReady = true; t.onUpdate = after; } const at = P.get(t).__webglTexture; if (!at) return false; let off = null;
  for (let y = 0, h = 0; y < H; y += h) { if (y && !off && !roomy()) try { await pace(); } catch (e) { off = e; } if (P.get(t).__webglTexture !== at || t.version !== v) return true; h = Math.min(H - y, Math.max(16, Math.floor(piece(mb * 1048576) / each[0] / W)));
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    st.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, W, h, each[1], gl.UNSIGNED_BYTE, data.subarray(y * W * each[0], (y + h) * W * each[0])); }
  if (t.generateMipmaps && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter) { st.bindTexture(gl.TEXTURE_2D, at); gl.generateMipmap(gl.TEXTURE_2D); } if (after && t.onUpdate === after) after(t); if (off) throw off; return true;      // (off: it's all been called off. Finished all the same: half a picture on the chip would be drawn that way by whoever used it next)
}
// A BLOCK OF LAYERS (the light in the air: lightvol.js), a few layers at a time
export async function layersIn(renderer, t, pace) {
  const i = t.image, gl = renderer.getContext(), st = renderer.state, P = renderer.properties; if (!t.isData3DTexture || !pace || !i.data || i.data.byteLength < Math.min(1.5e6, piece(1e9)) || P.get(t).__webglTexture) { renderer.initTexture(t); return; }
  const v = t.version, one = i.width * i.height * 4; t.source.dataReady = false; try { renderer.initTexture(t); } finally { t.source.dataReady = true; } const at = P.get(t).__webglTexture;
  for (let z = 0, n = 0; z < i.depth; z += n) { if (z && !roomy()) await pace(); if (P.get(t).__webglTexture !== at || t.version !== v) return; n = Math.min(i.depth - z, Math.max(1, Math.floor(piece(1048576) / one)));
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_3D, at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, z, i.width, i.height, n, gl.RGBA, gl.UNSIGNED_BYTE, i.data.subarray(z * one, (z + n) * one)); }
}

// THE SAME FOR AN UNPACKED PICTURE FROM A FILE (a computer: the family's are 4096 dots wide, up to 48 MB each): straight out of the picture, a strip a rest, nothing copied in between.
// Once it's begun it's always finished (even if pace says it's all called off): a picture half on the chip would be drawn that way by whoever used it next
//   mb()                    how much can go in this picture (nobody playing yet: all of it, 'Infinity')
//   bigPic(renderer, t)     is it one of those, and not on the chip yet? (least: how many dots make it a big one)
export const bigPic = (renderer, t, least = 2e6) => { const c = t.image; return typeof ImageBitmap !== 'undefined' && c instanceof ImageBitmap && c.width * c.height >= Math.min(least, piece(1e9) / 4) && !t.isCubeTexture && t.format === THREE.RGBAFormat && t.type === THREE.UnsignedByteType && !renderer.properties.get(t).__webglTexture && t.source.dataReady && t.version > 0; };
export async function picInStrips(renderer, t, pace, mb = () => 16, least = 2e6) {
  if (!bigPic(renderer, t, least)) return false; const c = t.image, gl = renderer.getContext(), st = renderer.state, P = renderer.properties;
  const v = t.version, W = c.width, H = c.height, after = t.onUpdate; t.onUpdate = null; t.source.dataReady = false; try { renderer.initTexture(t); } finally { t.source.dataReady = true; t.onUpdate = after; } const at = P.get(t).__webglTexture; if (!at) return false;
  const mine = () => P.get(t).__webglTexture === at && t.version === v; let off = null, h = 0;
  for (let y = 0; y < H; y += h) { if (!off && !roomy()) try { await pace(); } catch (e) { off = e; } if (!mine()) break; h = Math.min(off ? H : Math.max(16, Math.floor(piece(mb() * 1048576) / 4 / W)), H - y);
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { st.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, W, h, gl.RGBA, gl.UNSIGNED_BYTE, c); } finally { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); } }
  if (mine()) { if (t.generateMipmaps && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter) { if (!off && h < H && !roomy()) try { await pace(); } catch (e) { off = e; } if (mine()) { st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.generateMipmap(gl.TEXTURE_2D); } } if (after && t.onUpdate === after) after(t); }
  if (off) throw off; return true;
}

// AND UNZIPPED OUT OF THE WAY: unzip(blob) gives back its bytes (an ArrayBuffer), as new Response(stream).arrayBuffer() would. On the page the biggest
// (43 MB) held up a picture for over a tenth of a second; a worker does it instead and hands the memory over as it is, with no copy made. It's let go of
// once there's been nothing for it to do for a bit. (No workers to be had, or one that's gone wrong or gone quiet: done here, as it always was)
//
// AND BITS OF IT. The things' sharp pictures are 41 MB opened, and a phone was holding all of that while it was sent to the chip half a megabyte at a time (and for a moment twice: the browser gathers up what comes out, then puts it end to end).
// So bits(blob) opens only what's about to be sent. What it gives:
//   F.list                 what's written at the front of it
//   await F.get(o, l)      those bytes of it, counting from after that. They're only there till the next is asked for: it's the same half a megabyte every time, handed to and fro, so nothing's left lying about for an older phone to clear up.
//                          Asked for in the order they're in the file (if not, it starts again from the top to get to them)
//   F.end()                finished with
// (these four are the worker's, and the page's own if there's no worker to be had. The file's read half a megabyte at a time too, when there's room for it: some browsers' stream() of a file hands over the lot at once)
const flow = (b) => { let at = 0; return new ReadableStream({ async pull(c) { if (at >= b.size) return c.close(); const to = Math.min(b.size, at + 524288), a = await b.slice(at, to).arrayBuffer(); at = to; c.enqueue(new Uint8Array(a)); } }).pipeThrough(new DecompressionStream('gzip')).getReader(); };
const start = (b) => ({ r: flow(b), left: null, at: 0 });      // (left: what's come out and hasn't been wanted yet. at: how far through it is)
const fill = async (o, a, n) => { for (let i = 0; i < n;) { if (!o.left) { const q = await o.r.read(); if (q.done) throw new Error('there is no more'); o.left = q.value; } const k = Math.min(o.left.length, n - i); if (a) a.set(k < o.left.length ? o.left.subarray(0, k) : o.left, i); o.left = k < o.left.length ? o.left.subarray(k) : null; i += k; } o.at += n; return a; };      // (the next n of it, into a. No a: passed over)
const allOf = async (b) => { const n = new DataView(await b.slice(b.size - 4).arrayBuffer()).getUint32(0, true), o = start(b), a = await fill(o, new Uint8Array(n), n); for (let q = { value: o.left }; q && !q.done; q = await o.r.read()) if (q.value && q.value.length) throw new Error('there is more'); return a.buffer; };      // (a gzip says at its end how much there is in it: so it's one list, the right size from the start)
const here = (blob) => new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const WORK = `const flow = ${flow}, start = ${start}, fill = ${fill}, allOf = ${allOf}, files = new Map(), open = new Map();
onmessage = async (e) => { const [n, b, id, at, len, buf] = e.data; try {
  if (!id) { let a = null; if (b.size > 3e6) try { a = await allOf(b); } catch (x) {} if (!a) a = await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); postMessage([n, a], [a]); return; }
  let o = open.get(id); if (!n) { files.delete(id); open.delete(id); if (o) o.r.cancel().catch(() => {}); return; }
  if (b) files.set(id, b); if (!o || at < o.at) { if (o) o.r.cancel().catch(() => {}); open.set(id, o = start(files.get(id))); }
  if (at > o.at) await fill(o, null, at - o.at); const a = buf || new ArrayBuffer(len); await fill(o, new Uint8Array(a, 0, len), len); postMessage([n, a], [a]);
} catch (x) { open.delete(id); if (n) postMessage([n, null]); } }`;
let W = null, count = 0, idle = 0, flows = 0; const asked = new Map(), opened = new WeakSet();      // (opened: what's been given back, to be let go of when it's finished with. flows: how many are being opened a bit at a time)
const letGo = () => { if (W) W.terminate(); W = null; for (const [, no] of asked.values()) no(); asked.clear(); }, idler = () => { clearTimeout(idle); if (!asked.size && !flows) idle = setTimeout(letGo, 3000); };
const worker = () => { if (W) return W; const u = URL.createObjectURL(new Blob([WORK], { type: 'text/javascript' })); W = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 5000); W.onerror = letGo; W.onmessage = (e) => { const [n, a] = e.data, q = asked.get(n); asked.delete(n); idler(); if (q) a ? q[0](a) : q[1](); }; return W; };
const ask = (m, give = []) => new Promise((done, no) => { clearTimeout(idle); const w = worker(), n = ++count, late = setTimeout(() => asked.has(n) && letGo(), 8000); asked.set(n, [(a) => { clearTimeout(late); done(a); }, () => { clearTimeout(late); no(new Error('the worker')); }]); w.postMessage([n, ...m], give); });
// FINISHED WITH: once every picture in it's on the chip, the bytes unzip() gave are let go of there and then. Left for the browser to notice, thirty megabytes here and twenty there add up till it has to stop
// and clear up (a thirtieth of a second, whatever you're in the middle of). Nothing that was in it can be read afterwards, so only for what nobody'll want again
//   (sharper() does it itself, when all but the list at the front of what unzip() gave has gone to the chip)
const sent = new WeakMap(); const allSent = (hi) => { const b = hi[0].data.buffer; if (!b || !b.byteLength || !opened.has(b)) return; let n = sent.get(b) || 0; for (const m of hi) n += m.data.byteLength; sent.set(b, n); if (b.byteLength - n < 65536 && !keeping()) spent(b); };
export const spent = (b) => { try { const a = b && (b.buffer || b); if (a && a.byteLength && a.transfer) a.transfer(0); } catch (e) {} };
export async function unzip(blob) { try { const a = await ask([blob]); opened.add(a); return a; } catch (e) { return here(blob); } }
export async function bits(blob) {
  const id = ++count; let told = null, buf = null, own = null, over = false; flows++;      // (told: the worker that's been given the file. own: it's being done here, as there isn't one or it's gone wrong twice)
  const take = async (at, len) => { if (over) throw new Error('finished with');
    for (let go = 0; go < 2 && !own; go++) try { const w = worker(), b = told === w ? null : blob, had = buf && buf.byteLength >= len ? buf : null; told = w; buf = null; buf = await ask([b, id, at, len, had], had ? [had] : []); return new Uint8Array(buf, 0, len); } catch (e) { told = null; }
    if (!own || at < own.at) own = start(blob); if (at > own.at) await fill(own, null, at - own.at); if (!buf || buf.byteLength < len) buf = new ArrayBuffer(len); return fill(own, new Uint8Array(buf, 0, len), len); };
  const end = () => { if (over) return; over = true; buf = null; flows--; if (W && told === W) W.postMessage([0, null, id]); if (own) own.r.cancel().catch(() => {}); idler(); };
  try { const h = await take(0, 4), n = new DataView(h.buffer, h.byteOffset, 4).getUint32(0, true), list = JSON.parse(new TextDecoder().decode(await take(4, n))); return { list, get: (o, l) => take(4 + n + o, l), end }; } catch (e) { end(); throw e; }
}
