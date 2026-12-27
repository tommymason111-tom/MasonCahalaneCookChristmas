// THE FAMILY TALKING TO EACH OTHER: how a conversation goes (the words: chats.js; what their hands do: gestures.js).
//
// Two of them (sometimes three) who are near each other and have nothing on walk up to one another, turn to face, and have a proper little talk: one at a time,
// a breath between, whoever's listening looking at whoever's talking and doing something back. Whoever's talking glances away as they start and back as they
// finish, as people do. Come close and they'll look round at you, and may bring you in: nod or shake your head in the headset; press yes or no on a screen; or
// say nothing. Pick one of them up, or knock one over, and the other has something to say about it, and that's the end of that.
//
//   never more than two at a time in a house, and never near each other; spread out in time; nothing said twice till most of it's been heard
//   never in a doorway or a passage, never on top of you, and never anybody who's wanted for something else (Nan's jobs, dinner, a cuddle, their seat)
// It's all in Life (life.js) and their own legs and voices (character.js). Nobody's made to stay: anything that wants them has them.
import * as THREE from 'three';
import { CHATS, ASK, YES, NO, HMM, CUT, says } from './chats.js';
import { FAN_CHATS } from './hero/fan.js';
import { KIND, bag, finish, toward } from './gestures.js';
import { onLeave } from '../pace.js';

const rnd = (a, b) => a + Math.random() * (b - a), some = (a) => a[Math.floor(Math.random() * a.length)], V = () => new THREE.Vector3(), clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const _h = V(), _p = V(), _v2 = new THREE.Vector2(), _q = new THREE.Quaternion(), _f = V();
const HALF = 0.46, ROUND = 0.6, NEAR = 11, KEEP = 'xm_chats', REACH = 1.9;      // (half how far apart two of them stand; how far three do from the middle; how near you it has to be; where what's been heard is kept; how close you come to be in it)
// WHEN whoever's listening does theirs: s from the start of the line, or how long before the end of it (minus)
const WHEN = { lean: 0.35, hip: 0.5, foldarms: 0.6, chin: 0.7, nod: -2.1, aww: -2.2, heart: -2.2 };
const LONG = { show: 1, take: 1 };      // (kept up till something else is asked of them)
// (clear of the joystick and the round buttons, whichever way up the phone is)
const LOOK = `#chat-ask { position: fixed; left: 50%; bottom: max(262px, calc(env(safe-area-inset-bottom) + 254px)); transform: translate(-50%, 14px); display: flex; gap: 14px; opacity: 0; pointer-events: none; transition: opacity 0.18s, transform 0.22s cubic-bezier(.2,1.5,.4,1); z-index: 5; }
#chat-ask.on { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; } body.paused #chat-ask { display: none; }
#chat-ask button { min-width: 96px; height: 54px; padding: 0 18px; border-radius: 27px; border: 2px solid rgba(255,255,255,0.8); color: #fff; font: 900 18px/1 var(--fh); letter-spacing: 0.02em; text-shadow: 0 1px 2px rgba(0,0,0,0.5); background: linear-gradient(180deg, rgba(255,255,255,0.28), rgba(255,255,255,0) 55%), rgba(31,138,98,0.94); box-shadow: 0 8px 20px rgba(0,0,0,0.4); touch-action: none; }
#chat-ask button[data-a=no] { background: linear-gradient(180deg, rgba(255,255,255,0.28), rgba(255,255,255,0) 55%), rgba(184,34,61,0.94); } #chat-ask button:active { transform: scale(0.93); }
#chat-ask kbd { display: none; font: 800 12px/1 var(--fh); margin-left: 8px; padding: 3px 7px; border-radius: 6px; background: rgba(0,0,0,0.3); } body.keys #chat-ask kbd { display: inline-block; } body.keys #chat-ask { bottom: 120px; }
body:has(#bar-act:not([hidden])) #chat-ask { bottom: max(334px, calc(env(safe-area-inset-bottom) + 326px)); }      /* (over the bar's own button, and SPRINT) */
@media (orientation: portrait) { body.nh-job:not(.keys) #chat-ask { bottom: max(288px, calc(env(safe-area-inset-bottom) + 274px)); } }      /* (JUMP sits higher while there's a job on: feednan.js) */
@media (orientation: landscape) and (max-height: 540px) { #chat-ask { bottom: max(84px, calc(env(safe-area-inset-bottom) + 64px)); } body:has(#bar-act:not([hidden])) #chat-ask { bottom: max(146px, calc(env(safe-area-inset-bottom) + 126px)); } #chat-ask button { height: 48px; min-width: 84px; } }`;
let CARD = null; onLeave(() => { if (CARD) { CARD.remove(); CARD = null; } });

