await sim(1);
console.log(await ev(() => { const out = []; for (const id of ['tommy', 'karen', 'charli', 'paul', 'lisa']) { const c = XM.cast.find(x => x.id === id); if (!c) continue; c.active = false;
  const o = c.personalityPose; c.personalityPose = (t) => { o.call(c, t); c.rag.aim('uArmR', -0.2, 1, 0); c.rag.aim('lArmR', 0, 1, 0); };
  for (let i = 0; i < 20; i++) XM.sim(1 / 30); const r = c.rag, y = r.parts.uArmR.def.dir.clone().applyQuaternion(r.pose.uArmR).y; out.push(id + ' uArmR.y ' + y.toFixed(2)); c.personalityPose = o; } return out.join(' '); }));
