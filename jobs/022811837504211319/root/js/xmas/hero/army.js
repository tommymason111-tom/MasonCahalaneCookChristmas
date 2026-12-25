// THE ARMY COMES FOR HIM (raid.js, R.army): who comes, when, and how they turn up. C.A.P.E.: Costumed And Powered Emergencies. Made up, all of it, and only ever after him: only in Free Roam with a suit on, and nobody and nothing else is ever touched.
//   turn about with the robots: the robots, a rest, the squad in their truck, a rest, robots, then a helicopter with soldiers down its ropes, and jets after that: a bit more of them each time, and never more than six on foot, a truck, a helicopter and two jets.
//   A = new Army(R)   await A.load(only)   A.rest() the machines   A.turn() -> true: it's theirs   A.more how many still to come   A.update(dt)   A.away() stood down, off they go   A.clear()   A.won()   A.dispose()
//   A.S the squad (army_foot.js)     A.air the machines (army_air.js), if they're there; without them they come running      A.shots (army_shots.js)     A.may(f) is it that machine's go?     A.boom(at, size)     A.hail(which) over the loudhailer
// Everything's made in the quiet after the suit goes on, a bit at a time (raid.js's load), and nothing's drawn or worked out till they come.
import * as THREE from 'three';
import { Squad } from './army_foot.js'; import { Trooper } from './army_mind.js'; import { ArmyShots } from './army_shots.js'; import { sound } from './army_sound.js'; import { ARMY, FOR, HAIL, GIVE, RUN } from './army_lines.js'; import { SAY } from './lines.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _p = V(), rnd = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp, MOST = 6;
// each go they have: what they come in, who's in it, and who comes on foot
const GOES = [
  { by: ['truck'], in: ['shield', 'swat', 'swat'], foot: ['shield'], toast: 'C.A.P.E.! It\'s the squad, and they\'re after YOU' },
  { by: ['heli'], in: ['soldier', 'soldier'], foot: ['shield', 'swat'], toast: 'A helicopter! Soldiers on the ropes' },
  { by: ['jet', 'jet'], in: [], foot: ['shield', 'swat', 'soldier', 'soldier'], toast: 'Jets! Mind your head' },
  { by: ['truck', 'heli'], in: ['shield', 'swat', 'swat', 'soldier', 'soldier'], foot: ['shield'], toast: 'They\'ve sent EVERYBODY' },
  { by: ['heli', 'jet', 'jet', 'truck'], in: ['shield', 'shield', 'soldier', 'soldier'], foot: ['swat', 'swat'], toast: 'The whole army. For ONE lad in tights' }];

export class Army {
  constructor(R) { this.R = R; this.H = R.H; this.S = this.air = this.shots = null; this.n = 0; this.mine = false; this.due = []; this.run = []; this.fresh(); }
  fresh() { this.due.length = 0; this.t = 0; this.go = false; this.goT = 0; this.signal = null; this.sigT = 0; this.drum = 0; this.hailT = 0; this.had = 0; this.lost_ = 0; this.said = 0; this.talkT = 3; this.boss = null; this.on = false; this.lastGo = -9; }
  // (only: just the squad and what they fire, so they can come. rest(): then the machines, after them. turn() does without those till they're there)
  async load(only = false) {
    Object.assign(SAY, ARMY); const S = this.S = new Squad(this.R), N = this.shots = new ArmyShots(this); await Promise.all([S.load(), N.load()]); if (this.H.dead) return; S.swat = (p, r) => N.swat(p, r); S.zap = (o, d, far) => N.burn(o, d, far); S.catch = (h) => N.take(h); this.R.join(S); S.onStep = (f, l, k) => { if (f.d2 < 160) sound('step', l.p, Math.min(0.6, 0.3 + k * 0.2), 0.05); }; if (!only) await this.rest(); }
  async rest() { if (this.air || !this.S || this.H.dead) return;
    try { const A = new (await import('./army_air.js')).Air(this.H); await A.load(); if (this.H.dead) { A.dispose(); return; } this.air = A; this.R.join(A); const d = A.onDone; A.onDone = (f, how) => { for (const s of A.seats(f)) if (s.who && s.who.alive) this.tumble(s.who); if (d) d(f, how); }; A.onBail = (f, seats) => this.bail(f, seats); } catch (e) { console.warn('hero, army in the air', e); this.air = null; } }

