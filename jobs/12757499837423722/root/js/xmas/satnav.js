// THE SAT NAV on the dashboard of the family's cars: a moving map of the roads round you, the way to go in blue, the next turn and how far off it is,
// how far there is to go and how long it'll take. Two places to go: Nan's house (what it's set to) and the clubhouse.
//
//   IN A HEADSET    reach out and touch a button with your finger (it clicks, and you feel it); or point at it and pull the trigger
//   ON A PHONE      one stood on top of the dash just left of the wheel, where a phone can see it (dashkit.js), in big plain letters; and a small tag in the top corner of the screen. Tap either one: the other place
//   ON A COMPUTER   click it
//   THE CHASE       in the secret mode (dream/) it goes dark, red and blue, with the police on the map: hunt(true, { places, police() }) and hunt(false)
//
// The roads are js/levels/parkroads.js (tools/parkmap/roads.py); at Nan's old house, the level's own road. One canvas and one draw, whichever car you're
// in, redrawn a few times a second and only while you're sat in one. Driving (drive.js) owns it: into(car), update(), out(), dispose().
import * as THREE from 'three';
import PARK from '../levels/parkroads.js';
import { fxBus } from '../audio.js';
import { fingerTip } from '../player.js';
import { phone, Seat, Again, dashOf } from './dashkit.js';

// where each car's screen is, in the car's own frame (carsin.py: the picture's middle, how far it leans back and turns to the driver, how big it is)
export const SCREENS = {
  captur: { at: [0.004, 0.975, 0.446], tilt: 14, yaw: 9, w: 0.172, h: 0.218, off: 0.0018, px: [512, 648] },
  ecosport: { at: [0.012, 1.083, 0.468], tilt: 12, yaw: 13, w: 0.15, h: 0.0938, off: 0.0006, px: [640, 400], unit: true },      // (its own screen's the size of a phone, up in a peak: Karen's stuck a proper sat nav in front of it)
  juke: { at: [0.0004, 1.0599, 0.511], tilt: 12, yaw: 5, w: 0.188, h: 0.1175, off: 0.0016, px: [640, 400] },
  bmw: { at: [0, 1.0466, 0.5594], tilt: 11, yaw: 5, w: 0.240, h: 0.1304, off: 0.0016, px: [736, 400] },
};
const PLACES = [{ name: "Nan's house", icon: 'home', emoji: '🏠', x: 0, z: 9.4, at: [0, 0] }, { name: 'Clubhouse', icon: 'club', emoji: '🍹', x: -251.5, z: 43, at: [-268, 72] }];
const FINGER = { thumb: 0.8, index: 0, middle: 0.92, ring: 0.96, pinky: 0.96 };
// its colours: as you'd buy it, and in the chase
const DAY = { sand: '#f0e3b0', water: '#a5d3ea', cars: '#cfd3da', building: '#d9a98a', land: '#dfe9cf', homes: '#c9c4b4', kerb: '#9aa3ad', road: '#ffffff', way0: '#0a4aa8', way: '#2f8cff', turn: '#fff', word: '#2c3a4c', halo: 'rgba(255,255,255,0.95)', case: '#10151d', bar: '#0b5bd3', done: '#12803c', soft: '#d5e6ff', then: '#ffe27a', eta: '#1b2330', time: '#39d274', on: '#1f7bff', ring: '#bcd8ff', off: '#2b3545', rim: '#55647c', you: '#1257d6', pin: '#e02b36' };
const NIGHT = { sand: '#3a3222', water: '#0c2036', cars: '#1d2029', building: '#3b2328', land: '#12141b', homes: '#232733', kerb: '#07080b', road: '#454c5e', way0: '#7a0710', way: '#ff2b3a', turn: '#fff', word: '#ffd9d2', halo: 'rgba(8,9,13,0.95)', case: '#07080b', bar: '#b3101c', bar2: '#0f36b8', done: '#12803c', soft: '#ffd9d2', then: '#ffe27a', eta: '#0d0f15', time: '#ff5a4c', on: '#b3101c', ring: '#ff8f86', off: '#1b1e28', rim: '#4a3036', you: '#ffb224', pin: '#ff2b3a' };
const RATE = 0.22, PACE = 7.5, THERE = 9, LEFT = 32;      // seconds between redraws; metres a second it reckons on; how near is "arrived", and how far off before it sets off again
const FONT = 'ui-rounded, "SF Pro Rounded", Nunito, Roboto, system-ui, sans-serif', DEG = Math.PI / 180;
const _o = new THREE.Object3D();
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _ray = new THREE.Ray(), clamp = THREE.MathUtils.clamp;
// the pictures on it, drawn in a 100 x 100 box with a thick round pen
const ICON = {
  on: 'M50 92V22M26 45L50 19L74 45', left: 'M68 92V54Q68 40 54 40H20M42 16L17 40L42 64', right: 'M32 92V54Q32 40 46 40H80M58 16L83 40L58 64', bearleft: 'M62 92V62L30 26M28 58V23H62', bearright: 'M38 92V62L70 26M72 58V23H38',
  sharpleft: 'M70 92V26L30 66M27 34V69H61', sharpright: 'M30 92V26L70 66M73 34V69H39', round: 'M72 92V44A21 21 0 0 0 30 44V78M11 58L30 80L49 58', flag: 'M26 92V12H80L66 31L80 50H26', home: 'M12 50L50 16L88 50M25 42V86H75V42', ramp: 'M10 86H90V30Q66 74 10 86ZM58 34L84 12M84 12H64M84 12V32', club: 'M22 22H78L50 54ZM50 54V84M32 86H68M58 40L74 8',
};
const WORDS = { on: 'Carry on', left: 'Turn left', right: 'Turn right', bearleft: 'Bear left', bearright: 'Bear right', sharpleft: 'Sharp left', sharpright: 'Sharp right', round: 'Turn round' };
const far = (d) => d < 12 ? 'Now' : d < 200 ? Math.max(10, Math.round(d / 10) * 10) + ' m' : d < 975 ? Math.round(d / 50) * 50 + ' m' : (d / 1000).toFixed(1) + ' km';

