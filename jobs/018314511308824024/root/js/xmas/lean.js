// LEANING AND STEPPING, IN THE HEADSET (player.js clampHead): where your feet are, apart from where your head is.
//
// What stops you used to push your whole room back: lean over the bar for the strawberries and your head was over the bar's edge, so the world slid away from your hand, centimetre for centimetre.
// Now only the stick is stopped by things. Your real head goes wherever you really put it and nothing moves: over the bar, a table, a car's door, into the fridge.
//   - (x, z) is where you're stood. The stick moves it, with your head and the room, and it's stopped as it always was; when you lean or step it comes along behind your head as far as it can go
//   - low things (up to 1.6 m) let you stand right up to them (NEAR); walls and tall things keep you WALL off, so your face isn't in them
//   - a car's no wall: right up to its door, and your head can go in at the window
//   - your eyes really in a wall, or through it: the picture goes softly dark (vrcomfort.js inside), nothing else. Step back and it's light, or push the stick and it puts you back on your own side
//   - put down somewhere else all at once (a hop, a lift home, out of a car): that's where you're stood now, clear of whatever's there
import { nearBlockers, NEAR_SAFE } from '../perf.js';
import * as THREE from 'three';
export const WALL = 0.22, NEAR = 0.1, TALL = 1.6;
const CAR = 0.12, JUMP = 0.35, OPENS = /fridge|freezer|oven|dishwasher|washer|microwave|cupboard|drawer|wardrobe|larder|cabinet|unit/i;
const _h = new THREE.Vector3(), _f = new THREE.Vector3(), _q = new THREE.Quaternion(), _a = { x: 0, y: 0, z: 0 }, _o = { d: 0 }, _c = { x: 0, z: 0 }, _g = { x: 0, z: 0 }, B4 = { x0: 0, x1: 0, z0: 0, z1: 0 };
// how far along from (ax, az) to (bx, bz) it first gets into a box, 0 to 1 (2: it doesn't)
function into(ax, az, bx, bz, b, m = 0) { let t0 = 0, t1 = 1; for (let i = 0; i < 2; i++) { const p = i ? az : ax, d = (i ? bz : bx) - p, lo = (i ? b.z0 : b.x0) + m, hi = (i ? b.z1 : b.x1) - m; if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return 2; continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) { const w = u; u = v; v = w; } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return 2; } return t0; }
const turned = (b, x0, x1, z0, z1, ax, az, bx, bz, m) => { const p = ax - b.x, q = az - b.z, u = bx - b.x, v = bz - b.z; B4.x0 = x0; B4.x1 = x1; B4.z0 = z0; B4.z1 = z1; return into(p * b.c - q * b.s, p * b.s + q * b.c, u * b.c - v * b.s, u * b.s + v * b.c, B4, m); };

export class Lean {
  constructor(p) { this.p = p; this.x = this.z = 0; this.hx = this.hz = 0; this.l = new THREE.Vector3(); this.lost = true; this.off = 0; this.y = 1.6; this.stick = false; this.through = false; this.dark = false; this.home = false; }

  // ---- what stops you: at {x, z} is moved clear of it. true: it was in something
  stop(at, over, wall = WALL, near = NEAR) {
    const p = this.p, R = p.room, B = R && (R.outer || R.bounds), x0 = at.x, z0 = at.z; if (!R) return false;
    if (B) { at.x = Math.min(B.x1 - 0.2, Math.max(B.x0 + 0.2, at.x)); at.z = Math.min(B.z1 - 0.2, Math.max(B.z0 + 0.2, at.z)); } const sx = at.x, sz = at.z;
    if (this.house(at, nearBlockers(R, sx, sz), sx, sz, over, wall)) { at.x = sx; at.z = sz; this.house(at, R.blockers || [], sx, sz, over, wall); }
    if (R.park) R.park.push(at, wall, Math.max(p.floorY || 0, p.under || 0), 0.12, over, near);
    return Math.abs(at.x - x0) > 1e-5 || Math.abs(at.z - z0) > 1e-5; }
  house(at, list, sx, sz, over, r0) {      // (the house's walls and tall things. Its low ones don't stop you at all in the headset: you go right up to a worktop, and lean over it)
    const R = this.p.room; let far = false;
    for (let pass = 0; pass < 2; pass++) for (const b of list) { if (b.park || b.soft || !((b.y1 ?? 1) > TALL) || (b.y0 > 0 && b.y0 > this.y + 0.12)) continue;      // (y0: hung up over your head, a chandelier or the cupboards over a bed. You go under it)
      const r1 = b.car ? CAR : r0; if (at.x < b.x0 - r1 || at.x > b.x1 + r1 || at.z < b.z0 - r1 || at.z > b.z1 + r1) continue; if (b.door && this.opens(b)) continue;
      const nx = Math.min(b.x1, Math.max(b.x0, at.x)), nz = Math.min(b.z1, Math.max(b.z0, at.z)), dx = at.x - nx, dz = at.z - nz, d = Math.hypot(dx, dz), r = d < r1 && over ? over.near(b, r1, at.x, at.z, 'house') : r1; if (d >= r) continue;
      if (d < 1e-4) at.z = b.z1 + r; else { at.x = nx + dx / d * r; at.z = nz + dz / d * r; } if (Math.abs(at.x - sx) > NEAR_SAFE || Math.abs(at.z - sz) > NEAR_SAFE) far = true; }
    return far; }
  opens(b) { const R = this.p.room, d = R.doors && R.doors.find(x => x.blk === b); return !!d && OPENS.test(d.name || ''); }
  // (the same, without the park remembering it as somewhere you've been)
  clear(x, z) { const P = this.p.room && this.p.room.park, g = P && P.good; if (g) { _g.x = g.x; _g.z = g.z; } _c.x = x; _c.z = z; const hit = this.stop(_c, null, 0.12, NEAR); if (g) { g.x = _g.x; g.z = _g.z; } return !hit; }

