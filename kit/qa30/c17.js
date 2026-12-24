await sim(1);
const spots = [['start', null, null, 0], ['hall', 0.3, -1.0, 0], ['lounge', -1.6, -4.8, 0.9], ['kitchen', -2.2, -7.8, 2.8], ['garden', 3.3, -12.1, 0.5]];
for (const [n, x, z, yaw] of spots) for (const [v, dy] of [[1, 0], [2, 0.4], [3, -0.4]]) {
  await ev(([x, z, yaw]) => { const p = XM.player; if (x != null) { p.rig.position.x += x - p.head.x; p.rig.position.z += z - p.head.z; } p.flatYaw = yaw - p.rig.rotation.y; p.flatPitch = -0.12; for (let i = 0; i < 10; i++) XM.sim(1 / 30); XM.look.render(XM.scene, XM.camera); }, [x, z, yaw + dy]);
  await shot(`/c17_${n}_${v}`); MAN.push({ check: 'c17', file: `c17_${n}_${v}.png`, label: `phone ${n} v${v}` }); }
saveMan('c17');
