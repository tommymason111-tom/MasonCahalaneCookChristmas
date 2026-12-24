const seats = await ev(() => XM.room.seats.map((s, i) => ({ i, x: s.x, z: s.z, h: s.h ?? s.y ?? 0.5, yaw: s.yaw || 0, name: s.name || s.id || '' })));
const life = await ev(() => { const L = XM.game && XM.game.life; return null; });
for (const s of seats) { const f = await FL(s.x, s.z); let k = 0;
  for (const [dy, dyaw, off] of [[0, 0, 0], [0.04, 0.2, 0.05], [-0.03, -0.2, -0.05]]) { k++; const y = Math.max(f, 0) + s.h + 0.68 + dy, a = s.yaw + dyaw;
    const fx = Math.sin(a), fz = Math.cos(a); const x = s.x + fx * (0.08 + off), z = s.z + fz * (0.08 + off);
    await snap('c02', `s${s.i}_${k}`, [x, y, z], [x + fx * 4, y - 0.35, z + fz * 4], { label: `seat${s.i} ${s.name} (${s.x.toFixed(1)},${s.z.toFixed(1)}) v${k}`, px: s.x + fx * 0.7, pz: s.z + fz * 0.7 }); } }
saveMan('c02');
