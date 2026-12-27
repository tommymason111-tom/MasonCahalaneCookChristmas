// WHERE THAT WOULD PUT YOU: the place to stand, for a hand (or a look) pointed that way (the zip in tinsel.js, vanishing in snow.js). On top of whatever's pointed at, in front of a wall that's too high, and never off the edge of the map.
import * as THREE from 'three';
const HIT = {}, clamp = THREE.MathUtils.clamp;
export function spot(H, from, way, far, out, reach = 26) {
  const B = H.body, R = H.g.room, P = B.pos, inside = !!(R.indoors && R.indoors(P.x, P.z)) && P.y - B.floor(P.x, P.z) < 2.6, top = (x, z) => (inside ? B.floor(x, z) : Math.max(B.top(x, z), B.floor(x, z))); let c = B.ray(from, way, far, HIT);
  // (on the house, B.top only knows its floor: how high that is is asked of the roof itself, from over it)
  const over = (x, z, y) => { let t = top(x, z); if (inside || R.park && Math.abs(x) > 46) return t; const q = B.ray(_o.set(x, y + 9, z), _dn, 9.6, H2); return q && q.what !== 'ground' && q.ny > 0.4 ? Math.max(t, q.y) : t; };
  if (c) out.set(c.x, c.y, c.z); else if (way.y < 0.35 && !inside) { const l = Math.hypot(way.x, way.z) || 1; out.set(from.x + way.x / l * reach, 0, from.z + way.z / l * reach); out.y = top(out.x, out.z); } else return null;
  if (c && Math.abs(c.ny) < 0.5) { const nx = c.nx, nz = c.nz, cx = c.x, cy = c.y, cz = c.z, x = cx - nx * 0.6, z = cz - nz * 0.6, y = inside ? -9 : over(x, z, cy); if (!inside && y > cy - 0.3 && y - cy < 9 && y > B.floor(x, z) + 0.4) out.set(x, y, z); else { out.x = cx + nx * 0.5; out.z = cz + nz * 0.5; out.y = top(out.x, out.z); } }
  else if (c) { if (c.ny < -0.5) { out.x -= way.x * 0.4; out.z -= way.z * 0.4; out.y = top(out.x, out.z); } else out.y = Math.max(c.y, top(out.x, out.z)); }
  const O = R.outer || R.bounds; if (O) { const x = clamp(out.x, O.x0 + 1, O.x1 - 1), z = clamp(out.z, O.z0 + 1, O.z1 - 1); if (x !== out.x || z !== out.z) { out.x = x; out.z = z; out.y = top(x, z); } } return out; }
const _o = new THREE.Vector3(), _dn = new THREE.Vector3(0, -1, 0), H2 = {};
