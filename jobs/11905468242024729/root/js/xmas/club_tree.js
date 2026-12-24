// THE CLUBHOUSE'S CHRISTMAS TREE, by the darts: press it (or tap it) and its lights chase round, press again and they're off, and again and they're back on. A hand through it jingles the baubles.
// And what's under it: the raffle prizes. Pick on one and it hops about and rattles, and somebody'll tell you to leave it alone.
// The bulbs are in the room's own shapes, four colours of them: what flashes is only which of the four are left out (club_lift.js), so it costs nothing to draw.
import * as THREE from 'three';

const AT = [12.47, 12.59], HUES = [[180, 157, 107], [180, 78, 58], [85, 153, 92], [85, 122, 180]];      // (as tools/park/clubin_left.py paints them: tree())
const GIFTS = [{ id: 'red', lo: [11.868, 0.012, 12.304], hi: [12.22, 0.19, 12.65], sfx: 'shake_tin' }, { id: 'green', lo: [12.116, 0.012, 12.089], hi: [12.332, 0.245, 12.305], sfx: 'cutlery' }, { id: 'blue', lo: [12.453, 0.012, 11.961], hi: [12.733, 0.136, 12.314], sfx: 'squeak' }, { id: 'gold', lo: [11.968, 0.012, 12.636], hi: [12.228, 0.126, 12.84], sfx: 'dice' }];
const SAY = ['Hands off! That\'s for the raffle.', 'Ooh, that one rattles!', 'No peeking, you!', 'My money\'s on biscuits.', 'It\'s always bath salts, that one.', 'Put it back, you\'ll set the others off!'];
const V = () => new THREE.Vector3(), _a = V(), _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
export default class {
  constructor(C) { this.C = C; this.bulbs = []; this.gifts = []; this.mode = 0; this.t = 0; this.step = 0; this.n = 0; this.quiet = 0; this.rung = 0; this.last = [V(), V()]; }
  async load() {
    const C = this.C, [x, z] = AT, wait = () => new Promise(r => setTimeout(r, 0)); for (const hue of HUES) { const p = C.lift.find('end', { lo: [x - 0.8, 0.3, z - 0.8], hi: [x + 0.8, 2.3, z + 0.8], hue }); if (p) this.bulbs.push(p); await wait(); if (!C.lift.ok) return; }
    for (const T of GIFTS) { const part = C.lift.find('end', { lo: T.lo, hi: T.hi }); await wait(); if (!C.lift.ok) return; if (!part) { console.warn('clubhouse: no present', T.id); continue; } const c = T.lo.map((v, i) => (v + T.hi[i]) / 2), e = { T, part, c, t: 0 }; this.gifts.push(e); C.spot({ key: 'gift', at: c, half: [(T.hi[0] - T.lo[0]) / 2, (T.hi[1] - T.lo[1]) / 2, (T.hi[2] - T.lo[2]) / 2], far: 3, size: 0.12, word: 'RATTLE', use: () => { this.rattle(e); } }); }
    C.spot({ key: 'tree', at: [x, 1.25, z], half: [0.42, 0.9, 0.42], far: 2.8, size: 0.2, word: 'TREE LIGHTS', hint: 'The tree: press for its lights', use: () => { this.next(); } }); this.wat = C.world(x, 1.1, z);
  }
  next() { this.mode = (this.mode + 1) % 3; this.t = 0; this.step = 0; const C = this.C; C.say(this.mode === 2 ? 'click' : 'toggle', AT[0], 0.5, AT[1], 0.6); C.say('tinkle', AT[0], 1.2, AT[1], 0.6); this.show(); }
  // (0: all on. 1: two colours at a time, going round. 2: all off)
  show() { this.bulbs.forEach((b, i) => b.hide(this.mode === 2 || (this.mode === 1 && (i === this.step % 4 || i === (this.step + 1) % 4)))); }
  rattle(e) { const C = this.C; if (e.t > 0) return; e.t = 0.9; e.part.up(); C.say(e.T.sfx, ...e.c, 0.8); const N = C.g.npc && C.g.npc.on || []; if (C.t < this.quiet) return; let b = null, bd = 7; for (const c of N) { const d = Math.hypot(c.pos.x - this.wat.x, c.pos.z - this.wat.z); if (d < bd && !c.down && c.faded === 1) { bd = d; b = c; } } if (b) { this.quiet = C.t + 6; b.say(SAY[this.n++ % SAY.length], 3); } }
  update(dt) {
    const C = this.C; if (this.mode === 1 && (this.t += dt) > 0.42) { this.t = 0; if (this.near(13)) { this.step++; this.show(); } }
    for (const e of this.gifts) { if (!(e.t > 0)) continue; e.t -= dt; if (e.t <= 0) { e.t = 0; e.part.home(); continue; } const k = Math.min(1, e.t / 0.35), t = 0.9 - e.t, hop = Math.abs(Math.sin(t * 14)) * 0.045 * k; _q.setFromEuler(_e.set(Math.sin(t * 41) * 0.05 * k, Math.sin(t * 33) * 0.09 * k, Math.sin(t * 47) * 0.05 * k)); _m.makeRotationFromQuaternion(_q); _t.makeTranslation(-e.c[0], -e.T.lo[1], -e.c[2]); _m.multiply(_t); _t.makeTranslation(e.c[0], e.T.lo[1] + hop, e.c[2]); e.part.set(_m.premultiply(_t)); }
    if (C.xr && this.near(1.9)) { const H = C.g.player.hands; for (let i = 0; i < 2; i++) { const h = H[i], q = this.last[i]; if (!h || !h.tracked || !h.ctrl) continue; h.ctrl.getWorldPosition(_a); const sp = _a.distanceTo(q) / Math.max(0.004, dt), y = _a.y, r = 0.1 + 0.6 * Math.max(0, 1 - (y - 0.3) / 1.8); q.copy(_a); if (sp > 0.35 && sp < 8 && y > 0.35 && y < 2.2 && Math.hypot(_a.x - this.wat.x, _a.z - this.wat.z) < r && C.t - this.rung > 0.22) { this.rung = C.t; C.say(Math.random() < 0.5 ? 'tinkle' : 'rustle', AT[0], y, AT[1], Math.min(0.7, 0.25 + sp * 0.2)); h.pulse(0.15, 20); } } } }
  near(r) { const h = this.C.g.player.head; return Math.hypot(h.x - this.wat.x, h.z - this.wat.z) < r; }
  reset() { this.mode = 0; this.show(); for (const e of this.gifts) if (e.t > 0) { e.t = 0; e.part.home(); } }
  dispose() { this.bulbs.length = this.gifts.length = 0; }
}