  // ---------------------------------------------------------------- whose turn is it: theirs, then the robots', then theirs
  turn() {
    if (!this.S || !this.S.loaded) return false; this.mine = !this.mine; if (!this.mine) return false; const R = this.R, i = Math.min(this.n, GOES.length - 1), g = GOES[this.n < GOES.length ? i : 2 + this.n % 3]; this.n++; this.fresh(); this.on = true; let t = 0.2; const soft = R.easy > 1 ? 1 : 0;
    const by = this.air ? g.by : [], men = [...g.in]; for (const k of by) { const q = { m: k, t, men: [] }; if (k === 'truck') q.men = men.splice(0, by.includes('heli') ? 2 : 4); if (k === 'heli') q.men = men.splice(0, 2); this.due.push(q); t += k === 'jet' ? 2.5 : rnd(2, 4); } const foot = [...men, ...g.foot].slice(0, Math.max(2, MOST - (this.air ? g.in.length - men.length : 0)) - soft); let w = this.air && by.length ? 3.5 : 0.4; for (const k of foot) { this.due.push({ k, t: w }); w += rnd(0.35, 0.9); }
    if (this.H.o.hud && this.H.o.hud.toast) this.H.o.hud.fight(g.toast, 3); sound('whistle', null, 0.5); this.H.say('army.come', { must: this.n === 1 }); return true; }
  get more() { let n = 0; for (const q of this.due) n += q.m ? 1 + q.men.length : 1; if (this.air) for (const f of this.air.list) if (f.alive && f.mind && !this.R.L.includes(f.mind) && f.st !== 'leave') n++; for (const M of this.run) if (M.st === 'seat') n++; return n; }

