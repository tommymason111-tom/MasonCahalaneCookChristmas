// WHAT THE CLATTERJACKS ARE MADE OF (foe.js): the bits of each kind, what hangs off what and where, and how each of them holds itself.
//   A part's own space: its joint is at 0, 0, 0; a limb hangs down (-y) from it, a head or a chest stands up (+y); it faces +z; its left is +x. Metres
//   KINDS[kind] = { name, tall, parts: [{ id, up (what it hangs off: its number, -1 for the first), at [x, y, z] in that, limb }], ... }
export const LIMBS = ['head', 'armL', 'armR', 'legL', 'legR'];
const part = (id, up, at, limb, box) => ({ id, up, at, limb, box });
const two = (f) => [...f('L', 1), ...f('R', -1)];
const number = (L) => { const n = new Map(L.map((p, i) => [p.id, i])); for (const p of L) p.up = p.up == null ? -1 : n.get(p.up); return L; };

// box: the room it takes up, [x0, y0, z0, x1, y1, z1] (till its real shape's there, and for what's roughly where)
export const KINDS = {
  walker: { name: 'Clatterjack', tall: 1.75, hip: 0.9, thigh: 0.43, shin: 0.42, sole: 0.075, wide: 0.12, upper: 0.3, fore: 0.29, mass: 1, step: 0.5, spring: 1, r: 1.0, mid: 0.95, parts: number([
    part('pelvis', null, [0, 0, 0], 'body', [-0.15, -0.1, -0.1, 0.15, 0.1, 0.1]), part('torso', 'pelvis', [0, 0.1, 0], 'body', [-0.2, -0.02, -0.15, 0.2, 0.44, 0.16]), part('head', 'torso', [0, 0.44, 0.03], 'head', [-0.1, 0, -0.12, 0.1, 0.3, 0.13]),
    ...two((s, k) => [part('uarm' + s, 'torso', [0.245 * k, 0.35, 0], 'arm' + s, [-0.065, -0.3, -0.065, 0.065, 0.07, 0.065]), part('farm' + s, 'uarm' + s, [0, -0.3, 0], 'arm' + s, [-0.06, -0.29, -0.06, 0.06, 0.05, 0.06]), part('hand' + s, 'farm' + s, [0, -0.29, 0], 'arm' + s, [-0.05, -0.2, -0.05, 0.05, 0.02, 0.05])]),
    ...two((s, k) => [part('thigh' + s, 'pelvis', [0.115 * k, -0.03, 0], 'leg' + s, [-0.075, -0.43, -0.075, 0.075, 0.06, 0.075]), part('shin' + s, 'thigh' + s, [0, -0.43, 0], 'leg' + s, [-0.06, -0.42, -0.07, 0.06, 0.06, 0.07]), part('foot' + s, 'shin' + s, [0, -0.42, 0], 'leg' + s, [-0.06, -0.075, -0.09, 0.06, 0.05, 0.17])])]) },
  big: { name: 'Thumpjack', tall: 2.4, hip: 1.06, thigh: 0.5, shin: 0.48, sole: 0.11, wide: 0.24, upper: 0.44, fore: 0.46, mass: 3.4, step: 0.78, spring: 0.62, r: 1.45, mid: 1.3, parts: number([
    part('pelvis', null, [0, 0, 0], 'body', [-0.28, -0.16, -0.2, 0.28, 0.14, 0.2]), part('torso', 'pelvis', [0, 0.14, 0], 'body', [-0.42, -0.03, -0.32, 0.42, 0.9, 0.34]), part('head', 'torso', [0, 0.86, 0.2], 'head', [-0.15, -0.06, -0.14, 0.15, 0.3, 0.18]),
    ...two((s, k) => [part('uarm' + s, 'torso', [0.52 * k, 0.72, 0], 'arm' + s, [-0.15, -0.44, -0.15, 0.15, 0.16, 0.15]), part('farm' + s, 'uarm' + s, [0, -0.44, 0], 'arm' + s, [-0.15, -0.46, -0.15, 0.15, 0.12, 0.15]), part('hand' + s, 'farm' + s, [0, -0.46, 0], 'arm' + s, [-0.14, -0.3, -0.12, 0.14, 0.04, 0.12])]),
    ...two((s, k) => [part('thigh' + s, 'pelvis', [0.23 * k, -0.04, 0], 'leg' + s, [-0.15, -0.5, -0.15, 0.15, 0.1, 0.15]), part('shin' + s, 'thigh' + s, [0, -0.5, 0], 'leg' + s, [-0.14, -0.48, -0.16, 0.14, 0.1, 0.16]), part('foot' + s, 'shin' + s, [0, -0.48, 0], 'leg' + s, [-0.16, -0.11, -0.2, 0.16, 0.08, 0.28])])]) },
  // (no legs: two jets on arms of their own. Losing one's "a leg" gone: it goes round and round, and down)
  flyer: { name: 'Whirrjack', tall: 1.15, hip: 0, upper: 0.26, fore: 0.27, mass: 0.7, step: 1, spring: 1.15, r: 0.95, mid: 0, flies: true, parts: number([
    part('torso', null, [0, 0, 0], 'body', [-0.19, -0.3, -0.16, 0.19, 0.24, 0.17]), part('head', 'torso', [0, 0.23, 0.05], 'head', [-0.1, -0.02, -0.12, 0.1, 0.24, 0.14]),
    ...two((s, k) => [part('uarm' + s, 'torso', [0.22 * k, 0.12, 0.04], 'arm' + s, [-0.05, -0.26, -0.05, 0.05, 0.06, 0.05]), part('farm' + s, 'uarm' + s, [0, -0.26, 0], 'arm' + s, [-0.05, -0.27, -0.05, 0.05, 0.05, 0.05]), part('hand' + s, 'farm' + s, [0, -0.27, 0], 'arm' + s, [-0.05, -0.18, -0.05, 0.05, 0.02, 0.05])]),
    ...two((s, k) => [part('jet' + s, 'torso', [0.2 * k, 0.06, -0.14], 'leg' + s, [-0.1, -0.3, -0.24, 0.1, 0.16, 0.06])])]) },
};
for (const K of Object.values(KINDS)) { K.n = K.parts.length; K.at = Object.fromEntries(K.parts.map((p, i) => [p.id, i])); K.kids = K.parts.map((_, i) => K.parts.flatMap((p, j) => (p.up === i ? [j] : []))); }
