await pg.waitForTimeout(3000);
log(await ev(() => { const sp = XM.mode.vrp.sp, xc = XM.renderer.xr.getCamera(), c0 = xc.cameras[0]; const p = sp.position.clone(); const ndc = c0 ? p.clone().project(c0) : null;
  return JSON.stringify({ vis: sp.visible, parent: sp.parent && sp.parent.type, pos: p.toArray().map(v => +v.toFixed(2)), ndc: ndc && ndc.toArray().map(v => +v.toFixed(2)), ncam: xc.cameras.length, c0pos: c0 && c0.getWorldPosition(new XM.THREE.Vector3()).toArray().map(v => +v.toFixed(2)), key: XM.mode.vrp.key.slice(0, 60), layers: sp.layers.mask, c0layers: c0 && c0.layers.mask }); }));
await shot('vrdbg');