  // ---------------------------------------------------------------- how they turn up
  // on foot: from a good way off, out of sight if there's anywhere, and in at a run
  *onFoot(q) {
    const R = this.R, H = this.H, e = H.eye, o = V(); if (this.S.list.length >= MOST) return false; let ok = false; for (let i = 0; i < 26 && !ok; i++) { if (i && !R.more()) yield; const a = R.front + rnd(-1.1, 1.1) * (0.6 + i / 16), d = rnd(13, 22) - i * 0.3; o.set(e.x + Math.sin(a) * d, 0, e.z + Math.cos(a) * d); ok = R.open(o.x, o.z); } if (!ok && !(yield* R.landing(o, q.n || 0, 8, 14))) return false;
    yield; const M = this.man(q.k, o.x, o.z); if (!M) return false; this.post(M); M.set('out'); return true; }
  man(k, x, z) { const e = this.H.eye, f = this.S.spawn(k, x, z, Math.atan2(e.x - x, e.z - z)); if (!f) return null; const M = new Trooper(this.R, f, k, this, this.n < 2); this.had++; this.R.add(M); if (!this.boss || !this.boss.f.alive) this.boss = M; return M; }
  // where in the line he's meant to be: shields in front, side by side, and the rifles behind
  post(M) { const R = this.R, q = R.inside && R.round && R.round.leads ? R.round.post(M) : null; if (q) { M.spot.copy(q.at); return; } const e = this.H.eye, near = !M.gun, n = this.R.L.filter(q => q.A === this && q.gun === M.gun).length - 1, a = R.front + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (near ? 0.2 : 0.3) + (near ? 0 : 0.1), d = near ? 5.6 : 8.4 + (n % 2) * 0.8; for (let i = 0; i < 6; i++) { const w = a + (i & 1 ? 1 : -1) * i * 0.12, r = d + i * 0.35; M.spot.set(e.x + Math.sin(w) * r, 0, e.z + Math.cos(w) * r); if (R.open(M.spot.x, M.spot.z)) return; } }
  *machine(q) {
    const e = this.H.eye, l = Math.atan2(this.H.look.x, this.H.look.z), o = V().set(e.x + Math.sin(l) * 9, 0, e.z + Math.cos(l) * 9), to = q.m === 'truck'; if (to) { yield* this.air.seek(o, 2.4, 8, 15); yield; }      // (where the truck's to come down)
    const f = to ? this.air.spawn(q.m, o.x, o.z) : this.air.spawn(q.m); if (!f) return false; this.R.add(f.mind); f.men = q.men; const S = this.air.seats(f).filter(s => s.kind === 'bench' || s.kind === 'rope'); f.waits = q.men.length > 0; let i = 0; for (const k of q.men) { const s = S[i++]; if (!s) break; const t = this.S.spawn(k, s.pos.x, s.pos.z, 0); if (!t) break; const M = new Trooper(this.R, t, k, this, this.n < 2); this.had++; M.seat = s; M.car = f; M.st = 'seat'; M.wait = 0.5 + i * 0.7; s.who = t; s.free = false; this.S.sit(t, s.pos, s.q, s.kind === 'rope' ? 'slide' : 'sit'); this.run.push(M); } return true; }
  // sat in something, till it's time to get out
  riding(dt) {
    let left = 0; for (let i = this.run.length - 1; i >= 0; i--) { const M = this.run[i], f = M.f; if (!f.alive || M.st !== 'seat') { if (!M.quit || !f.alive) { this.run.splice(i, 1); if (M.seat && M.seat.who === f) { M.seat.who = null; M.seat.free = true; } } continue; } const s = M.seat, c = M.car; if (!c.alive) { this.tumble(f); this.run.splice(i, 1); continue; } left = 1; const rope = s.kind === 'rope'; _a.copy(s.pos); if (rope && !c.ready) { this.S.sit(f, _a, s.q, 'slide'); f.mid.copy(_a); continue; } this.S.sit(f, _a, s.q, rope ? 'slide' : 'sit'); if (!c.ready || (M.wait -= dt) > 0) continue;
      // (off the back, or down the rope)
      this.run.splice(i, 1); this.R.add(M); if (rope) { M.high = s.pos.y; M.st = 'rope'; M.t = 0; sound('zip', s.pos, 0.8); } else { this.S.stand(f); s.who = null; s.free = true; const b = Math.sin(c.yaw), a = Math.cos(c.yaw); f.pos.set(s.pos.x - b * 1.5, 0, s.pos.z - a * 1.5); f.pos.y = this.S.floor(f.pos.x, f.pos.z) + 0.45; f.was.copy(f.pos); f.yaw = f.yawD = c.yaw + Math.PI; this.post(M); M.set('out'); sound('thud', f.pos, 0.6); }
      if (!this.boss || !this.boss.f.alive) this.boss = M; }
    if (this.air) for (const c of this.air.list) if (c.waits && c.ready && !this.run.some(M => M.car === c) && !this.R.L.some(M => M.car === c && M.st === 'rope')) c.waits = false; return left; }
  off(M) { if (M.seat) { M.seat.who = null; M.seat.free = true; M.seat = null; } this.post(M); }
  // (whatever he was in has had it: out he goes)
  bail(f, seats) { for (const s of seats || this.air.seats(f)) { const t = s.who; if (!t || !t.alive) continue; s.who = null; s.free = true; this.tumble(t, s.pos.y > 4 + this.S.floor(s.pos.x, s.pos.z)); } }
  tumble(t, high = false) { const S = this.S, M = t.mind; if (!t.seat) return; const p = t.seat.p; _a.copy(p); S.stand(t); t.pos.set(_a.x, _a.y - 0.95, _a.z); const i = this.run.indexOf(M); if (i >= 0) this.run.splice(i, 1); if (!this.R.L.includes(M)) this.R.add(M); if (high && this.air) { M.chute = this.air.chute(_a, _b.set(rnd(-2, 2), 4, rnd(-2, 2)), t); if (M.chute) { M.st = 'seat'; M.seat = { chute: M.chute }; this.fall = this.fall || []; this.fall.push(M); return; } } M.nerve -= 0.5; M.set('thrown'); S.fling(t, _b.set(rnd(-3, 3), 4, rnd(-3, 3))); }
  floating() { const L = this.fall; if (!L) return; for (let i = L.length - 1; i >= 0; i--) { const M = L[i], c = M.chute, f = M.f; if (!f.alive || M.st !== 'seat') { L.splice(i, 1); M.chute = null; continue; } if (!c.on || c.ground) { this.S.stand(f); M.seat = null; M.chute = null; f.pos.y = this.S.floor(f.pos.x, f.pos.z); this.post(M); M.set('out'); L.splice(i, 1); } else this.S.sit(f, c.pos, c.q, 'slide'); } }

