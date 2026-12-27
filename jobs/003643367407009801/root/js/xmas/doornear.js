// WHICH DOORS COULD BE IN THE WAY (main.js doorBetween, handleBlocked). Can you get at a thing? Every door in the house used to be asked, up to six times over: the fridge's, every cupboard's, every drawer's, in every room. Being asked means
// working out where it and everything on it is, so with a kitchen just filled it was a picture eight to seventeen thousandths of a second late, at the moment you went to pick something up. Only the ones the line goes near are asked now; the answer's the same.
//   nearDoor(d, a, b)      could what's between a and b be that door? (true if it isn't known how big it is: it's asked, as ever)
const BALLS = new WeakMap(), most = (B, k) => Math.max(Math.abs(B.min[k]), Math.abs(B.max[k]));
// (a ball it never leaves, open or shut, pulled right out or pushed in: round its hinge, as big as from there to its furthest corner, and as far again as it slides)
function ball(d) {
  const g = d.group, B = d.box, r = B && B.isBox3 ? Math.hypot(most(B, 'x'), most(B, 'y'), most(B, 'z')) : d.w > 0 ? Math.hypot(d.w, d.h || 0, d.d || 0) + 0.1 : 0; if (!g || !(r > 0)) return null;
  const go = (d.slide ? d.slide.length() : d.travel || 0) + 0.02, p = g.position; g.updateWorldMatrix(true, false); const E = g.matrixWorld.elements, k = g.matrixWorld.getMaxScaleOnAxis(); return { x: E[12], y: E[13], z: E[14], R: ((r + go) * k + 0.05) ** 2, go: go * go, g, up: g.parent, px: p.x, py: p.y, pz: p.z }; }
export function nearDoor(d, a, b) {
  let e = BALLS.get(d); if (e) { const p = e.g.position, x = p.x - e.px, y = p.y - e.py, z = p.z - e.pz; if (e.g !== d.group || e.g.parent !== e.up || x * x + y * y + z * z > e.go) e = undefined; }      // (it's been put somewhere else since)
  if (e === undefined) BALLS.set(d, e = ball(d)); if (!e) return true;
  const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, x = e.x - a.x, y = e.y - a.y, z = e.z - a.z, L = ux * ux + uy * uy + uz * uz, t = L > 0 ? Math.max(0, Math.min(1, (x * ux + y * uy + z * uz) / L)) : 0, dx = x - ux * t, dy = y - uy * t, dz = z - uz * t; return dx * dx + dy * dy + dz * dz < e.R; }
