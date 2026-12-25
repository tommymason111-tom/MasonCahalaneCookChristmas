// face + shoulder sheet: close-ups of talking, chewing chocolate, a laugh, a flinch; per person; frames every 3 steps
const fs = require('fs'); const outDir = process.env.OUTDIR; fs.mkdirSync(outDir, { recursive: true });
const WHO = (process.env.WHO || 'joan,lisa,sophie,jimmy').split(',');
const res = await ev(async (WHO) => {
  const T = XM.THREE, R = XM.renderer, cam = new T.PerspectiveCamera(24, R.domElement.width / R.domElement.height, 0.05, 50), v = new T.Vector3();
  const life = XM.game.life; life.on = false;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  const hide = () => XM.cast.forEach((c, i) => { c.active = false; c.habitT = 1e9; c.rag.group.visible = false; c.rag.placeAt(-12 + i * 0.01, 30 + i * 2, 0); c.say = () => false; if (c.habit) life.habits.stop(c); c.habitT = 1e9; c.fidgetAt = 1e12; c.lookNext = 1e12; });
  const out = {}, D = 1 / 30;
  for (const id of WHO) {
    out[id] = {};
    for (const act of ['talk', 'chew', 'laugh', 'flinch']) {
      hide(); const c = XM.cast.find(c => c.id === id); c.rag.group.visible = true; c.rag.placeAt(1.5, -10.6, 0); c.state = 'idle'; c.faceYaw = 0; c.lookAt = null; c.headExtra = null;
      XM.player.rig.position.set(-12, XM.player.rig.position.y, 4);
      for (let i = 0; i < 45; i++) XM.sim(D);
      const frames = [], stat = [];
      for (let i = 0; i <= 36; i++) {
        if (i === 1) { if (act === 'talk') { c.speakT = 4; if (c.bubble) c.bubble.visible = false; }
          if (act === 'chew') { if (c.motion && c.motion.chew) c.motion.chew(3); life.habits.start(c, 'choc', { dur: 1.2 }); }
          if (act === 'laugh') life.habits.start(c, 'laugh', { dur: 3 });
          if (act === 'flinch') { c.flinch(new T.Vector3(1, 0, 0), 1); life.habits.start(c, 'startle'); } }
        if (act === 'talk') { c.speakT = Math.max(c.speakT, 2); if (c.bubble) c.bubble.visible = false; }
        if (i) XM.sim(D);
        const F = c.rag.rig; stat.push({ jaw: F ? +(F.params.jaw || 0).toFixed(3) : 0, sh: c.motion && c.motion.stat.shrug ? +c.motion.stat.shrug.toFixed(3) : 0 });
        if (i % 3 === 0) { const H = c.rag.parts.head.body.position; cam.position.set(H.x + 0.25, H.y - 0.12, H.z + 1.25); cam.lookAt(H.x, H.y - 0.17, H.z); cam.updateMatrixWorld(true); R.render(XM.scene, cam);
          const cv = document.createElement('canvas'), W = R.domElement.width, Hh = R.domElement.height; cv.width = 220; cv.height = 300; cv.getContext('2d').drawImage(R.domElement, W / 2 - 165, Hh / 2 - 260, 330, 450, 0, 0, 220, 300); frames.push(cv.toDataURL('image/jpeg', 0.85)); }
      }
      out[id][act] = { frames, stat };
    }
  }
  return out;
}, WHO);
for (const id in res) for (const act in res[id]) { const d = `${outDir}/${act}`; fs.mkdirSync(d, { recursive: true }); res[id][act].frames.forEach((f, i) => fs.writeFileSync(`${d}/${id}_${String(i).padStart(2, '0')}.jpg`, Buffer.from(f.split(',')[1], 'base64'))); fs.writeFileSync(`${d}/${id}.json`, JSON.stringify(res[id][act].stat)); }
console.log('FACE DONE');