// ---- the roads, as a network: nodes, and the edges between them [from, to, name, half its width, its line, how far along each point is]
class Roads {
  constructor(D) {
    this.names = D.names; this.nodes = D.nodes; this.homes = D.homes || []; this.areas = (D.areas || []).map(([what, ...R]) => { const B = [1e9, 1e9, -1e9, -1e9]; for (let k = 0; k < R[0].length; k += 2) { B[0] = Math.min(B[0], R[0][k]); B[1] = Math.min(B[1], R[0][k + 1]); B[2] = Math.max(B[2], R[0][k]); B[3] = Math.max(B[3], R[0][k + 1]); } return { what, R, B }; }); this.at = D.nodes.map(() => []); this.words = [];
    this.edges = D.edges.map(([a, b, name, w, mid, how], i) => { const L = [...D.nodes[a], ...mid, ...D.nodes[b]], cum = [0]; for (let k = 2; k < L.length; k += 2) cum.push(cum[k / 2 - 1] + Math.hypot(L[k] - L[k - 2], L[k + 1] - L[k - 1])); if (how !== 1) { this.at[a].push(i); this.at[b].push(i); } return { a, b, name, hw: clamp(w / 2, 2.6, 6), L, cum, len: cum[cum.length - 1], shut: how === 1, plain: how === 2 }; });      // (shut: only drawn, you're never sent along it: it's off the edge of the map. plain: the other way about, the line you're sent along and not the road's shape)
    for (const e of this.edges) if (e.name >= 0) for (let s = Math.min(8, e.len / 2); s < e.len; s += 12) { this.point(e, s, _v); this.words.push(e.name, _v.x, _v.z); }      // (where a road's name can go)
  }
  point(e, s, out) { const C = e.cum; let k = 1; while (k < C.length - 1 && C[k] < s) k++; const t = clamp((s - C[k - 1]) / (C[k] - C[k - 1] || 1), 0, 1), i = k * 2; return out.set(e.L[i - 2] + (e.L[i] - e.L[i - 2]) * t, 0, e.L[i - 1] + (e.L[i + 1] - e.L[i - 1]) * t); }
  // the nearest bit of road to a spot, the ones going the way you're facing first: { e, s, d }
  nearest(x, z, dx = 0, dz = 0) { let best = null, bc = Infinity; for (const e of this.edges) { if (e.shut) continue; const L = e.L; for (let k = 2; k < L.length; k += 2) { const ax = L[k - 2], az = L[k - 1], ux = L[k] - ax, uz = L[k + 1] - az, l = Math.hypot(ux, uz) || 1, t = clamp(((x - ax) * ux + (z - az) * uz) / (l * l), 0, 1), d = Math.hypot(ax + ux * t - x, az + uz * t - z); if (d > bc) continue; const c = d + (dx || dz ? 4 * (1 - Math.abs(ux * dx + uz * dz) / l) : 0); if (c < bc) { bc = c; best = { e, s: e.cum[k / 2 - 1] + l * t, d }; } } } return best; }
  // the shortest way by road from one spot to another: [[edge, from, to]...]. f: which way along the first one you're facing (1, -1, 0 neither). Turning round costs as much as `turn` metres, so it's round the block when that's as quick
  way(from, to, f, turn = 60) {
    const E = this.edges, n = E.length * 2, D = this.D_ || (this.D_ = new Float64Array(n)), P = this.P_ || (this.P_ = new Int16Array(n)), done = this.F_ || (this.F_ = new Uint8Array(n)); D.fill(Infinity); P.fill(-1); done.fill(0); const a = E.indexOf(from.e), z = E.indexOf(to.e);      // (a road each way: 2i ends at its b, 2i + 1 at its a)
    let best = Infinity, last = -1; if (a === z) { const d = to.s - from.s; best = Math.abs(d) + (d * f < 0 && Math.abs(d) > 3 ? turn : 0); } D[2 * a] = from.e.len - from.s + (f < 0 ? turn : 0); D[2 * a + 1] = from.s + (f > 0 ? turn : 0);
    for (;;) { let i = -1, d = best; for (let k = 0; k < n; k++) if (!done[k] && D[k] < d) { d = D[k]; i = k; } if (i < 0) break; done[i] = 1; const e = E[i >> 1], at = i & 1 ? e.a : e.b;
      for (const k of this.at[at]) { const q = E[k], back = k === i >> 1 && q.a !== q.b ? turn : 0; if (k === z) { const c = d + back + (q.a === at ? to.s : q.len - to.s); if (c < best) { best = c; last = i; } } const o = q.a === at ? 2 * k : 2 * k + 1, c = d + back + q.len; if (c < D[o]) { D[o] = c; P[o] = i; } } }
    if (last < 0) return [[from.e, from.s, to.s]]; const legs = [], e = E[last >> 1], at = last & 1 ? e.a : e.b; for (let i = last; i >= 0; i = P[i]) { const q = E[i >> 1], up = !(i & 1), first = P[i] < 0; legs.unshift([q, first ? from.s : up ? 0 : q.len, up ? q.len : 0]); } legs.push([to.e, to.e.a === at ? 0 : to.e.len, to.s]); return legs;
  }
}
// Nan's old house: the one road there, and her drive on to it. The way along it's out round whatever's parked: a door's width off the family's cars, all along her side, so wherever you pull up there's room to get out; then back over for the one
// across the road. And up the drive it's where the car that lives on it goes, not into the front of the house. (room.parked: the neighbours' cars)
function streetOf(roads, cars, room) {
  roads = roads.filter(r => !r.pave); const R = [...roads].sort((a, b) => (b.x1 - b.x0) - (a.x1 - a.x0))[0]; if (!R) return null; const D = roads.find(r => r !== R), z = (R.z0 + R.z1) / 2, mid = D ? (D.x0 + D.x1) / 2 : 0, r = (v) => +v.toFixed(2), SC = room.scale || 1;
  const H = [...cars.map(c => ({ x: c.home.x, z: c.home.z, s: Math.sin(c.home.ry), W: c.C.W / 2, L: c.C.L / 2 })), ...(room.parked || []).map(c => ({ x: c.x * SC, z: c.z * SC, s: c.s, W: 0.93, L: 2.25 }))], own = D && H.find(h => h.z < R.z0 && h.x > D.x0 && h.x < D.x1), on = H.filter(h => h.z > R.z0 && h.z < R.z1 && Math.abs(h.s) > 0.7), by = on.filter(h => h.z < z), over = on.filter(h => h.z >= z), x = own ? own.x : mid, W = [];
  const out = by.length ? Math.min(Math.max(...by.map(h => h.z + h.W)) + 2.5, R.z1 - 1.5) : z; if (by.length) W.push([Math.min(...by.map(h => h.x - h.L)) - 3, out], [Math.max(...by.map(h => h.x + h.L)) + 0.5, out]); if (over.length) { const q = Math.max(Math.min(...over.map(h => h.z - h.W)) - 1.5, R.z0 + 1.5); W.push([Math.min(...over.map(h => h.x - h.L)) - 1, q], [Math.max(...over.map(h => h.x + h.L)) + 1, q]); }
  const P = (a, b) => W.filter(q => q[0] > a + 1 && q[0] < b - 1).sort((p, q) => p[0] - q[0]).flatMap(q => q.map(r)), w = R.z1 - R.z0;
  return { names: ['Tewkes Road'], nodes: [[r(R.x0), r(z)], [r(x), r(out)], [r(R.x1), r(z)], ...(D ? [[r(x), r(own ? own.z : Math.min(D.z0, D.z1) + 1)]] : [])], edges: [[0, 1, 0, w, P(R.x0, x), 2], [1, 2, 0, w, P(x, R.x1), 2], ...(D ? [[1, 3, -1, 5.2, []]] : []), [0, 2, 0, w, [], 1]], homes: [], to: { x, z: out, at: [mid, z - 12] } };
}

export class SatNav {
  constructor(D) {
    this.D = D; const room = D.g.room; this.places = PLACES; let map = room.park ? PARK : null; if (!map && D.roads.length) { map = streetOf(D.roads, D.cars, room); if (map) this.places = [{ ...PLACES[0], ...map.to }]; }
    this.map = map ? new Roads(map) : null; this.to = 0; this.car = null; this.t = this.acc = 0; this.press_ = -1; this.pressT = -9; this.hot = -1; this.poses = {}; this.arm = {}; this.units = []; this.now = {}; this.icons = {}; this.C = DAY; this.chase = null;
    for (const c of D.cars) this.fit(c);
  }
  // (a sat nav stuck on in front of the car's own little screen. c.C.screen: a stolen car's, (the dream))
  fit(c) { const S = c.C.screen || SCREENS[c.id]; if (!this.map || !c.in || !S || !S.unit) return; const u = c.unit = portable(S); u.visible = !!c.by; c.body.add(u); this.units.push(u); }
  get place() { return this.places[this.to]; }

