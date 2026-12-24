for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const n = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length); if (n >= 8) break; }
await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); });
const JOBS = (process.env.JOBS || 'sophie:scroll,lisa:sip,sophie:selfie,joan:choc,paul:tinker,sophie:cheers,joan:leaflets,lisa:teddyShare').split(',');
for (const job of JOBS) { const [id, kind] = job.split(':');
  for (const [nm, ang] of [['f', 0], ['s', 1.2]]) {
    const out = await ev(([id, kind, ang]) => { const T = XM.THREE, p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); c.active = false; c.life = { k: 'none' }; if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
      const c = XM.cast.find(x => x.id === id), yaw = -Math.PI / 2 + ang; c.rag.placeAt(p.x + 0.9, p.z, yaw); c.faceYaw = yaw;
      for (let i = 0; i < 20; i++) XM.sim(1 / 30); for (let tr = 0; tr < 5 && !c.habit; tr++) { L.habits.start(c, kind); if (!c.habit) for (let i = 0; i < 10; i++) XM.sim(1 / 30); } if (!c.habit) { window.__gshots = null; return 'no habit'; } const N = Math.round(c.habit.dur * (kind === 'sip' || kind === 'cheers' ? 0.25 : 0.45) * 30); for (let i = 0; i < N; i++) XM.sim(1 / 30);
      const P = XM.player, prop = c.props[c.habit.d.prop || c.habit.d.prop2]; const hand = c.rag.grip('lArmR', new T.Vector3());
      const tgt = prop ? prop.getWorldPosition(new T.Vector3()) : hand; P.rig.position.set(p.x, 0, p.z); P.flatYaw = -Math.PI / 2; const e = new T.Vector3(); XM.camera.getWorldPosition(e);
      P.flatPitch = Math.atan2(tgt.y - e.y, Math.hypot(tgt.x - e.x, tgt.z - e.z)); XM.camera.fov = 22; XM.camera.updateProjectionMatrix();
      // a bounds check: hand vertices inside the prop's box
      let inside = 0; if (prop) { prop.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(prop).expandByScalar(-0.004), m = c.rag.mesh, g = m.geometry, si = g.attributes.skinIndex, ps = g.attributes.position, v = new T.Vector3(), hb = [c.rag.handBone && c.rag.handBone.lArmR, c.rag.defs.length]; 
        for (let i = 0; i < ps.count; i += 2) { const b = si.getX(i); if (b < c.rag.defs.length && c.rag.defs[b].name !== 'lArmR') continue; v.fromBufferAttribute(ps, i); m.applyBoneTransform(i, v); if (bb.containsPoint(v)) inside++; } }
      const ccm = window.__gc || (window.__gc = new T.PerspectiveCamera(30, 1, 0.01, 20)); const yw = c.rag.yaw, fw = new T.Vector3(Math.sin(yw), 0, Math.cos(yw)), sd = new T.Vector3(Math.cos(yw), 0, -Math.sin(yw));
      const H = c.rag.grip('lArmR', new T.Vector3()); window.__gshots = [[fw.clone().multiplyScalar(0.33).addScaledVector(sd, -0.12).add(new T.Vector3(0, 0.12, 0)), H], [sd.clone().multiplyScalar(-0.33).add(new T.Vector3(0, 0.1, 0)).addScaledVector(fw, 0.05), H]];
      return 'hand verts inside prop: ' + inside; }, [id, kind, ang]);
    console.log(job, nm, out);
    if (nm === 'f' && await ev(() => !!window.__gshots)) for (const k of [0, 1]) { await ev((k) => { const T = XM.THREE, cm = window.__gc, [o, H] = window.__gshots[k]; cm.position.copy(H).add(o); cm.lookAt(H); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); XM.renderer.render(XM.scene, cm); }, k); await shot('cu_' + id + '_' + kind + '_' + k); } }
  await ev(() => { XM.camera.fov = 70; XM.camera.updateProjectionMatrix(); });
}
