const fs = require('fs'); const outDir = process.env.OUTDIR; fs.mkdirSync(outDir, { recursive: true });
const id = process.env.WHO || 'joan';
const res = await ev(async ([id, process_far]) => {
  const T = XM.THREE, R = XM.renderer, cam = new T.PerspectiveCamera(22, R.domElement.width / R.domElement.height, 0.05, 50);
  const life = XM.game.life; life.on = false;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  XM.cast.forEach((c, i) => { c.active = false; c.habitT = 1e9; c.rag.group.visible = false; c.rag.placeAt(-12 + i * 0.01, 30 + i * 2, 0); c.say = () => false; if (c.habit) life.habits.stop(c); });
  const c = XM.cast.find(c => c.id === id); c.rag.group.visible = true; c.rag.placeAt(1.5, -10.6, 0); c.state = 'idle'; c.faceYaw = 0; c.fidgetAt = 1e12; c.lookAt = null;
  XM.player.rig.position.set(-12, XM.player.rig.position.y, 4);
  for (let i = 0; i < 60; i++) XM.sim(1/30);
  const F = c.rag.rig, M = c.motion; const info = { rig: !!F, names: F ? F.names.length : 0, hooked: !!(F && F._motion) };
  const H = c.rag.parts.head.body.position, top = H.y;
  const shots = {};
  const snap = (nm, setup) => { const orig = M.face.bind(M); M.face = (RR, dt) => { orig(RR, dt); setup(F); }; for (let i = 0; i < 4; i++) XM.sim(1/30); M.face = orig;
    cam.position.set(H.x, top - 0.3, H.z + 1.9); cam.lookAt(H.x, top - 0.3, H.z); cam.updateMatrixWorld(true); R.render(XM.scene, cam); shots[nm] = R.domElement.toDataURL('image/png'); };
  const Q = (ax, a) => new T.Quaternion().setFromAxisAngle(ax, a), Z = new T.Vector3(0, 0, 1);
  snap('rest', (F) => { F.params.jaw = 0; F.params.smile = 0; delete F.pose.clavicleL; delete F.pose.clavicleR; });
  snap('shrugA', (F) => { F.params.jaw = 0; F.params.smile = 0; F.pose.clavicleL = Q(Z, 0.3); F.pose.clavicleR = Q(Z, -0.3); });
  snap('shrugB', (F) => { F.params.jaw = 0; F.params.smile = 0; F.pose.clavicleL = Q(Z, -0.3); F.pose.clavicleR = Q(Z, 0.3); });
  for (const j of [0.1, 0.2, 0.35, 0.55]) snap('jaw' + j, (F) => { F.params.jaw = j; F.params.smile = 0; delete F.pose.clavicleL; delete F.pose.clavicleR; });
  snap('smile', (F) => { F.params.jaw = 0; F.params.smile = 1; });
  const sp = F && F.spec.bones.filter(b => /clavicle/.test(b.name)).map(b => [b.name, b.R.x.toFixed(3)]);
  return { info, sp, shots };
}, [id, !!process.env.FAR]);
console.log(JSON.stringify(res.info), JSON.stringify(res.sp));
for (const k in res.shots) fs.writeFileSync(`${outDir}/${id}_${k}.png`, Buffer.from(res.shots[k].split(',')[1], 'base64'));
