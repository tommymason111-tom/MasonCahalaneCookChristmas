await sim(1);
await ev(async () => { for (let k = 0; k < 400; k++) { XM.sim(1 / 30); await new Promise(r => setTimeout(r, 6)); } });
await ev(() => { for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const [id, kind, sd, prop] = (process.env.JOB || 'lisa:sip:R:mug').split(':');
console.log('TR', await ev(([id, kind, sd, prop]) => { const T = XM.THREE, p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
  const c = XM.cast.find(x => x.id === id); const was = c.seated; if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z, 0); for (let i = 0; i < (was ? 80 : 20); i++) XM.sim(1 / 30); c.state = 'idle';
  L.habits.start(c, kind); const N = Math.round(c.habit.dur * 30), r = c.rag, m = c.props[prop], nm = 'lArm' + sd, rows = [];
  for (let f = 0; f < N; f++) { XM.sim(1 / 30); if (f % 6) continue; if (!c.habit) { rows.push(f + ' ended'); break; }
    const sdf = m.userData.sdf, G = m.userData.npcGrip, F = G && G.fits && G.fits[nm], hp = r.handPose[nm]; let ins = 0, mn = 1e9;
    if (sdf && m.visible) { r.group.updateMatrixWorld(true); m.updateMatrixWorld(true); const inv = new T.Matrix4().copy(m.matrixWorld).invert(), M = r.mesh, si = M.geometry.attributes.skinIndex, B = r.defs.length, E = r.extraBones, v = new T.Vector3();
      for (let i = 0; i < si.count; i++) { const e = E[si.getX(i) - B]; if (!e || e.name !== nm) continue; M.getVertexPosition(i, v); v.applyMatrix4(M.matrixWorld).applyMatrix4(inv); const d = sdf(v.x, v.y, v.z); if (d < mn) mn = d; if (d < -0.003) ins++; } }
    rows.push((f / N).toFixed(2) + ' vis ' + m.visible + ' hp ' + hp.curl.toFixed(2) + '/' + hp.mid.toFixed(2) + ' fit ' + (F ? F.curl.toFixed(2) : '-') + ' heldF ' + (r.frameNo - (hp.heldF || -99)) + ' in>3mm ' + ins + ' min ' + (mn * 1000).toFixed(1) + ' tilt ' + (c.habit.tilt || 0).toFixed(2) + ' mugUp ' + new T.Vector3(0, 1, 0).applyQuaternion(m.quaternion).toArray().map(x => x.toFixed(2)) + ' toHead ' + (() => { const hp = new T.Vector3(); c.headPos(hp); return hp.sub(m.position).normalize().toArray().map(x => x.toFixed(2)); })()); }
  return rows.join('\n'); }, [id, kind, sd, prop]));
