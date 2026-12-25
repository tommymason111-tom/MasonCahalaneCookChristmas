const fs = require('fs'); const outDir = process.env.OUTDIR; fs.mkdirSync(outDir, { recursive: true });
const res = await ev(async () => {
  const T = XM.THREE, R = XM.renderer, cam = new T.PerspectiveCamera(22, R.domElement.width / R.domElement.height, 0.02, 50), v = new T.Vector3();
  const life = XM.game.life; life.on = false; const H = life.habits;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  XM.cast.forEach((c, i) => { c.active = false; c.habitT = 1e9; c.rag.group.visible = false; c.rag.placeAt(-12 + i * 0.01, 30 + i * 2, 0); c.say = () => false; if (c.habit) H.stop(c); c.fidgetAt = 1e12; c.lookNext = 1e12; });
  const c = XM.cast.find(c => c.id === 'joan'); c.rag.group.visible = true; c.rag.placeAt(1.5, -10.6, 0); c.state = 'idle'; c.faceYaw = 0; XM.player.rig.position.set(-12, XM.player.rig.position.y, 4);
  c.motion.drumT = 1e9; for (let i = 0; i < 40; i++) XM.sim(1 / 30); c.motion.drumT = 0; XM.sim(1 / 60);
  const sd = c.motion.drumSide, hp = c.rag.handPose[sd], frames = [], vals = [];
  for (let i = 0; i < 60; i++) { XM.sim(1 / 60); vals.push([hp.pinky, hp.ring, hp.mid, hp.index].map(x => +x.toFixed(2)));
    if (i >= 12 && i < 42 && i % 2 === 0) { c.rag.tip(sd, v); const yaw = c.rag.yaw; { const s = sd === "lArmL" ? 1 : -1; cam.position.set(v.x + Math.sin(yaw) * 0.25 + Math.cos(yaw) * 0.6 * s, v.y + 0.05, v.z + Math.cos(yaw) * 0.25 - Math.sin(yaw) * 0.6 * s); }; cam.lookAt(v.x, v.y + 0.03, v.z); cam.updateMatrixWorld(true); R.render(XM.scene, cam);
      const cv = document.createElement('canvas'), w = R.domElement.width, h = R.domElement.height; cv.width = 180; cv.height = 180; cv.getContext('2d').drawImage(R.domElement, w / 2 - 120, h / 2 - 120, 240, 240, 0, 0, 180, 180); frames.push(cv.toDataURL('image/jpeg', 0.9)); } }
  return { sd, frames, vals }; });
res.frames.forEach((d, i) => fs.writeFileSync(`${outDir}/drum_${String(i).padStart(2, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')));
console.log('DRUM', res.sd, JSON.stringify(res.vals.slice(10, 40)));
