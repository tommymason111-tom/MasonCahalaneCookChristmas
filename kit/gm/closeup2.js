await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); });
if (process.env.WCOL) await ev(() => { const T = XM.THREE, pal = [0xff0000, 0x00c000, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xff8000, 0x8000ff, 0x808080, 0x804000, 0x000000];
  for (const c of XM.cast) { const m = c.rag.mesh; if (!m) continue; const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = si.count, col = new Float32Array(n * 3), cc = new T.Color();
    for (let i = 0; i < n; i++) { let r = 0, gg = 0, b = 0; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (!w) continue; cc.setHex(pal[si.getComponent(i, j) % pal.length]); r += cc.r * w; gg += cc.g * w; b += cc.b * w; } col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); m.material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); } });
const JOBS = (process.env.JOBS || 'karen:clap,karen:wave,charli:wave,charli:stretch').split(',');
for (const job of JOBS) { const [id, kind] = job.split(':');
  for (const [nm, ang] of [['f', 0], ['q', 0.8]]) {
    await ev(([id, kind, ang]) => { const T = XM.THREE, p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); c.active = false; c.life = { k: 'none' }; if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
      const c = XM.cast.find(x => x.id === id), yaw = -Math.PI / 2 + ang; c.rag.placeAt(p.x + 1.3, p.z, yaw); c.faceYaw = yaw;
      for (let i = 0; i < 20; i++) XM.sim(1 / 30); if (kind !== 'idle') L.habits.start(c, kind); const N = kind === 'idle' ? 5 : Math.round(c.habit.dur * 0.45 * 30); for (let i = 0; i < N; i++) XM.sim(1 / 30);
      const P = XM.player; P.rig.position.set(p.x, 0, p.z); P.flatYaw = -Math.PI / 2; const e = new T.Vector3(); XM.camera.getWorldPosition(e); P.flatPitch = Math.atan2(c.rag.height * 0.75 - e.y, 1.3); XM.camera.fov = 50; XM.camera.updateProjectionMatrix(); }, [id, kind, ang]);
    await sim(0.03); await shot('cu_' + id + '_' + kind + '_' + nm); } }
