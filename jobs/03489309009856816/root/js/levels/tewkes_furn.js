// Furniture for Nan's old bungalow on Tewkes Road: the draylon three-piece suite (seat cushions sitting on the deck, back
// cushions resting on it, scatter cushions leaning on those, lace antimacassars, a frilled valance), candlewick beds, a
// teak wardrobe and dressing table, the avocado bathroom suite, the doors. Boxes and cylinders in vertex colours (merged
// by the Kit). Everything stands on the floor (y = 0).
// Facing: f is the way a piece faces: its front looks along (sin f, cos f); local +z is the front, local +x its right
// hand side seen from behind... (it's just a turn: at(lx, lz) = (x + lx cos f + lz sin f, z - lx sin f + lz cos f)).
import * as THREE from 'three';
import { step } from '../pace.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { part, sph } from '../geo.js';

export const TEAK = 0x7a4a26, TEAKD = 0x5a3418, BRASS = 0xc9a24a, AVOCADO = 0x8c9a58, CHROME = 0xd0d4d8, WHITE = 0xf4f2ec;
const rbox = (w, h, d, r = 0.04) => { const __t = performance.now(), __g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)); globalThis.__w && __w.add('rbox', __t); return __g; };
export const shade = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
const _q = new THREE.Quaternion(), _e = new THREE.Euler();

// a local frame for one piece
export function frame(k, x, z, f) {
  const c = Math.cos(f), s = Math.sin(f), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  const F = {
    at, c, s,
    g(geo, col, lx, y, lz, rot) { if (rot) geo.applyQuaternion(_q.setFromEuler(_e.set(rot[0], rot[1], rot[2]))); const [px, pz] = at(lx, lz); k.parts.push(part(geo, col, [px, y, pz], [0, f, 0])); },
    b(w, h, d, lx, y, lz, col, rot) { F.g(new THREE.BoxGeometry(w, h, d), col, lx, y, lz, rot); },
    r(w, h, d, lx, y, lz, col, rad = 0.04, rot) { F.g(rbox(w, h, d, rad), col, lx, y, lz, rot); },
    cy(rt, rb, h, lx, y, lz, col, seg = 12, rot) { F.g(new THREE.CylinderGeometry(rt, rb, h, seg), col, lx, y, lz, rot); },
    ball(r, lx, y, lz, col, scl = [1, 1, 1]) { const g = sph(r, 10, 7); g.scale(...scl); F.g(g, col, lx, y, lz); },
    // a footprint (w across, d deep, centred on local (lx, lz)), y1 = how high it is
    block(w, d, y1, { soft = false, lx = 0, lz = 0 } = {}) { const ac = Math.abs(c), as = Math.abs(s), hx = ac * w / 2 + as * d / 2, hz = as * w / 2 + ac * d / 2, [cx, cz] = at(lx, lz);
      const b = { x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, y1 }; if (soft) b.soft = true; k.blockers.push(b); return b; },
    collide(w, d, y0, y1, lx = 0, lz = 0) { const ac = Math.abs(c), as = Math.abs(s), hx = ac * w / 2 + as * d / 2, hz = as * w / 2 + ac * d / 2, [cx, cz] = at(lx, lz);
      k.colliders.push({ min: new THREE.Vector3(cx - hx, y0, cz - hz), max: new THREE.Vector3(cx + hx, y1, cz + hz) }); },
    seat(lx, lz, h) { const [px, pz] = at(lx, lz); const st = { x: px, z: pz, yaw: f, h }; k.seats.push(st); return st; },
  };
  return F;
}

