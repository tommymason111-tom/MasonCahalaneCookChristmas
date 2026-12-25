await pg.waitForTimeout(2000);
await ev(() => XM.mode.dzStart('karen')); await pg.waitForTimeout(9000);
log(await ev(() => (XM.mode.dz ? XM.mode.dz.task + ':' + XM.mode.dz.phase + ' ' + (XM.mode.dz.listenT || 0).toFixed(1) : 'none') + ' key ' + XM.mode.vrp.key.slice(0, 80)));
await shot('vrlisten');
