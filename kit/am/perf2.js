// time the whole cast update, the motion layer and afterPose (smoothing), over several repeats; median
await ev(async () => { for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); } });
await sim(5);
const res = await ev(() => {
  const acc = { cast: 0, layer: 0, after: 0 }, now = () => performance.now();
  for (const c of XM.cast) { const u = c.update.bind(c), a = c.afterPose.bind(c); c.update = (dt, ctx) => { const t0 = now(); u(dt, ctx); acc.cast += now() - t0; }; c.afterPose = (dt) => { const t0 = now(); a(dt); acc.after += now() - t0; };
    if (c.motion) { const p = c.motion.pose.bind(c.motion), s = c.motion.skin.bind(c.motion); c.motion.pose = (dt) => { const t0 = now(); p(dt); acc.layer += now() - t0; }; c.motion.skin = () => { const t0 = now(); s(); acc.layer += now() - t0; }; } }
  const runs = []; for (let r = 0; r < 7; r++) { acc.cast = acc.layer = acc.after = 0; const N = 300; for (let i = 0; i < N; i++) XM.sim(1 / 72); runs.push({ cast: acc.cast / N, layer: acc.layer / N, after: acc.after / N }); }
  const med = (k) => runs.map(r => r[k]).sort((a, b) => a - b)[3];
  // the off-screen half rate: how many of the cast got the full update on the last frame
  return { cast: +med('cast').toFixed(4), layer: +med('layer').toFixed(4), afterPose: +med('after').toFixed(4), n: XM.cast.length };
});
console.log('PERF2', JSON.stringify(res));
