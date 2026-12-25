await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const IDS = (process.env.IDS || 'sophie,lisa,charli,karen').split(',');
for (const id of IDS) {
  const info = await ev((id) => { const p = XM.room.gardenStart; for (const c of XM.cast) if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0);
    const c = XM.cast.find(x => x.id === id), r = c.rag; r.placeAt(p.x + 2, p.z, 0); c.faceYaw = 0; for (let i = 0; i < 40; i++) XM.sim(1 / 30);
    return JSON.stringify(r.hairAxes ? { verts: r.hairAxes.verts, L: r.hairAxes.L.toFixed(3) } : null); }, id);
  console.log(id, info);
  const cam = async (nm, ang) => { await ev(([id, ang]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.headPos(new T.Vector3()); h.y -= 0.12;
    const cm = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(30, 1, 0.01, 60)); const d = 0.9, a = c.rag.yaw + ang;
    cm.position.set(h.x + Math.sin(a) * d, h.y + 0.1, h.z + Math.cos(a) * d); cm.lookAt(h); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); XM.renderer.render(XM.scene, cm); }, [id, ang]); await shot('hair_' + id + '_' + nm); };
  await cam('rest', Math.PI + 0.4);
  // a quick turn: the hair lags
  const tilt = await ev((id) => { const c = XM.cast.find(x => x.id === id), r = c.rag; c.faceYaw = 1.6; let mx = 0; for (let i = 0; i < 6; i++) { XM.sim(1 / 30); } return r.hairAxes && r.hairAxes.tip ? 'ok' : '-'; }, id);
  await cam('turn', Math.PI + 0.4);
  await ev((id) => { for (let i = 0; i < 40; i++) XM.sim(1 / 30); }, id);
  await cam('settled', Math.PI + 0.4);
}
