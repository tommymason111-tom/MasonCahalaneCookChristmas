await sim(1);
log('vr', await ev(() => [XM.renderer.xr.isPresenting, XM.mode.want].join(',')));
await ev(() => XM.mode.dzStart('karen')); await sim(2.5);
log('vr dz', await ev(() => (XM.mode.dz ? XM.mode.dz.task + ':' + XM.mode.dz.phase : 'none') + ' panel ' + XM.mode.vrp.sp.visible + ' at ' + XM.mode.vrp.sp.position.toArray().map(v => v.toFixed(2)).join(',') + ' cam ' + XM.renderer.xr.getCamera().getWorldPosition(new XM.THREE.Vector3()).toArray().map(v => v.toFixed(2)).join(',')));
await pg.waitForTimeout(1500); await shot('vr_listen');
await sim(6); log('vr after', await ev(() => (XM.mode.dz ? XM.mode.dz.phase : 'none') + ' done ' + XM.mode.dzDone));
