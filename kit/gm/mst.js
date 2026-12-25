await sim(1);
await ev(() => { for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } const p = XM.room.gardenStart, m = XM.cast.find(x => x.id === 'michael'); for (const o of XM.cast) if (o !== m) o.rag.placeAt(p.x + 30, p.z + 20, 0); m.rag.placeAt(p.x + 1.1, p.z + 0.25, -Math.PI / 2 + 0.5); m.faceYaw = -Math.PI / 2 + 0.5; if (m.stick.mode !== 'hand') m.stick.collect && m.stick.collect(); XM.camera.fov = 25; XM.camera.updateProjectionMatrix(); });
await sim(2);
await ev(() => { const T = XM.THREE, m = XM.cast.find(x => x.id === 'michael'), h = m.rag.grip('lArmR', new T.Vector3()), P = XM.player, p = XM.room.gardenStart; P.rig.position.set(p.x, 0, p.z); const e = new T.Vector3(); XM.camera.getWorldPosition(e); P.flatYaw = Math.atan2(-(h.x - e.x), -(h.z - e.z)); P.flatPitch = Math.atan2(h.y - e.y, Math.hypot(h.x - e.x, h.z - e.z)); });
await sim(0.03); await shot('stick');
