const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa2/';
const IDS = (process.env.IDS || 'sophie').split(','), TAG = process.env.TAG || 'CU', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
for (const id of IDS) {
  await ev((id) => { const c = QA.solo(id, 0, 0, 0); const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
    for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } for (let i = 0; i < 70; i++) { const pr = XM.player.rig.position; pr.x = c.rag.root.x + 2; pr.z = c.rag.root.z; XM.sim(1 / 30); } }, id);
  if (process.env.BV) {
  await ev((id) => { const r = QA.C(id).rag, m = r.mesh, g = m.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig.spec.names, n = SI.count, col = new Float32Array(n * 3);
    const cl = (nm) => nm === 'skirt' ? [1, 0.55, 0] : /^skirt/.test(nm) ? [1, 0.2, 0.2] : /lLeg|shin|knee|patella|ankleRoll/i.test(nm) ? [0.2, 0.9, 0.2] : /uLeg|thigh/i.test(nm) ? [0.2, 0.4, 1] : /pelvis|hip/i.test(nm) ? [1, 0.95, 0.3] : [0.7, 0.7, 0.7];
    for (let i = 0; i < n; i++) { const c = [0, 0, 0]; for (let j = 0; j < 4; j++) { const w = SW.getComponent(i, j); if (!w) continue; const q = cl(N[SI.getComponent(i, j)] || ''); for (let t = 0; t < 3; t++) c[t] += w * q[t]; } col.set(c, i * 3); }
    g.setAttribute('color', new XM.THREE.BufferAttribute(col, 3)); QA.__mat = m.material; m.material = new XM.THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }); }, id);
  }
  if (process.env.DIST) console.log('DIST', await ev((id) => { const r = QA.C(id).rag, m = r.mesh, R = r.rig, H = R.spec.hem, C = R.cloth, J1 = H.J + 1, T = XM.THREE, v = new T.Vector3(), out = [];
    const capd = (p) => H.caps.map((c, ci) => { const A = C.cap[ci][0], B = C.cap[ci][1], ab = B.clone().sub(A), t = Math.min(1, Math.max(0, p.clone().sub(A).dot(ab) / ab.lengthSq())); return R.spec.names[c.i] + ':' + p.distanceTo(A.clone().addScaledVector(ab, t)).toFixed(3) + '/own' + (c.own || 0).toFixed(3); }).join(' ');
    for (const i of [4657, 4661, 4850, 4845]) { m.getVertexPosition(i, v); out.push('v' + i + ' ' + v.toArray().map(x => x.toFixed(3)) + ' ' + capd(v)); }
    for (const [k, j] of [[9, 2], [9, 3], [8, 2], [8, 3], [10, 2], [10, 3]]) { const q = k * J1 + j, X = new T.Vector3(C.x[q * 3], C.x[q * 3 + 1], C.x[q * 3 + 2]), Tt = new T.Vector3(C.t[q * 3], C.t[q * 3 + 1], C.t[q * 3 + 2]); out.push('c' + k + '_' + j + ' X ' + X.toArray().map(x => x.toFixed(3)) + ' ' + capd(X) + ' | T ' + capd(Tt) + ' sd ' + (C.sd ? C.sd[q].toFixed(2) : '-') + ' d0 ' + (C.d0 ? Array.from(C.d0.slice(q * H.caps.length, q * H.caps.length + H.caps.length)).map(x => x.toFixed(3)) : '-') + ' sit ' + Array.from(C.sit).map(x => x.toFixed(2)) + ' p ' + H.p.slice(q * 3, q * 3 + 3).map(x => x.toFixed(3))); }
    return out.join('\n'); }, id));
  const PROBE = JSON.parse(process.env.PROBE || '[]');
  for (const [nm, part, end, dir, d, pts] of PROBE) {
    console.log('PROBE', nm, await ev(([id, part, end, dir, d, pts]) => { QA.aim(id, dir, QA.joint(id, part, end), d, 30); QA.draw(id, false); const T = XM.THREE, r = QA.C(id).rag, m = r.mesh, g = m.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, P = g.attributes.position, N = r.rig.spec.names;
      const rc = new T.Raycaster(); const out = []; const uv = g.attributes.uv, map = m.material.map, NN = 512; const cv = document.createElement('canvas'); cv.width = cv.height = NN; const c2 = cv.getContext('2d'); c2.drawImage(map.image, 0, 0, NN, NN); const px = c2.getImageData(0, 0, NN, NN).data, flip = map.flipY;
      const lum = (i) => { let u = uv.getX(i) % 1, w = uv.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; const o = (Math.min(NN - 1, Math.floor((flip ? 1 - w : w) * NN)) * NN + Math.min(NN - 1, Math.floor(u * NN))) * 4; return ((0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2]) / 255).toFixed(2); };
      for (const [px, py] of pts) { rc.setFromCamera(new T.Vector2(px * 2 - 1, 1 - py * 2), QA.cam); const hs = rc.intersectObject(m, false); if (!hs.length) { out.push('miss'); continue; } for (const h of hs.slice(0, 3))
        out.push('d' + h.distance.toFixed(3) + ' f' + h.faceIndex + ' ' + [h.face.a, h.face.b, h.face.c].map(v => v + ' L' + lum(v) + '@' + [P.getX(v), P.getY(v), P.getZ(v)].map(x => x.toFixed(3)).join(',') + ' ' + [0, 1, 2, 3].filter(j => SW.getComponent(v, j) > 0.01).map(j => N[SI.getComponent(v, j)] + ':' + SW.getComponent(v, j).toFixed(2)).join(' ')).join(' | ')); }
      return out.join('\n'); }, [id, part, end, dir, d, pts]));
  }
  for (const [nm, part, end, dir, d] of [['kneeL', 'lLegL', 'a', [0.5, 0.3, 0.8], 0.7], ['kneeR', 'lLegR', 'a', [-0.5, 0.3, 0.8], 0.7], ['ankL', 'lLegL', 'b', [0.6, 0.2, 0.8], 0.6], ['ankR', 'lLegR', 'b', [-0.6, 0.2, 0.8], 0.6], ['hipL', 'uLegL', 'a', [1, 0.2, 0.3], 0.7], ['under', 'lLegL', 'a', [0.2, -0.5, 1], 0.9]])
    { await ev(([id, part, end, dir, d]) => { QA.aim(id, dir, QA.joint(id, part, end), d, 30); QA.draw(id, false); }, [id, part, end, dir, d]); await shot(`${OUT}${id}_${nm}`); }
}
