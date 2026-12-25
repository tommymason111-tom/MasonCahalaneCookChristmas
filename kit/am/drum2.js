const fs = require('fs'); const outDir = process.env.OUTDIR; fs.mkdirSync(outDir, { recursive: true });
const res = await ev(async () => {
  const T = XM.THREE, R = XM.renderer, cam = new T.PerspectiveCamera(30, R.domElement.width / R.domElement.height, 0.02, 50), v = new T.Vector3();
  const life = XM.game.life; life.on = false; const H = life.habits;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  XM.cast.forEach((c, i) => { c.active = false; c.habitT = 1e9; c.rag.group.visible = false; c.rag.placeAt(-12 + i * 0.01, 30 + i * 2, 0); c.say = () => false; if (c.habit) H.stop(c); c.fidgetAt = 1e12; c.lookNext = 1e12; });
  const c = XM.cast.find(c => c.id === 'joan'); c.rag.group.visible = true; c.rag.placeAt(1.5, -10.6, 0); c.state = 'idle'; c.faceYaw = 0; XM.player.rig.position.set(-12, XM.player.rig.position.y, 4);
  c.motion.drumT = 1e9; for (let i = 0; i < 40; i++) XM.sim(1 / 30); c.motion.drumT = 0; XM.sim(1 / 60);
  const sd = c.motion.drumSide, hp = c.rag.handPose[sd], wide = [], close = [], vals = [];
  const grab = (s, W) => { const cv = document.createElement('canvas'), w = R.domElement.width, h = R.domElement.height; cv.width = W; cv.height = W; cv.getContext('2d').drawImage(R.domElement, w / 2 - s / 2, h / 2 - s / 2, s, s, 0, 0, W, W); return cv.toDataURL('image/jpeg', 0.9); };
  for (let i = 0; i < 300; i++) { XM.sim(1 / 60); vals.push([hp.pinky, hp.ring, hp.mid, hp.index].map(x => +x.toFixed(2)));
    const yaw = c.rag.yaw;
    if (i % 20 === 10) { const ch = c.rag.parts.chest.body.position; cam.position.set(ch.x + Math.sin(yaw + 0.35) * 1.5, ch.y - 0.1, ch.z + Math.cos(yaw + 0.35) * 1.5); cam.lookAt(ch.x, ch.y - 0.2, ch.z); cam.updateMatrixWorld(true); R.render(XM.scene, cam); wide.push(grab(560, 220)); }
    if (i >= 60 && i < 120 && i % 4 === 0) { c.rag.tip(sd, v); const b = c.rag.bones[c.rag.handBone[sd]].getWorldPosition(new T.Vector3()); v.lerp(b, 0.5); cam.position.set(v.x + Math.sin(yaw + 0.5) * 0.45, v.y + 0.12, v.z + Math.cos(yaw + 0.5) * 0.45); cam.lookAt(v); cam.updateMatrixWorld(true); R.render(XM.scene, cam); close.push(grab(420, 220)); } }
  return { sd, wide, close, vals }; });
res.wide.forEach((d, i) => fs.writeFileSync(`${outDir}/w_${String(i).padStart(2, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')));
res.close.forEach((d, i) => fs.writeFileSync(`${outDir}/c_${String(i).padStart(2, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')));
console.log('DRUM', res.sd, JSON.stringify(res.vals.filter((_, i) => i % 6 === 0)));
