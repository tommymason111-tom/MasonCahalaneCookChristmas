// WHAT OPENS AND MOVES ON THE FAMILY'S CARS: the doors, the boot (its cover going up with it), the bonnet, the windows, the wipers, the front brakes round with their wheels.
// Each car's still one drawing, one more for its glass and one for its inside, however much of it's open: a door is a run of that drawing's corners (tools/things/autokit.py puts each one's together, and says in
// the pack where it hangs and how far it goes: 'mv'), and only that run's turned here, and only while it's moving. Stood still, open or shut, it costs nothing.
//
//   car.parts.tap(ray) / hold(palm)      a tap, a click, a headset's trigger or grip on the boot, the bonnet or a back door: it opens, or shuts. false: it was somewhere else on the car (in you get: drive.js)
//   car.parts.inside(ray)                sat in it: the window you pointed at goes down, or up
//   car.parts.open(name) / shut(name)    shut(): all of it. Everything shuts by itself as you walk away or drive off
//   car.parts.settle()                   all of it put back where it was made, this instant: before anything else bends the car's shape (crash_fx.js). It's posed again at the next picture
import * as THREE from 'three';
import { fxBus } from '../audio.js';
const FAR = 7.5, GONE = 11, TAKES = { boot: 1.0, bonnet: 0.9, shelf: 1.0 }, AJAR = 0.28;      // (how far off you are when it shuts itself, and when it's just shut; how many seconds each takes; how far open your door still is as you step out)
const _o = new THREE.Vector3(), _c = new THREE.Vector3(), _m = new THREE.Matrix4(), _b = new THREE.Box3(), _r = new THREE.Ray(), _h = new THREE.Vector3(), M = new Float64Array(9);
const smooth = (k) => k * k * (3 - 2 * k), clamp = THREE.MathUtils.clamp;
// (which of an attribute's numbers go to the graphics chip: just these. The same run asked for twice before a picture's drawn is asked for once)
const send = (a, from, n) => { for (const r of a.updateRanges) if (r.start <= from && r.start + r.count >= from + n) { a.needsUpdate = true; return; } a.addUpdateRange(from, n); a.needsUpdate = true; };
// (the indicator's click, and its clack)
export function tick(on) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = on ? 1500 : 1050; g.gain.setValueAtTime(0.022, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.02); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.03); }
function thud(low, loud, long) { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = 'lowpass'; f.frequency.value = low; g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.002, t + long); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + long + 0.03); }

