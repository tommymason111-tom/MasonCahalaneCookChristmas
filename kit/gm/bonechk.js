await sim(1);
console.log(await ev(() => { const T = XM.THREE, c = XM.cast.find(x => x.id === (window.WHO || 'charli')), r = c.rag, m = r.mesh, g = m.geometry, si = g.attributes.skinIndex, P = g.attributes.position, v = new T.Vector3();
  const names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name)); const acc = {};
  for (let i = 0; i < P.count; i++) { const b = si.getX(i); v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); const bp = r.bones[b].getWorldPosition(new T.Vector3()); const d = v.distanceTo(bp); const a = acc[b] || (acc[b] = { n: 0, far: 0, max: 0 }); a.n++; if (d > 0.45) a.far++; a.max = Math.max(a.max, d); }
  return Object.entries(acc).map(([b, a]) => names[b] + ' n' + a.n + ' far' + a.far + ' max' + a.max.toFixed(2)).join('\n') + '\nbones ' + r.bones.length + ' skel ' + m.skeleton.bones.length + ' geo verts ' + P.count + ' lod? ' + (m.geometry !== r._baseGeo); }));
