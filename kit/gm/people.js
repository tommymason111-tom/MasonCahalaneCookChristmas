const IDS = (process.env.IDS || 'lisa,michael,sophie,jimmy,joan').split(',');
await sim(1);
await ev(() => { document.getElementById('touch') && (document.getElementById('touch').style.display = 'none'); document.getElementById('hud') && (document.getElementById('hud').style.display = 'none'); XM.player.flatGrip && (XM.player.flatGrip.visible = false); });
const stats = await ev(() => XM.cast.map(c => c.id + ' cut ' + c.rag.cutTriangles + ' h ' + c.rag.height + ' tris ' + (c.rag.mesh ? c.rag.mesh.geometry.index.count / 3 : 'none')).join('\n'));
console.log(stats);
for (const id of IDS) {
  const ok = await ev((id) => { const p = XM.room.start; let found = false; for (const c of XM.cast) { c.active = false; if (c.id === id) found = true; c.rag.placeAt(c.id === id ? p.x + 2.3 : 40 + Math.random() * 5, c.id === id ? p.z : 40, 0); c.faceYaw = -Math.PI / 2; } XM.player.rig.position.set(p.x, 0, p.z); XM.player.rig.rotation.y = 0; XM.player.flatYaw = -Math.PI / 2; XM.player.flatPitch = -0.12; return found; }, id);
  if (!ok) { console.log('no', id); continue; }
  await sim(1.5); await shot(id + '_stand');
  await ev((id) => { XM.cast.find(x => x.id === id).faceYaw = 0; }, id); await sim(1.2); await shot(id + '_side');
  await ev((id) => { const c = XM.cast.find(x => x.id === id); c.rag.placeAt(XM.room.start.x + 2.6, XM.room.start.z + 1.6, 0); c.goTo(XM.room.start.x + 2.6, XM.room.start.z - 1.6, 0.9); }, id);
  let k = 0; for (const t of [0.55, 0.35, 0.35]) { await sim(t); await shot(id + '_walk' + (k++)); }
}