  // ---- once a picture, in place of clampHead's push
  step() {
    const p = this.p, rig = p.rig, cam = p.camera, stick = this.stick; this.stick = false; if (p.seat || p.seatAnim) { this.forget(); return; }
    rig.updateMatrixWorld(true); cam.getWorldPosition(_h); if (p.zoomLean > 0.001) _h.addScaledVector(_f.set(0, 0, -1).applyQuaternion(cam.getWorldQuaternion(_q)), -p.zoomLean);
    const over = p.leap.on ? p.leap : null, e = rig.matrixWorld.elements, l = cam.parent === rig ? _f.copy(cam.position) : rig.worldToLocal(_f.copy(_h)), hx = _h.x, hz = _h.z; this.y = _h.y - Math.max(0, p.jumpY || 0) * (p.scale || 1);      // (how high your eyes are stood up: jumping doesn't put a cupboard over your head in front of you)
   
    if (p.ghost) { const B = p.room && (p.room.outer || p.room.bounds); if (B) { _h.x = Math.min(B.x1 - 0.2, Math.max(B.x0 + 0.2, hx)); _h.z = Math.min(B.z1 - 0.2, Math.max(B.z0 + 0.2, hz)); rig.position.x += _h.x - hx; rig.position.z += _h.z - hz; } this.at(_h.x, _h.z); this.keep(l); this.see(false, false); return; }
    // how much of it was you, and how much was the room being moved (the stick, a knock, a slide down off a wall)
    const ux = l.x - this.l.x, uy = l.y - this.l.y, uz = l.z - this.l.z, dx = hx - this.hx - (e[0] * ux + e[4] * uy + e[8] * uz), dz = hz - this.hz - (e[2] * ux + e[6] * uy + e[10] * uz), D = Math.hypot(dx, dz);
    // (further than the stick could have taken you in a picture: you've been put somewhere, through the wardrobe say, with the stick still held)
    if (this.lost || D > (stick ? Math.max(JUMP, 14 * (p.leap.dt || 0)) : JUMP) || (p.noWalk && D > 0.02)) { this.lost = false; this.at(_h.x, _h.z); if (this.stop(this, over)) { _h.x = this.x; _h.z = this.z; } this.off = 0; }
    else {
      let stuck = false; const was = Math.hypot(hx - dx - this.x, hz - dz - this.z);
      // (the room's moved: as far as your feet can go with it, and no further. Never more than it moved: a door shut on you doesn't throw the room about)
      if (D > 1e-5) { if (this.off > 0) this.stop(this, over); const n = Math.ceil(D / 0.15); for (let i = 0; i < n; i++) { const wx = this.x + dx / n, wz = this.z + dz / n; this.at(wx, wz); if (!this.stop(this, over)) continue; const bx = wx - this.x, bz = wz - this.z, b = Math.hypot(bx, bz), most = D / n * 1.5 + 0.005, k = b > most ? most / b : 1; _h.x -= bx * k; _h.z -= bz * k; stuck = b > D / n * 0.5; } }
      this.follow(_h.x, _h.z, over); this.off = Math.hypot(_h.x - this.x, _h.z - this.z);
      // (the stick never takes your head further from your feet than you'd leaned: where two things meet it crept a little more each picture, till your eyes were in the wall)
      if (D > 1e-5 && this.off > was + 1e-4) { const k = Math.min(this.off - was, D * 1.5 + 0.005) / this.off; _h.x += (this.x - _h.x) * k; _h.z += (this.z - _h.z) * k; this.off *= 1 - k; }
      if (this.off < 1e-4) { this.at(_h.x, _h.z); this.off = 0; }
      if (this.off > 0.12) { this.look(_h.x, _h.y, _h.z);
        // (over something low, or round it, on your own feet: you're there now)
        if (!this.through && ((this.off > 0.6 || (stuck && this.off > 0.25)) && this.clear(_h.x, _h.z))) { this.at(_h.x, _h.z); this.stop(this, over); this.off = Math.hypot(_h.x - this.x, _h.z - this.z); }
        else if (!this.through && this.off > 1) { this.at(_h.x, _h.z); this.stop(this, over); this.off = Math.hypot(_h.x - this.x, _h.z - this.z); } }
      else this.see(false, false);
      // (through a wall, and the stick's pushed: back to your own side of it, while it's dark)
      if (this.through && stick) this.home = true; if (this.home && !this.through && this.off < 0.03) this.home = false;
      if (this.home) { const k = Math.min(1, (p.leap.dt || 1 / 72) * 14); _h.x += (this.x - _h.x) * k; _h.z += (this.z - _h.z) * k; this.off *= 1 - k; if (this.off < 0.03) this.home = false; }
    }
    rig.position.x += _h.x - hx; rig.position.z += _h.z - hz; this.hx = _h.x; this.hz = _h.z; this.l.copy(l); }
  at(x, z) { this.x = x; this.z = z; }
  keep(l) { this.hx = _h.x; this.hz = _h.z; this.l.copy(l); this.off = 0; this.lost = false; this.home = false; }
  // (sat down, driving, tiny, a menu open: wherever you are after it is where you're stood)
  forget() { this.lost = true; this.home = false; this.see(false, false); }
  see(through, dark) { this.through = through; this.dark = dark; const C = this.p.comfort; if (C) C.inside = dark; }
  // your feet come after your head, along whatever's in the way
  follow(x, z, over) {
    let d = Math.hypot(x - this.x, z - this.z); if (d < 1e-5) { this.stop(this, over); return; }
    for (let n = 0; n < 14 && d > 1e-4; n++) { const k = Math.min(1, 0.12 / d), ox = this.x, oz = this.z; this.x += (x - ox) * k; this.z += (z - oz) * k; const hit = this.stop(this, over), was = d; d = Math.hypot(x - this.x, z - this.z); if (hit && d > was - 2e-3) { if (d > was + 1e-4) this.at(ox, oz); break; } } }

