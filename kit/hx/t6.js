await sim(1);
for (const id of (process.env.DZ || 'lisa,michael').split(',')) { await ev(() => { XM.mode.hunger.v = 0.5; }); await solve(id); }
log('dzDone', await ev(() => XM.mode.dzDone + '/' + XM.mode.dzCount));
// natural play: 40 s, let a distraction come by itself
await ev(() => { XM.mode.dzNext = 3; XM.mode.hunger.v = 0.5; }); await sim(5); await pg.waitForTimeout(600); await shot('natural');
log('natural', await ev(() => (XM.mode.dz ? XM.mode.dz.id + ':' + XM.mode.dz.task : 'none') + ' v=' + XM.mode.hunger.v.toFixed(2)));
// time to fail with nothing fed, from the start value (simulated)
const tf = await ev(() => { const M = XM.mode; const d = M.dz; if (d) d.cleanup(); M.dzNext = 1e9; M.hunger.v = 0.5; M.clock = 0; let t = 0; while (M.hunger.v < 1 && t < 300) { XM.sim(1 / 30); t += 1 / 30; } return t; });
log('secs to max meter with no feeding (no distractions)', tf.toFixed(1));