  // its screen (made ahead, so there's that much less to do as you get in)
  make() { if (!this.cv) { this.cv = document.createElement('canvas'); this.g = this.cv.getContext('2d'); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false, fog: false })); this.m.name = 'sat nav'; } return this.m; }
  // ---------------------------------------------------------------- in and out of a car
  into(car) {
    const S = car.C.screen || SCREENS[car.id]; if (!this.map || !S || !car.in) return; if (this.car) this.out(); this.car = car; this.S = S;
    this.make();
    const [W, H] = S.px, r = S.w * 0.022; if (this.cv.width !== W || this.cv.height !== H) { this.tex.dispose(); this.cv.width = W; this.cv.height = H; }
    this.m.geometry.dispose(); this.m.geometry = rounded(S.w, S.h, r); this.m.rotation.set(-S.tilt * DEG, Math.PI + S.yaw * DEG, 0, 'YXZ'); this.m.position.set(...S.at).addScaledVector(_v.set(0, 0, 1).applyEuler(this.m.rotation), S.off); car.body.add(this.m);
    this.k = 1; this.lay = layout(W, H, this.places.length); this.press_ = this.hot = -1; this.arm = {}; this.again_ = phone(this.D.g.player) ? new Again() : null; if (this.again_) { this.stand(); this.tag(); } this.go(true); this.track(0); this.draw();
  }
  // ---- a phone's: as big as there's room for between your thumb and the wheel, turned to face you, and drawn as sharp as the phone can show it
  stand() {
    const p = this.D.g.player, car = this.car, V = new Seat(p, car), st = Seat.box('stick'), R = V.wheel(), top = dashOf(car); let w, h, x, y, FAR = 0.80, m;
    // (on the left of the dashboard: as low as it'll go without touching the wheel or your thumb)
    if (V.up) { w = clamp(V.W * 0.40, 124, 172); h = w * 0.95; x = 4 + w / 2; } else { const x0 = (st ? st.right : 156) + 8; w = clamp(R.left - x0 - 4, 128, Math.max(128, Math.min(172, V.H * 0.44))); h = w * 0.95; x = x0 + w / 2; }
    y = (V.up ? (st ? st.top : V.H * 0.78) : V.H) - 8 - h / 2; for (let i = 0; i < 120 && !V.clear(x, y, w, h); i++) y -= 4;
    // stood on top of the dash itself: as far off as it'll go with the whole of it in front of the dash and above it, on a stand that reaches down to it
    const X = x, Y = y; let S, foot = -1; for (; ; FAR -= 0.03) { m = V.size(FAR); x = X; y = Y; let k = 1; for (let i = 0; i < 4; i++) { const at = V.at(x, y, FAR), dx = at.x - V.eye.x, dy = V.eye.y - at.y, dz = at.z - V.eye.z; S = this.S = { at: at.toArray(), yaw: Math.atan2(dx, dz) / DEG * 0.9, tilt: Math.atan2(dy, Math.hypot(dx, dz)) / DEG * 0.9, w: w * m * k, h: h * m * k, off: 0.0006, px: [360, Math.round(360 * h / w)], bare: true };
        _o.position.set(...S.at); _o.rotation.set(-S.tilt * DEG, Math.PI + S.yaw * DEG, 0, 'YXZ'); const [l, t, r, b] = V.round(_o, [-1, 1].flatMap(a => [-1, 1].map(c => [a * S.w / 2, c * S.h / 2, 0]))); x += X - (l + r) / 2; y += Y - (t + b) / 2; k *= Math.min(w / (r - l), h / (b - t)); }      // (k: off to one side of the picture a thing's drawn bigger than it is, and it would be over the wheel and under your thumb)
      if (FAR < 0.44) break; let ok = true; for (const a of [-0.5, 0, 0.5]) { _v.set(a * S.w, -S.h / 2 - 0.012, -0.022).applyMatrix4(_o.matrix); for (let k = 1; k > 0.45 && ok; k -= 0.12) { const y = V.eye.y + (_v.y - V.eye.y) * k, z = V.eye.z + (_v.z - V.eye.z) * k; if (top(V.eye.x + (_v.x - V.eye.x) * k, z) > y) ok = false; } } if (ok) break; }
    { _v.set(0, -S.h * 0.2, -0.05).applyMatrix4(_o.matrix); foot = top(_v.x, _v.z); S.foot = foot > 0.6 && foot < _v.y ? [_v.x, foot, _v.z] : null; }
    this.k = clamp(w * this.D.g.renderer.getPixelRatio() * 1.2 / 360, 1, 3); const cw = Math.round(360 * this.k), ch = Math.round(S.px[1] * this.k); if (this.cv.width !== cw || this.cv.height !== ch) { this.tex.dispose(); this.cv.width = cw; this.cv.height = ch; } this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter;
    this.m.geometry.dispose(); this.m.geometry = rounded(S.w, S.h, S.w * 0.022); this.m.rotation.set(-S.tilt * DEG, Math.PI + S.yaw * DEG, 0, 'YXZ'); this.m.position.set(...S.at).addScaledVector(_v.set(0, 0, 1).applyEuler(this.m.rotation), S.off);
    this.drop(); this.case = portable(S); car.body.add(this.case); if (car.unit) car.unit.visible = false; this.lay = bigLayout(...S.px); this.dirty = true;
  }
  drop() { const u = this.case; if (!u) return; u.removeFromParent(); u.geometry.dispose(); u.material.dispose(); this.case = null; }
  out() { if (!this.car) return; if (this.case) { this.drop(); if (this.car.unit) this.car.unit.visible = true; } this.car = null; this.m.removeFromParent(); const p = this.D.g.player; if (p.handPose === this.poses) p.handPose = null; if (this.dom) { this.dom.remove(); this.dom = null; } }
  // (a new game: back to Nan's)
  reset() { this.hunt(false); this.to = 0; this.here = this.driven = false; this.route = this.end = null; }
  dispose() { this.out(); for (const u of this.units) { u.removeFromParent(); u.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } }); } this.units.length = 0; if (this.m) { this.m.geometry.dispose(); this.m.material.dispose(); this.tex.dispose(); this.cv.width = this.cv.height = 0; this.m = this.tex = this.cv = this.g = null; } this.map = this.route = this.end = null; this.icons = {}; }

  // ---------------------------------------------------------------- the chase: its other colours, where it's taking you, and where the police are (police(): a list of { x, z })
  hunt(on, o = null) {
    if (!on && !this.chase) return; const was = this.places; if (on) { if (!this.chase) this.mine = this.places; this.chase = o || {}; if (o && o.places) this.places = o.places; } else { this.chase = null; this.places = this.mine || this.places; this.mine = null; }
    this.C = on ? NIGHT : DAY; if (was !== this.places) { this.to = 0; this.here = this.driven = false; this.route = this.end = null; if (this.car) { this.lay = this.again_ ? bigLayout(...this.S.px) : layout(...this.S.px, this.places.length); this.go(true); this.track(0); } } this.dirty = true; if (this.dom) this.tag();
  }

  // ---------------------------------------------------------------- the buttons
  press(i, hand) { if (!this.places[i] || this.t - this.pressT < 0.3) return; const was = this.to; this.used = true; this.press_ = i; this.pressT = this.t; this.to = i; this.click(); if (hand && hand.pulse) hand.pulse(0.55, 35); if (was !== i || !this.here) this.go(was !== i); this.track(0); this.dirty = true; }
  // which button's at a spot on the screen (metres from its middle, across and up as you look at it): -1 if none. slack: how far outside one still counts
  button(x, y, slack = 0) { const [W, H] = this.S.px, k = W / this.S.w, px = W / 2 + x * k, py = H / 2 - y * k, s = slack * k; for (let i = 0; i < this.lay.b.length; i++) { const [bx, by, bw, bh] = this.lay.b[i]; if (px > bx - s && px < bx + bw + s && py > by - s && py < by + bh + s) return i; } return -1; }
  // where a ray meets the screen, in its own metres (_v): false if it doesn't
  hit(ray, slack = 0, reach = 2.5) { if (!this.car) return false; _ray.copy(ray).applyMatrix4(_m.copy(this.m.matrixWorld).invert()); if (_ray.direction.z >= 0 || _ray.origin.z <= 0) return false; const t = -_ray.origin.z / _ray.direction.z; if (t > reach) return false; _ray.at(t, _v); return Math.abs(_v.x) < this.S.w / 2 + slack && Math.abs(_v.y) < this.S.h / 2 + slack; }
  // a tap or a click on it: a button, or the map (the other place). true if it was on the screen
  tap(ray) { if (!this.hit(ray, 0.02)) return false; const i = this.button(_v.x, _v.y, 0.012); this.press(i >= 0 ? i : (this.to + 1) % this.places.length); return true; }
  // a hand's trigger: true if it was pointing at a button (or has a finger up at the screen), so it isn't the horn
  trigger(h) { if (!this.car) return false; const a = this.arm[h.handedness]; if (a && a.near) return true; if (!this.aim(h)) return false; const i = this.button(_v.x, _v.y, 0.006); if (i >= 0) this.press(i, h); return true; }
  aim(h) { if (!h.ctrl || h.isHand) return false; h.ctrl.updateWorldMatrix(true, false); const e = h.ctrl.matrixWorld.elements; _far.origin.set(e[12], e[13], e[14]); _far.direction.set(-e[8], -e[9], -e[10]).normalize(); return this.hit(_far, 0.004); }
  // fingers up at it: the pointing finger's put out as the hand gets near, and the tip going in through the front of a button presses it (a hand that comes at it from the side or behind, off the wheel, doesn't)
  fingers(p) {
    let hot = -1; p.handPose = this.poses; _inv.copy(this.m.matrixWorld).invert();
    for (const h of p.hands) { const side = h.handedness; if (side !== 'left' && side !== 'right') continue; const A = this.arm[side] || (this.arm[side] = { near: false, ready: false }); if ((this.D.wheel && this.D.wheel.holds(h)) || !fingerTip(side, _v)) { A.near = A.ready = false; this.poses[side] = null; continue; }
      _v.applyMatrix4(_inv); const { x, y, z } = _v, S = this.S; A.near = Math.abs(x) < S.w / 2 + 0.05 && Math.abs(y) < S.h / 2 + 0.05 && z > -0.05 && z < 0.17; this.poses[side] = A.near ? FINGER : null;
      if (!A.near) { A.ready = false; if (this.aim(h)) { const i = this.button(_v.x, _v.y, 0.006); if (i >= 0) hot = i; } continue; }
      const i = this.button(x, y, 0.004); if (i >= 0 && z < 0.06) hot = i; if (z > 0.012) A.ready = true; else if (A.ready && z < 0.004) { A.ready = false; if (i >= 0) this.press(i, h); } }
    if (hot !== this.hot) { this.hot = hot; this.dirty = true; }
  }

  // ---------------------------------------------------------------- the way there
  // work it out from where the car is (fresh: somewhere new to go)
  go(fresh) {
    const M = this.map, c = this.car, P = this.place; if (!M || !c) return; const dx = Math.sin(c.ry), dz = Math.cos(c.ry); if (fresh || !this.end) { this.end = M.nearest(P.x, P.z); this.here = Math.hypot(c.x - P.x, c.z - P.z) < 16; this.been = this.here; }
    const n = M.nearest(c.x, c.z, dx, dz), E = this.end, e = n.e; M.point(e, Math.min(e.len, n.s + 1), _v); const ax = _v.x, az = _v.z; M.point(e, Math.max(0, n.s - 1), _v); const f = Math.sign((ax - _v.x) * dx + (az - _v.z) * dz) * (Math.abs((ax - _v.x) * dx + (az - _v.z) * dz) > 1 ? 1 : 0) * (n.d < 7 ? 1 : 0);      // (which way along it you're facing; 0 across it, or up a drive)
    const legs = M.way(n, E, f);
    // the line to follow, and what to do at each junction on it
    const xs = [], turns = [], at = (x, z) => { const n = xs.length; if (!n || Math.hypot(x - xs[n - 3], z - xs[n - 2]) > 0.05) xs.push(x, z, n ? xs[n - 1] + Math.hypot(x - xs[n - 3], z - xs[n - 2]) : 0); };
    legs.forEach(([q, s0, s1], i) => { const d = Math.sign(s1 - s0) || 1, C = q.cum; if (i) { const [w, r0, r1] = legs[i - 1], node = d > 0 ? q.a : q.b, k = Math.sign(r1 - r0) || 1, L0 = Math.abs(r1 - r0), L1 = Math.abs(s1 - s0); if (q === w) turns.push({ at: xs[xs.length - 1], kind: 'round', name: -1, x: M.nodes[node][0], z: M.nodes[node][1], rung: false }); else if (M.at[node].length > 2) { const way = (e, s, t) => { M.point(e, s, _v); const x = _v.x, z = _v.z; M.point(e, t, _v); const l = Math.hypot(_v.x - x, _v.z - z) || 1; return [(_v.x - x) / l, (_v.z - z) / l]; }, I = way(w, r1 - k * Math.min(16, L0), r1 - k * Math.min(3, L0 * 0.2)), O = way(q, s0 + d * Math.min(3, L1 * 0.2), s0 + d * Math.min(16, L1)), a = Math.atan2(O[1] * I[0] - O[0] * I[1], O[0] * I[0] + O[1] * I[1]) / DEG, b = Math.abs(a), side = a > 0 ? 'right' : 'left';
        if (b > 28) turns.push({ at: xs[xs.length - 1], kind: b < 52 ? 'bear' + side : b < 140 ? side : 'sharp' + side, name: q.name, x: M.nodes[node][0], z: M.nodes[node][1], rung: false }); } }
      M.point(q, s0, _v); at(_v.x, _v.z); for (let k = d > 0 ? 0 : C.length - 1; k >= 0 && k < C.length; k += d) if ((C[k] - s0) * d > 0.05 && (s1 - C[k]) * d > 0.05) at(q.L[k * 2], q.L[k * 2 + 1]); M.point(q, s1, _v); at(_v.x, _v.z); });
    this.route = { L: xs, turns, len: xs.length ? xs[xs.length - 1] : 0, road: legs[0][0] }; this.s = 0; this.planned = this.t; this.against = 0; this.dirty = true;
  }
  // how far along it you are, whether you're still on it, and what's next
  track(v) {
    const c = this.car, R = this.route, M = this.map, P = this.place, N = this.now; if (!R) return; const gone = Math.hypot(c.x - P.x, c.z - P.z);
    if (this.here) { if (gone > LEFT) { this.here = false; this.go(false); return this.track(v); } } else {
      const L = R.L; let bd = Infinity, bs = this.s, bx = 0, bz = 0; for (let k = 3; k < L.length; k += 3) { if (L[k + 2] < this.s - 12 || L[k - 1] > this.s + 60) continue; const ax = L[k - 3], az = L[k - 2], ux = L[k] - ax, uz = L[k + 1] - az, l = Math.hypot(ux, uz) || 1, t = clamp(((c.x - ax) * ux + (c.z - az) * uz) / (l * l), 0, 1), d = Math.hypot(ax + ux * t - c.x, az + uz * t - c.z); if (d < bd - 0.01) { bd = d; bs = L[k - 1] + l * t; bx = ux / l; bz = uz / l; } }
      const back = bs - this.s; this.along = bx * Math.sin(c.ry) + bz * Math.cos(c.ry); this.against = back < -0.05 ? this.against - back : back > 0.3 ? 0 : this.against; this.s = bs; this.off = bd; const left = R.len - bs;
      if (left < THERE && bd < 13 || gone < THERE) { this.here = this.been = true; this.dirty = true; this.chime([[784, 0], [988, 0.14], [1319, 0.28]], 0.5); this.D.o.onArrive && this.D.o.onArrive(P.name); }
      else if ((bd > 11 || this.against > 14) && this.t - this.planned > 1.2) { this.go(false); this.track(v); if (this.along > -0.6 && !this.lost) this.again = this.t; return; }
    }
    // what it says
    const T = this.here ? null : R.turns.find(q => q.at > this.s - 2), left = Math.max(0, this.route.len - this.s), next = T ? R.turns[R.turns.indexOf(T) + 1] : null, d = T ? T.at - this.s : left, wrong = !this.here && (this.off < 7 || this.s < 1) && this.along < -0.6; N.turn = T; const n = M.nearest(c.x, c.z, Math.sin(c.ry), Math.cos(c.ry));
    N.icon = this.here ? 'flag' : wrong ? 'round' : T ? T.kind : 'on'; N.dist = this.here || wrong ? '' : far(d); N.does = this.here ? (this.been && this.driven ? "You've arrived" : 'You\'re here') : wrong ? 'Turn round' : T ? WORDS[T.kind] : left < 60 ? 'Nearly there' : 'Carry on'; N.road = this.here ? P.name : wrong ? 'when you can' : T ? (T.name >= 0 ? 'onto ' + M.names[T.name] : next && next.at - T.at < 14 && next.name >= 0 ? 'for ' + M.names[next.name] : 'at the junction') : (left < 60 ? '' : 'to ') + (P.name === 'Clubhouse' ? 'the clubhouse' : P.name);
    N.then = !wrong && next && next.at - T.at < 35 ? next.kind : ''; N.left = this.here ? '' : left < 975 ? Math.max(10, Math.round(left / 10) * 10) + ' m' : (left / 1000).toFixed(1) + ' km'; N.time = this.here ? '' : Math.max(1, Math.round(left / (PACE * this.D.turbo.n) / 60 + 0.2)) + ' min'; N.on = n && n.d < n.e.hw + 3 && n.e.name >= 0 ? M.names[n.e.name] : '';
    // (off across the grass: which way the nearest road is, not what to do on it)
    const G = this.D.g.room.park, lost = this.lost = !this.here && !!n && n.d > n.e.hw + 5 && !!G && G.grassy(c.x, c.z); if (lost) { M.point(n.e, n.s, _v); const dx = _v.x - c.x, dz = _v.z - c.z, on = dx * Math.sin(c.ry) + dz * Math.cos(c.ry), r = dz * Math.sin(c.ry) - dx * Math.cos(c.ry), b = Math.abs(Math.atan2(r, on)) / DEG; N.icon = b < 32 ? 'on' : b > 140 ? 'round' : r > 0 ? 'right' : 'left'; { const g = n.d - n.e.hw; N.dist = g < 8 ? '' : far(g); } N.does = 'Back to the road'; N.road = n.e.name >= 0 ? 'to ' + M.names[n.e.name] : ''; N.then = ''; }
    // (the chase has something of its own to say: up the ramp and over the sea there's no road to be on)
    const own = this.chase && this.chase.say && this.chase.say(); N.said = !!own; if (own) { N.icon = 'on'; N.dist = N.then = ''; N.does = own[0]; N.road = own[1]; }
    if (this.dom) this.tell();
    if (T && !T.rung && !wrong && !lost && d < Math.max(28, v * 3.6)) { T.rung = true; this.chime([[880, 0], [1175, 0.13]], 0.34); }      // (a soft ding before a turn)
  }

  // ---------------------------------------------------------------- each picture (only while you're in a car)
  update(dt, xr, lock) {
    this.t += dt; const c = this.car; if (!c) return; if (this.again_) { if (this.again_.due(dt, this.D.g.player.camera)) this.stand(); if (c.unit) c.unit.visible = false; } if (Math.abs(c.v) > 1) this.driven = true; if (!this.taught && !lock && this.places.length > 1 && (this.sat = (this.sat || 0) + dt) > 6.5) { this.taught = true; if (!this.used) this.D.say(xr ? "The sat nav: touch Nan's house or Clubhouse with a finger" : "The sat nav: tap Nan's house or Clubhouse"); } this.m.updateWorldMatrix(true, false); if (xr && !lock) this.fingers(this.D.g.player); if (this.press_ >= 0 && this.t - this.pressT > 0.22) { this.press_ = -1; this.dirty = true; } if (this.again && this.t - this.again > 0.9) { this.again = 0; this.dirty = true; }
    this.acc += dt; if (this.acc >= RATE) { this.acc = 0; const k = this.key || (this.key = [1e9, 0, 0]), moved = Math.abs(c.x - k[0]) + Math.abs(c.z - k[1]) + Math.abs(c.ry - k[2]) * 8 > 0.12; if (moved) { k[0] = c.x; k[1] = c.z; k[2] = c.ry; this.track(Math.abs(c.v)); this.dirty = true; } if (this.chase) this.dirty = true; } if (this.dirty) this.draw();
  }

  // ---------------------------------------------------------------- the picture
  icon(name, x, y, s, col, w = 13) { const g = this.g, p = this.icons[name] || (this.icons[name] = new Path2D(ICON[name])); g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 100, s / 100); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(p); g.restore(); }
  text(t, x, y, size, col, max = 1e9, how = 'left', weight = 800) { const g = this.g; let s = size; g.textAlign = how; g.textBaseline = 'middle'; g.fillStyle = col; for (;;) { g.font = `${weight} ${s}px ${FONT}`; if (s < 14 || g.measureText(t).width <= max) break; s -= 2; } g.fillText(t, x, y); }
  draw() {
    this.dirty = false; const K = this.C, blue = this.chase && (this.t * 2.2 % 1) < 0.5, bar = this.here ? K.done : blue ? K.bar2 : K.bar, g = this.g, L = this.lay, N = this.now, [W, H] = this.S.px, P = this.place; this.draws = (this.draws || 0) + 1; g.setTransform(this.k, 0, 0, this.k, 0, 0); if (L.big) { this.drawBig(L, N, W, H, bar); this.tex.needsUpdate = true; return; } g.fillStyle = K.case; g.fillRect(0, 0, W, H); this.chart(L.map);
    // the next turn
    { const [x, y, w, h] = L.top, i = h * 0.74; g.fillStyle = bar; g.fillRect(x, y, w, h); this.icon(N.icon, x + h * 0.5, y + h / 2, i, '#fff'); const tx = x + h * 0.98, tw = w - h * 0.98 - 16, again = this.again && !this.here && !N.said; if (again) { this.text('Finding the way…', tx, y + h / 2, h * 0.3, '#fff', tw); } else {
      const dw = N.dist ? h * 1.2 : 0; this.text(N.does, tx, y + h * 0.3, h * 0.29, N.dist ? K.soft : '#fff', tw - dw); if (N.dist) this.text(N.dist, x + w - 16, y + h * 0.3, h * 0.37, '#fff', dw + 20, 'right', 900); const tn = N.then && N.dist ? h * 0.62 : 0; this.text(N.road, tx, y + h * 0.7, h * 0.3, '#fff', tw - tn); if (tn) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.roundRect(x + w - 16 - h * 0.46, y + h * 0.5, h * 0.46, h * 0.42, 8); g.fill(); this.icon(N.then, x + w - 16 - h * 0.23, y + h * 0.71, h * 0.3, K.then, 15); } } }
    // how far, how long
    { const [x, y, w, h] = L.eta; g.fillStyle = K.eta; g.fillRect(x, y, w, h); if (this.here) { if (L.tall) this.text(this.places.length > 1 ? 'Where to next?' : P.name, x + w / 2, y + h / 2, h * 0.56, '#dfe8f5', w - 20, 'center'); else { this.icon('flag', x + w / 2, y + h * 0.4, h * 0.42, '#39d274'); this.text(this.places.length > 1 ? 'Where to next?' : "You're home", x + w / 2, y + h * 0.8, h * 0.17, '#dfe8f5', w - 16, 'center'); } }
      else if (L.tall) { this.text(N.time, x + 18, y + h / 2, h * 0.64, K.time, w / 2 - 20); this.text(N.left, x + w - 18, y + h / 2, h * 0.64, '#fff', w / 2 - 20, 'right'); } else { this.text(N.time, x + w / 2, y + h * 0.32, h * 0.34, K.time, w - 16, 'center'); this.text(N.left, x + w / 2, y + h * 0.72, h * 0.3, '#fff', w - 16, 'center'); } }
    // where to
    L.b.forEach(([x, y, w, h], i) => { const on = i === this.to, down = i === this.press_, hot = i === this.hot, q = this.places[i], k = down ? 4 : 0; g.fillStyle = down ? '#ffd84a' : on ? K.on : K.off; g.beginPath(); g.roundRect(x + k, y + k, w - 2 * k, h - 2 * k, 16); g.fill(); g.lineWidth = hot ? 7 : 3; g.strokeStyle = hot ? '#ffd84a' : on ? K.ring : K.rim; g.stroke(); const s = h * 0.42, c = down ? '#10151d' : '#fff'; this.icon(q.icon, x + w / 2, y + h * 0.32, s, c, 11); this.text(q.name, x + w / 2, y + h * 0.74, h * 0.34, c, w - 20, 'center'); });
    this.tex.needsUpdate = true;
  }
  // a phone's: the arrow and how far, as big as they'll go, the road under them, and where it's taking you along the bottom
  drawBig(L, N, W, H, bar) {
    const g = this.g, K = this.C, P = this.place; g.fillStyle = K.case; g.fillRect(0, 0, W, H); this.chart(L.map);
    { const [x, y, w, h] = L.top, again = this.again && !this.here && !N.said, wide = w - 24; g.fillStyle = bar; g.fillRect(x, y, w, h); if (again) this.text('Finding the way…', W / 2, y + h / 2, 36, '#fff', wide, 'center'); else {
      this.icon(N.icon, x + 46, y + 42, 62, '#fff', 14); if (N.dist) { this.text(N.dist, x + 92, y + 44, 56, '#fff', N.then ? 176 : w - 104, 'left', 900); if (N.then) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.roundRect(x + w - 74, y + 12, 62, 60, 12); g.fill(); this.icon(N.then, x + w - 43, y + 42, 42, K.then, 15); } } else this.text(N.does, x + 92, y + 44, 44, '#fff', w - 104, 'left', 900);
      this.text(N.road || N.does, W / 2, y + h - 25, 38, '#fff', wide, 'center'); } }
    { const [x, y, w, h] = L.eta, m = y + h / 2 + 1, down = this.press_ >= 0; g.fillStyle = down ? '#ffd84a' : K.eta; g.fillRect(x, y, w, h); const c = down ? '#10151d' : '#fff'; this.icon(P.icon, x + 29, m, 34, c, 12); const r = this.here ? 0 : 104; this.text(P.name, x + 54, m, 34, c, w - 66 - r); if (r) this.text(N.left, x + w - 12, m, 32, down ? c : K.time, r - 8, 'right'); }
  }
  // the roads round you as if you were looking down on them from just behind, the way you're going at the top
  chart([X, Y, W, H]) {
    const g = this.g, K = this.C, c = this.car, M = this.map, R = this.route, B = 58, cy = Y + H * 0.8, cx = X + W / 2, s0 = W / 92, F = s0 * B, hh = H * 0.8 / (F * (1 / B - 1 / (B + 112))), sn = Math.sin(c.ry), cs = Math.cos(c.ry), NEAR = -40; let ox = c.x, oz = c.z;
    const px = (f, r) => cx + r * F / (f + B), py = (f) => cy - hh * F * (1 / B - 1 / (f + B));
    const quad = (ax, az, bx, bz, w) => { ax -= ox; az -= oz; bx -= ox; bz -= oz; let f0 = ax * sn + az * cs, r0 = -ax * cs + az * sn, f1 = bx * sn + bz * cs, r1 = -bx * cs + bz * sn; if ((f0 < NEAR && f1 < NEAR) || (f0 > 330 && f1 > 330) || (r0 < -190 && r1 < -190) || (r0 > 190 && r1 > 190)) return false; if (f0 < NEAR) { const t = (NEAR - f0) / (f1 - f0); r0 += (r1 - r0) * t; f0 = NEAR; } if (f1 < NEAR) { const t = (NEAR - f1) / (f0 - f1); r1 += (r0 - r1) * t; f1 = NEAR; }
      const l = Math.hypot(f1 - f0, r1 - r0) || 1, nf = -(r1 - r0) / l * w, nr = (f1 - f0) / l * w; if (Math.min(f0, f1) - Math.abs(nf) < -B + 6) return false; g.moveTo(px(f0 + nf, r0 + nr), py(f0 + nf)); g.lineTo(px(f1 + nf, r1 + nr), py(f1 + nf)); g.lineTo(px(f1 - nf, r1 - nr), py(f1 - nf)); g.lineTo(px(f0 - nf, r0 - nr), py(f0 - nf)); g.closePath(); return true; };
    const dot = (x, z, w) => { x -= ox; z -= oz; const f = x * sn + z * cs, r = -x * cs + z * sn; if (f < NEAR || f > 330 || r < -190 || r > 190) return; const k = F / (f + B); g.moveTo(px(f, r) + w * k, py(f)); g.ellipse(px(f, r), py(f), w * k, w * k * hh / (f + B), 0, 0, Math.PI * 2, true); };      // (wound the same way round as the strips, or where they cross they'd cancel out)
    g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.fillStyle = K.land; g.fillRect(X, Y, W, H);
    // the beach, the water, the car park and the big buildings (cut off square just behind you: nothing can be drawn from behind where you're looking from), then the homes, the roads (their edges, then their tops), the way
    for (const { what, R: rings, B: b } of M.areas) { if (b[0] > ox + 190 || b[2] < ox - 190 || b[1] > oz + 190 || b[3] < oz - 190) continue; g.fillStyle = K[what]; g.beginPath(); for (const Q of rings) { const n = Q.length; let on = false, x = Q[n - 2] - ox, z = Q[n - 1] - oz, f0 = x * sn + z * cs, r0 = -x * cs + z * sn; const to = (f, r) => { g[on ? 'lineTo' : 'moveTo'](px(f, r), py(f)); on = true; };
      for (let k = 0; k < n; k += 2) { x = Q[k] - ox; z = Q[k + 1] - oz; const f1 = x * sn + z * cs, r1 = -x * cs + z * sn; if ((f0 < NEAR) !== (f1 < NEAR)) to(NEAR, r0 + (r1 - r0) * (NEAR - f0) / (f1 - f0)); if (f1 >= NEAR) to(f1, r1); f0 = f1; r0 = r1; } if (on) g.closePath(); } g.fill('evenodd'); }
    g.fillStyle = K.homes; g.beginPath(); for (const [x, z, ry, len] of M.homes) { const dx = x - ox, dz = z - oz; if (dx * dx + dz * dz > 32000 || dx * sn + dz * cs < -45) continue; const a = Math.cos(ry) * len / 2, b = -Math.sin(ry) * len / 2; quad(x - a, z - b, x + a, z + b, 2.9); } g.fill();
    for (const [grow, col] of [[1.1, K.kerb], [0, K.road]]) { g.fillStyle = col; g.beginPath(); for (const e of M.edges) { if (e.plain) continue; const L = e.L; for (let k = 2; k < L.length; k += 2) if (quad(L[k - 2], L[k - 1], L[k], L[k + 1], e.hw + grow)) { dot(L[k - 2], L[k - 1], e.hw + grow); dot(L[k], L[k + 1], e.hw + grow); } } g.fill(); }
    if (R && !this.here) { const L = R.L; for (const [w, col] of [[2.9, K.way0], [2.1, K.way]]) { g.fillStyle = col; g.beginPath(); for (let k = 3; k < L.length; k += 3) { if (L[k + 2] <= this.s) continue; let x = L[k - 3], z = L[k - 2]; if (L[k - 1] < this.s) { const t = (this.s - L[k - 1]) / (L[k + 2] - L[k - 1]); x += (L[k] - x) * t; z += (L[k + 1] - z) * t; } if (quad(x, z, L[k], L[k + 1], w)) { dot(x, z, w); dot(L[k], L[k + 1], w); } } g.fill(); }
      const T = this.now.turn; if (T && T.at - this.s < 120) { g.fillStyle = '#fff'; g.beginPath(); let lx = 0, lz = 0, dx = 0, dz = 0, on = false; const put = (s, o) => { for (let k = 3; k < L.length; k += 3) if (L[k + 2] >= s || k === L.length - 3) { const t = clamp((s - L[k - 1]) / (L[k + 2] - L[k - 1] || 1), 0, 1); return o.set(L[k - 3] + (L[k] - L[k - 3]) * t, 0, L[k - 2] + (L[k + 1] - L[k - 2]) * t); } return o; }; for (let s = Math.max(this.s, T.at - 13); s <= Math.min(R.len, T.at + 13); s += 2) { put(s, _v); if (on) { quad(lx, lz, _v.x, _v.z, 0.95); dot(_v.x, _v.z, 0.95); dx = _v.x - lx; dz = _v.z - lz; } lx = _v.x; lz = _v.z; on = true; }
        const l = Math.hypot(dx, dz); if (l) { dx /= l; dz /= l; const V = (x, z, first) => { x -= ox; z -= oz; const f = Math.max(NEAR, x * sn + z * cs), r = -x * cs + z * sn; g[first ? 'moveTo' : 'lineTo'](px(f, r), py(f)); }; V(lx + dx * 5.5, lz + dz * 5.5, true); V(lx - dz * 3.4, lz + dx * 3.4); V(lx + dz * 3.4, lz - dx * 3.4); g.closePath(); } g.fill(); } }
    // the names of the roads round about, nearest what's ahead first
    { const WD = M.words, put = [], T = this.now.turn && !this.here ? this.now.turn : null; let tx = -999, ty = 0; if (T && T.x != null) { const dx = T.x - ox, dz = T.z - oz, f = dx * sn + dz * cs; if (f > NEAR) { tx = px(f, -dx * cs + dz * sn); ty = py(f); } } for (let n = 0; n < 3; n++) { let best = -1, bd = 1e9; for (let i = 0; i < WD.length; i += 3) { if (M.names[WD[i]] === this.now.on) continue; let had = false; for (const p of put) if (p[0] === WD[i]) had = true; if (had) continue; const dx = WD[i + 1] - ox, dz = WD[i + 2] - oz, f = dx * sn + dz * cs, r = -dx * cs + dz * sn; if (f < 6 || f > 105) continue; const x = px(f, r), y = py(f); if (x < X + 74 || x > X + W - 74 || y < Y + 18 || y > cy - 20 || (y > cy - 62 && Math.abs(x - cx) < 92)) continue; if (Math.abs(x - tx) < 84 && Math.abs(y - ty) < 30) continue; if (put.some(p => Math.abs(p[1] - x) < 150 && Math.abs(p[2] - y) < 34)) continue; const d = Math.abs(f - 34) + Math.abs(r) * 0.6; if (d < bd) { bd = d; best = i; put.next = [WD[i], x, y]; } } if (best < 0) break; put.push(put.next); }
      for (const [n, x, y] of put) { g.font = `700 20px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = K.halo; g.strokeText(M.names[n], x, y); g.fillStyle = K.word; g.fillText(M.names[n], x, y); } }
    // where you're going, and the places themselves
    this.places.forEach((q, i) => { const E = i === this.to, x = (E ? q.x : q.at[0]) - ox, z = (E ? q.z : q.at[1]) - oz, f = x * sn + z * cs, r = -x * cs + z * sn; if (f < -30 || f > 260 || Math.abs(r) > 180) return; const u = px(f, r), v = py(f), k = E ? 1 : 0.72; if (u < X - 20 || u > X + W + 20 || v < Y - 30) return; g.fillStyle = E ? K.pin : '#6a7686'; g.beginPath(); g.moveTo(u, v); g.bezierCurveTo(u - 8 * k, v - 20 * k, u - 25 * k, v - 26 * k, u - 25 * k, v - 46 * k); g.arc(u, v - 46 * k, 25 * k, Math.PI, 0); g.bezierCurveTo(u + 25 * k, v - 26 * k, u + 8 * k, v - 20 * k, u, v); g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); this.icon(q.icon, u, v - 47 * k, 30 * k, '#fff', 12); });
    // the police, flashing
    if (this.chase && this.chase.police) for (const o of this.chase.police()) { const x = o.x - ox, z = o.z - oz, f = x * sn + z * cs, r = -x * cs + z * sn; if (f < NEAR || f > 260 || Math.abs(r) > 180) continue; const u = px(f, r), v = py(f), q = (this.t * 2.2 % 1) < 0.5; if (u < X - 12 || u > X + W + 12) continue; for (const [s, col] of [[17, q ? 'rgba(47,140,255,0.35)' : 'rgba(255,43,58,0.35)'], [9.5, q ? '#2f8cff' : '#ff2b3a']]) { g.fillStyle = col; g.beginPath(); g.arc(u, v, s, 0, 7); g.fill(); } g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); }
    // you
    g.fillStyle = 'rgba(16,40,90,0.25)'; g.beginPath(); g.ellipse(cx, cy + 6, 30, 22, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(cx, cy - 32); g.lineTo(cx + 23, cy + 20); g.lineTo(cx, cy + 9); g.lineTo(cx - 23, cy + 20); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = K.you; g.fill();
    if (this.now.on) { g.font = `800 24px ${FONT}`; const w = g.measureText(this.now.on).width + 28; g.fillStyle = 'rgba(16,21,29,0.88)'; g.beginPath(); g.roundRect(cx - w / 2, Y + H - 40, w, 34, 17); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(this.now.on, cx, Y + H - 22); }
    g.restore();
  }

  // ---------------------------------------------------------------- a phone: a small tag in the top corner. Tap it: the other place. (And while it's there, anything said comes up just under it, over the car's roof: not half way down, over the sat nav on the dash. On its side: a bit to the left, off the turbo lever and the glove box)
  tag() {
    if (this.dom) this.dom.remove(); const d = this.dom = document.createElement('div'), two = this.places.length > 1; d.id = 'satnav'; if (this.chase) d.className = 'chase';
    d.innerHTML = `<style>#satnav{position:fixed;z-index:6;left:max(10px,env(safe-area-inset-left));top:max(12px,calc(env(safe-area-inset-top) + 4px));height:48px;max-width:min(208px,calc(100vw - 96px));box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:0 12px 0 8px;border-radius:24px;background:rgba(11,91,211,.94);color:#fff;font:800 12.5px/1.1 var(--fh);box-shadow:0 5px 14px rgba(0,0,0,.35);-webkit-user-select:none;user-select:none;touch-action:none}
#satnav.here{background:rgba(18,128,60,.94)}#satnav.chase{background:rgba(16,8,12,.92);box-shadow:0 0 0 2px #ff2b3a,0 5px 14px rgba(0,0,0,.4);animation:snc .9s steps(1) infinite}@keyframes snc{50%{box-shadow:0 0 0 2px #2f8cff,0 5px 14px rgba(0,0,0,.4)}}#satnav.down{filter:brightness(1.35)}#satnav svg{width:28px;height:28px;flex:none;fill:none;stroke:#fff;stroke-width:13;stroke-linecap:round;stroke-linejoin:round}#satnav div{min-width:0}#satnav b,#satnav span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#satnav b{font:900 17px/1.1 var(--fh)}#satnav i{font:900 17px/1 var(--fh);opacity:.85;flex:none}@media (max-width:700px) and (min-height:501px){#hud-toast{top:max(68px,calc(env(safe-area-inset-top) + 60px))}}@media (max-height:500px){#hud-toast{left:calc(27.7% + 100px);max-width:min(420px,calc(54.8% - 30px))}}</style><svg viewBox="0 0 100 100"><path/></svg><div><b></b><span></span></div>${two ? '<i>⇄</i>' : ''}`;
    this.ui = { path: d.querySelector('path'), far: d.querySelector('b'), to: d.querySelector('span'), was: {} };
    d.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (this.D.g.player.menuLock || this.places.length < 2) return; this.press((this.to + 1) % this.places.length); d.classList.add('down'); setTimeout(() => d.classList.remove('down'), 170); }); document.body.appendChild(d); this.tell();
  }
  tell() { const U = this.ui, N = this.now, W = U.was, set = (k, v, fn) => { if (W[k] !== v) { W[k] = v; fn(v); } }; set('icon', N.icon || 'on', v => U.path.setAttribute('d', ICON[v])); set('far', N.dist || N.does || '', v => { U.far.textContent = v; }); set('to', this.place.name, v => { U.to.textContent = v; }); set('here', !!this.here, v => this.dom.classList.toggle('here', v)); }

  // ---------------------------------------------------------------- its sounds
  click() { const B = fxBus(); if (!B) return; const { ctx, out } = B, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.03); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.07); }
  chime(notes, long) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t0 = ctx.currentTime; for (const [hz, at] of notes) { const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + at; o.type = 'sine'; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + long); o.connect(g); g.connect(out); o.start(t); o.stop(t + long + 0.02); } }
}
const _far = new THREE.Ray(), _inv = new THREE.Matrix4();

