const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/';
const ID = process.env.ID || 'sophie';
for (let k = 0; k < 300; k++) { await new Promise(r => setTimeout(r, 1000)); const ok = await ev((id) => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded), ID); if (ok) break; }
const d = await ev((id) => { const r = XM.cast.find(c => c.id === id).rag, g = r.mesh.geometry, A = (a) => Array.from(a);
  const cv = document.createElement('canvas'), im = r.mesh.material.map.image; cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0);
  let nm = null; if (r.mesh.material.normalMap) { const c2 = document.createElement('canvas'), i2 = r.mesh.material.normalMap.image; c2.width = i2.width; c2.height = i2.height; c2.getContext('2d').drawImage(i2, 0, 0); nm = c2.toDataURL('image/png'); }
  return { pos: A(g.attributes.position.array), nrm: A(g.attributes.normal.array), uv: A(g.attributes.uv.array), idx: A(g.index.array), si: A(g.attributes.skinIndex.array), sw: A(g.attributes.skinWeight.array),
    names: r.rig.spec.names, defs: r.defs.map(q => ({ name: q.name, a: q.a.toArray(), b: q.b.toArray(), r: q.r })), hem: r.hemRing, pivot: r.dressAxes.pivot.toArray(), height: r.height, flipY: r.mesh.material.map.flipY,
    tex: cv.toDataURL('image/png'), nmap: nm, nmFlip: r.mesh.material.normalMap ? r.mesh.material.normalMap.flipY : null, under: r.underlay ? { tris: r.underlay.tris } : null, underCut: r.underCut, meshPos: r.mesh.position.toArray(), meshScale: r.mesh.scale.toArray(), groupScale: r.group.scale.toArray() }; }, ID);
for (const k of ['tex', 'nmap']) if (d[k]) { fs.writeFileSync(Q + ID + '_' + k + '.png', Buffer.from(d[k].split(',')[1], 'base64')); d[k] = null; }
fs.writeFileSync(Q + ID + '_dump.json', JSON.stringify(d)); console.log('DUMPED', d.pos.length / 3, d.idx.length / 3, d.meshPos, d.meshScale, d.groupScale);