// ---- the three-piece suite (a settee, two armchairs): chunky, upholstered in draylon, a frilled valance to the floor.
// The seat deck is the top of the base (0.36); seat cushions lie ON it (0.36..0.5); the back cushions stand ON the deck
// behind them, leaning back a touch into the back frame (but not through it); scatter cushions sit on the seat
// cushions, leaning on the back cushions. Lace antimacassars over the back and the arms. Records one seat per cushion.
export async function suitePiece(k, x, z, f, { len = 2.0, seats = 3, col = 0x8a6a3a, depth = 0.9, scatter = [], lace = true, valance = true } = {}) {
  const F = frame(k, x, z, f), D = depth, arm = 0.2, inner = len - arm * 2, sw = inner / seats, dark = shade(col, 0.82), light = shade(col, 1.1);
  const DECK = 0.36, backZ0 = -D / 2, backT = 0.16;                 // the back frame: local z -D/2 .. -D/2 + 0.16
  // the base under the seat, the valance (a frill all round, just off the floor)
  F.r(len - 0.02, DECK - 0.08, D - 0.04, 0, 0.08 + (DECK - 0.08) / 2, 0.0, dark, 0.03);
  if (valance) { F.b(len + 0.01, 0.16, 0.012, 0, 0.1, D / 2 - 0.01, shade(col, 0.92)); for (const sx of [-1, 1]) F.b(0.012, 0.16, D - 0.02, sx * (len / 2 + 0.002), 0.1, 0, shade(col, 0.92));
    for (let i = 0; i < Math.round(len / 0.07); i++) F.b(0.012, 0.15, 0.02, -len / 2 + 0.035 + i * 0.07, 0.1, D / 2 - 0.002, shade(col, 0.8)); }      // (its gathers)
  // the back frame and the arms
  await step(); F.r(len, 0.9 - 0.08, backT, 0, 0.08 + (0.9 - 0.08) / 2, backZ0 + backT / 2, col, 0.05);
  for (const sx of [-1, 1]) { const ax = sx * (len / 2 - arm / 2);
    F.r(arm, 0.62 - 0.08, D, ax, 0.08 + (0.62 - 0.08) / 2, 0, col, 0.06);
    F.r(arm + 0.03, 0.09, D + 0.02, ax, 0.62, 0.01, light, 0.045);                                          // the rolled top of the arm
    if (lace) { F.b(arm - 0.01, 0.006, 0.3, ax, 0.668, D / 2 - 0.2, 0xece4d6); F.b(arm - 0.02, 0.12, 0.006, ax, 0.61, D / 2 + 0.013, 0xece4d6); } }
  // seat cushions ON the deck
  const zS0 = backZ0 + 0.38, zS1 = D / 2 - 0.01, zc = (zS0 + zS1) / 2, out = [];
  for (let i = 0; i < seats; i++) { await step(); const lx = -inner / 2 + sw * (i + 0.5);
    F.r(sw - 0.012, 0.14, zS1 - zS0, lx, DECK + 0.07, zc, light, 0.05);
    F.b(sw - 0.05, 0.01, 0.01, lx, DECK + 0.07, zS1 + 0.001, dark);                                             // the piping
    out.push(F.seat(lx, zS1 - 0.2, DECK + 0.17));                                               // (the hips well forward on the cushion, like Sandy Bay's: thighs along it, the shins down in front)
    // the back cushion: 0.5 tall, 0.17 thick, leaning back 0.1 rad, its bottom-front edge on the deck just behind the seat cushion
    F.r(sw - 0.02, 0.5, 0.17, lx, 0.617, backZ0 + 0.27, light, 0.06, [-0.1, 0, 0]);
    if (lace) { F.b(Math.min(0.38, sw - 0.1), 0.005, backT + 0.02, lx, 0.9 + 0.003, backZ0 + backT / 2, 0xece4d6); F.b(Math.min(0.38, sw - 0.1), 0.05, 0.005, lx, 0.877, backZ0 + backT + 0.012, 0xece4d6); }
  }
  // scatter cushions: sat on a seat cushion (y 0.5), leaning back on the back cushion
  // (scatter: [[lx, colour], ...]: where along the seat each sits)
  scatter.forEach(([lx, sc], i) => { const w = Math.min(0.4, sw - 0.06); F.r(w, w, 0.12, lx, DECK + 0.14 + w / 2 * Math.cos(0.35) + 0.06 * Math.sin(0.35) + 0.012, backZ0 + 0.47, sc, 0.05, [-0.35, 0, (i % 2 ? -1 : 1) * 0.05]); });
  F.block(len, D, 0.8);
  F.collide(len - 0.1, D - 0.2, 0, DECK + 0.14, 0, 0.05);
  return out;
}

