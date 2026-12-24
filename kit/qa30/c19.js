// plants and wind: every outdoor zone, three moments 0.7 s apart from the same spot (sway) + close to fence lines
const views = [['front-bed', [0.8, 1.2, 4.6], [-0.5, 0.6, 5.6]], ['front-tree', [-2.0, 1.6, 3.0], [-3.8, 2.0, 4.8]], ['garden-cherry', [2.0, 1.6, -13.0], [4.2, 1.8, -16.4]], ['garden-fence-shrubs', [6.0, 1.4, -8.0], [9.0, 0.8, -8.0]],
  ['side-shrubs', [6.6, 1.3, -4.2], [9.2, 0.6, -6.8]], ['pond', [1.5, 1.5, -14.0], [2.0, 0.2, -16.8]], ['garden-back-fence', [4.0, 1.5, -14.6], [5.0, 1.2, -17.6]], ['street-trees', [3.0, 1.6, 9.0], [10.0, 2.0, 12.5]],
  ['deck-plants', [-1.0, 1.5, -12.5], [-3.6, 0.8, -12.0]], ['road-verge', [-6.0, 1.6, 10.0], [-11.0, 1.0, 13.5]]];
for (const [n, c, l] of views) for (let v = 1; v <= 3; v++) { await sim(0.7); await snap('c19', `${n}_${v}`, c, l, { fov: 70, label: `${n} t+${(v * 0.7).toFixed(1)}s` }); }
saveMan('c19');
