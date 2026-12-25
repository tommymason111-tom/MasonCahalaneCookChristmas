p='js/xmas/crowd.js'; s=open(p).read()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
R("""throw new Error('no moves: ' + f); const b = await unzip(await r.blob()), n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n + ((4 - (n & 3)) & 3), C = H.bones * 8, A = new Int16Array(H.rows * C), F = new Int16Array(H.rows * 16); await step();""",
"""throw new Error('no moves: ' + f); const b = await unzip(await r.blob()); await step(); const n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); await step(); const o = 4 + n + ((4 - (n & 3)) & 3), C = H.bones * 8, A = new Int16Array(H.rows * C), F = new Int16Array(H.rows * 16);      // (a step as soon as it's come: whatever's waited on has used up this picture's go)""")
R("D[y * C + c] = p; } if (c % 48 === 47) yield; } };","D[y * C + c] = p; } if (c % 3 === 2) yield; } };      // (three columns at a go, a few thousand numbers: 48 was a stutter in a headset)")
R("for (const _ of back(F, 16, o + A.length * 2)) ; H.A = A;","for (const _ of back(F, 16, o + A.length * 2)) await step(); await step(); H.A = A;")
R("""l * W * 8 + o); }
  const small = new Map(); let n = 0; for (const t of L) { const to = t.y * W * 8; for (let i = 0; i < t.A.length; i++) { const x = t.A[i]; let h = small.get(x); if (h === undefined) small.set(x, h = lut(x)); half[to + i] = h; if (++n % 40000 === 0) await step(); } }""",
"""l * W * 8 + o); } await step();
  const small = new Uint16Array(65536); for (const t of L) { const to = t.y * W * 8, A = t.A; for (let a = 0; a < A.length; a += 8192) { for (let i = a, e = Math.min(a + 8192, A.length); i < e; i++) { const x = A[i]; half[to + i] = x ? small[x & 65535] || (small[x & 65535] = lut(x)) : 0; } await step(); } }""")
i=s.index("function keepFew("); j=s.index("\n",i)
s=s[:i]+"""async function keepFew(T, bones, step) { const K = bones.length, P = T.pose = new Float32Array(T.rows * K * 8), F = T.F = new Float32Array(T.rows * 16); for (let k = 0; k < K; k++) for (let y = 0; y < T.rows; y++) P[(y * K + k) * 8 + 3] = P[(y * K + k) * 8 + 7] = 1; await step();
  for (const t of T.packs) { const C = T.W * 8, A = t.A, G = t.F; for (let a = 0; a < t.rows; a += 48) { for (let y = a, e = Math.min(a + 48, t.rows); y < e; y++) { for (let k = 0; k < K; k++) for (let j = 0; j < 8; j++) P[((t.y + y) * K + k) * 8 + j] = A[y * C + bones[k] * 8 + j] / 4096; for (let j = 0; j < 16; j++) F[(t.y + y) * 16 + j] = G[y * 16 + j] / 1024; } await step(); } } T.keep = bones; T.packs = null; }"""+s[j:]
R("await fetchModel('./assets/folk/' + m + '.glb'), cut = regions(G); if (!ok()) return false;","await fetchModel('./assets/folk/' + m + '.glb'); await step(); const cut = regions(G); await step(); if (!ok()) return false;")
R("if (!T.keep) keepFew(T, [","await step(); if (!T.keep) await (T.few || (T.few = keepFew(T, [")
R("c.rag.footBone[n]) ?? 0)]); await step();","c.rag.footBone[n]) ?? 0)], step).catch(e => { T.few = null; throw e; }))); await step();")
open(p,'w').write(s)
p='js/xmas/npc.js'; s=open(p).read()
R("for (let i = 0; i < n; i++) c.set(by[R[i]] || by[0], i * 4); return","for (let i = 0, o = 0; i < n; i++, o += 4) { const q = by[R[i]] || by[0]; c[o] = q[0]; c[o + 1] = q[1]; c[o + 2] = q[2]; c[o + 3] = q[3]; } return")
open(p,'w').write(s)
