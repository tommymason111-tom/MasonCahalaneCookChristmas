const fs = require('fs'); const outDir = process.env.OUTDIR; fs.mkdirSync(outDir, { recursive: true });
const WHO = (process.env.WHO || 'paul').split(',');
const res = await ev(async (WHO) => {
  const T = XM.THREE, R = XM.renderer, cam = new T.PerspectiveCamera(28, R.domElement.width / R.domElement.height, 0.02, 50), v = new T.Vector3();
  const life = XM.game.life; life.on = false; const H = life.habits;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  const hide = () => XM.cast.forEach((c, i) => { c.active = false; c.habitT = 1e9; c.rag.group.visible = false; c.rag.placeAt(-12 + i * 0.01, 30 + i * 2, 0); c.say = () => false; if (c.habit) H.stop(c); c.habitT = 1e9; c.fidgetAt = 1e12; c.lookNext = 1e12; });
  const grab = (cx, cy, s, W = 200) => { const cv = document.createElement('canvas'), w = R.domElement.width, h = R.domElement.height; cv.width = W; cv.height = W; cv.getContext('2d').drawImage(R.domElement, w / 2 - s / 2 + cx, h / 2 - s / 2 + cy, s, s, 0, 0, W, W); return cv.toDataURL('image/jpeg', 0.88); };
  const hpos = (c, side) => { const r = c.rag; r.group.updateMatrixWorld(true); const a = r.bones[r.handBone['lArm' + side]].getWorldPosition(new T.Vector3()), b = r.tip('lArm' + side, new T.Vector3()); return a.lerp(b, 0.45); };
  const shot = (c, side, dist, ang, s = 340, P = null) => { const r = c.rag; if (P) v.copy(P); else v.copy(hpos(c, side)); const yaw = r.yaw + ang; cam.position.set(v.x + Math.sin(yaw) * dist, v.y + 0.08, v.z + Math.cos(yaw) * dist); cam.lookAt(v); cam.updateMatrixWorld(true); R.render(XM.scene, cam); return grab(0, 0, s); };
  const out = {};
  for (const id of WHO) { hide(); const c = XM.cast.find(c => c.id === id); c.rag.group.visible = true; c.rag.placeAt(1.5, -10.6, 0); c.state = 'idle'; c.faceYaw = 0; c.lookAt = null; c.headExtra = null;
    XM.player.rig.position.set(-12, XM.player.rig.position.y, 4); if (c.stick && c.stick.mode === 'hand') { try { c.stick.park(); } catch (e) {} }
    if (c.motion) { c.motion.drumT = 1e9; c.motion.drumU = -1; } for (let i = 0; i < 40; i++) XM.sim(1 / 30);
    const o = out[id] = { shots: {} }; const hp = c.rag.handPose.lArmR;
    // the point: wide front, side, and what the hand pose is
    H.start(c, 'point', { dur: 6 }); for (let i = 0; i < 60; i++) XM.sim(1 / 30);
    o.pointHP = Object.fromEntries(['curl','mid','index','ring','pinky','thumb'].map(k => [k, hp[k] != null ? +hp[k].toFixed(2) : null]));
    o.shots.pFront = shot(c, 'R', 0.9, 0, 600); o.shots.pSide = shot(c, 'R', 0.9, -Math.PI / 2, 600); o.shots.pClose = shot(c, 'R', 0.5, -1.57, 400); o.shots.pClose2 = shot(c, 'R', 0.5, -0.5, 400); H.stop(c);
    // a curl sweep with the idle finger layer off
    for (let i = 0; i < 40; i++) XM.sim(1 / 30); const P0 = null; const mf = c.motion.fingers; c.motion.fingers = () => {}; const keep = c.curlTo;
    for (const cv of []) { for (let i = 0; i < 4; i++) { hp.curl = hp.mid = hp.index = hp.ring = hp.pinky = cv; hp.thumb = Math.min(0.6, 0.75 * cv); hp.heldF = c.rag.frameNo; XM.sim(1 / 30); }
      o['dbg' + cv] = [hp.curl, hp.index, hp.mid, hp.thumb, hp.heldF, c.rag.frameNo].map(x => x == null ? null : +(+x).toFixed(2)); o.shots['c' + cv] = shot(c, 'R', 0.55, 0, 520, P0); o.shots['s' + cv] = shot(c, 'R', 0.55, -1.57, 520, P0); }
    c.motion.fingers = mf; hp.heldF = null;
  }
  return out; }, WHO);
const save = (p, d) => fs.writeFileSync(p, Buffer.from(d.split(',')[1], 'base64'));
for (const id in res) { const o = res[id]; for (const k in o.shots) save(`${outDir}/${id}_${k}.jpg`, o.shots[k]); delete o.shots; console.log('PD', id, JSON.stringify(o)); }