  // ---------------------------------------------------------------- once a picture
  update(dt) {
    if (!this.S || !this.S.loaded) return; const R = this.R, L = R.L; this.shots.update(dt); if (!this.on && !this.S.list.length) return; dt = Math.min(dt, 0.06); this.t += dt;
    if (this.on && this.H.on && (!R.inside || (R.round && R.round.leads))) for (let i = this.due.length - 1; i >= 0; i--) { const q = this.due[i]; if ((q.t -= dt) > 0) continue; if (!R.mine()) break; const g = (q.go || (q.go = q.m ? this.machine(q) : this.onFoot(q))).next(); if (!g.done) break; q.go = null; if (g.value) this.due.splice(i, 1); else { q.t = 1.2; if ((q.n = (q.n || 0) + 1) > 7 && q.m) { for (const k of q.men) this.due.push({ k, t: 1 }); this.due.splice(i, 1); } } break; }
    this.riding(dt); this.floating(); for (let i = this.run.length - 1; i >= 0; i--) { const M = this.run[i]; if (M.quit && M.st !== 'seat') { if (!M.f.alive) this.run.splice(i, 1); else M.update(dt); } }
    // (left miles behind? They run in again, once he's slowed down)
    for (const M of L) if (M.A === this && !M.out && this.H.on && !R.inside) { if (M.d < 40) { M.farT = 0; continue; } if ((M.farT += dt) > 3 && this.H.body.vel.length() < 14 && R.under < 30 && R.mine()) { if (!R.spot(12, 18, _p)) { M.farT = 2.2; continue; } M.farT = 0; M.f.pos.copy(_p); M.f.was.copy(_p); this.S.stand(M.f); this.post(M); M.set('out'); } }
    // the word: a line, a signal, and in they come
    if (!this.go) { let up = 0, on = 0; for (const M of L) if (M.A === this) { on++; if (M.st === 'form') up++; else if (M.st === 'come' || M.st === 'hold') this.go = true; } if (up && up >= on && !this.due.some(q => q.k)) { this.goT += dt; if (this.goT > 0.3 && !this.said) { this.said = 1; this.hail('come'); this.drum = 2.6; } if (this.goT > 1.3 && !this.signal && this.boss) { this.signal = this.boss; this.boss.f.poseWas = ''; sound('radio', this.boss.f.pos, 0.7); } if (this.goT > 3 || R.hp < 1) this.go = true; } if (this.go) this.signal = null; }
    if (this.drum > 0) { this.drum -= dt; if ((this.drT = (this.drT || 0) - dt) < 0) { this.drT = 0.668; for (const M of L) if (M.A === this && !M.gun && M.st === 'form') { sound('shield', M.f.pos, 0.8, 0.02); break; } } }
    if (this.go && this.on && (this.talkT -= dt) < 0) { this.talkT = rnd(7, 13); const n = this.here; if (R.spent) this.hail('spent'); else if (n) this.hail(n === 1 && this.had > 2 ? 'last' : 'more'); } }
  get here() { let n = 0; for (const M of this.R.L) if (M.A === this && M.f.alive && !M.quit) n++; return n; }

