for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const ok = await ev(() => (XM.cast || []).some(c => c.id === 'michael' && c.rag.modelLoaded)); if (ok) break; }
const o = await ev(() => { const T = XM.THREE, r = XM.cast.find(c => c.id === 'michael').rag, R = r.rig, N = R.spec.names, m = r.mesh, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const J = r.parts.uArmL.def.a; const idx = []; const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const dx = P.getX(i) - J.x, dy = P.getY(i) - J.y, dz = P.getZ(i) - J.z; if (dx * dx + dy * dy + dz * dz < 0.1 * 0.1 && P.getY(i) > J.y) idx.push(i); }
  const pos = () => { r.sync(); Object.getPrototypeOf(R).update.call(R, 0); r.group.updateMatrixWorld(true); m.updateMatrixWorld(true); return idx.map(i => m.getVertexPosition(i, new T.Vector3())); };
  R.pose = {}; const a = pos(); R.pose.clavicleL = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), 0.3); const b = pos(); R.pose = {};
  let mx = 0, sum = 0; a.forEach((v, k) => { const d = v.distanceTo(b[k]); sum += d; if (d > mx) mx = d; });
  const cl = N.indexOf('clavicleL'); let wcl = 0; const bones = {}; for (const i of idx) for (let j = 0; j < 4; j++) { const nm = N[si.getComponent(i, j)]; bones[nm] = (bones[nm] || 0) + sw.getComponent(i, j); }
  const clb = R.bones[cl - R.spec.nCoarse]; return { own: R.update === Object.getPrototypeOf(R).update, clq: clb.quaternion.toArray().map(x => x.toFixed(2)).join(','), n: idx.length, max: mx.toFixed(3), mean: (sum / idx.length).toFixed(4), bones: Object.entries(bones).sort((p, q) => q[1] - p[1]).slice(0, 8).map(e => e[0] + ':' + e[1].toFixed(0)).join(' ') }; });
console.log('SH', JSON.stringify(o));
