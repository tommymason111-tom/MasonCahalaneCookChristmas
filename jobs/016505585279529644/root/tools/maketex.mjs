// READY-MADE PICTURES FOR PHONES AND HEADSETS (assets/family/astc/): run this whenever a model in assets/family/ changes.
//   node tools/maketex.mjs [id ...]        (DIR=assets/dream BLOCK=6 NRM=1024 PICQ=82: the dream's people)
//         (needs: pip install astc-encoder-py pillow numpy ; npm i meshoptimizer@0.22.0, or MESHOPT=<its folder>)
// A model's pictures are WebP inside its GLB: small to download, but unpacked they're 4096 x 3072 dots at 4 bytes each, twice
// a person, on the page and again on the graphics chip: over a gigabyte for the family, and an iPhone closes the page. ASTC is
// a picture format that phones' and headsets' graphics chips read as it is, never unpacked: the same 4096 picture in an
// eighth of the room. For each person this writes:
//   astc/<id>.glb   the shape on its own (the same points, no pictures)
//   astc/<id>.lo.tex  gzip: [length of the list, 4 bytes][the list, JSON][the data]: the colour picture and the surface detail
//                   (ASTC, every mip level up to 1024) and a small WebP for the engine to read colours from while skinning
//   astc/<id>.hi.tex  the same: the big levels (4096 and 2048), which follow a moment later (js/famtex.js)
// The parts of a picture no triangle uses are blanked in its big levels (they're only filling), which halves the download.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { execFileSync } from 'child_process'; import { pathToFileURL, fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), dir = path.join(here, '..', process.env.DIR || 'assets/family'), out = path.join(dir, 'astc');
const { MeshoptDecoder } = await import(process.env.MESHOPT ? pathToFileURL(path.join(process.env.MESHOPT, 'meshopt_decoder.module.js')).href : 'meshoptimizer'); await MeshoptDecoder.ready;
fs.mkdirSync(out, { recursive: true });
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith('.glb')).map(f => f.slice(0, -4)).sort();
for (const id of ids) {
  const b = fs.readFileSync(path.join(dir, id + '.glb')), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(20 + n + 8);
  const src = (t) => { const T = j.textures[t.index]; const w = T.extensions && T.extensions.EXT_texture_webp; return w ? w.source : T.source; };
  const m = j.materials[0], cSrc = src(m.pbrMetallicRoughness.baseColorTexture), nSrc = src(m.normalTexture);
  const cut = (v) => bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength), img = (i) => cut(j.bufferViews[j.images[i].bufferView]);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mt-'));
  fs.writeFileSync(tmp + '/c.webp', img(cSrc)); fs.writeFileSync(tmp + '/n.webp', img(nSrc));
  // where the triangles are on the picture (their corners, for maketex.py to draw)
  const view = (i) => { const v = j.bufferViews[i], e = v.extensions && v.extensions.EXT_meshopt_compression; if (!e) return { d: cut(v), st: v.byteStride }; const o = new Uint8Array(e.count * e.byteStride); MeshoptDecoder.decodeGltfBuffer(o, e.count, e.byteStride, cut(e), e.mode, e.filter); return { d: o, st: e.byteStride }; };
  const read = (i, c, get, sz) => { const a = j.accessors[i], v = view(a.bufferView), dv = new DataView(v.d.buffer, v.d.byteOffset, v.d.byteLength), st = v.st || c * sz, r = new Float32Array(a.count * c); for (let k = 0; k < a.count; k++) for (let q = 0; q < c; q++) r[k * c + q] = dv[get]((a.byteOffset || 0) + k * st + q * sz, true); return r; };
  const p = j.meshes[0].primitives[0], UA = j.accessors[p.attributes.TEXCOORD_0], IA = j.accessors[p.indices]; if (UA.componentType !== 5126) throw new Error(id + ': the texture places must be floats (gltfpack -vtf)');
  const U = read(p.attributes.TEXCOORD_0, 2, 'getFloat32', 4), I = read(p.indices, 1, IA.componentType === 5125 ? 'getUint32' : 'getUint16', IA.componentType === 5125 ? 4 : 2), T = new Float32Array(I.length * 2);
  for (let k = 0; k < I.length; k++) { T[k * 2] = U[I[k] * 2]; T[k * 2 + 1] = U[I[k] * 2 + 1]; } fs.writeFileSync(tmp + '/tris.f32', Buffer.from(T.buffer));
  execFileSync(process.env.PYTHON || 'python3', [path.join(here, 'maketex.py'), tmp, path.join(out, id), process.env.BLOCK || '5'], { stdio: 'inherit' });
  // the shape on its own
  const imgs = new Set(j.images.map(i => i.bufferView)), keep = [], map = new Map(); let at = 0; const parts = [];
  j.bufferViews.forEach((v, i) => { if (imgs.has(i)) return; const e = v.extensions && v.extensions.EXT_meshopt_compression, w = JSON.parse(JSON.stringify(v)), d = cut(e || v); const pad = Buffer.alloc((4 - d.length % 4) % 4); (e ? w.extensions.EXT_meshopt_compression : w).byteOffset = at; parts.push(d, pad); at += d.length + pad.length; map.set(i, keep.length); keep.push(w); });
  j.bufferViews = keep; for (const a of j.accessors) if (a.bufferView != null) a.bufferView = map.get(a.bufferView);
  delete j.images; delete j.textures; delete j.samplers; for (const mt of j.materials) { delete mt.normalTexture; delete mt.pbrMetallicRoughness.baseColorTexture; }
  for (const k of ['extensionsUsed', 'extensionsRequired']) j[k] = j[k].filter(x => x !== 'EXT_texture_webp'); j.buffers[0].byteLength = at;
  let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]); const h = (l, t) => { const x = Buffer.alloc(8); x.writeUInt32LE(l, 0); x.writeUInt32LE(t, 4); return x; }, head = Buffer.alloc(12); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + at, 8);
  fs.writeFileSync(path.join(out, id + '.glb'), Buffer.concat([head, h(js.length, 0x4e4f534a), js, h(at, 0x004e4942), ...parts])); fs.rmSync(tmp, { recursive: true });
}