  // ---------------------------------------------------------------- what's shouted, and what's said
  hail(which) { const X = this.H.radio; if (X && !X.hail(which)) return; let M = this.boss; if (!M || !M.f.alive || M.quit) M = this.boss = this.R.L.find(q => q.A === this && q.f.alive && !q.quit) || null; if (!M) return; const L = HAIL[which], i = this[which + 'N'] = ((this[which + 'N'] ?? (Math.random() * L.length | 0)) + 1) % L.length; sound('hail', M.f.pos, 1, 1.5); this.word(M, L[i], '#ffe9b0', 2.6); }
  word(M, text, hue = '#ffffff', secs = 1.8, size = 0.24) { const W = this.H.g.words, p = M.f.pos; if (W) W.show(text, _a.set(p.x, Math.max(p.y, M.f.mid.y - 0.98) + 2.15, p.z), hue, size, secs, 'army'); }
  says(k, o, M) { const n = FOR[k]; if (!n || (M && M.quit && n !== true)) return; if (k === 'raid.rip' && M && !M.f.armed && M.f.has.head && M.f.has.armL && M.f.has.armR && M.f.has.legL && M.f.has.legR) { this.H.say('army.gun', o); return; } this.H.say(n === true ? k : n, o); }
  bounced() { this.H.say('army.bounce'); } netted() { this.H.say('army.net', { must: true }); }
  // one of them's beaten: the rest like it less. (The fewer of them there are, the less they like it)
  lost(M, how) { this.lost_++; const n = this.here; if (M.quit) return; for (const q of this.R.L) if (q.A === this && q !== M && q.f.alive && !q.quit) q.nerve -= rnd(0.05, 0.22) + (n <= 2 && this.had > 2 ? 0.2 : 0); }
  gave(M, hands) { const f = M.f; if (hands) this.H.say('army.up'); this.word(M, (hands ? GIVE : RUN)[Math.random() * (hands ? GIVE : RUN).length | 0], '#ffffff', 2.2); sound('oof', f.pos, 0.8); const st = M.st, t = M.long; this.R.done(f, 'gaveup'); M.st = st; M.long = t; M.gone = true; if (!this.run.includes(M)) this.run.push(M); }
  gone(M) { const i = this.run.indexOf(M); if (i >= 0) this.run.splice(i, 1); this.S.leave(M.f); }
  may() { const R = this.R; if (R.gap > 0 || R.spent || R.inside || !this.H.on) return false; let n = 0; for (const M of R.L) if (M.busy) n++; if (n > 1 || this.t - this.lastGo < 1.4) return false; this.lastGo = this.t; R.took(); return true; }
  // a proper bang. (Up close it's only smoke: nothing bright right in your face)
  boom(at, size = 1) {
    const X = this.H.fx, d = at.distanceTo(this.H.eye); sound('boom', at, 0.9 * size); for (const h of this.H.hands) this.H.buzz(h, clamp(1 - d * 0.08, 0.1, 0.8), 160); if (this.air && this.air.bang && d > 2.5) { this.air.bang(at, size * 0.45); return; } if (!X) return; const f = this.S.floor(at.x, at.z); if (d > 2.2) { X.glow(at, 1.5 * size, '#ffb35a', 0.3); X.glow(at, 0.8 * size, '#fff1cf', 0.16); X.sparks(at, null, 22, '#ffb45a'); X.ring(_b.set(at.x, f + 0.06, at.z), null, 4.5 * size, '#cdbfa6', 0.5, 0.5); X.dust(at, 26, 1.7 * size, '#5e574e'); X.dust(at, 12, 1.1 * size, '#2b2826'); } else X.dust(_b.copy(at).addScaledVector(_p.subVectors(at, this.H.eye).normalize(), 0.7), 10, 0.7, '#8b857c'); }

  // ---------------------------------------------------------------- the end of it
  won() { const mine = this.on; this.on = false; if (mine) this.H.say('army.win', { must: true }); return mine; }
  // the suit's off: whoever they came for's gone, so home they go
  away() { this.due.length = 0; if (this.on && this.here) this.hail('off'); this.on = false; this.shots && this.shots.clear(); if (this.air) for (const f of [...this.air.list]) { if (f.mind && f.mind.hands) f.mind.free(); this.air.leave(f); } for (const M of [...this.run]) if (M.st === 'seat') { if (M.seat && M.seat.who) { M.seat.who = null; M.seat.free = true; } this.run.splice(this.run.indexOf(M), 1); this.S.leave(M.f); } for (const M of this.R.L) if (M.A === this && M.st !== 'leave' && M.f.alive) { M.free(); if (M.st === 'rope' || M.f.seat) this.S.stand(M.f); M.quit = true; M.set('leave'); } }
  clear() { this.fresh(); this.run.length = 0; if (this.fall) this.fall.length = 0; if (this.shots) this.shots.clear(); if (this.S) this.S.clear(); if (this.air) this.air.clear(); }
  dispose() { this.clear(); if (this.shots) this.shots.dispose(); if (this.S && !this.R.sets.includes(this.S)) this.S.dispose(); if (this.air && !this.R.sets.includes(this.air)) this.air.dispose(); this.S = this.air = this.shots = null; }
}
