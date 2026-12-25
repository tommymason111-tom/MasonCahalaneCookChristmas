await sim(1);
for (const cu of [0, 0.9]) {
console.log(await ev((cu) => { const T = XM.THREE, c = XM.cast.find(x => x.id === 'paul'), r = c.rag, m = r.mesh; c.active = false; c.life = { k: 'none' }; c.habitT = 1e9;
  for (let i = 0; i < 5; i++) { const hp = r.handPose.lArmL; hp.curl = cu; hp.mid = cu; hp.heldF = r.frameNo; XM.sim(1 / 30); }
  const ax = r.handAxes.lArmL, si = m.geometry.attributes.skinIndex, P = m.geometry.attributes.position, B = r.defs.length; let best = -1, bi = -1; const v = new T.Vector3();
  for (let i = 0; i < si.count; i++) { const e = r.extraBones[si.getX(i) - B]; if (!e || e.name !== 'lArmL') continue; v.fromBufferAttribute(P, i).sub(ax.knuckle); const a = v.dot(ax.along); if (a > best) { best = a; bi = i; } }
  r.group.updateMatrixWorld(true); m.skeleton.update(); v.fromBufferAttribute(P, bi); m.applyBoneTransform(bi, v); const h = r.grip('lArmL', new T.Vector3());
  const k = new T.Vector3().copy(ax.knuckle); const hb = r.handBone.lArmL; const M = new T.Matrix4().compose(r.bones[hb].position, r.bones[hb].quaternion, r.bones[hb].scale).multiply(m.skeleton.boneInverses[hb]); k.applyMatrix4(M);
  const cam = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(30, 1, 0.01, 60)); cam.position.set(h.x + 0.3, h.y, h.z + 0.1); cam.lookAt(h); cam.aspect = 1; cam.updateProjectionMatrix(); XM.renderer.render(XM.scene, cam);
  return 'curl ' + cu + ' tip ' + v.toArray().map(x => x.toFixed(3)) + ' knuckle ' + k.toArray().map(x => x.toFixed(3)) + ' dist ' + v.distanceTo(k).toFixed(3) + ' skinw ' + m.geometry.attributes.skinWeight.getX(bi).toFixed(2) + ' bone ' + JSON.stringify(r.extraBones[si.getX(bi) - B]); }, cu));
await shot('dbg_' + cu); }