export class Chatting {
  constructor(life) {
    this.life = life; this.g = life.g; this.t = 0; this.on = []; this.next = rnd(9, 16); this.look = 0; this.last = []; this.heard = new Set(); this.enabled = true;
    try { const L = JSON.parse(localStorage.getItem(KEEP) || '[]'); if (Array.isArray(L)) for (const id of L) this.heard.add(id); } catch (e) {}
    this.things = null; try { this.things = bag(life.habits); } catch (e) { console.warn('chat things', e); } }
  get me() { return this.g.me; }
  // the ones that could come up just now (not whoever you are; and in Feed Nan, Nan's busy being fed)
  all() { const n = this.g.cast.length, m = this.g.modeId; if (this._all && this._n === n && this._m === m) return this._all; this._n = n; this._m = m; return (this._all = CHATS.concat(FAN_CHATS).filter(d => (!d.me || d.me === this.me) && d.who.every(id => id !== this.me && this.life.who(id) && !(id === 'joan' && m === 'hangry')))); }
  // nothing on, up on their feet, and not on their way to anything that matters?
  free(c) { const L = c.life && c.life.k; return c.active && !c.talkIn && !c.down && (!c.seated || this.upSoon(c)) && !c.glide && c.rag.mode === 'anim' && !!c.rag.mesh && (c.state === 'idle' || c.state === 'walk') && !c.emote && !(c.stoopK > 0.05) && !(c.gait && c.gait.nf > 0) && !c.birdPair && !c.mvNext && !((c.asideCool || 0) > this.life.t)
    && (!c.habit || !/^(fv_|nh_|hug|cuddle|doze|teddy|helpNan|nanPhone|patted|takeChoc|whisper|offerChoc|patArm)/.test(c.habit.kind)) && (!L || (c.seated ? L === 'sit' : ['none', 'start', 'wander', 'chat', 'follow'].includes(L))) && !(c.stick && c.stick.mode !== 'hand' && c.stick.mode !== 'parked' && !(c.seated && c.stick.mode === 'lean')); }
  // (sat down a while, and about ready to get up)
  upSoon(c) { const L = c.life; return !!L && L.k === 'sit' && L.sat && this.life.t > L.until - 32; }
  // is there something on that wants everybody? (one of Nan's jobs, Fling, the end of a game)
  busy() { const m = this.g.modeNow && this.g.modeNow(); if (this.g.modeId === 'fling' || (this.g.dream && this.g.dream.on)) return true; if (!m) return false; return !!(m.ended || m.over || (m.dz && !m.dz.ended)); }
  // (Feed Nan: one of them's about to want a hand, and there'd be no time to finish)
  soon() { const m = this.g.modeNow && this.g.modeNow(); return !!m && m.dzNext < 12; }
  want(d) { const c = d.who.map(id => this.life.who(id)); return c.some(o => !o) ? null : c; }
  pick() {
    const P = this.g.player && this.g.player.head, A = this.all(); if (!P || !A.length) return null; if (A.filter(d => this.heard.has(d.id)).length >= Math.max(1, Math.round(A.length * 0.72))) this.forget(A);
    let best = null, bs = 0; const other = this.on[0];
    for (const d of A) { if (this.heard.has(d.id) || this.on.some(T => T.d === d)) continue; const cs = this.want(d); if (!cs || !cs.every(c => this.free(c))) continue; const r0 = cs[0].rag.root; let far = 0, x = 0, z = 0; for (const c of cs) { far = Math.max(far, Math.hypot(c.rag.root.x - r0.x, c.rag.root.z - r0.z)); x += c.rag.root.x / cs.length; z += c.rag.root.z / cs.length; }
      const you = Math.hypot(x - P.x, z - P.z); if (far > (cs.length > 2 ? 6 : 7.5) || you > NEAR || (other && Math.hypot(x - other.x, z - other.z) < 4.5)) continue; const nav = this.g.room.nav; if (nav && nav.clear && far > 3.5 && !nav.clear(_v2.set(r0.x, r0.z), { x: cs[1].rag.root.x, y: cs[1].rag.root.z })) continue;
      const s = Math.random() * (1.2 - far * 0.09) * (1.2 - you * 0.05) * (d.who.some(id => this.last.includes(id)) ? 0.35 : 1) * (d.who.includes('joan') ? 1.15 : 1) * (cs.some(c => c.seated) ? 0.6 : 1); if (s > bs) { bs = s; best = d; } }
    return best; }
  // (most of them heard: the ones heard longest ago come round again, not the last few)
  forget(A) { const L = [...this.heard], keep = L.slice(-Math.max(2, Math.round(A.length * 0.25))); this.heard = new Set(keep); this.save(); }
  save() { try { localStorage.setItem(KEEP, JSON.stringify([...this.heard])); } catch (e) {} }

