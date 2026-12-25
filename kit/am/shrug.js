const fs = require('fs'); const outDir = process.env.OUTDIR; fs.mkdirSync(outDir, { recursive: true });
const res = await ev(async () => {
  const T = XM.THREE, R = XM.renderer, cam = new T.PerspectiveCamera(30, R.domElement.width / R.domElement.height, 0.05, 50);
  const life = XM.game.life; life.on = false;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  const out = {};
  for (const id of ['joan', 'lisa', 'jimmy', 'sophie']) {
    XM.cast.forEach((c, i) => { c.active = false; c.habitT = 1e9; c.rag.group.visible = false; c.rag.placeAt(-12 + i * 0.01, 30 + i * 2, 0); c.say = () => false; if (c.habit) life.habits.stop(c); });
    const c = XM.cast.find(c => c.id === id); c.rag.group.visible = true; c.rag.placeAt(1.5, -10.6, 0); c.state = 'idle'; c.faceYaw = 0; c.lookAt = null; c.fidgetAt = 1e12;
    for (let i = 0; i < 60; i++) XM.sim(1 / 30);
    const M = c.motion, F = c.rag.rig, orig = M.face.bind(M); out[id] = { shots: {}, lift: {} };
    const H = c.rag.parts.head.body.position.clone();
    for (const a of [0, 0.08, -0.08, 0.16, 0]) {
      M.face = (RR, dt) => { orig(RR, dt); const Lq = RR.clav[0], Rq = RR.clav[1]; Lq.q.setFromAxisAngle(new T.Vector3(0, 0, 1), Lq.sg * a); Rq.q.setFromAxisAngle(new T.Vector3(0, 0, 1), Rq.sg * a); F.pose.clavicleL = Lq.q; F.pose.clavicleR = Rq.q; M.shr[0] = 0; M.shr[1] = 0; };
      if (a === 0) { XM.sim(1 / 30); XM.sim(1 / 30); M.face = orig; } { const Lq = M.rig.clav[0], Rq = M.rig.clav[1]; Lq.q.setFromAxisAngle(new T.Vector3(0, 0, 1), Lq.sg * a); Rq.q.setFromAxisAngle(new T.Vector3(0, 0, 1), Rq.sg * a); F.pose.clavicleL = Lq.q; F.pose.clavicleR = Rq.q; const up = F.update; F._motion = null; F.update = Object.getPrototypeOf(F).update; F.update(1e-6); F.update = up; F._motion = M; }
      c.rag.group.updateMatrixWorld(true); c.rag.mesh.skeleton.update();
      const mesh = c.rag.mesh, g = mesh.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, v = new T.Vector3(); mesh.updateMatrixWorld(true);
      const bonesAll = c.rag.bones, lifts = [];
      for (const nm of ['clavicleL', 'clavicleR']) { const bi = bonesAll.findIndex(b => b.name === nm); if (!out[id]['idx' + nm]) { const L = []; for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === bi && sw.getComponent(i, k) > 0.4) { L.push(i); break; } out[id]['idx' + nm] = L; }
        const L = out[id]['idx' + nm]; let sy = 0, mx = -1e9; const ys = [];
        for (const i of L) { mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); ys.push(v.y); }
        lifts.push(ys); }
      out[id].lift[a] = lifts;
      if (a !== 0) { const z = out[id].lift[0]; out[id]['d' + a] = lifts.map((ys, sd) => { let m = 0, mx = 0; ys.forEach((y, j) => { const d = y - z[sd][j]; m += d; mx = Math.max(mx, d); }); return [+(m / ys.length * 100).toFixed(2), +(mx * 100).toFixed(2), ys.length]; }); }
      cam.position.set(H.x, H.y - 0.3, H.z + 1.6); cam.lookAt(H.x, H.y - 0.3, H.z); cam.updateMatrixWorld(true); R.render(XM.scene, cam); out[id].shots[a] = R.domElement.toDataURL('image/jpeg', 0.9);
    }
    M.face = orig;
  }
  for (const id in out) { delete out[id].idxclavicleL; delete out[id].idxclavicleR; delete out[id].lift; }
  return out;
});
for (const id in res) { console.log('LIFT', id, ['d0.08','d-0.08','d0.16'].map(k => k + JSON.stringify(res[id][k])).join(' ')); for (const a in res[id].shots) fs.writeFileSync(`${outDir}/${id}_${a}.jpg`, Buffer.from(res[id].shots[a].split(',')[1], 'base64')); }
