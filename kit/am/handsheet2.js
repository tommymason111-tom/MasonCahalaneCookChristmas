// hands sheet: close-ups of each person's right hand: relaxed, holding a mug / phone / chocolate (and Michael's stick),
// closing round the mug (frames), pointing; Nan drumming; plus the fits' contacts (thumb included)
const fs = require('fs'); const outDir = process.env.OUTDIR; fs.mkdirSync(outDir, { recursive: true });
const WHO = (process.env.WHO || 'joan,lisa,michael,paul,jimmy,sophie').split(',');
const res = await ev(async (WHO) => {
  const T = XM.THREE, R = XM.renderer, cam = new T.PerspectiveCamera(28, R.domElement.width / R.domElement.height, 0.02, 50), v = new T.Vector3(), q = new T.Quaternion();
  const life = XM.game.life; life.on = false; const H = life.habits;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  // the fits are worked out in the background: give them time
  for (let i = 0; i < 400; i++) XM.sim(1 / 30);
  const hide = () => XM.cast.forEach((c, i) => { c.active = false; c.habitT = 1e9; c.rag.group.visible = false; c.rag.placeAt(-12 + i * 0.01, 30 + i * 2, 0); c.say = () => false; if (c.habit) H.stop(c); c.habitT = 1e9; c.fidgetAt = 1e12; c.lookNext = 1e12; });
  const D = 1 / 30, out = {};
  const shotHand = (c, side = 'R', dist = 0.42, W = 240, Hh = 240) => { const r = c.rag; r.group.updateMatrixWorld(true); r.tip('lArm' + side, v); v.lerp(r.bones[r.handBone['lArm' + side]].getWorldPosition(new T.Vector3()), 0.4); const yaw = r.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw), sg = side === 'R' ? -1 : 1;
    cam.position.set(v.x + fx * dist + sx * sg * 0.18, v.y + 0.08, v.z + fz * dist + sz * sg * 0.18); cam.lookAt(v.x, v.y, v.z); cam.updateMatrixWorld(true); R.render(XM.scene, cam);
    const cv = document.createElement('canvas'), w = R.domElement.width, h = R.domElement.height; cv.width = W; cv.height = Hh; cv.getContext('2d').drawImage(R.domElement, w / 2 - 170, h / 2 - 170, 340, 340, 0, 0, W, Hh); return cv.toDataURL('image/jpeg', 0.88); };
  const use = (id) => { hide(); const c = XM.cast.find(c => c.id === id); c.rag.group.visible = true; c.rag.placeAt(1.5, -10.6, 0); c.state = 'idle'; c.faceYaw = 0; c.lookAt = null; c.headExtra = null;
    XM.player.rig.position.set(-12, XM.player.rig.position.y, 4); if (c.stick && c.stick.mode === 'hand' && !use.keepStick) { try { c.stick.park(); } catch (e) {} } if (c.motion) { c.motion.drumT = 1e9; c.motion.drumU = -1; } for (let i = 0; i < 40; i++) XM.sim(D); return c; };
  for (const id of WHO) {
    const o = out[id] = { shots: {}, fits: {}, cut: null };
    let c = use(id); o.cut = c.rag.handCutInfo || null;
    o.shots.relaxedR = shotHand(c, 'R'); o.shots.relaxedL = shotHand(c, 'L');
    // closing round the mug: frames
    H.start(c, 'sip', { dur: 9 }); o.shots.close = []; for (let i = 0; i < 30; i++) { XM.sim(D); if (i % 3 === 2) o.shots.close.push(shotHand(c, 'R')); }
    for (const [hab, nm] of [['sip', 'mug'], ['scroll', 'phone'], ['choc', 'choc']]) {
      c = use(id); H.start(c, hab, { dur: 9 }); for (let i = 0; i < 75; i++) XM.sim(D); o.shots[nm] = shotHand(c, 'R');
      const hp = c.rag.handPose.lArmR; o[nm + 'HP'] = { curl: +(hp.curl || 0).toFixed(2), mid: +(hp.mid || 0).toFixed(2), index: hp.index != null ? +hp.index.toFixed(2) : null, ring: hp.ring != null ? +hp.ring.toFixed(2) : null, pinky: hp.pinky != null ? +hp.pinky.toFixed(2) : null, thumb: hp.thumb != null ? +hp.thumb.toFixed(2) : null };
      const m = c.props && c.props[hab === 'sip' ? 'mug' : hab === 'scroll' ? 'phone' : 'choc'] || Object.values(c.props || {}).find(p => p.visible);
      const G = m && m.userData.npcGrip, F = G && G.fits && G.fits.lArmR; if (F) o.fits[nm] = { thumb: F.thumb, per: F.per, curl: +F.curl.toFixed(2), touch: F.touch, contacts: F.contacts, deepMM: F.deepMM };
      H.stop(c); }
    c = use(id); H.start(c, 'point', { dur: 6 }); for (let i = 0; i < 60; i++) XM.sim(D); o.shots.point = shotHand(c, 'R', 0.55); { const r = c.rag, ys = r.yaw; r.group.updateMatrixWorld(true); r.tip('lArmR', v); v.lerp(r.bones[r.handBone.lArmR].getWorldPosition(new T.Vector3()), 0.4); cam.position.set(v.x - Math.cos(ys) * 0.5, v.y + 0.05, v.z + Math.sin(ys) * 0.5); cam.lookAt(v); cam.updateMatrixWorld(true); R.render(XM.scene, cam); const cv = document.createElement('canvas'), w = R.domElement.width, h = R.domElement.height; cv.width = 240; cv.height = 240; cv.getContext('2d').drawImage(R.domElement, w / 2 - 200, h / 2 - 200, 400, 400, 0, 0, 240, 240); o.shots.pointSide = cv.toDataURL('image/jpeg', 0.88); } H.stop(c);
    if (id === 'michael' && c.stick) { use.keepStick = true; c = use(id); use.keepStick = false; if (c.stick.mode !== 'hand') { c.stick.mode = 'hand'; c.stick.tipSet = false; } for (let i = 0; i < 60; i++) XM.sim(D); o.shots.stick = shotHand(c, 'R', 0.5); o.stickMode = c.stick.mode; }
    if (id === 'joan' && c.motion) { c = use(id); c.motion.drumT = 0; c.motion.drumU = -1; o.shots.drum = []; for (let i = 0; i < 24; i++) { XM.sim(1 / 60); if (i >= 6 && i % 2 === 0) o.shots.drum.push(shotHand(c, c.motion.drumSide === 'lArmL' ? 'L' : 'R', 0.36)); } o.drumSide = c.motion.drumSide; }
  }
  return out;
}, WHO);
const save = (p, d) => fs.writeFileSync(p, Buffer.from(d.split(',')[1], 'base64'));
for (const id in res) { const o = res[id];
  for (const k in o.shots) { const s = o.shots[k]; if (Array.isArray(s)) s.forEach((d, i) => save(`${outDir}/${id}_${k}_${String(i).padStart(2, '0')}.jpg`, d)); else save(`${outDir}/${id}_${k}.jpg`, s); }
  delete o.shots; console.log('HAND', id, JSON.stringify(o)); }
console.log('HANDS DONE');
