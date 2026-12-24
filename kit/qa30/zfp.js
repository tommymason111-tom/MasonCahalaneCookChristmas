await sim(1);
const spots = [['bed2wall', [-0.37, 1.25, -5.41], [1, 0, 0]], ['util', [-6.01, 1.83, -7.06], [0, 0, -1]], ['study', [-5.43, 0.9, -4.78], [-1, 0, 0]], ['kitch', [-4.33, 1.11, -7.4], [1, 0, 0]], ['nan', [4.49, 1.18, -10.94], [0, 0, 1]], ['bathx', [4.81, 0.25, -1.29], [-1, 0, 0]], ['kceil', [-2.55, 2.06, -11.08], [0, -1, 0.3]], ['hallceil', [0.39, 2.05, -2.51], [0, -1, 0.3]]];
for (const [n, p, d] of spots) for (const [k, dist, off] of [['a', 1.2, 0], ['b', 1.2, 0.004], ['c', 3.0, 0], ['d', 3.0, 0.004]]) {
  // try both sides of the plane
  for (const sgn of [1, -1]) await snap('zf', `${n}_${sgn > 0 ? 'p' : 'm'}${k}`, [p[0] + d[0] * dist * sgn + off, p[1] + d[1] * dist * sgn + 0.3, p[2] + d[2] * dist * sgn + off], [p[0], p[1], p[2]], { fov: 50, label: `${n} ${sgn} ${k}` }); }
