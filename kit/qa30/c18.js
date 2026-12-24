// close-ups of every surface kind: floors, walls, worktops, tiles, carpets, brick, fence, roof, road, grass, deck
for (const k of Object.keys(Z)) { const z = Z[k], f = await FL(z.cx, z.cz);
  await snap('c18', `${k}_floor`, [z.cx, f + 0.7, z.cz], [z.cx + 0.4, f, z.cz - 0.5], { fov: 60, label: k + ' floor close' });
  await snap('c18', `${k}_wall`, [z.cx, f + 1.4, z.cz], [z.x0 - 1, f + 1.3, z.cz], { fov: 45, label: k + ' wall -x' });
  await snap('c18', `${k}_wall2`, [z.cx, f + 1.4, z.cz], [z.cx, f + 1.3, z.z0 - 1], { fov: 45, label: k + ' wall -z' }); }
for (const [n, c, l] of [['brick-front', [2.5, 1.5, 2.0], [2.5, 1.2, 0]], ['roof-tiles', [2, 6.5, 3], [1, 3.5, -1]], ['fence-side', [7.5, 1.3, -8], [9.4, 1.0, -8]], ['road-tarmac', [0, 1.2, 10], [0.5, 0, 11]], ['deck-boards', [-1.5, 1.2, -13], [-2.0, 0.2, -14]], ['lawn', [3, 1.2, -12.5], [3.4, 0, -13.5]], ['pavement', [3, 1.2, 7.2], [3.4, 0, 7.8]], ['garage-neighbour', [-6, 1.6, 5], [-9, 1.4, 4]]])
  await snap('c18', n, c, l, { fov: 55, label: n });
saveMan('c18');
