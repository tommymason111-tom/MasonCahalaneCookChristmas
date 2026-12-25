await sim(1);
const warm = await ev(async () => { const t0 = performance.now(); for (let k = 0; k < 400; k++) { XM.sim(1 / 30); await new Promise(r => setTimeout(r, 6)); } return performance.now() - t0; }); console.log('warm ms', warm.toFixed(0));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const JOBS = (process.env.JOBS || 'joan:choc:0.45:R,lisa:sip:0.25:R,sophie:cheers:0.25:R,sophie:scroll:0.45:R,paul:tinker:0.45:L,paul:tinker:0.45:R,joan:leaflets:0.45:L,paul:deals:0.45:R').split(',');
const DD = +(process.env.D || 0.34);
const VIEWS = [['a', 0.6, 0.15], ['b', -1.2, 0.25], ['c', 2.4, 0.1]];
for (const job of JOBS) { const [id, kind, at, sd] = job.split(':');
  await ev(([id, kind, at, sd]) => { const p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
    const c = XM.cast.find(x => x.id === id); const was = c.seated; if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z, 0); c.faceYaw = 0; for (let i = 0; i < (was ? 80 : 20); i++) XM.sim(1 / 30); c.state = "idle";
    L.habits.start(c, kind); const N = Math.round(c.habit.dur * +at * 30); for (let i = 0; i < N; i++) XM.sim(1 / 30); }, [id, kind, at, sd]);
  for (const [nm, ang, up] of VIEWS) {
    const out = await ev(([id, kind, sd, ang, up, DD]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.rag.grip('lArm' + sd, new T.Vector3());
      const cam = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(32, 1, 0.01, 60)); const d = DD;
      cam.position.set(h.x + Math.sin(ang) * d, h.y + up, h.z + Math.cos(ang) * d); cam.lookAt(h); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
      XM.renderer.render(XM.scene, cam);
      const hp = c.rag.handPose["lArm" + sd], hd = c.habit && c.habit.d, fits = []; for (const k of [hd && hd.prop, hd && hd.prop2]) { const pm = k && c.props[k], G = pm && pm.userData.npcGrip; if (G && G.fits) for (const a in G.fits) { const F = G.fits[a]; fits.push(k + '@' + a + ': ' + (F ? 'curl ' + F.curl.toFixed(2) + '/' + F.mid.toFixed(2) + ' ' + F.ms + 'ms deep ' + F.deepMM + 'mm touch ' + F.touch + ' ' + Object.entries(F.contacts).map(([g, o]) => g + ' ' + o.mm + 'mm/' + o.n).join(', ') : 'nofit')); } } return 'hp ' + hp.curl.toFixed(2) + '/' + hp.mid.toFixed(2) + ' | ' + fits.join(' | '); }, [id, kind, sd, ang, up, DD]);
    await shot('cu_' + id + '_' + kind + sd + '_' + nm); console.log(job, nm, out); } }
