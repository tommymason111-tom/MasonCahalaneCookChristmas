// rig sheets: exploded parts, bind/stress poses, joint close-ups, stretch numbers. env IDS, TAG
const IDS = (process.env.IDS || 'joan').split(','), TAG = process.env.TAG || 'R';
for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)), IDS); if (ok) break; }
const fs = require('fs');
for (const id of IDS) {
  const d = await ev((id) => { const c = XM.cast.find(c => c.id === id), r = c.rag, geo = r.qlod ? r.qlod.levels[0].geo : r.mesh.geometry, T = XM.THREE;
    const pos = geo.attributes.position, uv = geo.attributes.uv, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, idx = geo.index.array;
    const map = r.mesh.material.map, N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.drawImage(map.image, 0, 0, N, N); const px = g.getImageData(0, 0, N, N).data;
    const col = (i) => { let u = uv.getX(i) % 1, w = uv.getY(i) % 1; if (u < 0) u++; if (w < 0) w++; const o = (Math.min(N - 1, Math.floor((map.flipY ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4; return [px[o], px[o + 1], px[o + 2]]; };
    const out = {};
    for (const n of ['lArmL', 'lArmR']) { const ax = r.handAxes[n], hb = r.handBone[n], B = r.defs.length, E = r.extraBones;
      const isH = (b) => { const e = E[b - B]; return e && e.name === n && (e.kind === 'hand' || e.kind === 'fingers' || e.kind === 'middle'); };
      const V = [], map2 = new Map(); for (let i = 0; i < pos.count; i++) { let w = 0; for (let j = 0; j < 4; j++) if (isH(si.getComponent(i, j))) w += sw.getComponent(i, j); if (w < 0.5) continue;
        const v = new T.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(ax.knuckle); map2.set(i, V.length); V.push([+(v.dot(ax.along) * 1000).toFixed(1), +(v.dot(ax.width) * 1000).toFixed(1), +(v.dot(ax.palm) * 1000).toFixed(1), ...col(i)]); }
      const F = []; for (let f = 0; f < idx.length; f += 3) { const a = map2.get(idx[f]), b = map2.get(idx[f + 1]), c = map2.get(idx[f + 2]); if (a != null && b != null && c != null) F.push(a, b, c); }
      out[n] = { V, F, wrist: ax.wrist.clone().sub(ax.knuckle).dot(ax.along) * 1000, j2: ax.joint2.clone().sub(ax.knuckle).dot(ax.along) * 1000 }; }
    return out; }, id);
  fs.writeFileSync(process.env.OUT + '/hd_' + id + '.json', JSON.stringify(d)); console.log('DUMP', id, d.lArmL.V.length, d.lArmL.F.length / 3);
}
