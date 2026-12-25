await sim(1);
await ev(async () => { for (let k = 0; k < 400; k++) { XM.sim(1 / 30); await new Promise(r => setTimeout(r, 6)); } });
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const [id, kind, at, prop] = (process.env.JOB || 'lisa:sip:0.46:mug').split(':');
await ev(([id, kind, at]) => { const p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
  const c = XM.cast.find(x => x.id === id); const was = c.seated; if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z, 0); c.faceYaw = 0; for (let i = 0; i < (was ? 80 : 20); i++) XM.sim(1 / 30); c.state = 'idle';
  L.habits.start(c, kind); const N = Math.round(c.habit.dur * +at * 30); for (let i = 0; i < N; i++) XM.sim(1 / 30); }, [id, kind, at]);
for (let k = 0; k < 8; k++) { const ok = await ev(([id, prop, k]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), m = c.props[prop], cam = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(35, 1, 0.01, 60));
  const P = m.getWorldPosition(new T.Vector3()), H = new T.Vector3(); c.headPos(H); const a = k / 8 * Math.PI * 2, el = k % 2 ? 0.35 : -0.1;
  cam.position.set(P.x + 0.3 * Math.cos(a) * Math.cos(el), P.y + 0.3 * Math.sin(el), P.z + 0.3 * Math.sin(a) * Math.cos(el)); if (cam.position.distanceTo(H) < 0.18) return false;
  cam.lookAt(P); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); XM.renderer.render(XM.scene, cam); return true; }, [id, prop, k]); if (ok) await shot('sip_' + k); }
