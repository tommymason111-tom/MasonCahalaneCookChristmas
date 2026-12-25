await sim(1);
await ev(async () => { for (let k = 0; k < 400; k++) { XM.sim(1 / 30); await new Promise(r => setTimeout(r, 6)); } });
await ev(() => { for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const JOBS = (process.env.JOBS || 'lisa:sip:0.25:R:mug,paul:tinker:0.45:L:gadget').split(',');
for (const job of JOBS) { const [id, kind, at, sd, prop] = job.split(':');
  console.log('RT', await ev(([id, kind, at, sd, prop]) => { const T = XM.THREE, p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
    const c = XM.cast.find(x => x.id === id); const was = c.seated; if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z, 0); for (let i = 0; i < (was ? 80 : 20); i++) XM.sim(1 / 30); c.state = 'idle';
    L.habits.start(c, kind); const N = Math.round(c.habit.dur * +at * 30); for (let i = 0; i < N; i++) XM.sim(1 / 30);
    const r = c.rag, m = c.props[prop], sdf = m.userData.sdf; if (!sdf) return id + ' no sdf';
    r.group.updateMatrixWorld(true); m.updateMatrixWorld(true); const inv = new T.Matrix4().copy(m.matrixWorld).invert(), M = r.mesh, g = M.geometry, si = g.attributes.skinIndex, B = r.defs.length, E = r.extraBones, nm = 'lArm' + sd;
    const v = new T.Vector3(), out = {}; let deep = 0, n = 0;
    for (let i = 0; i < si.count; i++) { const e = E[si.getX(i) - B]; if (!e || e.name !== nm) continue; M.getVertexPosition(i, v); v.applyMatrix4(M.matrixWorld).applyMatrix4(inv); const d = sdf(v.x, v.y, v.z); const key = e.kind + (e.seg || 0);
      out[key] = out[key] || { min: 1e9, inside: 0, n: 0 }; out[key].n++; if (d < out[key].min) out[key].min = d; if (d < -0.002) out[key].inside++; if (v.y > 0.035 && Math.hypot(v.x, v.z) < 0.042) { out[key].over = (out[key].over || 0) + 1; out[key].topY = Math.max(out[key].topY || -1, v.y); } }
    return id + ' ' + prop + ' ' + Object.entries(out).map(([k, o]) => k + ': min ' + (o.min * 1000).toFixed(1) + 'mm, inside>2mm ' + o.inside + '/' + o.n).join(' | ') + ' | mug pos local Y-axis ' + new T.Vector3(0, 1, 0).applyQuaternion(m.quaternion).toArray().map(x => x.toFixed(2)); }, [id, kind, at, sd, prop])); }
