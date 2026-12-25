// A/B in one session: the cast update with the live layer on, and with it taken off (c.motion = null), alternating
await ev(async () => { for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); } });
await sim(5);
const res = await ev(() => {
  let acc = 0; const now = () => performance.now(), M = new Map(XM.cast.map(c => [c, c.motion]));
  for (const c of XM.cast) { const u = c.update.bind(c); c.update = (dt, ctx) => { const t0 = now(); u(dt, ctx); acc += now() - t0; }; }
  const on = [], off = [];
  for (let r = 0; r < 30; r++) { const use = r % 2 === 0; for (const c of XM.cast) c.motion = use ? M.get(c) : null;
    for (let i = 0; i < 30; i++) XM.sim(1 / 72); acc = 0; const N = 240; for (let i = 0; i < N; i++) XM.sim(1 / 72); (use ? on : off).push(acc / N); }
  for (const c of XM.cast) c.motion = M.get(c);
  const med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  return { on: +med(on).toFixed(4), off: +med(off).toFixed(4), onAll: on.map(x => +x.toFixed(3)), offAll: off.map(x => +x.toFixed(3)) };
});
console.log('PERF3', JSON.stringify(res));
