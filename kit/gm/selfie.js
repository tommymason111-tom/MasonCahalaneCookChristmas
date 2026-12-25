await sim(1);
await ev(async () => { for (let k = 0; k < 400; k++) { XM.sim(1 / 30); await new Promise(r => setTimeout(r, 6)); } });
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const [id, kind, at, prop] = (process.env.JOB || 'charli:selfie:0.5:phone').split(':');
await ev(([id, kind, at]) => { const p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
  const c = XM.cast.find(x => x.id === id); const was = c.seated; if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z, 0); c.faceYaw = 0; for (let i = 0; i < (was ? 80 : 20); i++) XM.sim(1 / 30); c.state = 'idle';
  L.habits.start(c, kind); const N = Math.round(c.habit.dur * +at * 30); for (let i = 0; i < N; i++) XM.sim(1 / 30); }, [id, kind, at]);
const VIEWS = ['shoulder', 'far', 'side', 'below'];
for (const v of VIEWS) { await ev(([id, prop, v]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), m = c.props[prop], cam = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(35, 1, 0.01, 60));
  const P = m.getWorldPosition(new T.Vector3()), H = new T.Vector3(); c.headPos(H); const d = P.clone().sub(H), L = d.length(); d.normalize(); const side = new T.Vector3(d.z, 0, -d.x).normalize();
  if (v === 'shoulder') cam.position.copy(H).addScaledVector(d, L * 0.35).addScaledVector(side, 0.08).add(new T.Vector3(0, 0.08, 0));
  else if (v === 'far') cam.position.copy(P).addScaledVector(d, 0.32).add(new T.Vector3(0, 0.05, 0));
  else if (v === 'side') cam.position.copy(P).addScaledVector(side, 0.3).addScaledVector(d, -0.05);
  else cam.position.copy(P).add(new T.Vector3(0, -0.25, 0)).addScaledVector(side, 0.1);
  cam.lookAt(P); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); XM.renderer.render(XM.scene, cam); }, [id, prop, v]); await shot('sf_' + id + '_' + v); }
