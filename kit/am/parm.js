const r0 = await ev(async () => {
  const T = XM.THREE, life = XM.game.life; life.on = false; const H = life.habits;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  const out = {};
  for (const id of ['paul', 'jimmy', 'karen']) { const c = XM.cast.find(c => c.id === id); c.say = () => false; if (c.habit) H.stop(c); c.habitT = 1e9; c.state = 'idle';
    H.start(c, 'point', { dur: 6 }); for (let i = 0; i < 60; i++) XM.sim(1 / 30);
    const r = c.rag, f = (n) => { const d = r.parts[n].def.dir.clone().applyQuaternion(r.pose[n]); const b = r.parts[n].body.quaternion; const w = r.parts[n].def.dir.clone().applyQuaternion(new T.Quaternion(b.x, b.y, b.z, b.w)); return { pose: d.toArray().map(x => +x.toFixed(2)), body: w.toArray().map(x => +x.toFixed(2)) }; };
    out[id] = { u: f('uArmR'), l: f('lArmR'), mode: r.mode, yaw: +r.yaw.toFixed(2), habit: c.habit && c.habit.kind, seated: !!c.seated, dirU: r.parts.uArmR.def.dir.toArray().map(x => +x.toFixed(2)), dirL: r.parts.lArmR.def.dir.toArray().map(x => +x.toFixed(2)) }; H.stop(c); }
  return out; });
console.log('ARM', JSON.stringify(r0));
