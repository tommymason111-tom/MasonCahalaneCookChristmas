// wait for the whole family, settle, then time the cast's updates
await ev(async () => { for (let i = 0; i < 600; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); } });
const info = await ev(() => XM.cast.map(c => c.id + ':' + !!c.rag.mesh).join(' '));
console.log('CAST', info);
await sim(5);
const res = await ev(() => {
  const tm = new Map(); for (const c of XM.cast) { const u = c.update.bind(c); tm.set(c, 0); c.update = (dt, ctx) => { const t0 = performance.now(); u(dt, ctx); tm.set(c, tm.get(c) + performance.now() - t0); }; }
  const N = 900; let tot = 0; const t0 = performance.now();
  for (let i = 0; i < N; i++) XM.sim(1 / 72);
  tot = performance.now() - t0; let cast = 0; const per = {}; for (const [c, t] of tm) { cast += t; per[c.id] = +(t / N).toFixed(3); }
  return { frame: +(tot / N).toFixed(3), cast: +(cast / N).toFixed(3), per };
});
console.log('PERF', JSON.stringify(res));
