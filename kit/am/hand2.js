// Michael's mug (stick parked) and stick; Nan drumming (wider, her drumming hand); pointing, side-on
const fs = require('fs'); const outDir = process.env.OUTDIR; fs.mkdirSync(outDir, { recursive: true });
const res = await ev(async () => {
  const T = XM.THREE, R = XM.renderer, cam = new T.PerspectiveCamera(30, R.domElement.width / R.domElement.height, 0.02, 50), v = new T.Vector3();
  const life = XM.game.life; life.on = false; const H = life.habits;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  for (let i = 0; i < 400; i++) XM.sim(1 / 30);
  const hide = () => XM.cast.forEach((c, i) => { c.active = false; c.habitT = 1e9; c.rag.group.visible = false; c.rag.placeAt(-12 + i * 0.01, 30 + i * 2, 0); c.say = () => false; if (c.habit) H.stop(c); c.fidgetAt = 1e12; c.lookNext = 1e12; });
  const shot = (c, side, d, sideOff, up = 0.06, W = 260) => { const r = c.rag; r.tip('lArm' + side, v); const yaw = r.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw);
    cam.position.set(v.x + fx * d + sx * sideOff, v.y + up, v.z + fz * d + sz * sideOff); cam.lookAt(v.x, v.y, v.z); cam.updateMatrixWorld(true); R.render(XM.scene, cam);
    const cv = document.createElement('canvas'), w = R.domElement.width, h = R.domElement.height; cv.width = W; cv.height = W; cv.getContext('2d').drawImage(R.domElement, w / 2 - 190, h / 2 - 190, 380, 380, 0, 0, W, W); return cv.toDataURL('image/jpeg', 0.9); };
  const use = (id) => { hide(); const c = XM.cast.find(c => c.id === id); c.rag.group.visible = true; c.rag.placeAt(1.5, -10.6, 0); c.state = 'idle'; c.faceYaw = 0; c.lookAt = null; XM.player.rig.position.set(-12, XM.player.rig.position.y, 4); if (c.motion) { c.motion.drumT = 1e9; c.motion.drumU = -1; } return c; };
  const out = {};
  let c = use('michael'); try { c.stick.park(); } catch (e) {} for (let i = 0; i < 40; i++) XM.sim(1 / 30); H.start(c, 'sip', { dur: 9 }); for (let i = 0; i < 75; i++) XM.sim(1 / 30);
  out.m_mug_front = shot(c, 'R', 0.45, -0.1); out.m_mug_side = shot(c, 'R', 0.05, -0.45); H.stop(c);
  c = use('michael'); c.stick.mode = 'hand'; c.stick.tipSet = false; for (let i = 0; i < 60; i++) XM.sim(1 / 30); out.m_stick = shot(c, 'R', 0.42, -0.2, 0.1);
  for (const id of ['joan', 'lisa', 'jimmy']) { c = use(id); for (let i = 0; i < 30; i++) XM.sim(1 / 30); H.start(c, 'point', { dur: 6 }); for (let i = 0; i < 60; i++) XM.sim(1 / 30); out[id + '_point'] = shot(c, 'R', 0.1, -0.5, 0.05); H.stop(c); }
  c = use('joan'); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.motion.drumT = 0; XM.sim(1 / 60); const sd = c.motion.drumSide === 'lArmL' ? 'L' : 'R'; out.drumSide = sd; out.drum = [];
  for (let i = 0; i < 40; i++) { XM.sim(1 / 60); if (i >= 10 && i % 2 === 0) out.drum.push(shot(c, sd, 0.38, sd === 'L' ? 0.12 : -0.12, 0.04, 200)); }
  return out; });
const save = (p, d) => fs.writeFileSync(p, Buffer.from(d.split(',')[1], 'base64'));
for (const k in res) { if (Array.isArray(res[k])) res[k].forEach((d, i) => save(`${outDir}/${k}_${String(i).padStart(2, '0')}.jpg`, d)); else if (typeof res[k] === 'string' && res[k].startsWith('data:')) save(`${outDir}/${k}.jpg`, res[k]); }
console.log('H2 side', res.drumSide);
