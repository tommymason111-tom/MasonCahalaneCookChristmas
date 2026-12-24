for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const n = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length); if (n >= 8) break; }
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
console.log('SEATS', await ev(() => JSON.stringify((XM.room.quiz.seats || []).slice(0, 3))));
const ids = ['lisa', 'joan', 'sophie'];
for (let i = 0; i < ids.length; i++) {
  const ok = await ev(([id, i]) => { const c = XM.cast.find(x => x.id === id), s = XM.room.quiz.seats[i + 1] || XM.room.quiz.seats[i]; if (!s) return 'noseat'; for (const o of XM.cast) { o.active = false; }
    c.state = 'idle'; const yaw = s.yaw ?? s.ry ?? 0; c.backTo(s.x, s.z, yaw, true); for (let k = 0; k < 150; k++) { XM.sim(1 / 30); if (!c.glide && c.backTo(s.x, s.z, yaw, true)) {} } return 'seated ' + c.seated; }, [id = ids[i], i]);
  await sim(2);
  for (const [vn, ang] of [['front', 0], ['side', Math.PI / 2]]) {
    await ev(([id, ang]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.rag.root, H = c.rag.height, cm = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(30, 1, 0.01, 60)), yaw = c.rag.yaw + ang;
      cm.position.set(h.x + Math.sin(yaw) * 1.5, 0.45 * H, h.z + Math.cos(yaw) * 1.5); cm.lookAt(h.x, 0.3 * H, h.z); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); c.rag.rig && (c.rag.rig.drawnAt = performance.now()); XM.renderer.render(XM.scene, cm); }, [ids[i], ang]);
    await shot(`${process.env.TAG}_sit_${ids[i]}_${vn}`);
  }
  console.log('SIT', ids[i], ok, await ev((id) => { const C = XM.cast.find(x => x.id === id).rag.rig.cloth; if (!C) return 'nocloth'; let m = 0; for (let j = 0; j < C.x.length; j++) m = Math.max(m, Math.abs(C.x[j] - C.t[j])); return 'dev ' + m.toFixed(3) + ' live ' + C.live; }, ids[i]));
}