// where everything goes on a screen that's tall (the Captur's) or wide
function layout(W, H, n) {
  if (H > W) { const b = 122, e = 54, t = 140, g = 8, w = (W - g * (n + 1)) / n; return { tall: true, top: [0, 0, W, t], map: [0, t, W, H - t - e - b], eta: [0, H - b - e, W, e], b: Array.from({ length: n }, (_, i) => [g + i * (w + g), H - b + g, w, b - 2 * g]) }; }
  const r = 226, t = 108, g = 7, h = 128; return { tall: false, top: [0, 0, W - r, t], map: [0, t, W - r, H - t], eta: [W - r, 0, r, H - n * h - g], b: Array.from({ length: n }, (_, i) => [W - r + g, H - (n - i) * h, r - 2 * g, h - g]) };
}
function bigLayout(W, H) { const e = 56, t = 122; return { big: true, tall: true, top: [0, 0, W, t], map: [0, t, W, H - t - e], eta: [0, H - e, W, e], b: [] }; }      // (a phone's: no buttons, a tap anywhere's the other place)
// a flat face with its corners rounded off, a picture over the whole of it
function rounded(w, h, r) { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); const g = new THREE.ShapeGeometry(s, 5), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; }

// a sat nav you can buy, on its sticky mount: one draw
function portable(S) {
  const parts = [], add = (g, col, x = 0, y = 0, z = 0) => { g = g.index ? g.toNonIndexed() : g; g.translate(x, y, z); const n = g.attributes.position.count, c = new Float32Array(n * 3), k = new THREE.Color(col); for (let i = 0; i < n; i++) c.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); parts.push(g); return g; };
  const slab = (w, h, r, d, bev) => { const s = new THREE.Shape(), x = w / 2 - bev, y = h / 2 - bev; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return new THREE.ExtrudeGeometry(s, { depth: d - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 8 }); };
  add(slab(S.w + 0.02, S.h + 0.02, 0.009, 0.016, 0.0035), 0x17191c, 0, 0, -0.0165); add(slab(S.w + 0.0215, S.h + 0.0215, 0.0095, 0.0032, 0.0012), 0x80868d, 0, 0, -0.0112); add(rounded(S.w + 0.0085, S.h + 0.0085, 0.005), 0x050607, 0, 0, 0.00005);      // (its case, the silver band round it, the glass)
  { const b = slab(0.026, 0.0045, 0.0018, 0.004, 0.0008); b.rotateX(-Math.PI / 2); add(b, 0x2a2d31, S.w / 2 - 0.03, S.h / 2 + 0.0098, -0.006); } for (const i of [-1, 0, 1]) add(new THREE.CylinderGeometry(0.0011, 0.0011, 0.001, 10), 0x0a0b0c, -S.w / 2 + 0.03 + i * 0.004, S.h / 2 + 0.0101, -0.0085);      // (its on and off, its speaker)
  // the arm behind it, down to a round foot on the dash (a phone's: a stand of its own, off the back of it down to wherever the top of the dash is)
  if (S.foot) { _o.position.set(...S.at); _o.rotation.set(-S.tilt * DEG, Math.PI + S.yaw * DEG, 0, 'YXZ'); _o.updateMatrix(); const M = _o.matrix.clone().invert(), at = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(M), [fx, fy, fz] = S.foot, up = new THREE.Quaternion().setFromRotationMatrix(M), put = (g, col, y) => { g.applyQuaternion(up); const p = at(fx, y, fz); add(g, col, p.x, p.y, p.z); };
    const back = new THREE.Vector3(0, -S.h * 0.1, -0.018), ball = new THREE.SphereGeometry(0.014, 18, 12); add(ball, 0x24272b, 0, -S.h * 0.1, -0.024); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([back, back.clone().add(new THREE.Vector3(0, -0.008, -0.026)), at(fx, fy + 0.03, fz), at(fx, fy + 0.006, fz)]), 18, 0.0095, 12), 0x1d2023); put(new THREE.CylinderGeometry(0.030, 0.038, 0.012, 36), 0x1d2023, fy + 0.008); put(new THREE.CylinderGeometry(0.0395, 0.0395, 0.003, 36), 0x3a3e44, fy + 0.0025); }
  else {
  add(new THREE.SphereGeometry(0.0105, 18, 12), 0x24272b, 0, -0.006, -0.024); const T = -S.tilt * DEG, arm = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.006, -0.026), new THREE.Vector3(0, -0.018, -0.043), new THREE.Vector3(0, -0.042, -0.05), new THREE.Vector3(0, -0.066, -0.05)]), 14, 0.0062, 10); add(arm, 0x1d2023);
  { const f = new THREE.CylinderGeometry(0.021, 0.0275, 0.009, 32); f.rotateX(-T); add(f, 0x1d2023, 0, -0.069, -0.05); const q = new THREE.CylinderGeometry(0.0285, 0.0285, 0.0022, 32); q.rotateX(-T); add(q, 0x3a3e44, 0, -0.0742, -0.0487); } }
  // its lead, away down the dash
  if (!S.bare) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.052, -S.h / 2 - 0.006, -0.0085], [-0.054, -S.h / 2 - 0.018, -0.012], [-0.05, -S.h / 2 - 0.036, -0.012], [-0.046, -S.h / 2 - 0.075, 0.0], [-0.05, -S.h / 2 - 0.13, 0.004], [-0.04, -S.h / 2 - 0.19, -0.006]].map(p => new THREE.Vector3(...p))), 40, 0.0017, 7), 0x101113); if (!S.bare) add(new THREE.BoxGeometry(0.0085, 0.011, 0.0065), 0x101113, -0.052, -S.h / 2 - 0.0135, -0.0085);
  let n = 0; for (const g of parts) n += g.attributes.position.count; const P = new Float32Array(n * 3), Q = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0; for (const g of parts) { P.set(g.attributes.position.array, o); Q.set(g.attributes.normal.array, o); C.set(g.attributes.color.array, o); o += g.attributes.position.count * 3; g.dispose(); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); G.setAttribute('color', new THREE.BufferAttribute(C, 3)); const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 })); m.name = 'sat nav case'; m.position.set(...S.at); m.rotation.set(-S.tilt * DEG, Math.PI + S.yaw * DEG, 0, 'YXZ'); return m;
}
