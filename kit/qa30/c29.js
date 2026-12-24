await sim(2);
const L = await ev(() => { const out = []; XM.scene.traverse(o => { if (o.isPointLight || o.isSpotLight) out.push([o.name || o.type, +o.position.x.toFixed(2), +o.position.y.toFixed(2), +o.position.z.toFixed(2), +o.intensity.toFixed(2)]); }); return out; });
console.log('LIGHTS', L.length, JSON.stringify(L).slice(0, 1500));
const views = [['tree-lights', [-3.2, 1.4, -2.3], [-4.4, 1.0, -1.0]], ['tv', [-2.4, 1.3, -3.6], [-0.6, 1.2, -5.6]], ['fire', [-2.4, 1.3, -3.0], [-5.3, 0.6, -3.6]], ['lounge-ceiling-light', [-2.9, 1.4, -3.5], [-2.9, 2.6, -3.0]],
  ['kitchen-lights', [-2.6, 1.4, -8.0], [-2.6, 2.6, -9.5]], ['dining-lights', [-6.2, 1.4, -10.2], [-6.4, 2.6, -12.0]], ['fairy-deck', [-1.0, 1.6, -12.0], [-2.6, 2.4, -15.0]], ['front-porch-lights', [1.5, 1.4, 3.5], [0, 2.4, 0.6]],
  ['office-monitor', [-6.5, 1.4, -5.0], [-7.4, 1.0, -6.6]], ['garden-room-tv', [-5.0, 1.4, -15.8], [-8.2, 1.2, -15.8]], ['nan-bed-lamp', [1.5, 1.4, -8.0], [4.2, 0.7, -10.2]], ['street-lamps', [4, 1.6, 9.5], [12, 4, 7.5]]];
for (const [n, c, l] of views) for (const [v, d] of [[1, 0], [2, 0.15], [3, -0.15]]) await snap('c29', `${n}_${v}`, [c[0] + d, c[1], c[2] + d], l, { fov: 65, label: n + ' v' + v });
saveMan('c29');