  // where the doors are: nobody stands talking in one
  doors() { if (this._doors) return this._doors; const L = []; for (const d of this.g.room.doors || []) { const b = d.box; if (!d.group || !b || b.max.y - b.min.y < 1.5) continue; const w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z), p = d.p0 || d.group.position; for (const [x, z] of [[(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2], [b.min.x, b.min.z], [b.max.x, b.max.z]]) L.push(p.x + x, p.z + z, Math.min(1.05, 0.6 + w / 2)); }
    return (this._doors = L); }
  clearOfDoors(x, z) { const L = this.doors(); for (let i = 0; i < L.length; i += 3) if ((x - L[i]) ** 2 + (z - L[i + 1]) ** 2 < L[i + 2] ** 2) return false; return true; }
  // somewhere they all fit, facing, with room round them: between where they are now, or as near it as there's space
  spot(cs, cx, cz, an0, tries = 90) {
    const n = cs.length, nav = this.g.room.nav, F = this.g.room.floorAt ? (x, z) => this.g.room.floorAt(x, z) || 0 : () => 0, P = this.g.player && this.g.player.head, zones = this.life.zones.length && cs.some(c => this.life.allowed(c.rag.root.x, c.rag.root.z)), ok = (x, z) => { if (!nav) return true; const k = nav.idx(x, z); return k >= 0 && !!nav.free[k]; };
    for (let i = 0; i < tries; i++) { const R = 0.3 * Math.floor(i / 5) ** 0.85, w = i * 2.4, x = cx + Math.sin(w) * R, z = cz + Math.cos(w) * R, an = an0 + [0, 0.5, -0.5, 1, -1][i % 5]; if (!ok(x, z) || (nav && nav.roomy && !nav.roomy(x, z)) || (zones && !this.life.allowed(x, z)) || !this.clearOfDoors(x, z)) continue;
      const f0 = F(x, z), at = []; let good = true; for (let j = 0; j < n && good; j++) { const a = n === 2 ? an + (j ? 0 : Math.PI) : an + Math.PI + j * TAU3, r = n === 2 ? HALF : ROUND, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (!ok(px, pz) || Math.abs(F(px, pz) - f0) > 0.015 || !this.clearOfDoors(px, pz) || (P && Math.hypot(P.x - px, P.z - pz) < 0.95)) good = false;
        for (const o of this.g.cast) if (good && !cs.includes(o) && Math.hypot(o.rag.root.x - px, o.rag.root.z - pz) < 0.62) good = false; at.push({ x: px, z: pz, yaw: Math.atan2(x - px, z - pz) }); }
      const t = this.g.teddy; if (good && t && !t.carriedBy && Math.hypot(t.x - x, t.z - z) < 0.3) good = false; if (good) return { x, z, at }; }
    return null; }

