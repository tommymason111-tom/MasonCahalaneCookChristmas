const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa2/';
const IDS = ['sophie'];
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
const out = await ev((id) => { const c = QA.solo(id, 0, 0, 0); const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
    for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } for (let i = 0; i < 70; i++) { const pr = XM.player.rig.position; pr.x = c.rag.root.x + 2; pr.z = c.rag.root.z; XM.sim(1 / 30); }
  XM.scene.updateMatrixWorld(true);
  const r = c.rag, m = r.mesh, g = m.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig.spec.names, rg = r.rig, inv = new XM.THREE.Matrix4().copy(r.group.matrixWorld).invert();
  // skinned (local to group)
  m.skeleton.update(); const bones = m.skeleton.bones, res = [];
  const v = new XM.THREE.Vector3(), o = new XM.THREE.Vector3(), tmp = new XM.THREE.Vector3();
  const cnt = {}; for (let i = 0; i < P.count; i += 3) {
    v.fromBufferAttribute(P, i); o.set(0, 0, 0);
    const BM = m.skeleton.boneMatrices; for (let j = 0; j < 4; j++) { const b = SI.getComponent(i, j), w = SW.getComponent(i, j); if (!w) continue; tmp.copy(v).applyMatrix4(m.bindMatrix).applyMatrix4(new XM.THREE.Matrix4().fromArray(BM, b * 16)).applyMatrix4(m.bindMatrixInverse); o.addScaledVector(tmp, w); } o.applyMatrix4(m.matrixWorld);
    if (!(o.y < 1.05 && o.y > 0.8 && o.z < -1.0 && o.z > -1.35 && o.x < 4.8 && o.x > 4.6)) continue; const key = N[SI.getComponent(i, 0)].replace(/\d+$/, ""); cnt[key] = (cnt[key] || 0) + 1; if (res.length > 25 || Math.random() < 0.9 || /shin|foot|ankle/.test(key)) continue;
    res.push([v.toArray().map(x => +x.toFixed(3)), o.toArray().map(x => +x.toFixed(3)), [0, 1, 2, 3].map(j => N[SI.getComponent(i, j)] + ':' + SW.getComponent(i, j).toFixed(2)).join(' ')]); }
  const C = rg.cloth, H = rg.spec.hem, ch = []; for (const k of [8, 9, 10]) for (let j = 0; j <= 4; j++) { const mm = k * 5 + j; ch.push(['skirt' + k + '_' + j, [H.p[mm * 3], H.p[mm * 3 + 1], H.p[mm * 3 + 2]].map(x => +x.toFixed(3)), [C.x[mm * 3], C.x[mm * 3 + 1], C.x[mm * 3 + 2]].map(x => +x.toFixed(3)), [C.t[mm * 3], C.t[mm * 3 + 1], C.t[mm * 3 + 2]].map(x => +x.toFixed(3))]); }
  return { cnt, root: [r.root.x, r.root.z, r.yaw], res, ch, rigP: bones.length, nC: rg.spec.nCoarse };
}, 'sophie');
console.log(JSON.stringify(out.cnt)); console.log(JSON.stringify(out.root, null, 0)); for (const x of out.res) console.log(JSON.stringify(x)); for (const x of out.ch) console.log(JSON.stringify(x));
