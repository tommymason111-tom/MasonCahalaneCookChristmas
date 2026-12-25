await sim(1);
console.log(await ev(async () => { const T = XM.THREE, c = XM.cast.find(x => x.id === 'karen'), p = XM.room.gardenStart; for (const o of XM.cast) { o.active = false; o.life = { k: 'none' }; } c.rag.placeAt(p.x + 1.5, p.z, 0); c.faceYaw = 0;
  for (let i = 0; i < 30; i++) XM.sim(1 / 30);
  XM.game.life.habits.start(c, 'straighten'); const out = [];
  for (let i = 0; i < 60; i++) XM.sim(1 / 30);
  const r = c.rag; for (const n of ['uArmR', 'lArmR', 'uArmL']) { const d = r.parts[n].def.dir.clone(), q = r.partQuat(n, new T.Quaternion()); const w = d.clone().applyQuaternion(q); out.push(n + ' bind ' + d.toArray().map(v => v.toFixed(2)) + ' world ' + w.toArray().map(v => v.toFixed(2)) + ' pose ' + r.pose[n].toArray().map(v => v.toFixed(2))); }
  out.push('yaw ' + r.yaw.toFixed(2) + ' habit ' + (c.habit && c.habit.kind) + ' state ' + c.state + ' mode ' + r.mode + ' speak ' + c.speakT);
  return out.join('\n'); }));
await ev(() => { const p = XM.room.gardenStart, P = XM.player; P.rig.position.set(p.x - 0.2, 0, p.z + 1.4); P.flatYaw = Math.PI - 0.6; P.flatPitch = -0.2; XM.renderer.render(XM.scene, XM.camera); });