// a candlewick bed (single or double): a teak or padded headboard against the wall, the mattress on a divan base, a
// candlewick bedspread over it hanging down the sides, the pillows ON the bed, a satin eiderdown folded at the foot.
// f = the way the foot points (the head is at local -z)
export function bed(k, x, z, f, { w = 0.9, l = 1.95, spread = 0xf0e6d4, spreadTex = null, eider = null, head = TEAK, padded = false, pillow = 0xf8f6f0, teddy = null } = {}) {
  const F = frame(k, x, z, f), H0 = 0.12, TOP = 0.52;
  F.b(w, 0.3, l, 0, H0 + 0.15, 0, 0xd8d0c0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.cy(0.025, 0.025, H0, sx * (w / 2 - 0.08), H0 / 2, sz * (l / 2 - 0.08), 0x2a2a2a, 8);   // divan, castors
  F.r(w - 0.02, 0.1, l - 0.02, 0, 0.42 + 0.05, 0, 0xf4f0e6, 0.03);                                                    // the mattress
  // the bedspread: over the top and down both sides and the foot (just off the mattress)
  F.b(w + 0.04, 0.012, l - 0.25, 0, TOP + 0.006, 0.12, spread); for (const sx of [-1, 1]) F.b(0.012, 0.36, l - 0.25, sx * (w / 2 + 0.02), TOP - 0.17, 0.12, spread); F.b(w + 0.06, 0.36, 0.012, 0, TOP - 0.17, l / 2 + 0.006, spread);
  if (spreadTex) { const [px, pz] = F.at(0, 0.12); k.label('bedspread', w + 0.02, l - 0.27, [px, TOP + 0.0135, pz], [-Math.PI / 2, 0, f], { tex: spreadTex }); }
  F.r(w + 0.05, 0.05, 0.28, 0, TOP + 0.03, -l / 2 + 0.36, shade(spread, 0.95), 0.02);                                 // the turn-down over the pillows
  for (let i = 0; i < (w > 1.1 ? 2 : 1); i++) { const px = w > 1.1 ? (i ? 1 : -1) * w / 4 : 0; F.r(w > 1.1 ? w / 2 - 0.08 : w - 0.16, 0.12, 0.36, px, TOP + 0.075, -l / 2 + 0.22, pillow, 0.05, [-0.25, 0, 0]); }
  if (eider != null) { F.r(w + 0.02, 0.09, 0.42, 0, TOP + 0.057, l / 2 - 0.25, eider, 0.04); for (let i = 1; i < 4; i++) F.b(0.01, 0.092, 0.42, -w / 2 + i * w / 4, TOP + 0.057, l / 2 - 0.25, shade(eider, 0.85)); }
  // the headboard
  if (padded) { F.r(w + 0.1, 0.62, 0.08, 0, 0.62 + 0.31, -l / 2 - 0.04, head, 0.05); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) F.ball(0.012, -w / 2 + 0.08 + i * (w - 0.16) / 5, 0.78 + j * 0.24, -l / 2 + 0.003, BRASS); F.b(w + 0.14, 1.0, 0.04, 0, 0.5, -l / 2 - 0.06, shade(head, 0.7)); }
  else { F.b(w + 0.08, 0.5, 0.035, 0, 0.75, -l / 2 - 0.02, head); F.b(w + 0.12, 0.05, 0.06, 0, 1.02, -l / 2 - 0.02, shade(head, 0.85)); for (const sx of [-1, 1]) F.b(0.05, 1.04, 0.05, sx * (w / 2 + 0.03), 0.52, -l / 2 - 0.02, shade(head, 0.85)); }
  if (teddy != null) { F.ball(0.07, w / 2 - 0.2, TOP + 0.08, -l / 2 + 0.5, teddy, [1, 1.1, 0.85]); F.ball(0.05, w / 2 - 0.2, TOP + 0.19, -l / 2 + 0.49, teddy); for (const sx of [-1, 1]) F.ball(0.018, w / 2 - 0.2 + sx * 0.035, TOP + 0.235, -l / 2 + 0.49, shade(teddy, 0.8)); F.ball(0.015, w / 2 - 0.2, TOP + 0.185, -l / 2 + 0.535, 0x2a1a10); }
  F.block(w + 0.1, l + 0.08, 0.62, { lz: -0.02 }); F.collide(w, l - 0.1, 0, TOP + 0.02);
}

