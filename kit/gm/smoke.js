await sim(1);
const r = await ev(() => { const t0 = performance.now(); for (let i = 0; i < 600; i++) XM.sim(1 / 30); return ((performance.now() - t0) / 600).toFixed(2) + 'ms/frame, cast ' + XM.cast.length + ', mode ' + (XM.mode && (XM.mode.id || XM.mode.name || typeof XM.mode)); });
console.log('SMOKE', r);
await shot('smoke');
