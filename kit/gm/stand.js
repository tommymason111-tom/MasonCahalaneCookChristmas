await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const id = process.env.ID || 'lisa';
await ev((id) => { const p = XM.room.gardenStart; for (const c of XM.cast) if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); const c = XM.cast.find(x => x.id === id); if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); c.faceYaw = Math.PI; for (let i = 0; i < 90; i++) XM.sim(1 / 30); }, id);
const views = [[0, 0.25, -0.9], [0.9, 0.2, -0.3], [-0.9, 0.2, -0.3], [0, 0.25, 0.9], [0.5, 0.7, -0.5]];
for (let k = 0; k < views.length; k++) { await ev(([id, V]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.rag.root, cm = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(30, 1, 0.01, 60));
    const s = Math.sin(c.rag.yaw || 0), co = Math.cos(c.rag.yaw || 0); cm.position.set(h.x + V[0] * co + V[2] * s, V[1], h.z - V[0] * s + V[2] * co); cm.lookAt(h.x, 0.07, h.z); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); XM.renderer.render(XM.scene, cm); }, [id, views[k]]); await shot('st_' + id + '_' + k); }
