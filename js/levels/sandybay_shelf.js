// WHAT'S ON THE SHELVES AND IN THE DRAWERS at Sandy Bay: real tins and packets, the china, the pans, the cutlery (tools/things/more_sb.py).
//   shelf(k, name, x, y, z, ry)     what's stood on one shelf (LAY), its middle at x, z, facing ry: false if the models haven't come
// (u: along it, to the right as you look in; o: out towards you; up: stood on something; a: turned; how: as stand()'s)
import { has, stand } from './stand.js';

const T = (id, u, o, up = 0, a = 0, how = null) => [id, u, o, up, a, how], tin = (id, u, o, n = 1, a = 0) => Array.from({ length: n }, (_, j) => T('sb-tin-' + id, u + (j % 2) * 0.004, o, j * 0.1035, a + j * 0.35 * (j % 2 ? -1 : 1)));
const LAY = {
  // the deep shelves in the units under the worktop (52 cm across, 50 deep, 37 high)
  tins: [...tin('soup', -0.2, 0.17, 2, 0.1), ...tin('beans', -0.113, 0.165, 3, -0.15), ...tin('peas', -0.026, 0.172, 1, 0.1), ...tin('toms', 0.062, 0.165, 2, -0.1), ...tin('corn', 0.15, 0.17, 1, 0.15), T('sb-tin-tuna', 0.215, 0.07, 0, 0.1), T('sb-tin-tuna', 0.213, 0.07, 0.039, -0.2), T('sb-tin-tuna', 0.216, 0.07, 0.078, 0.3),
    ...tin('peaches', -0.18, 0.06, 3, 0.1), ...tin('soup', -0.02, 0.06, 3, 0.2), ...tin('peas', 0.11, 0.06, 2, -0.2)],
  baking: [T('sb-flour', -0.18, 0.13, 0, 0.12), T('sb-sugar', -0.052, 0.14, 0, -0.1), T('sb-syrup', 0.045, 0.16), T('sb-custard', 0.135, 0.15, 0, 0.1), T('sb-tubs', 0.13, -0.05, 0, 0.1), T('sb-flour', -0.17, 0.02, 0, -0.2), T('sb-jam', 0.215, 0.17, 0, 0.2), T('sb-sugar', -0.04, 0.03, 0, 0.3)],
  pans: [T('sb-frypan', -0.12, 0.03, 0, -1.5), T('saucepan-small', -0.115, -0.03, 0.028, -1.35), T('saucepan', 0.14, 0.02, 0, -1.7)],
  oven: [T('sb-casserole', -0.115, 0.05, 0, 0.12), T('sb-mixbowls', 0.135, 0.02)],
  cereal: [T('sb-cornflakes', -0.155, 0.13, 0, 0.06), T('sb-weetabix', 0.03, 0.12, 0, -0.05), T('sb-porridge', 0.188, 0.135, 0, 0.1), T('sb-weetabix', 0.04, 0.0, 0, 0.04)],
  // the shallower ones in the wall units (50 across, 28 deep, 33 high)
  mugs: [T('sb-mugs', -0.09, 0.075, 0, 0.03), T('sb-mugs', -0.1, -0.045, 0, -0.04), T('sb-teapot', 0.165, 0.0, 0, -1.15)],
  plates: [T('sb-plates', -0.12, 0.0), T('sb-bowls', 0.075, 0.03), T('sb-bowls', 0.18, -0.055, 0, 1)],
  brew: [T('sb-teabags', -0.14, 0.06, 0, 0.06), T('sb-coffee-jar', 0.012, 0.07, 0, -0.1), T('sb-digestives', 0.145, 0.09, 0, 0.06), T('sb-digestives', 0.15, 0.015, 0, -0.05), T('sb-jam', 0.07, -0.05, 0, 0.1), T('sb-sugar', -0.16, -0.07), T('sb-jam', 0.2, -0.08, 0, 0.4), T('sb-coffee-jar', -0.02, -0.06)],
  gravy: [T('sb-gravy', -0.195, 0.07, 0, 0.1), T('sb-gravy', -0.09, 0.07, 0, -0.25), T('sb-stuffing', 0.018, 0.085, 0, 0.08), T('sb-oxo', 0.16, 0.09, 0, -0.06), T('sb-oxo', 0.158, 0.09, 0.0705, 0.1), T('sb-sauce', -0.14, -0.03, 0, 0.1), T('sb-sauce', -0.04, -0.04, 0, -0.2), T('sb-stuffing', 0.05, 0.02, 0, -0.1), T('sb-custard', 0.17, -0.02)],
  glasses: [-0.19, -0.095, 0, 0.095, 0.19].flatMap((u, i) => [T('glass', u, 0.07, 0, i), T('glass', u + 0.02, -0.04, 0, i * 2)]),
  few: [...tin('beans', -0.19, 0.07, 2, 0.1), ...tin('toms', -0.1, 0.075, 1, -0.2), ...tin('peaches', -0.012, 0.07, 2, 0.15), ...tin('corn', 0.08, 0.075, 1, -0.1), T('sb-porridge', 0.18, 0.05, 0, -0.08), T('sb-tin-tuna', -0.06, -0.03), T('sb-tin-tuna', -0.06, -0.03, 0.039, 0.5)],
  // the sideboard (52 across, 40 deep, 35 high): the best china, the tablecloths
  best: [T('sb-platters', -0.07, -0.13, 0, 0, { k: 0.95 }), T('sb-gravyboat', -0.09, 0.09, 0, 0.35), T('sb-tubs', 0.17, 0.02, 0, 0.2, { k: 0.9 })],
  tureen: [T('sb-tureen', -0.105, 0.02, 0, 0.15), T('sb-plates', 0.135, 0.0)],
  tea: [T('sb-teapot', -0.13, 0.03, 0, 0.4), T('sb-mugs', 0.11, 0.09, 0, -0.05), T('sb-mugs', 0.12, -0.03, 0, 0.04)],
  linen: [T('sb-linen', -0.09, 0.0, 0, 0.03), T('wine', 0.12, 0.05), T('wine', 0.205, -0.02, 0, 1)],
};
export function shelf(k, name, x, y, z, ry = 0) {
  const L = LAY[name].filter(q => has(q[0])); if (L.length < LAY[name].length * 0.6) return false; const c = Math.cos(ry), s = Math.sin(ry);
  for (const [id, u, o, up, a, how] of L) stand(k, id, x + u * c + o * s, y + up, z - u * s + o * c, ry + a, how); return true;
}