// a teak-effect wardrobe (two doors, a drawer under, brass-look handles), its back against a wall
export function wardrobe(k, x, z, f, { w = 1.0, d = 0.58, h = 1.85, col = TEAK } = {}) {
  const F = frame(k, x, z, f), dk = shade(col, 0.82);
  F.b(w, h - 0.08, d, 0, 0.08 + (h - 0.08) / 2, 0, col); F.b(w - 0.04, 0.08, d - 0.04, 0, 0.04, 0, dk); F.b(w + 0.03, 0.04, d + 0.02, 0, h + 0.02, 0.01, dk);
  for (const sx of [-1, 1]) { F.b(w / 2 - 0.02, h - 0.4, 0.012, sx * w / 4, 0.36 + (h - 0.4) / 2, d / 2 + 0.006, shade(col, 1.08)); F.b(0.02, 0.2, 0.02, sx * 0.04, 1.05, d / 2 + 0.02, BRASS); }
  F.b(w - 0.04, 0.22, 0.012, 0, 0.2, d / 2 + 0.006, shade(col, 1.05)); F.b(0.16, 0.02, 0.02, 0, 0.2, d / 2 + 0.02, BRASS);
  F.block(w, d, h);
  return F;
}
// a chest of drawers (teak), three drawers
export function drawers(k, x, z, f, { w = 0.8, d = 0.45, h = 0.8, col = TEAK } = {}) {
  const F = frame(k, x, z, f);
  F.b(w, h - 0.06, d, 0, 0.06 + (h - 0.06) / 2, 0, col); F.b(w + 0.02, 0.025, d + 0.02, 0, h + 0.0125, 0, shade(col, 0.85)); F.b(w - 0.04, 0.06, d - 0.04, 0, 0.03, 0, shade(col, 0.6));
  for (let i = 0; i < 3; i++) { const y = 0.06 + (h - 0.08) * (i + 0.5) / 3; F.b(w - 0.04, (h - 0.1) / 3 - 0.02, 0.012, 0, y, d / 2 + 0.006, shade(col, 1.07)); F.b(0.14, 0.02, 0.02, 0, y, d / 2 + 0.02, BRASS); }
  F.block(w, d, h, { soft: w <= 0.8 }); F.collide(w, d, 0, h + 0.025);
  return F;
}
// a bedside cabinet with a pleated-shade lamp (returns where its top is)
export function bedsideCab(k, x, z, f, { col = TEAK, lamp = 0xf4d8b0 } = {}) {
  const F = frame(k, x, z, f), H = 0.55;
  F.b(0.42, H - 0.05, 0.36, 0, 0.05 + (H - 0.05) / 2, 0, col); F.b(0.44, 0.02, 0.38, 0, H + 0.01, 0, shade(col, 0.85)); F.b(0.38, 0.14, 0.01, 0, H - 0.1, 0.185, shade(col, 1.07)); F.b(0.38, 0.28, 0.01, 0, 0.22, 0.185, shade(col, 1.07)); F.b(0.1, 0.015, 0.015, 0, H - 0.1, 0.195, BRASS);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.cy(0.015, 0.012, 0.05, sx * 0.18, 0.025, sz * 0.15, shade(col, 0.6), 6);
  if (lamp != null) { F.cy(0.06, 0.07, 0.03, 0, H + 0.035, -0.04, 0xd8d0c0, 12); F.cy(0.015, 0.015, 0.22, 0, H + 0.14, -0.04, BRASS, 6); F.cy(0.07, 0.12, 0.17, 0, H + 0.3, -0.04, lamp, 14); }
  F.block(0.42, 0.36, H, { soft: true }); F.collide(0.42, 0.36, 0, H + 0.02);
  const [tx, tz] = F.at(0.08, 0.06); return { x: tx, y: H + 0.02, z: tz, F };
}
// a dressing table with a triple mirror (the side wings angled in), a stool tucked under
export function dressingTable(k, x, z, f, { w = 1.1, d = 0.45, col = TEAK, glass = 0xc8d4d8, stool = 0xd8a0b0 } = {}) {
  const F = frame(k, x, z, f), H = 0.74;
  F.b(w, 0.04, d, 0, H - 0.02, 0, col); for (const sx of [-1, 1]) { F.b(0.32, H - 0.1, d - 0.02, sx * (w / 2 - 0.16), 0.06 + (H - 0.1) / 2, 0, col); for (let i = 0; i < 3; i++) { F.b(0.3, 0.17, 0.01, sx * (w / 2 - 0.16), 0.15 + i * 0.19, d / 2 - 0.004, shade(col, 1.07)); F.b(0.08, 0.015, 0.015, sx * (w / 2 - 0.16), 0.15 + i * 0.19, d / 2 + 0.004, BRASS); } }
  F.b(w - 0.66, 0.12, 0.01, 0, H - 0.1, d / 2 - 0.004, shade(col, 1.07));
  F.b(0.56, 0.62, 0.03, 0, H + 0.36, -d / 2 + 0.06, col); F.b(0.5, 0.56, 0.006, 0, H + 0.36, -d / 2 + 0.078, glass);
  for (const sx of [-1, 1]) { const [ax, az] = [sx * 0.42, -d / 2 + 0.11]; F.b(0.28, 0.5, 0.025, ax, H + 0.33, az, col, [0, -sx * 0.5, 0]); F.b(0.24, 0.45, 0.006, ax + sx * -0.006, H + 0.33, az + 0.014, glass, [0, -sx * 0.5, 0]); }
  if (stool != null) { F.cy(0.17, 0.17, 0.08, 0, 0.46, d / 2 + 0.05, stool, 16); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; F.cy(0.015, 0.015, 0.42, Math.cos(a) * 0.12, 0.21, d / 2 + 0.05 + Math.sin(a) * 0.12, TEAKD, 6); } F.b(0.36, 0.04, 0.02, 0, 0.47, d / 2 + 0.22, shade(stool, 0.85)); }
  F.block(w, d, H, {}); F.collide(w, d, 0, H);
  return { F, top: H };
}

