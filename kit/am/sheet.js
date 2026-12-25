// motion sheets: per person, per moment: a strip of frames (cropped round them) + a wide panel with the paths traced
// (hand orange, head cyan, chest green, pelvis white) + numbers. env: WHO (comma ids), OUT dir prefix via outprefix arg
const fs = require('fs');
const WHO = (process.env.WHO || 'joan,jimmy,michael,lisa').split(',');
const ACTS = (process.env.ACTS || 'setoff,stop,turn,sit,stand,react,reach,talk,idle').split(',');
await ev(async () => { for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); } });
await ev(() => {
  const T = XM.THREE, R = XM.renderer, cam = new T.PerspectiveCamera(42, R.domElement.width / R.domElement.height, 0.05, 200), V = () => new T.Vector3(), q = new T.Quaternion(), v = new T.Vector3();
  const life = XM.game.life;
  const MS = window.MS = {};
  MS.hideAll = () => { XM.cast.forEach((c, i) => { c.active = false; c.habitT = 1e9; c.lookNext = 1e12; c.rag.group.visible = false; c.rag.placeAt(-12 + i * 0.01, 30 + i * 2, 0); c.state = 'idle'; if (c.habit) life.habits.stop(c); c.habitT = 1e9; c.say = () => false; });
    if (XM.teddy) { XM.teddy.x = 40; XM.teddy.z = 40; } life.on = false; };
  MS.get = (id) => XM.cast.find(c => c.id === id);
  MS.use = (id, x, z, yaw) => { MS.hideAll(); const c = MS.get(id); c.rag.group.visible = true; c.rag.placeAt(x, z, yaw); c.state = 'idle'; c.stateT = 5; c.faceYaw = yaw; c.seated = false; c.lookAt = null; c.headExtra = null; c.fidgetAt = 1e12; c.nextMove = 1e9;
    // the player well away, so nobody turns to face you (except the staging test, which brings you over)
    XM.player.rig.position.set(x - 14, XM.player.rig.position.y, z + 14); for (let i = 0; i < 45; i++) XM.sim(1 / 30); return c; };
  const pitchOf = (qq) => { v.set(0, 0, 1).applyQuaternion(qq); return Math.atan2(-v.y, Math.hypot(v.x, v.z)); };
  const yawOf = (qq) => { v.set(0, 0, 1).applyQuaternion(qq); return Math.atan2(v.x, v.z); };
  const rollOf = (qq) => { v.set(1, 0, 0).applyQuaternion(qq); return Math.asin(Math.max(-1, Math.min(1, v.y))); };
  MS.sample = (c) => { const r = c.rag, P = r.parts; const g = (n) => { const b = P[n].body.position; return [b.x, b.y, b.z]; };
    const hq = r.partQuat('head', new T.Quaternion()), cq = r.partQuat('chest', new T.Quaternion()), pq = r.partQuat('pelvis', new T.Quaternion());
    const tipR = r.tip('lArmR', V()), tipL = r.tip('lArmL', V());
    const ci = r.list.indexOf(P.chest), pi = r.list.indexOf(P.pelvis), cs = r.bones[ci].scale, ps = r.bones[pi].scale;
    const uL = V().set(0, -1, 0); const dL = r.parts.uArmL.def.dir.clone().applyQuaternion(r.partQuat('uArmL', new T.Quaternion())), dR = r.parts.uArmR.def.dir.clone().applyQuaternion(r.partQuat('uArmR', new T.Quaternion()));
    const fL = r.parts.lArmL.def.dir.clone().applyQuaternion(r.partQuat('lArmL', new T.Quaternion())), fR = r.parts.lArmR.def.dir.clone().applyQuaternion(r.partQuat('lArmR', new T.Quaternion()));
    // (arm directions into the body's own frame, R mirrored: twinning = how close L is to mirrored R)
    const iy = -r.yaw, rot = (d) => { const s = Math.sin(iy), co = Math.cos(iy); return [d.x * co + d.z * s, d.y, -d.x * s + d.z * co]; };
    const aL = rot(dL), aR = rot(dR), bL = rot(fL), bR = rot(fR);
    const twin = Math.acos(Math.min(1, aL[0] * -aR[0] + aL[1] * aR[1] + aL[2] * aR[2])) + Math.acos(Math.min(1, bL[0] * -bR[0] + bL[1] * bR[1] + bL[2] * bR[2]));
    return { t: c.t, x: r.root.x, z: r.root.z, yaw: r.yaw, bob: r.bob, sway: r.swayX || 0, pel: g('pelvis'), chest: g('chest'), head: g('head'), hand: [tipR.x, tipR.y, tipR.z], handL: [tipL.x, tipL.y, tipL.z],
      cP: pitchOf(cq), hP: pitchOf(hq), hY: yawOf(hq), cY: yawOf(cq), pY: yawOf(pq), cR: rollOf(cq), pR: rollOf(pq), cs: [cs.x, cs.y, cs.z], ps: [ps.x, ps.y, ps.z], state: c.state, seated: !!c.seated, twin, sp: c.curSp || 0 };
  };
  // the camera side-on (or wherever): from `eye`, looking at `at`
  MS.camAt = (eye, at) => { cam.position.set(...eye); cam.up.set(0, 1, 0); cam.lookAt(at[0], at[1], at[2]); cam.updateMatrixWorld(true); };
  MS.proj = (p) => { v.set(p[0], p[1], p[2]).project(cam); return [(v.x * 0.5 + 0.5) * R.domElement.width, (-v.y * 0.5 + 0.5) * R.domElement.height]; };
  // run `n` steps of dt, sampling each; render a frame every `every` steps (cropped round the pelvis), camera fixed
  MS.run = (c, n, dt, every, eye, at, cw, ch, onStep) => { const S = [], F = [], W = R.domElement.width, H = R.domElement.height;
    for (let i = 0; i <= n; i++) { if (i) { onStep && onStep(i); XM.sim(dt); } const s = MS.sample(c); S.push(s);
      if (i % every === 0) { MS.camAt(eye, at); R.render(XM.scene, cam); const pp = MS.proj([s.pel[0], s.pel[1] + 0.05, s.pel[2]]); const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        cv.getContext('2d').drawImage(R.domElement, pp[0] - cw / 2, pp[1] - ch * 0.56, cw, ch, 0, 0, cw, ch); F.push({ cv, i, t: (i * dt).toFixed(2) }); } }
    // the wide panel: the last frame with every sample's path drawn on
    MS.camAt(eye, at); R.render(XM.scene, cam); const pan = document.createElement('canvas'); pan.width = W; pan.height = H; const g = pan.getContext('2d'); g.drawImage(R.domElement, 0, 0);
    const path = (key, col) => { g.fillStyle = col; for (const s of S) { const p = MS.proj(s[key]); g.fillRect(p[0] - 2, p[1] - 2, 4, 4); } };
    path('pel', '#ffffff'); path('chest', '#3f3'); path('head', '#0ff'); path('hand', '#f90'); path('handL', '#f3f');
    return { S, F, pan };
  };
  MS.compose = (title, rows, cw, ch, panW) => {      // rows: [{label, F, pan, note}]
    const n = Math.max(...rows.map(r => r.F.length)), lw = 150, W = lw + n * cw + (panW ? panW + 10 : 0), H = 40 + rows.length * (ch + 26);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#1b1d22'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.fillText(title, 10, 26);
    rows.forEach((row, k) => { const y = 40 + k * (ch + 26); g.fillStyle = '#ddd'; g.font = 'bold 15px sans-serif'; g.fillText(row.label, 8, y + 20); g.font = '12px sans-serif'; g.fillStyle = '#aaa';
      (row.note || '').split('\n').forEach((l, j) => g.fillText(l, 8, y + 42 + j * 15));
      row.F.forEach((f, j) => { g.drawImage(f.cv, lw + j * cw, y); g.fillStyle = '#ff0'; g.font = '11px monospace'; g.fillText(f.t + 's', lw + j * cw + 3, y + ch - 4); g.strokeStyle = '#333'; g.strokeRect(lw + j * cw, y, cw, ch); });
      if (panW && row.pan) { const ph = ch, pw = panW, sx = row.pan.width, sy = row.pan.height; g.drawImage(row.pan, 0, 0, sx, sy, lw + n * cw + 10, y, pw, ph); } });
    return cv.toDataURL('image/png');
  };
});
const tag = process.env.TAG || 'x', outDir = process.env.OUTDIR;
const all = {};
for (const id of WHO) {
  const rows = await ev(async ({ id, ACTS }) => {
    const MS = window.MS, life = XM.game.life, D = 1 / 30, out = {}, CW = 240, CH = 360;
    const X0 = 1.5, Z0 = -10.6;      // (the lawn: open, well lit)
    const side = (c, d = 3.3) => { const x = c.rag.root.x, z = c.rag.root.z; return { eye: [x + d, 1.05, z], at: [x, 0.9, z] }; };
    if (ACTS.includes('setoff')) { const c = MS.use(id, X0, Z0, 0), cm = side(c, 3.6); cm.at[2] += 0.7; cm.eye[2] += 0.7; c.goTo(X0, Z0 + 3.2, 0.85);
      const R = MS.run(c, 42, D, 3, cm.eye, cm.at, CW, CH); out.setoff = R; }
    if (ACTS.includes('stop')) { const c = MS.use(id, X0, Z0 - 0.4, 0); c.goTo(X0, Z0 + 1.6, 0.85); let k = 0; while (c.state === 'walk' && k < 200) { XM.sim(D); k++; if (c.rag.root.z > Z0 + 0.9 && c.state === 'walk') break; }
      const cm = side(c, 3.4); cm.at[2] = Z0 + 1.4; cm.eye[2] = Z0 + 1.4; out.stop = MS.run(c, 48, D, 3, cm.eye, cm.at, CW, CH); }
    if (ACTS.includes('turn')) { const c = MS.use(id, X0, Z0, Math.PI / 2); const cm = { eye: [X0 + 0.4, 1.15, Z0 + 3.3], at: [X0, 0.95, Z0] }; c.faceYaw = Math.PI / 2 + 2.5;
      out.turn = MS.run(c, 45, D, 3, cm.eye, cm.at, CW, CH); }
    if (ACTS.includes('sit') || ACTS.includes('stand')) { const s = XM.room.seats.find(s => Math.abs(s.x - 25.1) < 0.01 && Math.abs(s.z + 17.85) < 0.01); s.who = null;
      const sx = s.x + Math.sin(s.yaw) * 0.75, sz = s.z + Math.cos(s.yaw) * 0.75;
      const c = MS.use(id, sx, sz, s.yaw), cm = { eye: [s.x + Math.sin(s.yaw) * 1.2 + Math.cos(s.yaw) * 3.2, 1.0, s.z + Math.cos(s.yaw) * 1.2 - Math.sin(s.yaw) * 3.2], at: [s.x + Math.sin(s.yaw) * 0.4, 0.75, s.z + Math.cos(s.yaw) * 0.4] };
      s.who = c; c.life = { k: 'sit', seat: s, go: 0, sat: false, until: 1e9 };
      if (ACTS.includes('sit')) out.sit = MS.run(c, 48, D, 3, cm.eye, cm.at, CW, CH, (i) => { if (i === 1) c.backTo(s.x, s.z, s.yaw, true); });
      else { c.backTo(s.x, s.z, s.yaw, true); for (let i = 0; i < 60; i++) XM.sim(D); }
      c.life = { k: 'sit', seat: s, go: 0, sat: true, until: 1e9 }; for (let i = 0; i < 30; i++) XM.sim(D);
      if (ACTS.includes('stand')) out.stand = MS.run(c, 48, D, 3, cm.eye, cm.at, CW, CH, (i) => { if (i === 1) life.standUp(c); });
      c.seated = false; c.life = { k: 'none' }; }
    if (ACTS.includes('react')) { const c = MS.use(id, X0, Z0, Math.PI / 2), cm = side(c, 3.2); cm.eye = [X0, 1.05, Z0 - 3.2];
      out.react = MS.run(c, 36, D, 2, cm.eye, cm.at, CW, CH, (i) => { if (i === 2) { c.flinch(new XM.THREE.Vector3(1, 0, 0), 1); life.habits.start(c, 'startle'); } }); }
    if (ACTS.includes('reach')) { const c = MS.use(id, X0, Z0, Math.PI / 2), cm = { eye: [X0 + 0.3, 1.2, Z0 - 2.4], at: [X0, 1.05, Z0] };
      life.habits.start(c, 'sip', { dur: 4 }); out.reach = MS.run(c, 66, D, 4, cm.eye, cm.at, CW, CH); }
    if (ACTS.includes('talk')) { const c = MS.use(id, X0, Z0, 0); c.faceYaw = null; c.say = () => false;
      XM.player.rig.position.set(X0 + 4.5, XM.player.rig.position.y, Z0 + 0.3); c.speakT = 4; c.bubble.visible = false; const cm = { eye: [X0 - 0.5, 1.4, Z0 + 3.2], at: [X0 + 0.4, 0.9, Z0] };
      out.talk = MS.run(c, 45, D, 5, cm.eye, cm.at, CW, CH, (i) => { c.speakT = Math.max(c.speakT, 2); }); }
    if (ACTS.includes('idle')) { const c = MS.use(id, X0, Z0, Math.PI / 2), cm = side(c, 2.6); cm.eye = [X0, 1.3, Z0 - 2.6]; cm.at = [X0, 1.2, Z0];
      out.idle = MS.run(c, 300, D, 30, cm.eye, cm.at, CW, CH); }
    // the numbers and the pictures back to node
    const res = {}; for (const k in out) res[k] = { S: out[k].S, frames: out[k].F.map(f => ({ t: f.t, png: f.cv.toDataURL('image/png') })), pan: out[k].pan.toDataURL('image/jpeg', 0.8) };
    return res;
  }, { id, ACTS });
  all[id] = rows;
  for (const k in rows) { fs.mkdirSync(outDir + '/' + k, { recursive: true });
    rows[k].frames.forEach((f, j) => fs.writeFileSync(`${outDir}/${k}/${id}_${String(j).padStart(2, '0')}.png`, Buffer.from(f.png.split(',')[1], 'base64')));
    fs.writeFileSync(`${outDir}/${k}/${id}_pan.jpg`, Buffer.from(rows[k].pan.split(',')[1], 'base64'));
    fs.writeFileSync(`${outDir}/${k}/${id}.json`, JSON.stringify(rows[k].S)); }
  console.log('DONE', id, Object.keys(rows).join(','));
}