  // ---- is there a wall between where you're stood and your eyes?  through: something tall.  dark: and you'd see the inside of it
  look(x, y, z) {
    const p = this.p, R = p.room, ax = this.x, az = this.z, L = Math.hypot(x - ax, z - az), k = (L + 0.02) / L, bx = ax + (x - ax) * k, bz = az + (z - az) * k; let through = false, dark = false;
    if (R) for (const b of nearBlockers(R, x, z)) { if (b.park || b.soft || b.car || !((b.y1 ?? 1) > TALL) || y > b.y1 || (b.y0 || 0) > y) continue; const t = into(ax, az, bx, bz, b, 0.01); if (t > 1) continue; const d = R.doors && R.doors.find(o => o.blk === b), door = b.door || !!d; if (d && OPENS.test(d.name || '')) continue; through = true; if (dark) break;
      // (its box, and then what's drawn there: your head's in an open fridge, or past the side of a lampshade, and there's nothing to be dark about. Doors, and places away from the house, haven't been sorted: solid.js)
      const S = p.solid; _a.x = ax; _a.y = y; _a.z = az; if (door || !S || !S.done || x > 44 || z > 44 || x < -44 || z < -44) dark = (1 - t) * L > 0.03; else if (S.hits(_a, _h.set(bx, y, bz), L + 0.02, _o)) dark = true; }
    const P = R && R.park; if (P && !dark) { const f = y;
      if (P.club && P.club.near && P.club.inside(ax, az)) { const w = P.club.past ? P.club.past(ax, az, bx, bz, f) : 0; if (w) { through = true; dark = w > 1; } }
      else { const s = P.last && P.last.s; if (s) for (const b of s.boxes) { if (b.soft || !(b.y1 > TALL) || f > b.y1 || (b.door && b.door.open > 0.3)) continue; if (turned(b, -b.w / 2, b.w / 2, -b.d / 2, b.d / 2, ax, az, bx, bz, 0.01) <= 1) { through = dark = true; break; } }
        if (!dark && P.stops) for (const b of P.stops.at(x, z)) { if (b.floor || b.steps || b.car || !(b.y1 > TALL) || f > b.y1 + b.base) continue; if (turned(b, b.x0, b.x1, b.z0, b.z1, ax, az, bx, bz, 0.01) <= 1) { through = dark = true; break; } } } }
    _h.set(x, y, z); this.see(through, dark); }
}
