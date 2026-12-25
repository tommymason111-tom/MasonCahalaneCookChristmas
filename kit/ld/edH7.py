exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
import re
# ---- the test says what kind of thing was sent
p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/mt/t_hallway.js'; s=open(p).read()
s=re.sub(r"on\('texSubImage2D', \(n, a\) => \{ (.*?)from\(b, 'picture'\);",lambda m:"on('texSubImage2D', (n, a) => { "+m.group(1)+"{ const s = a[a.length - 1]; from(b, 'picture ' + (s && s.constructor ? s.constructor.name : '?') + (b > 9e5 ? ' ' + (s.width || a[4]) + 'x' + (s.height || a[5]) : '')); }",s,1,re.S)
s=re.sub(r"on\('compressedTexSubImage2D', \(n, a\) => \{ (.*?)from\(b, 'picture'\);",lambda m:"on('compressedTexSubImage2D', (n, a) => { "+m.group(1)+"from(b, 'picture packed' + (b > 9e5 ? ' ' + a[4] + 'x' + a[5] : ''));",s,1,re.S)
open(p,'w').write(s)
# ---- sharper: a block of layers; and packed pictures in strips where this device has shown it takes them
reps('js/sharper.js',[
("const WHOLE = 'xm_whole'; let whole = false; try { whole = localStorage.getItem(WHOLE) === '1'; } catch (e) {}      // (this device doesn't take strips: found out once, remembered)",
 "const WHOLE = 'xm_whole', TAKES = 'xm_strips'; let whole = false, takes = false; try { whole = localStorage.getItem(WHOLE) === '1'; takes = localStorage.getItem(TAKES) === '1'; } catch (e) {}      // (this device doesn't take strips, or it does: found out once, remembered)"),
("how[strips ? 'strips' : 'whole']++;","how[strips ? 'strips' : 'whole']++; if (strips && !takes) { takes = true; try { localStorage.setItem(TAKES, '1'); } catch (e) {} }"),
("// THE SAME FOR AN UNPACKED PICTURE FROM A FILE","""// THE SAME FOR A PICTURE THAT'S PACKED FOR THE CHIP (ASTC), and never been on it: a few rows of blocks at a time, but only on a device that's shown it puts them together right (sharper(), above:
// xm_strips). Anywhere else, a level a rest. Says false if it isn't one, or it's small
export async function packedInStrips(renderer, t, pace) {
  if (!t.isCompressedTexture || t.isCompressedArrayTexture || t.isCubeTexture || t.format === THREE.RGBAFormat || !t.mipmaps || !t.mipmaps.length || !t.mipmaps[0].data || !t.source.dataReady || !t.version) return false; const P = renderer.properties, gl = renderer.getContext(), st = renderer.state, L = t.mipmaps, big = L[0].data.byteLength;
  const at4 = /ASTC_(\\d+)x(\\d+)/.exec(Object.keys(THREE).find(k => k.startsWith('RGBA_ASTC_') && THREE[k] === t.format) || ''); if (!at4 || big < Math.min(1.5e6, piece(1e9)) || P.get(t).__webglTexture) return false;
  const v = t.version, after = t.onUpdate; t.onUpdate = null; t.source.dataReady = false; try { renderer.initTexture(t); } finally { t.source.dataReady = true; t.onUpdate = after; } const at = P.get(t).__webglTexture, mine = () => P.get(t).__webglTexture === at && t.version === v; if (!at) return false;
  const bw = +at4[1], bh = +at4[2], ext = gl.getExtension('WEBGL_compressed_texture_astc'), fmt = ext[`COMPRESSED_${t.colorSpace === THREE.SRGBColorSpace ? 'SRGB8_ALPHA8' : 'RGBA'}_ASTC_${bw}x${bh}_KHR`]; let first = true;
  for (let k = L.length - 1; k >= 0; k--) { const m = L[k], row = Math.ceil(m.width / bw) * 16, rows = Math.ceil(m.height / bh); for (let y = 0, each = 0; y < rows; y += each) { each = takes ? Math.max(1, Math.floor(piece(1048576) / row)) : rows; if (!first && row * Math.min(each, rows) > 60000) await pace(); first = false; if (!mine()) return true; const to = Math.min(rows, y + each);
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D, at); gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, y * bh, m.width, Math.min(m.height, to * bh) - y * bh, fmt, y || to < rows ? m.data.subarray(y * row, to * row) : m.data); } }
  if (after && t.onUpdate === after) after(t); return true;
}
// A BLOCK OF LAYERS (the light in the air: lightvol.js), a few layers at a time
export async function layersIn(renderer, t, pace) {
  const i = t.image, gl = renderer.getContext(), st = renderer.state, P = renderer.properties; if (!t.isData3DTexture || !pace || !i.data || i.data.byteLength < Math.min(1.5e6, piece(1e9)) || P.get(t).__webglTexture) { renderer.initTexture(t); return; }
  const v = t.version, one = i.width * i.height * 4; t.source.dataReady = false; try { renderer.initTexture(t); } finally { t.source.dataReady = true; } const at = P.get(t).__webglTexture;
  for (let z = 0, n = 0; z < i.depth; z += n) { if (z) await pace(); if (P.get(t).__webglTexture !== at || t.version !== v) return; n = Math.min(i.depth - z, Math.max(1, Math.floor(piece(1048576) / one)));
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_3D, at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, z, i.width, i.height, n, gl.RGBA, gl.UNSIGNED_BYTE, i.data.subarray(z * one, (z + n) * one)); }
}

// THE SAME FOR AN UNPACKED PICTURE FROM A FILE"""),
])
reps('js/lightvol.js',[
("pic.userData.keep = true; S.r.initTexture(pic); d.pic.close && d.pic.close(); if (step) await step(); const vol = block(d); S.r.initTexture(vol); vol.image.data = null;",
 "pic.userData.keep = true; if (!step || !await picInStrips(S.r, pic, step, () => 2)) S.r.initTexture(pic); d.pic.close && d.pic.close(); if (step) await step(); const vol = block(d); await layersIn(S.r, vol, step); vol.image.data = null;"),
])
reps('js/xmas/main.js',[
("if (!hid() && !W.early || !await inStrips(renderer, t, yieldF)) renderer.initTexture(t);","if (!hid() && !W.early || !(await inStrips(renderer, t, yieldF) || await picInStrips(renderer, t, yieldF, () => 2) || await packedInStrips(renderer, t, yieldF))) renderer.initTexture(t);"),
])
