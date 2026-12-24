const pres = await ev(() => XM.renderer.xr.isPresenting); console.log('XR presenting', pres);
const spots = [['front', 1.2, 4.0, Math.PI], ['lounge-tree', -1.6, -4.8, 0.9], ['kitchen', -2.2, -7.8, 2.8], ['dining', -5.0, -10.0, 2.4], ['deck-gate', -1.0, -12.5, 2.7]];
for (const [n, x, z, yaw] of spots) for (const [v, dy] of [[1, 0], [2, 0.35], [3, -0.35]]) {
  await ev(([x, z, yaw]) => { const r = XM.player.rig; r.position.x = x; r.position.z = z; r.rotation.y = yaw; }, [x, z, yaw + dy]);
  await pg.waitForTimeout(1500); await shot(`/c16_${n}_${v}`); MAN.push({ check: 'c16', file: `c16_${n}_${v}.png`, label: `Quest ${n} v${v}` }); }
console.log('XRINFO', JSON.stringify(await ev(() => ({ calls: XM.renderer.info.render.calls, tris: XM.renderer.info.render.triangles }))));
saveMan('c16');