// ---- the avocado bathroom suite
// a bath along a wall: rolled rim, a panel on the open side, chrome taps at the head end. axis 'x' = it runs along x.
export function avocadoBath(k, x0, x1, z0, z1, { taps = 'x0' } = {}) {
  const alongX = x1 - x0 > z1 - z0, L = alongX ? x1 - x0 : z1 - z0, W = alongX ? z1 - z0 : x1 - x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = 0.55;
  const B = (lw, h, ld, la, y, lb, col) => alongX ? k.box(lw, h, ld, cx + la, y, cz + lb, col) : k.box(ld, h, lw, cx + lb, y, cz + la, col);
  B(L, H - 0.05, W, 0, (H - 0.05) / 2, 0, AVOCADO); B(L, 0.05, W, 0, H - 0.025, 0, shade(AVOCADO, 1.08));
  B(L - 0.2, 0.01, W - 0.2, 0, H + 0.001, 0, shade(AVOCADO, 0.8)); B(L - 0.24, 0.006, W - 0.24, 0, H + 0.005, 0, 0x9ab8c8);               // the inside (a shallow drop, a bit of water left in)
  const t = taps === 'x0' ? -L / 2 + 0.1 : L / 2 - 0.1;
  for (const sd of [-1, 1]) { const [px, pz] = alongX ? [cx + t, cz + sd * 0.1] : [cx + sd * 0.1, cz + t]; k.cyl(0.018, 0.018, 0.08, px, H + 0.04, pz, CHROME, 8); k.cyl(0.035, 0.035, 0.03, px, H + 0.09, pz, CHROME, 8); }
  k.blockers.push({ x0, x1, z0, z1, y1: H }); k.colliders.push({ min: new THREE.Vector3(x0, 0, z0), max: new THREE.Vector3(x1, H, z1) });
}
// a pedestal basin with chrome taps, its back to a wall; f = the way it faces
export function avocadoBasin(k, x, z, f) {
  const F = frame(k, x, z, f);
  F.cy(0.1, 0.13, 0.66, 0, 0.33, -0.12, AVOCADO, 14); F.r(0.56, 0.14, 0.44, 0, 0.78, -0.02, AVOCADO, 0.05); F.b(0.4, 0.012, 0.28, 0, 0.852, 0.0, shade(AVOCADO, 0.78));
  for (const sx of [-1, 1]) { F.cy(0.016, 0.016, 0.07, sx * 0.13, 0.885, -0.18, CHROME, 8); F.cy(0.03, 0.03, 0.025, sx * 0.13, 0.925, -0.18, CHROME, 8); }
  F.b(0.08, 0.05, 0.11, 0.16, 0.875, 0.08, 0xf0c8d8);       // a pink soap
  F.block(0.56, 0.44, 0.85, { soft: true, lz: -0.02 }); F.collide(0.56, 0.44, 0, 0.86, 0, -0.02);
}
// a low-level WC with its cistern on the wall, a fluffy pink seat cover and pedestal mat, and the crocheted loo-roll doll
export function avocadoLoo(k, x, z, f, { fluffy = 0xf2b8c8 } = {}) {
  const F = frame(k, x, z, f);
  F.cy(0.14, 0.12, 0.38, 0, 0.19, 0.1, AVOCADO, 14); F.r(0.38, 0.06, 0.5, 0, 0.41, 0.08, AVOCADO, 0.03);
  F.r(0.4, 0.05, 0.5, 0, 0.465, 0.09, fluffy, 0.025); F.r(0.39, 0.4, 0.05, 0, 0.67, -0.12, fluffy, 0.03, [-0.15, 0, 0]);          // the seat cover (lid up against the cistern)
  F.r(0.46, 0.3, 0.17, 0, 0.88, -0.2, AVOCADO, 0.03); F.b(0.06, 0.02, 0.03, 0.17, 1.0, -0.13, CHROME);                              // the cistern, its lever
  { const g = new THREE.CylinderGeometry(0.34, 0.34, 0.02, 20, 1, false, 0, Math.PI); F.g(g, fluffy, 0, 0.01, 0.22, [0, Math.PI / 2, 0]); }   // the pedestal mat (a horseshoe)
  F.cy(0.055, 0.055, 0.1, 0.32, 1.08, -0.22, 0xf8f6f2, 10); F.cy(0.06, 0.09, 0.16, 0.32, 1.17, -0.22, 0xe8a0c0, 10); F.ball(0.045, 0.32, 1.29, -0.22, 0xf0c8a8); F.cy(0.07, 0.07, 0.015, 0.32, 1.34, -0.22, 0xe8a0c0, 10);   // the loo-roll doll on the cistern
  F.block(0.46, 0.7, 0.9, { soft: true, lz: -0.05 });
}

