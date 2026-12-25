for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const ok = await ev(() => ['paul','michael'].every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded))); if (ok) break; }
const o = await ev(() => { const T = XM.THREE, out = {}; for (const id of ['paul', 'michael']) { const r = XM.cast.find(c => c.id === id).rag, g = r.mesh.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, ax = r.handAxes.lArmL, FR = r.fingerRig.lArmL, N = r.rig.spec.names;
  const hb = N.indexOf('handL'); const H = {}; const v = new T.Vector3();
  for (let i = 0; i < P.count; i++) { if (!/^(hand|meta)L/.test(N[si.getX(i)] || '')) continue; v.set(P.getX(i), P.getY(i), P.getZ(i)).sub(ax.knuckle); const t = v.dot(ax.along), u = v.dot(ax.width), p = v.dot(ax.palm);
    const key = 'u' + Math.round((u - FR.uMax) / 0.01) + ' t' + Math.round(t / 0.01); H[key] = (H[key] || 0) + 1; }
  out[id] = { uMin: FR.uMin.toFixed(3), uMax: FR.uMax.toFixed(3), palmLen: FR.palmLen.toFixed(3), hist: Object.entries(H).sort((a, b) => b[1] - a[1]).slice(0, 40).map(e => e.join(':')).join(' ') }; } return out; });
console.log('TH', JSON.stringify(o));
