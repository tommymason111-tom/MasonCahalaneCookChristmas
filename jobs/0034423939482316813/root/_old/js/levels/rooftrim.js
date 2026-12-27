// A ROOF'S EDGES, CLOSE UP: half-round gutters on their brackets, fascias, the white soffit boards that close the eaves in underneath, verge boards up a gable, and
// ridge and hip caps bedded one over the next. For a home you stand right beside (the rest of the street keeps the plain ones: sandybay_estate.js roofTrim)
import * as THREE from 'three';
import { part } from '../geo.js';
import { moulding, of } from '../finish.js';

const arc = (r, a0, a1, n, z = 0, y = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [z + r * Math.cos(a), y + r * Math.sin(a)]; });
const GUTTER = [...arc(0.056, 180, 360, 8), [0.0585, 0.003], [0.052, 0.004], ...arc(0.052, 360, 180, 6).slice(1), [-0.056, 0]], STRAP = arc(0.0595, 176, 364, 8), CAP = [[0.112, -0.012], ...arc(1, 4, 176, 7).map(([z, y]) => [z * 0.110, y * 0.082]), [-0.112, -0.012]];
const M = new THREE.Matrix4(), V = (a) => new THREE.Vector3(...a);
// a moulding put in its place: its middle at c, along A, up U; N across it
function put(out, P, len, c, A, U, col, tip = 0, open = 0) { const a = V(A).normalize(), u = V(U); u.addScaledVector(a, -u.dot(a)).normalize(); const n = new THREE.Vector3().crossVectors(a, u), g = moulding(P, len, open, open); if (tip) g.rotateZ(tip); g.applyMatrix4(M.makeBasis(a, u, n).setPosition(...c)); out(g, col); }
// r: what roofGeo gave back; wall: how far in the wall's face is from the roof's edge (the soffit fills between). bag: a Bag
export function fineTrim(bag, r, { fascia, gutter, ridge, soffit = 0 }) { const { xa, xb, za, zb, zc, ye, yr, rxa, rxb, hd, slope } = r, L = xb - xa, xm = (xa + xb) / 2, out = (g, col) => bag.trim.push(part(g, col)), GY = ye - 0.075;
  const gut = (c, len, A) => of('gloss', () => { put(out, GUTTER, len, c, A, [0, 1, 0], gutter); const n = Math.max(1, Math.round(len / 0.95)); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * len; put(out, STRAP, 0.024, [c[0] + A[0] * t, c[1] - 0.0005, c[2] + A[2] * t], A, [0, 1, 0], gutter, 0, 1e-6); } });
  const caps = (p, q, col, U) => { const d = V(q).sub(V(p)), len = d.length(), n = Math.max(1, Math.round(len / 0.42)), w = len / n; d.normalize(); for (let i = 0; i < n; i++) { const c = V(p).addScaledVector(d, (i + 0.5) * w); put(out, CAP, w + 0.035, c.toArray(), d.toArray(), U, col, 0.028); } };
  for (const z of [za, zb]) { const s = Math.sign(z - zc); bag.box(L, 0.2, 0.022, xm, ye - 0.08, z + s * 0.010, fascia); gut([xm, GY, z + s * 0.080], L + 0.04, [s, 0, 0]);
    if (soffit) bag.box(L - 0.03, 0.012, soffit, xm, ye - 0.066, z - s * soffit / 2, fascia); }
  for (const [on, x] of [[r.hipL, xa], [r.hipR, xb]]) { const s = x < xm ? -1 : 1;
    if (on) { bag.box(0.022, 0.2, zb - za, x + s * 0.010, ye - 0.08, zc, fascia); gut([x + s * 0.080, GY, zc], zb - za + 0.04, [0, 0, -s]); if (soffit) bag.box(soffit, 0.012, zb - za - 0.03, x - s * soffit / 2, ye - 0.066, zc, fascia);
      for (const zz of [za, zb]) { const e = s > 0 ? rxb : rxa; caps([x, ye - 0.012, zz], [e, yr - 0.012, zc], ridge, [0, 1, 0]); } }
    else { const len = Math.hypot(hd, hd * slope), ang = Math.atan2(hd * slope, hd);      // (the verge boards up a gable, a lip over them, and the soffit under the overhang, up the slope)
      for (const sz of [-1, 1]) { const y = ye + hd * slope / 2, z = zc + sz * hd / 2, rot = [sz * ang, 0, 0]; bag.box(0.024, 0.22, len, x + s * 0.020, y - 0.06, z, fascia, rot); bag.box(0.050, 0.020, len + 0.02, x + s * 0.028, y + 0.056, z, ridge, rot); if (soffit) bag.box(soffit, 0.012, len, x - s * soffit / 2 + s * 0.01, y - 0.085, z, fascia, rot); } } }
  caps([rxa - (r.hipL ? 0 : 0.03), yr - 0.030, zc], [rxb + (r.hipR ? 0 : 0.03), yr - 0.030, zc], ridge, [0, 1, 0]); return r; }
// a square post in its shoe, with a collar at the top (a porch's)
export function post(bag, x, y0, y1, z, w, col) { bag.box(w, y1 - y0, w, x, (y0 + y1) / 2, z, col); bag.box(w + 0.05, 0.012, w + 0.05, x, y0 + 0.006, z, col); bag.box(w + 0.022, 0.05, w + 0.022, x, y0 + 0.037, z, col); bag.box(w + 0.022, 0.06, w + 0.022, x, y1 - 0.03, z, col); }
