const IDS = ['paul', 'michael', 'joan', 'lisa'];
for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)), IDS); if (ok) break; }
const o = await ev((IDS) => { const T = XM.THREE, out = {}; for (const id of IDS) { const r = XM.cast.find(c => c.id === id).rag, g = r.mesh.geometry, P = g.attributes.position, si = g.attributes.skinIndex, ax = r.handAxes.lArmL, FR = r.fingerRig.lArmL, N = r.rig.spec.names;
  const v = new T.Vector3(); const rows = [[], [], []];
  for (let i = 0; i < P.count; i++) { if (!/^(index|middle|ring|pinky)L/.test(N[si.getX(i)] || '')) continue; v.set(P.getX(i), P.getY(i), P.getZ(i)).sub(ax.knuckle); const t = v.dot(ax.along) / FR.fl, u = v.dot(ax.width);
    const row = t < 0.3 ? 0 : t < 0.65 ? 1 : 2; const b = Math.round((u - FR.uMin) / 0.005); rows[row][b] = (rows[row][b] || 0) + 1; }
  out[id] = rows.map(rw => Array.from({ length: 37 }, (_, b) => rw[b] ? (rw[b] > 9 ? '#' : rw[b]) : '.').join('')); } return out; }, IDS);
for (const id in o) console.log('U', id.padEnd(8), o[id].join(' | '));