export class CarParts {
  // (null: a car nothing opens on)
  static of(car) { const P = new CarParts(car); return P.L.length ? P : null; }
  constructor(car) { this.car = car; this.L = []; this.P = {}; this.busy = false; this.sweeps = 0; this.wt = 0; this.st = 0;
    for (const o of [car.out, car.in]) if (o) for (const mesh of o.children) { const mv = mesh.geometry && mesh.geometry.userData.mv; if (!mv) continue; const glass = !!mesh.geometry.userData.pane; for (const n in mv) { const r = glass ? mv[n].g : mv[n].r; if (!r || !r[1]) continue;
      let p = this.P[n]; if (!p) { p = this.P[n] = { n, at: mv[n].at, ax: mv[n].ax, to: THREE.MathUtils.degToRad(mv[n].to), lid: !/^(wipe|cal)/.test(n), wipe: n.startsWith('wipe'), k: 0, want: 0, wait: 0, a: 0, was: 0, down: 0, drop: 0, had: 0, runs: [], mid: null, most: 1 }; this.L.push(p); } p.runs.push({ mesh, glass, from: r[0], n: r[1], P: null, N: null, B: null }); } }
    this.cal = this.L.filter(p => p.n.startsWith('cal'));
  }
  open(n, k = 1) { const p = this.P[n]; if (!p || this.car.jam) return false; p.most = k; if (!p.want) thud(1400, 0.10, 0.05); p.want = 1; p.wait = 0; this.busy = true; if (n === 'boot') this.open('shelf'); return true; }
  shut(n) { for (const p of this.L) if (n ? p.n === n || (n === 'boot' && p.n === 'shelf') : p.lid) p.want = 0; this.busy = true; }
  // (getting in, or out: the driver's door's already this far open, and shuts behind you)
  behind(out) { const p = this.P.doorF2; if (!p || this.car.jam) return false; p.k = out ? AJAR : 0.8; p.most = 1; p.want = 0; p.wait = out ? 0.35 : 0.1; this.busy = true; return true; }
  toggle(n, head) { const p = this.P[n]; if (!p) return false; if (this.car.jam) { thud(500, 0.3, 0.08); return 'jam'; } if (p.want) this.shut(n); else this.open(n, head ? this.room(p, head) : 1); return true; }
  // (a door's opened only as far as whoever's stood by it: it never swings through you)
  room(p, head) { if (!p.n.startsWith('door')) return 1; this.car.group.updateMatrixWorld(); _h.copy(head).applyMatrix4(_m.copy(this.car.group.matrixWorld).invert()); const side = p.n.endsWith('2') ? -1 : 1, out = (_h.x - p.at[0]) * side, back = p.at[2] - _h.z, d = Math.hypot(out, back); if (d > 1.35 || back < -0.1) return 1; return clamp((Math.atan2(out, back) - 0.30 / Math.max(0.3, d)) / Math.abs(p.to), 0.25, 1); }
  // where a part's middle is, as it stands now (the car's own frame)
  middle(p, out) { if (!p.mid) { const r = p.runs[0], A = r.mesh.geometry.attributes.position.array, lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < r.n; i++) for (let j = 0; j < 3; j++) { const v = r.P ? r.P[i * 3 + j] : A[(r.from + i) * 3 + j]; if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v; } p.mid = lo.map((v, j) => (v + hi[j]) / 2); }
    this.turn(p, p.a); const x = p.mid[0] - p.at[0], y = p.mid[1] - p.at[1], z = p.mid[2] - p.at[2]; return out.set(M[0] * x + M[1] * y + M[2] * z + p.at[0], M[3] * x + M[4] * y + M[5] * z + p.at[1], M[6] * x + M[7] * y + M[8] * z + p.at[2]); }
  turn(p, a) { const [x, y, z] = p.ax, c = Math.cos(a), s = Math.sin(a), t = 1 - c; M[0] = t * x * x + c; M[1] = t * x * y - s * z; M[2] = t * x * z + s * y; M[3] = t * x * y + s * z; M[4] = t * y * y + c; M[5] = t * y * z - s * x; M[6] = t * x * z - s * y; M[7] = t * y * z + s * x; M[8] = t * z * z + c; }
  mine(ray) { this.car.group.updateMatrixWorld(); return _r.copy(ray).applyMatrix4(_m.copy(this.car.group.matrixWorld).invert()); }
  // which part of the car a ray (the world's) comes to: its name, or '' for the front doors and the rest of it (getting in)
  which(ray, max = 3.2) { const C = this.car.C; this.mine(ray); let best = '', bd = max; for (const p of this.L) if (p.lid && p.k > 0.3 && p.n !== 'shelf') { const t = this.middle(p, _c).distanceTo(_r.origin); if (t < bd && _r.distanceSqToPoint(_c) < 0.16) { bd = t; best = p.n; } } if (best) return best;
    _b.min.set(-C.W / 2, 0.1, -C.L / 2); _b.max.set(C.W / 2, C.H, C.L / 2); const h = _r.intersectBox(_b, _h); if (!h || h.distanceTo(_r.origin) > max) return ''; const side = Math.abs(h.x) > C.W / 2 - 0.03;
    if (h.z < -C.L / 2 + (side ? 0.3 : h.y > C.H - 0.03 ? 0.75 : 0.5)) return 'boot'; if (h.z > C.L / 2 - 1.1 && (!side || h.y > 0.8)) return 'bonnet'; if (side && h.z < -0.35) return h.x > 0 ? 'doorR' : 'doorR2'; return ''; }
  tap(ray, head, max) { const n = this.which(ray, max); return n ? this.toggle(n, head) : false; }
  // (a hand squeezed on the bootlid's edge, the bonnet's, or a back door's handle)
  hold(palm, head) { const C = this.car.C; this.car.group.updateMatrixWorld(); _o.copy(palm).applyMatrix4(_m.copy(this.car.group.matrixWorld).invert()); for (const p of this.L) if (p.lid && p.k > 0.3 && p.n !== 'shelf' && this.middle(p, _c).distanceTo(_o) < 0.55) return this.toggle(p.n, head); const x = Math.abs(_o.x), { y, z } = _o; let n = '';
    if (x < 0.6 && y > 0.45 && y < 1.25 && z < -C.L / 2 + 0.22 && z > -C.L / 2 - 0.25) n = 'boot'; else if (x < 0.7 && y > 0.6 && y < 1.25 && z > C.L / 2 - 0.35 && z < C.L / 2 + 0.25) n = 'bonnet'; else if (x - C.W / 2 > -0.2 && x - C.W / 2 < 0.3 && y > 0.6 && y < 1.3 && z < -0.35 && z > -1.15) n = _o.x > 0 ? 'doorR' : 'doorR2'; return n ? this.toggle(n, head) : false; }
  inside(ray) { const C = this.car.C; this.mine(ray); const s = Math.sign(_r.direction.x); if (Math.abs(_r.direction.x) < 0.35) return false; const t = (s * (C.W / 2 - 0.16) - _r.origin.x) / _r.direction.x, y = _r.origin.y + t * _r.direction.y, z = _r.origin.z + t * _r.direction.z; if (t < 0 || t > 2 || y < 0.98 || y > C.H - 0.1 || z > 0.62 || z < -1.15) return false;
    const p = this.P[(z > -0.32 ? 'doorF' : 'doorR') + (s < 0 ? '2' : '')]; if (!p || !p.runs.some(r => r.glass)) return false; p.drop = p.drop ? 0 : 1; this.busy = true; thud(700, 0.05, 0.9); return true; }
  wipe(n = 3) { if (this.P.wipe0) { this.sweeps = n; this.busy = true; } }
  settle() { this.st = 0; for (const p of this.L) { if (p.was || p.had) { for (const r of p.runs) { const g = r.mesh.geometry.attributes; g.position.array.set(r.P, r.from * 3); g.normal.array.set(r.N, r.from * 3); send(g.position, r.from * 3, r.n * 3); send(g.normal, r.from * 3, r.n * 3); } this.busy = true; p.was = p.had = 0; } for (const r of p.runs) for (const k of ['position', 'normal']) { const a = r.mesh.geometry.attributes[k]; if (a.updateRanges.length) send(a, 0, a.array.length); } } }      // (and the whole of it's sent: whoever's asked is about to change the rest)
  // one part turned to where it's got to: from its corners as they're made, never from where they were a moment ago
  pose(p) { if (p.a === p.was && p.down === p.had) return; this.turn(p, p.a); const [cx, cy, cz] = p.at, m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
    for (const r of p.runs) { const g = r.mesh.geometry.attributes, A = g.position.array, K = g.normal.array, f = r.from * 3, n = r.n * 3; if (!r.P) { r.P = new Float32Array(n); r.N = new Float32Array(n); } if (!p.was && !p.had) for (let i = 0; i < n; i++) { r.P[i] = A[f + i]; r.N[i] = K[f + i]; } if (r.glass && p.down && !r.B) r.B = this.sill(r); const P = r.P, N = r.N, B = r.glass && p.down ? r.B : null, w = p.down;
      for (let i = 0; i < n; i += 3) { let x = P[i], y = P[i + 1], z = P[i + 2]; if (B) { const j = i / 3 * 2; x += (B[j] - x) * w; y += (B[j + 1] - y) * w; } x -= cx; y -= cy; z -= cz; A[f + i] = m0 * x + m1 * y + m2 * z + cx; A[f + i + 1] = m3 * x + m4 * y + m5 * z + cy; A[f + i + 2] = m6 * x + m7 * y + m8 * z + cz; x = N[i]; y = N[i + 1]; z = N[i + 2]; K[f + i] = m0 * x + m1 * y + m2 * z; K[f + i + 1] = m3 * x + m4 * y + m5 * z; K[f + i + 2] = m6 * x + m7 * y + m8 * z; }
      send(g.position, f, n); send(g.normal, f, n); } p.was = p.a; p.had = p.down; }
  // (a window goes down by its corners sliding to the sill below each of them: where that is)
  sill(r) { const P = r.P, B = new Float32Array(r.n * 2); for (let i = 0; i < r.n; i++) { let b = i; for (let j = 0; j < r.n; j++) if (Math.abs(P[j * 3 + 2] - P[i * 3 + 2]) < 0.07 && P[j * 3 + 1] < P[b * 3 + 1]) b = j; B[i * 2] = P[b * 3]; B[i * 2 + 1] = P[b * 3 + 1]; } return B; }
  // d: how far off you are
  update(dt, d) { const car = this.car; if (d < GONE && this.cal.length && Math.abs(car.st - this.st) > 0.004) { this.st = car.st; for (const p of this.cal) { p.a = -car.st * p.ax[1]; this.pose(p); } } if (!this.busy) return; if (d > GONE) { this.st = 0; for (const p of this.L) { p.k = p.want = p.drop = p.down = p.a = 0; this.pose(p); } this.sweeps = this.wt = 0; this.busy = false; return; } if (d > FAR || Math.abs(car.v) > 0.6) for (const p of this.L) if (p.lid) p.want = 0; let on = false;
    for (const p of this.L) { if (!p.lid) continue; const to = p.want ? p.most : 0; if (p.k !== to) { if (p.wait > 0) p.wait -= dt; else { const v = dt / (TAKES[p.n] || 0.6) * (to ? 1 : 1.25); p.k = p.k < to ? Math.min(to, p.k + v) : Math.max(to, p.k - v); if (!p.k && p.n !== 'shelf') { const big = !p.n.startsWith('door'); thud(big ? 260 : 340, clamp(0.55 - d * 0.05, 0.1, 0.5), big ? 0.22 : 0.17); } } } p.a = p.to * smooth(p.k);
      if (p.down !== p.drop) p.down = p.down < p.drop ? Math.min(p.drop, p.down + dt / 1.3) : Math.max(p.drop, p.down - dt / 1.3); if (p.k || p.down || p.want) on = true; this.pose(p); }
    if (this.sweeps) { on = true; this.wt += dt / 1.25; if (this.wt >= 1) { this.wt = 0; this.sweeps--; } const k = this.sweeps ? 0.5 - 0.5 * Math.cos(this.wt * Math.PI * 2) : 0; for (const p of this.L) if (p.wipe) { p.a = p.to * k; this.pose(p); } }
    if (!on) this.busy = false; }
}
