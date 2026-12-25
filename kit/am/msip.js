const r = await ev(async () => { const life = XM.game.life; life.on = false; const H = life.habits;
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  for (let i = 0; i < 400; i++) XM.sim(1 / 30);
  const c = XM.cast.find(c => c.id === 'michael'); const o = []; c.active = false; c.habitT = 1e9; if (c.habit) H.stop(c); c.rag.placeAt(1.5, -10.6, 0); c.state = 'idle';
  o.push('stick0 ' + c.stick.mode); try { c.stick.park(); } catch (e) { o.push('park err ' + e.message); } o.push('stick1 ' + c.stick.mode);
  for (let i = 0; i < 40; i++) XM.sim(1 / 30); o.push('stick2 ' + c.stick.mode + ' state ' + c.state + ' stoop ' + c.stoopK);
  const ok = H.start(c, 'sip', { dur: 9 }); o.push('start ' + ok + ' habit ' + (c.habit && c.habit.kind));
  for (let i = 0; i < 75; i++) XM.sim(1 / 30); o.push('after habit ' + (c.habit && c.habit.kind) + ' curl ' + c.rag.handPose.lArmR.curl.toFixed(2) + ' mugvis ' + (c.props.mug && c.props.mug.visible));
  return o.join(' | '); });
console.log('MS', r);
