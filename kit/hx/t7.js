await pg.waitForTimeout(1500);
log('vr', await ev(() => [XM.renderer.xr.isPresenting, !!XM.mode.started, XM.mode.want].join(',')));
await ev(() => XM.mode.dzStart('karen')); await pg.waitForTimeout(2500);
log('vr dz', await ev(() => XM.mode.dz ? XM.mode.dz.task + ':' + XM.mode.dz.phase : 'none'));
await pg.waitForTimeout(8000);
await pg.waitForTimeout(12000); log('vr phase', await ev(() => XM.mode.dz ? XM.mode.dz.phase + ' ' + XM.mode.dz.task : 'none')); await shot('vr2');
log('vr after', await ev(() => (XM.mode.dz ? XM.mode.dz.id : 'none') + ' done ' + XM.mode.dzDone + ' panel ' + XM.mode.vrp.sp.visible));
await shot('vr');
