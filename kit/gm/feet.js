await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; } XM.camera.fov = 30; XM.camera.updateProjectionMatrix(); });
for (const [nm, side] of [['s', 1], ['f', 0]]) {
  await ev(([side]) => { const p = XM.room.gardenStart, c = XM.cast.find(x => x.id === 'sophie'); for (const o of XM.cast) if (o !== c) o.rag.placeAt(p.x + 30, p.z + 20, 0); c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); c.goTo(p.x + 2, p.z - 6, 0.9); }, [side]);
  await sim(1.2);
  for (let k = 0; k < 6; k++) { await ev(([side]) => { const c = XM.cast.find(x => x.id === 'sophie'), r = c.rag.root, P = XM.player; if (side) { P.rig.position.set(r.x - 1.6, 0, r.z); P.flatYaw = -Math.PI / 2; } else { P.rig.position.set(r.x, 0, r.z - 1.8); P.flatYaw = Math.PI; } const e = new XM.THREE.Vector3(); XM.camera.getWorldPosition(e); P.flatPitch = Math.atan2(0.15 - e.y, side ? 1.6 : 1.8); }, [side]); await sim(0.02); await shot('ft_' + nm + k); await sim(0.13); } }
