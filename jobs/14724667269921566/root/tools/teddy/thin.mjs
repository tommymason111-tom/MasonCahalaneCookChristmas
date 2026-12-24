// (called by pack.py) lighter copies of him for headsets and phones, and for further off: fewer triangles, the very same points
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const W = process.argv[2], M = process.env.MESHOPT, { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(M, 'meshopt_simplifier.module.js')).href), { MeshoptEncoder: E } = await import(pathToFileURL(path.join(M, 'meshopt_encoder.module.js')).href); await S.ready; await E.ready; S.useExperimentalFeatures = true;
const rd = (f, T) => { const b = fs.readFileSync(W + '/' + f); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const P = rd('p.f32', Float32Array), A = rd('a.f32', Float32Array), I = rd('i.u32', Uint32Array), K = rd('k.u8', Uint8Array), TO = rd('tooth.u8', Uint8Array), PT = rd('part.u8', Uint8Array), n = P.length / 3;
const lod = (idx, target, lock, err) => S.simplifyWithAttributes(idx, P, 3, A, 6, [0.45, 0.45, 0.45, 0.5, 0.5, 0.2], lock, target * 3, err, []);
const order = (idx) => { const o = Uint32Array.from(idx); return o; };
const lock1 = Uint8Array.from(K), free = new Uint8Array(n);
const one = lod(I, 20000, lock1, 0.02); console.log('headset', one[0].length / 3, 'out by', one[1]);
// far off: no teeth, no inside to his mouth worth keeping
const outside = Uint32Array.from(Array.from({ length: I.length / 3 }, (_, t) => t).filter(t => !TO[t]).flatMap(t => [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]]));
const two = lod(outside, 5000, free, 0.06); console.log('far', two[0].length / 3, 'out by', two[1]);
[I, one[0], two[0]].forEach((x, k) => fs.writeFileSync(`${W}/lod${k}.u32`, Buffer.from(order(x).buffer)));