// a door leaf standing open (white panels, brass knob): hinge at (hx, hz), the leaf running along x (alongX) or z, toward
// sign (+1/-1), w wide. Returns the leaf's middle and the way its face points.
export function openDoor(k, hx, hz, alongX, sign, w, { col = WHITE, h = 2.0, knob = BRASS, panels = true } = {}) {
  const dx = alongX ? sign : 0, dz = alongX ? 0 : sign, ry = Math.atan2(-dz, dx), nx = -dz, nz = dx;
  const at = (u, n = 0) => [hx + dx * u + nx * n, hz + dz * u + nz * n];
  const B = (len, hh, t, u, y, cl, n = 0) => { const [x, z] = at(u, n); k.box(len, hh, t, x, y, z, cl, { rot: [0, ry, 0] }); };
  B(w, h, 0.04, w / 2, h / 2, col);
  if (panels) { const pc = shade(col, 0.96); for (const [py, ph] of [[0.5, 0.62], [1.4, 0.8]]) for (const n of [-1, 1]) B(w - 0.22, ph, 0.006, w / 2, py, pc, n * 0.022); }
  for (const n of [-1, 1]) { const [x, z] = at(w - 0.08, n * 0.04); k.cyl(0.028, 0.028, 0.02, x, 1.0, z, knob, 10); }
  const [mx, mz] = at(w / 2); return { x: mx, z: mz, nx, nz };
}
