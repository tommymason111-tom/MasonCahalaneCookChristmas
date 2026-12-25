await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const IDS = (process.env.IDS || 'sophie,lisa,charli,karen').split(',');
for (const id of IDS) {
  const info = await ev((id) => { const T = XM.THREE, p = XM.room.gardenStart; for (const c of XM.cast) if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0);
    const c = XM.cast.find(x => x.id === id), r = c.rag; r.placeAt(p.x + 2, p.z + 3, Math.PI); c.faceYaw = Math.PI; for (let i = 0; i < 40; i++) XM.sim(1 / 30);
    // (the hair's vertices, red dots)
    const m = r.mesh, si = m.geometry.attributes.skinIndex, hb = r.defs.length + r.extraBones.findIndex(e => e.kind === 'hair'), list = []; for (let i = 0; i < si.count; i++) if (si.getX(i) === hb) list.push(i);
    window.__hairDots && XM.scene.remove(window.__hairDots); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(list.length * 3), 3));
    const pts = new T.Points(g, new T.PointsMaterial({ color: 0xff0000, size: 4, sizeAttenuation: false, depthTest: false })); pts.userData.list = list; pts.userData.r = r; pts.frustumCulled = false; XM.scene.add(pts); window.__hairDots = pts;
    return JSON.stringify(r.hairAxes ? { verts: r.hairAxes.verts, L: r.hairAxes.L.toFixed(3), sel: list.length } : null); }, id);
  console.log(id, info);
  const cam = async (nm, ang, dots) => { await ev(([id, ang, dots]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.headPos(new T.Vector3()); h.y -= 0.15;
    const D = window.__hairDots, r = c.rag, m = r.mesh, v = new T.Vector3(); D.visible = dots; if (dots) { r.group.updateMatrixWorld(true); m.skeleton.update(); const A = D.geometry.attributes.position; D.userData.list.forEach((i, j) => { v.fromBufferAttribute(m.geometry.attributes.position, i); m.applyBoneTransform(i, v); A.setXYZ(j, v.x, v.y, v.z); }); A.needsUpdate = true; }
    const cm = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(32, 1, 0.01, 60)); const d = 1.0, a = c.rag.yaw + ang;
    cm.position.set(h.x + Math.sin(a) * d, h.y + 0.15, h.z + Math.cos(a) * d); cm.lookAt(h); cm.aspect = innerWidth / innerHeight; cm.updateProjectionMatrix(); XM.renderer.render(XM.scene, cm); }, [id, ang, dots]); await shot('h2_' + id + '_' + nm); };
  await cam('dots', Math.PI + 0.9, true);
  await cam('rest', Math.PI + 0.9, false);
  // walk off, then stop: the hair's angle each frame
  const trace = await ev((id) => { const c = XM.cast.find(x => x.id === id), r = c.rag, p = XM.room.gardenStart, H = r.hairAxes; c.goTo(p.x + 2, p.z - 1.2, 0.9); let mx = 0, at = 0, out = [];
    for (let f = 0; f < 75; f++) { XM.sim(1 / 30); if (H && H.tip) { const hb = r.bones[r.defs.length + r.extraBones.findIndex(e => e.kind === 'hair')], hd = r.parts.head.body.quaternion; const q = new XM.THREE.Quaternion(hd.x, hd.y, hd.z, hd.w).invert().multiply(hb.quaternion); const a = 2 * Math.acos(Math.min(1, Math.abs(q.w))); if (a > mx) { mx = a; at = f; } if (f % 5 === 0) out.push(a.toFixed(3)); } if (f === 22) window.__f22 = 1; }
    return 'max ' + mx.toFixed(3) + ' rad at frame ' + at + ' | ' + out.join(' '); }, id);
  console.log(id, trace);
  await cam('after', Math.PI + 0.9, false);
}
