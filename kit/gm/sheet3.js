await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); XM.michaelSits && (XM.michaelSits.t = 1e9); });
if (process.env.WCOL) await ev(() => { const T = XM.THREE, pal = [0xff0000, 0x00c000, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xff8000, 0x8000ff, 0x808080, 0x804000, 0x000000];
  for (const c of XM.cast) { const m = c.rag.mesh; if (!m) continue; const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = si.count, col = new Float32Array(n * 3), cc = new T.Color();
    for (let i = 0; i < n; i++) { let r = 0, gg = 0, b = 0; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (!w) continue; cc.setHex(pal[si.getComponent(i, j) % pal.length]); r += cc.r * w; gg += cc.g * w; b += cc.b * w; } col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); m.material = new T.MeshBasicMaterial({ vertexColors: true }); } });
const JOBS = (process.env.JOBS || 'lisa:cuddle,lisa:teddyShare,lisa:teddyCheck,karen:wipe,karen:plump,karen:straighten,paul:tinker,paul:deals,charli:selfie,sophie:cheers,charli:scroll,michael:lean,michael:shift,lisa:sip,karen:laugh,charli:yawn,paul:stretch,sophie:wave,jimmy:point,charli:clap,jimmy:handheld,joan:choc,joan:leaflets').split(',');
const setup = (id, D) => ev(([id, D]) => { const p = XM.room.gardenStart; for (const c of XM.cast) { c.habit && XM.game.life.habits.stop(c); c.seated = false; c.active = false; c.faceYaw = -Math.PI / 2 + 0.75; c.life = { k: 'none' }; if (c.id !== id) c.rag.placeAt(p.x + 30 + Math.random() * 4, p.z + 20, 0); }
  const m = XM.cast.find(c => c.id === id); m.rag.placeAt(p.x + D, p.z, -Math.PI / 2 + 0.75); m.faceYaw = -Math.PI / 2 + 0.75; const P = XM.player; P.rig.position.set(p.x, 0, p.z); P.rig.rotation.y = 0; P.flatYaw = -Math.PI / 2;
  const T = XM.game.teddy; if (T) { T.carriedBy = null; T.x = p.x + D - 0.5; T.z = p.z + 0.35; T.setMode('follow'); T.stop(); T.speed = 0; } return !!m; }, [id, D]);
const aim = (id, D, A) => ev(([id, D, A]) => { const c = XM.cast.find(x => x.id === id), e = new XM.THREE.Vector3(); XM.camera.getWorldPosition(e); XM.player.flatPitch = Math.atan2(c.rag.height * A - e.y, D); }, [id, D, A]);
for (const job of JOBS) { const [id, kind, at] = job.split(':'); const D = +(process.env.D || 1.5);
  if (!(await setup(id, D))) continue; await sim(1.2); await aim(id, D, 0.62);
  const ok = await ev(([id, kind]) => XM.game.life.habits.start(XM.cast.find(c => c.id === id), kind), [id, kind]);
  const dur = await ev(([id]) => { const c = XM.cast.find(x => x.id === id); return c.habit ? c.habit.dur : 0; }, [id]);
  if (!ok) { console.log('could not start', job); continue; }
  await sim(dur * (at ? +at : 0.45)); await shot((process.env.PRE || 'h_') + id + '_' + kind);
  if (kind === 'cuddle') { await sim(dur * 0.12); await shot('h_' + id + '_' + kind + '2'); }
}