  start(d, now = false, where = null) {
    const cs = this.want(d); if (!cs) return false; if (now) for (const c of cs) { if (c.talkIn) this.stop(c.talkIn); if (c.birdPair) this.life.bird.stop(); if (c.down || c.rag.mode !== 'anim' || !c.rag.mesh) return false; if (c.life) this.life.release(c); c.glide = null; if (c.habit) this.life.habits.stop(c); c.state = 'idle'; c.stateT = 0; c.path = c.chase = c.walkGoal = null; c.active = true; c.seated = false; }
    const p = cs[0].rag.root, q = cs[1].rag.root; let x = 0, z = 0; for (const c of cs) { x += c.rag.root.x / cs.length; z += c.rag.root.z / cs.length; } if (where) { x = where.x; z = where.z; }
    const S = this.spot(cs, x, z, where && where.an != null ? where.an : Math.atan2(q.x - p.x, q.z - p.z), where ? 230 : 90); if (!S) return false;
    const T = { d, cs, at: S.at, x: S.x, z: S.z, k: 'meet', t: 0, i: -1, lt: 0, len: 0, gap: 0, q: [], shifts: 0, eyes: rnd(1, 4), eyeT: 0, tries: cs.map(() => 0), ask: null };
    cs.forEach((c, i) => { if (c.habit) this.life.habits.stop(c); this.life.release(c); c.life = { k: 'talk', until: this.life.t + 90 }; c.talkIn = T; if (c.stick) c.stickT = Math.max(c.stickT || 0, 3);      // (his stick can wait where he left it)
      c.nextMove = 60; c.mvNext = null; c.waveTo = null; c.trip = null; if (now) { this.near(c, T.at[i], cs); T.tries[i] = 0.12; }      // (they set off in a moment, from where they've been put)
      else if (c.glide) T.tries[i] = c.stick && c.stick.mode === 'lean' ? 2.2 : 1.25; else if (Math.hypot(c.rag.root.x - T.at[i].x, c.rag.root.z - T.at[i].z) > 0.45) c.goTo(T.at[i].x, T.at[i].z, 0.9 + 0.12 * i); else if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.curSp = 0; } });
    this.on.push(T); this.last = d.who.slice(); return true; }

  // (the developer panel: a step back from where they'll stand, so they walk up to each other)
  near(c, s, cs) { const nav = this.g.room.nav, F = this.g.room.floorAt; for (let d = 0.9; d > 0; d -= 0.3) { const x = s.x - Math.sin(s.yaw) * d, z = s.z - Math.cos(s.yaw) * d, k = nav ? nav.idx(x, z) : 0; if ((!nav || (k >= 0 && nav.free[k] && (!nav.clear || nav.clear(_v2.set(x, z), { x: s.x, y: s.z })))) && (!F || Math.abs((F.call(this.g.room, x, z) || 0) - (F.call(this.g.room, s.x, s.z) || 0)) < 0.02) && !this.g.cast.some(o => !cs.includes(o) && Math.hypot(o.rag.root.x - x, o.rag.root.z - z) < 0.5)) { c.rag.placeAt(x, z, s.yaw); return; } } c.rag.placeAt(s.x, s.z, s.yaw); }
  update(dt) {
    this.t += dt; for (let i = this.on.length - 1; i >= 0; i--) { const T = this.on[i]; try { this.step(T, dt); } catch (e) { console.error('chat', e); this.stop(T); } }
    this.answers(); this.tail(); if (this.t < this.next || (this.look -= dt) > 0 || !this.enabled) return; this.look = 0.6; if (this.on.length > 1 || this.busy() || this.soon()) return;
    if (this.on.length && this.t < (this.second || 0)) return; const d = this.pick(); if (d && this.start(d)) { this.next = this.t + 6; this.second = this.t + rnd(14, 34); } }
  // still in it?
  off(T, c) { return c.down || c.rag.mode !== 'anim' || c.talkIn !== T || !c.life || c.life.k !== 'talk' || !c.active || c.seated || !['idle', 'walk'].includes(c.state); }

  step(T, dt) {
    T.t += dt; const L = this.life, cs = T.cs; for (const c of cs) if (this.off(T, c)) { this.cut(T, c); return; } if (this.busy()) { this.stop(T); return; }
    for (const c of cs) { c.quietT = 0; if (c.stick) c.stickT = Math.max(c.stickT || 0, 3); c.habitT = Math.max(c.habitT || 0, 4); c.nextMove = 20; c.waveCool = Math.max(c.waveCool || 0, c.t + 2); c.fidgetT = 0; if (c.life.until < L.t + 20) c.life.until = L.t + 60; }
    if (T.k === 'meet') { this.meet(T, dt); return; }
    // (pushed off their spot, or stepped aside for you: back to it, or if there's no getting back, that'll do)
    cs.forEach((c, i) => { const s = T.at[i], e = Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.z); if (e > 0.3 && c.state === 'idle' && !c.glide && !(c.speakT > 0.4) && T.t > T.tries[i]) { T.tries[i] = T.t + 3; if (e > 0.6) { if (c.habit) finish(c); c.goTo(s.x, s.z, 0.8); } } if (e > 2.4) T.lost = true; }); if (T.lost) { this.stop(T); return; }
    this.poked(T); this.gaze(T, dt); this.hands(T);
    if (T.k === 'talk') this.talk(T, dt); else if (T.k === 'ask') this.asking(T, dt); else if (T.k === 'end' && (T.lt += dt) > 1.5) this.stop(T, true); }

  // (a slap or a shove that doesn't knock them over: whoever they're with has a word, and then where were we?)
  poked(T) { if (T.k !== 'talk' || T.t < (T.pokeT || 0)) return; const c = T.cs.find(q => q.slapCool > 0.27); if (!c) return; const s = some(T.cs.filter(q => q !== c)), P = this.g.player && this.g.player.head; T.pokeT = T.t + 7; T.q.length = 0; for (const q of T.cs) finish(q); this.speak(T, s, some(CUT.poke[s.id])); this.ask(T, s, some(['wag', 'why']), 0.35, c); if (P) { T.eye = s; T.eyeT = 2; } }
  // walking up to each other, and the last shuffle in
  meet(T) {
    const cs = T.cs; if (T.t > 17) { this.stop(T); return; } let there = 0;
    cs.forEach((c, i) => { const s = T.at[i], d = Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.z), o = cs[(i + 1) % cs.length]; o.headPos(_h); this.see(c, _h, 0.6); if (c.state !== 'idle' || c.stoopK > 0.05) return; if (d > 0.5 && !c.glide) { c.faceYaw = Math.atan2(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z); if (T.t > T.tries[i]) { T.tries[i] = T.t + 2; c.goTo(s.x, s.z, 0.9); } return; }
      const da = Math.abs(Math.atan2(Math.sin(s.yaw - c.rag.yaw), Math.cos(s.yaw - c.rag.yaw))); if (!c.glide && d > 0.05 && T.shifts < 8) { T.shifts++; c.glide = { x0: c.rag.root.x, z0: c.rag.root.z, x: s.x, z: s.z, y0: c.rag.yaw, yaw: c.rag.yaw + Math.atan2(Math.sin(s.yaw - c.rag.yaw), Math.cos(s.yaw - c.rag.yaw)), t: 0, dur: 0.45 + d * 1.2 + da * 0.3 }; return; } if (!c.glide) { c.faceYaw = s.yaw; if (da < 0.5) there++; } });
    if (there === cs.length && T.t > 0.8) { T.k = 'talk'; T.tries.fill(T.t + 1); T.lt = 0; T.len = 0; T.gap = 0.2; } }

  // one line after another
  talk(T, dt) {
    T.lt += dt; const L = T.d.L; if (T.i >= 0) { const sp = T.cs[L[T.i][0]]; if (T.lt < T.len - 0.2 || (sp.speakT > 0.35 && T.lt < T.len + 1)) return; if (T.lt < T.len - 0.2 + T.gap) return; }
    if (T.i + 1 >= L.length) { if (T.i >= 0 && this.bringIn(T)) return; T.k = 'end'; T.lt = 0; T.q.length = 0; for (const c of T.cs) finish(c); return; }
    T.i++; if (T.i === Math.ceil(L.length / 2)) { this.heard.delete(T.d.id); this.heard.add(T.d.id); this.save(); }
    const [who, line, does, back] = L[T.i], sp = T.cs[who]; this.speak(T, sp, line); const len = T.len, ls = T.cs.filter(c => c !== sp), bk = String(back || '-').split('|');
    this.ask(T, sp, does, 0.12, ls[0]); ls.forEach((c, j) => { const b = bk[j] ?? bk[0], n = b.split(':')[0], w = WHEN[n] ?? -1.75; this.ask(T, c, b, b === '=' || LONG[n] || n === 'have' ? 0.12 : w < 0 ? Math.max(0.6, len + w) : w, sp); }); }
  speak(T, c, line) { T.sp = c; T.lt = 0; const P = this.g.player && this.g.player.head, d = P ? c.headPos(_h).distanceTo(P) : 0; let ok = false; if (d < 13) ok = c.say(line, 4); T.len = ok && c.speakT > 0.5 ? c.speakT : 2.2 + line.length * 0.055; T.gap = rnd(0.12, 0.42); T.away = rnd(-1, 1) < 0 ? -1 : 1; }

  // what somebody's hands are asked to do, and when. ('=': carry on. '-': whatever they'd do anyway)
  ask(T, c, spec, at, o) { for (let i = T.q.length - 1; i >= 0; i--) if (T.q[i].c === c) T.q.splice(i, 1); spec = spec || '-'; if (spec === '=') return; const i = spec.indexOf(':'), n = i < 0 ? spec : spec.slice(0, i), a = i < 0 ? null : spec.slice(i + 1); T.q.push({ c, n, a, t: T.t + at, o, say: T.len }); }
  hands(T) {
    for (let i = 0; i < T.q.length; i++) { const Q = T.q[i], c = Q.c, h = c.habit; if (T.t < Q.t) continue; const chat = h && h.d.chat;
      if (Q.n === 'give') { if (h && h.d.chat && h.sd && h.m) h.give = h.T; T.q.splice(i--, 1); continue; } if (Q.n === 'show' && h && h.kind === KIND('show') && h.m && !h.gone) { const [k, p] = Q.a.split(','); if (h.m.userData.kind === k) { h.t2 = h.T; h.pic2 = p; T.q.splice(i--, 1); continue; } }
      if (h && !Q.wait) { Q.wait = T.t + 0.9; if (chat) finish(c, 0.42); else { this.life.habits.stop(c); Q.t = T.t + 0.36; } continue; } if (h && T.t < Q.wait) continue; if (h) this.life.habits.stop(c); T.q.splice(i--, 1);
      if (Q.n === '-' || c.state !== 'idle' || c.glide) continue; let at = Q.o, a = Q.a; if (Q.n === 'point' && /^[012]$/.test(a || '')) at = T.cs[+a] || at; if (Q.n === 'point' && at === c) at = Q.o; const from = Q.n === 'take' || Q.n === 'have' ? T.cs.find(q => q !== c && q.habit && q.habit.m) : null; if ((Q.n === 'take' || Q.n === 'have') && !from) continue;
      this.life.habits.start(c, KIND(Q.n), { a, at, from, say: Q.say }); } }

  // who's looking at what
  see(c, p, s = 0.35) { c.lookAt = (c.talkLk || (c.talkLk = V())).copy(p); c.lookUntil = this.life.t + s; c.lookPri = 4; }
  gaze(T, dt) {
    const sp = T.sp || T.cs[0], P = this.g.player, ph = P && P.head, near = ph && Math.hypot(ph.x - T.x, ph.z - T.z) < REACH + 0.5; let held = null; for (const c of T.cs) if (c.habit && c.habit.m && c.habit.vis && c.habit.m.visible) held = c.habit.m;
    if (near && T.k === 'talk') { T.eyes -= dt; if (T.eyes < 0) { T.eyes = rnd(4, 8); T.eye = some(T.cs); T.eyeT = rnd(0.8, 1.3); } } if (T.eyeT > 0) T.eyeT -= dt;
    for (const c of T.cs) { if (c === T.eye && T.eyeT > 0 && ph && Math.abs(toward(c, ph)) < 1.7) { this.see(c, ph); continue; } if (T.k === 'ask' && ph) { if (Math.abs(toward(c, ph)) < 1.9 || c === sp) this.see(c, ph); continue; }
      const o = c === sp ? T.cs[(T.cs.indexOf(c) + 1 + (T.cs.length > 2 && Math.floor(T.lt / 1.6) % 2 ? 1 : 0)) % T.cs.length] : sp;
      if (c === sp && T.lt < 0.75 && T.i % 2 === 1 && !held) { const a = c.rag.yaw + T.away * 0.5; _p.set(c.rag.root.x + Math.sin(a) * 2, c.headPos(_h).y - 0.25, c.rag.root.z + Math.cos(a) * 2); this.see(c, _p); continue; }      // (a glance off, gathering their thoughts)
      if (held && (c !== sp || Math.sin(T.t * 1.3) > 0.6) && Math.sin(T.t * 0.9 + (c === sp ? 2 : 0)) > -0.55) { this.see(c, held.position); continue; } this.see(c, o.headPos(_h)); } }

  // ---- YOU'RE STOOD WITH THEM: what do you think? ----
  bringIn(T) {
    const P = this.g.player && this.g.player.head; if (!P || this.on.some(o => o.k === 'ask') || Math.hypot(P.x - T.x, P.z - T.z) > REACH + 0.45 || Math.abs(P.y - T.cs[0].rag.rootFloor() - 1.5) > 0.7) return false; const own = T.d.ask, me = this.me, fits = own && !(own[2] && own[2].for && !own[2].for.includes(me)); if (!fits && Math.random() < 0.35) return false;
    const c = fits ? T.cs[own[0]] : T.sp; T.k = 'ask'; T.ask = { c, own: fits, said: 0, y: 0, n: 0 }; T.q.length = 0; for (const o of T.cs) finish(o); const nm = this.g.name || me; this.speak(T, c, says(fits ? own[1] : some(ASK[c.id]), c.id, me, nm)); c.faceYaw = Math.atan2(P.x - c.rag.root.x, P.z - c.rag.root.z); T.yaw0 = null; this.ask(T, c, 'open', 0.7, null); return true; }
  asking(T, dt) {
    T.lt += dt; const K = T.ask, P = this.g.player && this.g.player.head; if (K.said) { if (T.lt > T.len + 0.1) { T.k = 'end'; T.lt = 0.4; for (const c of T.cs) finish(c); } return; }
    if (T.lt > T.len * 0.55) { if (!K.open) { K.open = true; K.seen = null; this.card(true); } const a = K.press || this.nodded(K, dt); if (a) this.answer(T, a); else if (T.lt > T.len + 5.5 || (P && Math.hypot(P.x - T.x, P.z - T.z) > REACH + 1.6)) this.answer(T, 'hmm'); } }
  answer(T, a) { this.card(false); const K = T.ask, d = T.d, own = K.own && (a === 'yes' ? d.yes : a === 'no' ? d.no : null), c = own ? T.cs[own[0]] : K.c, B = { yes: YES, no: NO, hmm: HMM }[a]; const P = this.g.player && this.g.player.head; this.speak(T, c, own ? says(own[1], c.id, this.me, this.g.name || this.me) : says(some(B[c.id]), c.id, this.me, this.g.name || this.me)); K.said = a; if (P && Math.abs(toward(c, P)) > 0.6) c.faceYaw = Math.atan2(P.x - c.rag.root.x, P.z - c.rag.root.z);
    this.ask(T, c, a === 'yes' ? some(['thumb', 'open']) : a === 'no' ? 'shrug' : 'nod', 0.15, null); T.cs.filter(o => o !== c).forEach((o, i) => this.ask(T, o, i ? 'nod' : 'laugh', Math.max(0.8, T.len - 1.8), c)); }
  // a nod or a shake of your head, in the headset: three swings of it, one way and the other, inside a second and a half (slower than that, you are only looking from one to the other)
  nodded(K, dt) {
    const p = this.g.player; if (!p || p.flatMode || !this.g.camera) return null; this.g.camera.getWorldQuaternion(_q); _f.set(0, 0, -1).applyQuaternion(_q); const S = K.seen || (K.seen = { t: 0, y: new Swings(0.1), p: new Swings(0.075), yaw: 0, y0: null }), a = Math.atan2(_f.x, _f.z); S.t += dt;
    if (S.y0 != null) S.yaw += Math.atan2(Math.sin(a - S.y0), Math.cos(a - S.y0)); S.y0 = a; const no = S.y.step(S.yaw, S.t), yes = S.p.step(Math.asin(clamp(_f.y, -1, 1)), S.t); return yes && !no ? 'yes' : no && !yes ? 'no' : null; }
  // yes or no, on a screen (Y and N on a keyboard)
  card(on) {
    const p = this.g.player; if (!on) { if (CARD) CARD.classList.remove('on'); return; } if (!p || !p.flatMode) { if (p && this.g.hud && !this.told) { this.told = true; this.g.hud.tip('chat', { title: 'They\'ve asked you', line: 'Nod, or shake your head' }, 3.5); } return; }
    if (!CARD) { CARD = document.createElement('div'); CARD.id = 'chat-ask'; CARD.innerHTML = '<style>' + LOOK + '</style><button data-a="yes">Yes<kbd>Y</kbd></button><button data-a="no">No<kbd>N</kbd></button>'; document.body.appendChild(CARD); CARD.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation(); this.press(b.dataset.a); }); if (!Chatting.keys) { Chatting.keys = true; window.addEventListener('keydown', (e) => { if (!CARD || !CARD.classList.contains('on') || e.repeat || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return; if (e.code === 'KeyY') Chatting.now.press('yes'); else if (e.code === 'KeyN') Chatting.now.press('no'); }); } }
    Chatting.now = this; CARD.classList.add('on'); }
  press(a) { const T = this.on.find(o => o.k === 'ask' && !o.ask.said); if (T) T.ask.press = a; else this.card(false); }
  answers() { if (CARD && CARD.classList.contains('on') && (!this.on.some(o => o.k === 'ask' && !o.ask.said) || (this.g.player && !this.g.player.flatMode))) this.card(false); }

  // ---- one of them's been picked up, knocked over, or called away ----
  cut(T, c) {
    const down = c.down || c.rag.mode !== 'anim' || ['ko', 'grabbed'].includes(c.state), up = c.state === 'grabbed' || c.rag.held || c.grabbedBy > 0, o = T.cs.filter(q => q !== c && !this.off(T, q)); this.stop(T, false, c); if (!down || !o.length) return; const P = this.g.player && this.g.player.head, near = P && Math.hypot(P.x - T.x, P.z - T.z) < 8, s = some(o); if (!near) return;
    const B = CUT[up ? 'up' : 'down'][s.id]; if (!B) return; for (const q of o) { q.active = q.active; if (P) { this.see(q, down && !up ? c.headPos(_h) : P, 2.5); q.faceYaw = Math.atan2(c.rag.root.x - q.rag.root.x, c.rag.root.z - q.rag.root.z); q.nextMove = 3.4; } }
    this.after = { c: s, line: some(B), t: this.t + 0.55, g: up ? 'why' : 'gasp' }; }
  // (called off: everybody back to what they were doing. done: it finished as it should)
  stop(T, done = false, but = null) {
    const i = this.on.indexOf(T); if (i < 0) return; this.on.splice(i, 1); if (T.k === 'ask') this.card(false); if (!this.on.length) this.next = this.t + (done ? rnd(16, 38) : rnd(7, 14)); else this.next = Math.max(this.next, this.t + rnd(12, 26));
    for (const c of T.cs) { if (c.talkIn !== T) continue; c.talkIn = null; if (c.habit && c.habit.d.chat) { if (c.rag.mode === 'anim' && !c.down) finish(c); else this.life.habits.stop(c); } if (c.lookPri === 4) { c.lookPri = 0; c.lookUntil = 0; } if (c.life && c.life.k === 'talk') { c.life = { k: 'none', until: 0 }; c.faceYaw = null; if (c.glide && c !== but && !c.down) c.glide = null; c.nextMove = done ? rnd(0.8, 3.5) : rnd(2, 4); c.habitT = rnd(5, 11); } } }
  // (the line that comes after, half a second on)
  tail() { const A = this.after; if (!A || this.t < A.t) return; this.after = null; const c = A.c; if (c.down || c.rag.mode !== 'anim' || c.talkIn) return; c.say(A.line, 4); if (!c.habit && c.state === 'idle' && !c.seated) this.life.habits.start(c, KIND(A.g), { say: 3 }); }
  // (the developer panel: the next one that can be done, here and now, in front of you)
  show(id = null, who = null) { const P = this.g.player && this.g.player.head, A = this.all().filter(d => !who || d.who.includes(who)); if (!A.length || !P) return 'nobody here to talk'; for (const T of this.on.slice()) this.stop(T); for (let n = 0; n < A.length; n++) { const d = id ? A.find(x => x.id === id) : A[this.showN = ((this.showN ?? -1) + 1) % A.length]; if (!d) return 'no such chat'; const cam = this.g.camera, f = _f.set(0, 0, -1).applyQuaternion(cam.getWorldQuaternion(_q)); f.y = 0; f.normalize(); if (this.start(d, true, { x: P.x + f.x * 2.2, z: P.z + f.z * 2.2, an: Math.atan2(f.x, f.z) + Math.PI / 2 })) return d.id + ': ' + d.who.join(', '); if (id) return 'no room for it here'; } return 'no room for it here'; }
}
const TAU3 = Math.PI * 2 / 3;
// how many times something's swung back the other way by more than `by`, lately
class Swings { constructor(by) { this.by = by; this.dir = 0; this.hi = this.lo = null; this.at = [-9, -9, -9]; }
  step(v, t) { if (this.hi == null) this.hi = this.lo = v; if (v > this.hi) this.hi = v; if (v < this.lo) this.lo = v; const hit = (d) => { this.dir = d; this.hi = this.lo = v; this.at.shift(); this.at.push(t); }; if (this.dir >= 0 && this.hi - v > this.by) hit(-1); else if (this.dir <= 0 && v - this.lo > this.by) hit(1); return t - this.at[0] < 1.5; } }
