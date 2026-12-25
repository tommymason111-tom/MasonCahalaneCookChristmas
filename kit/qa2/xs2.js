const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa2/';
const IDS = (process.env.IDS || 'sophie').split(',');
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
for (const id of IDS) {
  const d = await ev((id) => { const c = XM.cast.find(q => q.id === id), r = c.rag, g = r.mesh.geometry, P = g.attributes.position, UV = g.attributes.uv, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig.spec.names;
    const mat = Array.isArray(r.mesh.material) ? r.mesh.material[0] : r.mesh.material, im = mat.map.image, cv = document.createElement('canvas'), S = 512; cv.width = cv.height = S; const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, S, S); const px = cx.getImageData(0, 0, S, S).data, flip = mat.map.flipY;
    const out = []; for (let i = 0; i < P.count; i++) { let u = UV.getX(i) % 1, w = UV.getY(i) % 1; if (u < 0) u++; if (w < 0) w++; const X = Math.min(S - 1, u * S | 0), Y = Math.min(S - 1, ((flip ? 1 - w : w) * S) | 0), o = (Y * S + X) * 4;
      let b = 0, bw = -1; for (let j = 0; j < 4; j++) if (SW.getComponent(i, j) > bw) { bw = SW.getComponent(i, j); b = SI.getComponent(i, j); }
      out.push([+P.getX(i).toFixed(4), +P.getY(i).toFixed(4), +P.getZ(i).toFixed(4), px[o], px[o + 1], px[o + 2], N[b]]); }
    const D = r.defs.map(d => [d.name, d.a.toArray(), d.b.toArray()]); return { h: r.height, pts: out, defs: D, hem: r.hemRing && { ys: r.hemRing.ys, c: r.hemRing.c }, scale: r.mesh.matrixWorld.elements[0] }; }, id);
  fs.writeFileSync(Q + 'pts_' + id + '.json', JSON.stringify(d));
}
