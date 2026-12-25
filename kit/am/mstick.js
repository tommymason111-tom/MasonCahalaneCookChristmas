const r = await ev(async () => { for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  const c = XM.cast.find(c => c.id === 'michael'), H = XM.game.life.habits; const o = { stick: c.stick && c.stick.mode };
  if (c.habit) H.stop(c); const ok = H.start(c, 'sip', { dur: 4 }); o.started = ok; o.habit = c.habit && c.habit.kind; return o; });
console.log('M', JSON.stringify(r));
