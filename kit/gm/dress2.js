await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const IDS = (process.env.IDS || 'joan,lisa,sophie').split(',');
for (const id of IDS) {
  await ev((id) => { const p = XM.room.gardenStart; for (const c of XM.cast) if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0);
    const c = XM.cast.find(x => x.id === id); if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); c.faceYaw = Math.PI; for (let i = 0; i < 80; i++) XM.sim(1 / 30); c.state = 'idle'; }, id);
  const cam = async (nm) => { await ev((id) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.rag.root, cm = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(35, 1, 0.01, 60));
    cm.position.set(h.x + 2.4, 0.8, h.z); cm.lookAt(h.x, 0.6, h.z); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); XM.renderer.render(XM.scene, cm); }, id); await shot('mo_' + id + '_' + nm); };
  const ang = 'const H = c.rag.dressAxes; var a = 0; if (H && H.off) { const r = c.rag, b = r.bones[r.defs.length + r.extraBones.findIndex(e => e.kind === "dress")], q = r.parts.pelvis.body.quaternion, Q = new XM.THREE.Quaternion(q.x, q.y, q.z, q.w).invert().multiply(b.quaternion); a = 2 * Math.acos(Math.min(1, Math.abs(Q.w))); }';
  await cam('0stand');
  const tr = await ev(([id, ang]) => { const c = XM.cast.find(x => x.id === id), p = XM.room.gardenStart, out = []; c.goTo(p.x + 2, p.z + 1.2, 0.9);
    for (let f = 0; f < 12; f++) { XM.sim(1 / 30); eval(ang); out.push(a.toFixed(3)); } return out.join(' '); }, [id, ang]);
  await cam('1start');
  await ev((id) => { const r = XM.cast.find(x => x.id === id).rag, di = r.defs.length + r.extraBones.findIndex(e => e.kind === 'dress'), pi = r.defs.findIndex(d => d.name === 'pelvis'); const b = r.bones[di], p = r.bones[pi]; window.__sv = [b.position.clone(), b.quaternion.clone()]; b.position.copy(p.position); b.quaternion.copy(p.quaternion); }, id);
  await cam('1startNODRESS');
  await ev((id) => { const r = XM.cast.find(x => x.id === id).rag, di = r.defs.length + r.extraBones.findIndex(e => e.kind === 'dress'); r.bones[di].position.copy(window.__sv[0]); r.bones[di].quaternion.copy(window.__sv[1]); }, id);
  const tr2 = await ev(([id, ang]) => { const c = XM.cast.find(x => x.id === id), out = []; for (let f = 0; f < 120; f++) { XM.sim(1 / 30); if (f % 6 === 0) { eval(ang); out.push(a.toFixed(3) + (c.state === 'walk' ? 'w' : '')); } if (c.state !== 'walk' && f > 20) break; } return out.join(' '); }, [id, ang]);
  await cam('2stop');
  await ev((id) => { for (let i = 0; i < 6; i++) XM.sim(1 / 30); }, id); await cam('3after');
  console.log(id, 'start', tr, '| walk/stop', tr2, '| dress verts', await ev((id) => { const r = XM.cast.find(x => x.id === id).rag; return r.dressAxes ? r.dressAxes.L.toFixed(2) : 'none'; }, id));
}
