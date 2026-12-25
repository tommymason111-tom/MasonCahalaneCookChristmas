for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const ok = await ev(() => (XM.cast || []).some(c => c.id === 'michael' && c.rag.modelLoaded)); if (ok) break; }
const o = await ev(() => { const T = XM.THREE, r = XM.cast.find(c => c.id === 'michael').rag, R = r.rig, N = R.spec.names;
  const hp = r.handPose.lArmL; hp.q.setFromAxisAngle(new T.Vector3(1, 0, 0), 1.5); r.sync();
  const i = (nm) => N.indexOf(nm), ang = (a, b) => (2 * Math.acos(Math.min(1, Math.abs(R.Q[a].dot(R.Q[b]))))).toFixed(2);
  const d = r.parts.lArmL.def, ax = r.handAxes.lArmL;
  const out = { axis: d.b.clone().sub(d.a).normalize().toArray().map(v => v.toFixed(2)), wrist: ax.wrist.toArray().map(v => v.toFixed(3)), a: d.a.toArray().map(v => v.toFixed(3)), b: d.b.toArray().map(v => v.toFixed(3)),
    hand_wristRoll: ang(i('handL'), i('wristRollL')), lArm_wristRoll: ang(i('lArmL'), i('wristRollL')), tw1: ang(i('lArmL'), i('forearmTwistL1')) };
  const g = r.mesh.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, cnt = {};
  for (let v = 0; v < P.count; v++) { const dx = P.getX(v) - ax.wrist.x, dy = P.getY(v) - ax.wrist.y, dz = P.getZ(v) - ax.wrist.z; if (dx * dx + dy * dy + dz * dz > 0.04 * 0.04) continue;
    const k = [0, 1, 2, 3].filter(j => sw.getComponent(v, j) > 0.05).map(j => N[si.getComponent(v, j)] + ':' + sw.getComponent(v, j).toFixed(1)).join(','); cnt[k] = (cnt[k] || 0) + 1; }
  out.near = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 14); return out; });
console.log('DBG', JSON.stringify(o));
