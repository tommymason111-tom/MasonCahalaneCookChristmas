// THE FLYER'S OWN TRICKS (mighty.js): THE CLAP and THE BIG BANG.
//   CLAP        clap your open hands together, hard: one great crack of air. Everybody near goes over (never Nan: it only does her hair), further off they stagger, what's loose is off, and every window in the place rattles
//   BIG BANG    bring both fists together, quickly: a ring of wind goes out all round along the ground, and leaves and cut grass with it
//   K = new Tricks(H, sky)   K.button('bang' | 'clap', down)   K.update(dt, flight)   K.off()
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _d = V(), UP = V(0, 1, 0);
export const TRICK_MOVES = [
  { id: 'clap', name: 'THUNDER CLAP', short: 'CLAP', key: 'V', big: true, how: { vr: 'Clap your open hands together, hard', phone: 'Tap CLAP', pc: 'Press V' } },
  { id: 'bang', name: 'BIG BANG', key: 'B', how: { vr: 'Bring both fists together, quickly', phone: 'Tap BIG BANG', pc: 'Press B' } },
];
export class Tricks {
  constructor(H, sky) { this.H = H; this.S = sky; this.cool = 0; this.gap = null; this.fast = 0; this.soon = null; this.then = []; }      // (then: the crack and the ring of air are in the picture he does it in; who it knocks over's the next one's, and what else it blows about the one after that. All of it together was a late picture)
  // (how much room there is for it: less indoors)
  at(p) { const R = this.H.g.room, inside = !!(R.indoors && R.indoors(p.x, p.z)); return { inside, y: (R.floorAt ? R.floorAt(p.x, p.z) : 0) || 0 }; }
  // (k: how hard he brought his hands together)
  bang(at, k = 1) {
    if (this.cool > 0) return false; this.cool = 1.1; const S = this.S, H = this.H, { inside, y } = this.at(at), R = (inside ? 4.5 : 10) * k;
    S.snd.bang(); H.did('bang'); for (const h of H.hands) H.buzz(h, 1, 180); S.B.ring(_a.set(at.x, Math.max(y + 0.35, at.y - 1.1), at.z), UP, { r0: 0.2, r1: R, life: 0.75, wide: 0.45, a: 0.6 }); S.B.ring(at, UP, { r0: 0.1, r1: R * 0.6, life: 0.45, wide: 0.12, a: 0.3 });      // (along the grass, more than round your ears: from inside it, one at the height of your eyes is only a white stripe)
    if (at.y - y < 2.5) S.B.dust(_a.set(at.x, y + 0.05, at.z), UP, 16, 1.4); if (!inside) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; S.B.confetti(at, _d.set(Math.cos(a), 0.45, Math.sin(a)), 8, 0.9); } const p = at.clone(); this.then.push(() => S.blow(p, null, R * 0.75, (inside ? 0.55 : 1) * k), () => { if (H.cars && !inside) H.cars.bang(p, R, 1.1 * k); S.kit.blow(p, R * 0.75); S.wobble(p, k); }); return true; }
  clap(at, k = 1) {
    if (this.cool > 0) return false; this.cool = 1; const S = this.S, H = this.H, { inside, y } = this.at(at), R = (inside ? 6 : 15) * k, d = _d.copy(H.look).setY(0); if (d.lengthSq() < 0.01) d.set(0, 0, -1); d.normalize(); const w = d.clone();      // (w: the confetti uses _d too, and the cars were then blown whichever way its last bit went)
    S.snd.clap(); H.did('clap'); for (const h of H.hands) H.buzz(h, 1, 220); S.B.ring(_a.copy(at).addScaledVector(d, 0.7), d, { r0: 0.1, r1: inside ? 1.6 : 4, life: 0.5, wide: 0.35, a: 0.65, go: 9 }); S.B.ring(_a.copy(at).addScaledVector(d, 1.1), d, { r0: 0.05, r1: inside ? 1 : 2.4, life: 0.42, wide: 0.2, a: 0.5, go: 12 }); S.B.ring(_a.set(at.x, Math.max(y + 0.3, at.y - 1.2), at.z), UP, { r0: 0.3, r1: R, life: 0.8, wide: 0.6, a: 0.6 });
    if (at.y - y < 2.5) S.B.dust(_a.set(at.x, y + 0.05, at.z), UP, 22, 2); if (!inside) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; S.B.confetti(at, _d.set(Math.cos(a), 0.35, Math.sin(a)), 6, 1.1); } const p = at.clone(); this.then.push(() => { if (!S.blow(p, null, (inside ? 5 : 11) * k, 1.5 * k, 0.35, 'clap')) H.say('clap', { pos: p }); }, () => { if (H.cars && !inside) H.cars.bang(p, 12 * k, 0.95 * k, w, 0.35); S.kit.blow(p, 9 * k); S.wobble(p, k); }); return true; }
  // (on a screen the hands have to get there first)
  button(id, down) { if (id !== 'bang' && id !== 'clap') return false; if (!down) return true; if (this.cool > 0 || this.soon) return false; if (id === 'clap') { this.S.arms.clap(); this.soon = { id, t: 0.15 }; } else { this.S.arms.jab(); this.soon = { id, t: 0.1 }; } return true; }
  update(dt, F) {
    const H = this.H, [l, r] = H.hands; this.cool -= dt; { const n = this.then.shift(); if (n) n(); } const q = this.soon; if (q && (q.t -= dt) <= 0) { this.soon = null; _b.copy(H.eye).addScaledVector(H.look, 0.5).setY(H.eye.y - 0.2); this[q.id](_b); }
    if (!H.xr) return; const near = l.palm.distanceTo(r.palm), was = this.gap; if (dt > 0) this.fast = Math.max(was == null ? 0 : (was - near) / dt, this.fast * Math.exp(-dt * 12)); this.gap = near; for (const h of H.hands) if (h.strong && !h.grip) h.strong = false;
    if (!l.here || !r.here || l.full || r.full || was == null || (F && F.on && !F.hover)) return;      // (flying, two fists side by side is flat out, not a bang)
    if (l.grip && r.grip) { if (near < 0.26 && was >= 0.26 && this.fast > 1.1) { l.strong = r.strong = true; this.bang(_b.addVectors(l.palm, r.palm).multiplyScalar(0.5), Math.min(1.35, 0.7 + this.fast * 0.13)); } }
    else if (!l.grip && !r.grip && !l.trigger && !r.trigger && near < 0.19 && was >= 0.19 && this.fast > 1.9) this.clap(_b.addVectors(l.palm, r.palm).multiplyScalar(0.5), Math.min(1.35, 0.62 + this.fast * 0.12)); }
  off() { this.soon = null; this.gap = null; this.then.length = 0; }
}
