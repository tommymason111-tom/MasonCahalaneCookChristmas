// a model's colour picture out of its file, and back in with nothing else touched (the shape, and the surface picture, stay byte for byte)
//   node pic.mjs out model.glb folder          writes col.webp and tris.f32 (each triangle's three corners on the picture) and pos.f32 (where they are on the model, in shares of its height)
//   node pic.mjs in model.glb new.webp out.glb
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [way, inp, a, b] = process.argv.slice(2), d = fs.readFileSync(inp), n = d.readUInt32LE(12), j = JSON.parse(d.subarray(20, 20 + n)), bin = d.subarray(28 + n), k = j.images[j.textures[j.materials[0].pbrMetallicRoughness.baseColorTexture.index].extensions.EXT_texture_webp.source].bufferView, V = j.bufferViews;
if (way === 'out') {
  const { MeshoptDecoder: M } = await import(pathToFileURL(path.join(process.env.MESHOPT, 'meshopt_decoder.module.js')).href); await M.ready;
  const view = (i) => { const e = V[i].extensions.EXT_meshopt_compression, o = new Uint8Array(e.count * e.byteStride); M.decodeGltfBuffer(o, e.count, e.byteStride, bin.subarray(e.byteOffset, e.byteOffset + e.byteLength), e.mode, e.filter); return [new DataView(o.buffer), e.byteStride]; };
  const p = j.meshes[0].primitives[0], A = j.accessors, [U, us] = view(A[p.attributes.TEXCOORD_0].bufferView), [P, ps] = view(A[p.attributes.POSITION].bufferView), [I, is] = view(A[p.indices].bufferView), N = A[p.indices].count, T = new Float32Array(N * 2), Q = new Float32Array(N * 3), mx = A[p.attributes.POSITION].max;
  for (let i = 0; i < N; i++) { const v = is === 2 ? I.getUint16(i * 2, true) : I.getUint32(i * 4, true); T[i * 2] = U.getFloat32(v * us, true); T[i * 2 + 1] = U.getFloat32(v * us + 4, true); for (let q = 0; q < 3; q++) Q[i * 3 + q] = (P.getUint16(v * ps + q * 2, true) - (q === 1 ? 0 : mx[q] / 2)) / mx[1]; }
  fs.mkdirSync(a, { recursive: true }); fs.writeFileSync(a + '/col.webp', bin.subarray(V[k].byteOffset || 0, (V[k].byteOffset || 0) + V[k].byteLength)); fs.writeFileSync(a + '/tris.f32', Buffer.from(T.buffer)); fs.writeFileSync(a + '/pos.f32', Buffer.from(Q.buffer));
} else {
  const w = fs.readFileSync(a), at = V[k].byteOffset || 0, end = at + V[k].byteLength, pad = (x) => (x + 3) & ~3, old = pad(end), by = pad(at + w.length) - old, nb = Buffer.concat([bin.subarray(0, at), w, Buffer.alloc(pad(at + w.length) - at - w.length), bin.subarray(old)]);
  for (const v of V) { const e = v.extensions && v.extensions.EXT_meshopt_compression; for (const o of [e, e ? null : v]) if (o && (o.byteOffset || 0) > at) o.byteOffset += by; } V[k].byteLength = w.length; j.buffers[0].byteLength += by;
  let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]); const h = Buffer.alloc(20), h2 = Buffer.alloc(8); h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + nb.length, 8); h.writeUInt32LE(js.length, 12); h.writeUInt32LE(0x4e4f534a, 16); h2.writeUInt32LE(nb.length, 0); h2.writeUInt32LE(0x004e4942, 4); fs.writeFileSync(b, Buffer.concat([h, js, h2, nb]));
}
