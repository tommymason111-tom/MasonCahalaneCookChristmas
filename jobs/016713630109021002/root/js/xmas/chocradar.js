// THE CHOCOLATE RADAR: Nan, Michael and Paul know. Take the lid off a tub, or a bite out of a bar, anywhere in the house, and one of them calls out from
// wherever they are ("Is that a Twirl?"), comes and finds you, and holds a hand out. Give them one (GIVE, a tap on them, a sweet put in their hand in the
// headset; or just let them help themselves from a tub that's open) and off they go happy. Ignore them and they give up, nicely.
// One of them at a time, never the same one twice running, a good while between, and never anybody who's busy with something else.
// (Handing anybody a chocolate works too, whether they've asked or not. choctub.js calls all this: it's the tubs' own.)
import * as THREE from 'three';
import { zoneAt, aName } from './feednan.js';
import { fxBus } from '../audio.js';
import { HABITS } from './habits.js';

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), rnd = (a, b) => a + Math.random() * (b - a);
const SWEET = new Set(['minihero', 'qstreet', 'celebration', 'choc']), BAR = ['Crunchie', 'Twirl', 'Dairy Milk', 'Double Decker', 'Fudge', 'Creme Egg'];
// (a hand held out for one: the favours' own held-out hand, turned over so there's a palm to put it in)
const _ax = V(), _p = V(), _t = V(), _x = V(), _q = new THREE.Quaternion();
function palmUp(r, n, k) { const ax = r.handAxes && r.handAxes[n]; if (!ax || !ax.palm || k < 0.01) return; const q = r.pose[n]; _ax.copy(r.parts[n].def.dir).applyQuaternion(q).normalize(); _p.copy(ax.palm).applyQuaternion(q); _p.addScaledVector(_ax, -_p.dot(_ax)); _t.set(n.endsWith('L') ? -0.35 : 0.35, 0.93, 0); _t.addScaledVector(_ax, -_t.dot(_ax)); if (_p.lengthSq() > 1e-6 && _t.lengthSq() > 1e-6) q.premultiply(_q.setFromAxisAngle(_ax, Math.atan2(_x.crossVectors(_p, _t).dot(_ax), _p.dot(_t)) * k)); }
HABITS.chocask = { dur: 60, sit: true, keep: true, hand: true, pose(c, r, u, e, t, h) { HABITS.fv_offer.pose(c, r, u, e, t, h); palmUp(r, 'lArmR', e * (1 - h.left)); palmUp(r, 'lArmL', e * h.left); } };
const LAST = {}, pick = (key, L) => { let i, n = 0; do i = Math.floor(Math.random() * L.length); while (L.length > 1 && LAST[key] === L[i] && ++n < 9); return LAST[key] = L[i]; };      // (never the same one twice running)
// what they say: called out from where they are; stood there with a hand out; when they've had one; when they haven't; when it's an empty wrapper; and when you eat it in front of them
const SAY = {
  joan: {
    call: ['Is that a {bar} I can hear, darling?', 'Ooh! Was that the tub?', 'I heard a wrapper! Coming, sweetheart!', 'Is somebody having a chocolate? Without me?', 'Save me a {bar}, darling!', 'My ears are never wrong. That was a lid.'],
    mine: ["That's MY tin, darling! I'd know that pop anywhere.", 'Is that my tin? Wait for me!'], drop: ['Ooh, the chocolates! Mind you don\'t tread on them!'],
    ask: ["You wouldn't have one going spare, would you, darling?", 'Just a little one. Go on, sweetheart.', "I shouldn't, really. But I will, if you're offering.", 'Is there a {bar} in there? No rush. Well, a bit of a rush.'],
    ta: ['Ooh, you ARE good to me.', "That's my favourite! They're all my favourite.", "Lovely. That'll keep me going till dinner.", "You're an angel, darling. Don't tell Lisa.", 'Mmm! Merry Christmas, sweetheart.'],
    none: ['Never mind, darling. You enjoy it.', "Not to worry, sweetheart. I've got one in my cardigan.", "That's all right, love. I'll wait."],
    empty: ["Oh! There's nothing in it. Never mind, it's a pretty wrapper."], seen: ["That looked lovely, darling. Is there another one?"],
  },
  michael: {
    call: ['Oi oi! Is that a {bar}?', 'I heard that wrapper!', "Somebody's opened the chocolates without me!", "Don't start without me!", 'That was a lid! Nobody move!', 'Chocolate! First class! On my way!'],
    drop: ['Did somebody drop the chocolates? Five second rule! I\'m coming!'],
    ask: ['Special delivery for Michael?', 'One for me. And one for my other hand.', "I'll sign for it.", "I'm only checking they're all right. Somebody has to.", 'Got a {bar}? I\'ll swap you for a sprout.'],
    ta: ['Get in! You never saw me.', "First class, that is.", 'Signed, sealed, eaten.', "Cheers! I was never here.", "Lovely stuff. I'll be back round second post."],
    none: ['Return to sender, is it? Charming.', "Fair enough. I know where they live now.", "Right. I'll remember this at Easter."],
    empty: ["That's an empty wrapper! You've done me like a kipper!"], seen: ['You ate it! Right in front of me! Cold, that is.'], lisa: ["Quick, before Lisa sees!", "Lisa says I've had enough. Lisa can't count."],
  },
  paul: {
    call: ['Is that a {bar}? What did that cost?', 'Hang on. Who\'s opened the good tub?', "I heard that! I chipped in for them!", "That's about 8p a sweet, that! I'm having mine!", "Whoever's in that tub, I'm owed eleven!", "Were they on offer? I'm coming to look."],
    drop: ["That's 8p! And 8p! And another 8p! All over the floor!"],
    ask: ['Four pound fifty, that tub. I want my money\'s worth.', "I've worked it out. I'm eleven chocolates down on last year.", 'The tubs get smaller every year, you know. I need to inspect one.', "I'm not greedy. I just want my share.", 'Go on. It\'s free if somebody else opened it.'],
    ta: ["That's 8p I've got back.", 'Tastes better when it\'s free.', "Right. That's me in profit.", 'Lovely. I\'ll have the rest in the January sales.', "See? Why buy your own?"],
    none: ["Daylight robbery, that is.", "Suit yourself. They'll be half price Boxing Day.", 'Eight pence. That\'s all I asked for. Eight pence.'],
    empty: ["That's just the wrapper! I want a refund!"], seen: ['That was 8p of enjoyment, that. And you had it.'],
  },
};
const THANKS = { karen: ["Ooh, thank you. I'll put the wrapper in the bin.", 'Lovely. Mind the carpet.'], lisa: ['Go on then, just the one. Hide them from Michael.', "Ta, love. I've been on my feet all day."], tommy: ['Cheers! Nice one.', 'Get in.'], charli: ['Aww, thank you!', 'Ooh, yes please.'], sophie: ['Aww, thanks! You star.', "Don't mind if I do."], jimmy: ['Cheers! That\'ll fill one leg.', 'Legend. Thanks.'] };

export class Radar {
  constructor(tubs) { this.T = tubs; this.g = tubs.g; this.p = tubs.p; this.c = null; this.phase = ''; this.t = 0; this.cool = 6; this.n = 0; this.last = null; this.palm = V(); this.scan = 0; }
  get mode() { return this.g.modeNow ? this.g.modeNow() : null; }
  get hangry() { return this.g.modeId === 'hangry'; }
  off() { const g = this.g; return g.modeId === 'fling' || !!(g.dream && g.dream.on) || !!this.p.drive || g.G.over; }
  // somebody who could come: stood about or sat down, nothing on, not halfway through a hug or anything else. (Nan's Hangry: not while anybody's got you doing them a favour. Chocolate's worth leaving a chat for (chatting.js), but not one where it's you they've asked)
  can(c) { const L = this.g.life, m = this.mode, k = c.life ? c.life.k : 'none'; return !!(L && c.rag.mesh && !c.down && c.rag.mode === 'anim' && !c.glide && (c.state === 'idle' || c.state === 'walk') && ['none', 'start', 'wander', 'chat', 'talk', 'sit', 'follow', undefined].includes(k) && !(c.talkIn && c.talkIn.k === 'ask') && !c.birdPair && !(m && m.dz && !m.dz.ended) && !(this.hangry && c.id === 'joan') && c.active !== false); }

  // choctub.js: something's been opened, taken, eaten or spilt
  heard(what, it) {
    if (this.off()) return;
    if (this.c) { if (what === 'eat' && this.phase === 'ask' && !this.seen && this.dist(this.c) < 2.6) { this.seen = true; this.say(this.c, 'seen'); } return; }
    if (this.cool > 0) return; if (this.g.life && !this.g.life.allowed(this.p.head.x, this.p.head.z)) return;      // (out the front, where none of them go: nobody gets up for nothing)
    const odds = what === 'open' ? (this.n ? 0.8 : 1) : what === 'spill' ? 0.9 : what === 'eat' ? (it.type === 'choc' ? 0.7 : 0.4) : 0.1; if (Math.random() > odds * (this.hangry ? 0.4 : 1)) { this.cool = 8; return; }
    if (this.hangry && what !== 'open' && what !== 'spill') return;      // (Nan's Hangry: they'll have one out of an open tub, never what's in your hand)
    const L = ['joan', 'michael', 'paul'].map(id => this.g.who(id)).filter(c => c && this.can(c) && this.dist(c) < 26), M = L.length > 1 ? L.filter(c => c !== this.last) : L; if (!M.length) { this.cool = 12; return; }
    const far = (c) => 1 + Math.min(1.5, this.dist(c) / 6) + (c.id === 'joan' && it.type === 'nantub' ? 1.5 : 0); let tot = 0; for (const c of M) tot += far(c); let x = Math.random() * tot, c = M[0]; for (const q of M) if ((x -= far(q)) <= 0) { c = q; break; }
    this.c = c; this.last = c; this.n++; this.phase = 'perk'; this.t = -rnd(0.35, 0.9); this.said = false; this.what = what; this.tubT = 0; this.seen = false; this.tries = 0; this.from = { x: c.rag.root.x, z: c.rag.root.z, sat: c.seated };
    this.bar = it.type === 'minihero' ? BAR[it.variant % 6] : null; this.key = c.id === 'joan' && it.type === 'nantub' ? 'mine' : what === 'spill' ? 'drop' : 'call';
  }
  say(c, key, pri = 4) { const L = SAY[c.id]; if (!L || !L[key]) return; const near = c.id === 'michael' && key === 'ask' && !this.close('lisa', c, 4) && Math.random() < 0.35 ? L.lisa : L[key]; c.say(pick(c.id + key, near).replace('{bar}', this.bar || pick('bar', BAR)), pri); }
  close(id, c, d) { const o = this.g.who(id); return !!o && Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z) < d; }
  dist(c) { const r = c.rag.root, h = this.p.head; return Math.hypot(r.x - h.x, r.z - h.z); }

  // ---- giving
  // a sweet in your hand (not in Nan's Hangry, if it's the very thing Nan's after)
  mine(it) { return !!(it && !it.dead && SWEET.has(it.type) && !it.stick && !(this.hangry && this.mode && it.type === this.mode.want)); }
  lookedAt(c) { const cam = this.p.camera; cam.getWorldPosition(_a); cam.getWorldDirection(_b); c.headPos(_c); _c.y -= 0.25; _c.sub(_a); return _c.length() < 2.6 && _c.normalize().dot(_b) > 0.8; }
  // (the EAT button's GIVE while they're stood there asking and you're looking at them)
  word(held) { return this.phase === 'ask' && this.p.flatMode && this.mine(held) && this.lookedAt(this.c) ? 'GIVE' : ''; }
  act(held) { if (!this.word(held)) return false; this.give(this.c, held); return true; }
  // a tap on somebody with a sweet in your hand: it's for them
  tap(ray, held) {
    if (!this.mine(held) || this.off()) return false; let best = null, bd = 3; for (const c of this.g.cast) { if (this.hangry && c.id === 'joan') continue; if (!c.rag.mesh || c.down) continue; for (const p of c.rag.list) { const b = p.body.position; _b.set(b.x, b.y, b.z); const al = _a.subVectors(_b, ray.origin).dot(ray.direction); if (al > 0 && al < bd && ray.distanceSqToPoint(_b) < (p.radius + 0.05) ** 2) { bd = al; best = c; } } }
    if (!best || (this.dist(best) > 2.3 && best !== this.c)) return false; return this.give(best, held); }
  // they take it off you, have a bite and say something
  give(c, it) {
    const g = this.g; if (c !== this.c && (c.down || c.rag.mode !== 'anim' || c.state !== 'idle' || c.glide)) return false; const m = this.mode; if (m && m.dz && m.dz.busy(c)) return false;
    const type = it.type, p = this.p; if (p.flatHolder && p.flatHolder.held === it) p.flatHolder.held = null; for (const h of p.hands) if (h.held === it) { h.held = null; h.pulse && h.pulse(0.5, 45); } it.heldBy = null; g.items.remove(it); this.has(c, type); return true;
  }
  has(c, type, empty = false) {
    const g = this.g, H = g.life && g.life.habits, L = SAY[c.id]; g.sfx(empty ? 'pop' : 'chomp', c.headPos(_a), 0.7); if (H && !empty) { if (c.habit) H.stop(c); H.start(c, 'nibble', { food: type }); }
    if (!empty) { g.words.show(pick('yum', ['MMM!', 'YUM!', 'LOVELY!', 'NOM!']), _a.clone().add({ x: 0, y: 0.3, z: 0 }), '#ffd400', 0.12, 1.1, 'yum' + c.id); }
    if (c === this.c) { this.phase = 'ta'; this.t = 0; this.say(c, empty ? 'empty' : 'ta'); } else if (L) c.say(pick(c.id + 'ta', L.ta), 4); else c.say(pick(c.id + 'ta', THANKS[c.id] || ['Ooh, thank you!']), 4);
  }
  // (thrown to whoever's asking: caught. main.js asks before anybody's hit with anything)
  caught(c, it) { if (c !== this.c || this.phase !== 'ask' || !this.mine(it)) return false; this.g.sfx('ding', it.pos, 0.6); this.g.items.remove(it); this.has(c, it.type); return true; }
  // Nan's Hangry: not what she asked for, but it's chocolate. The first in a while takes the edge off; after that she's saving them (feednan.js asks). True: dealt with
  nanHas(it, M) {
    if (!SWEET.has(it.type)) return false; const j = M.joan, ok = !(M.age - (this.nanAt ?? -99) < 22); M.letGo(it); for (const h of this.p.hands) if (h.held === it) h.held = null; this.g.items.remove(it);
    if (ok) { this.nanAt = M.age; M.hunger.v = Math.max(0, M.hunger.v - 0.06); M.nan.react('nibble', { food: it.type }); this.g.sfx('chomp', j.headPos(_a), 0.9); this.g.words.show('OOH, GO ON THEN!', _a.clone().add({ x: 0, y: 0.35, z: 0 }), '#ffffff', 0.15, 1.3); j.say(pick('nanh', ["Ooh, go on then. I'm still after {w}, mind.", "Lovely, darling. That's my starter. Now, {w}?"]).replace('{w}', M.want ? aName(M.want) : 'the other thing'), 5); }
    else j.say(pick('nanp', ["I'll pop that in my cardigan for later, darling.", "One for my pocket! Thank you, sweetheart."]), 5);
    return true;
  }

  // ---- coming to find you
  // a clear bit of floor about a metre off you: in front if there is any, not through a wall, not on top of anybody
  spot(c) {
    const g = this.g, nav = g.room.nav, h = this.p.head, f = this.p.fwd; if (!nav || (g.life && !g.life.allowed(h.x, h.z))) return null; let best = null, bs = -1e9; const r = c.rag.root, q = new THREE.Vector2();
    const n = Math.ceil(1.35 / nav.cell), ci = Math.floor((h.x - nav.x0) / nav.cell), cj = Math.floor((h.z - nav.z0) / nav.cell);
    for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) { if (i < 0 || j < 0 || i >= nav.nx || j >= nav.nz) continue; const k = j * nav.nx + i; if (!nav.free[k]) continue; nav.center(k, q); const dx = q.x - h.x, dz = q.y - h.z, d = Math.hypot(dx, dz); if (d < 0.8 || d > 1.35) continue;
      const s = (dx * f.x + dz * f.z) / d * 1.1 - Math.abs(d - 0.95) - Math.hypot(q.x - r.x, q.y - r.z) * 0.08; if (s <= bs) continue; if (!g.life.allowed(q.x, q.y) || g.cast.some(o => o !== c && Math.hypot(o.rag.root.x - q.x, o.rag.root.z - q.y) < 0.55)) continue;
      _a.set(q.x, h.y - 0.45, q.y); if (!this.p.canGrabNow(h, _a)) continue; bs = s; best = { x: q.x, z: q.y }; }
    return best;
  }
  go(c, s) { this.to = s; this.at = { x: this.p.head.x, z: this.p.head.z }; c.life = { k: 'radar', until: 0 }; c.faceYaw = null; c.goTo(s.x, s.z, c.id === 'michael' ? 0.95 : 1.15); }
  // all done with: they're their own person again
  end(quiet = false) { const c = this.c; this.c = null; this.phase = ''; this.cool = rnd(50, 85); if (!c) return; const H = this.g.life.habits; if (c.habit && c.habit.kind === 'chocask') H.stop(c); if (c.life && c.life.k === 'radar') { if (!c.seated) c.faceYaw = null; c.life = { k: 'none', until: 0 }; c.trip = null; c.nextMove = quiet ? rnd(1, 3) : rnd(0.6, 1.6); } }
  // an open tub with something in it, in your hands or stood by the two of you
  tubBy(c) { for (const T of this.T.open) if (!T.stuck && (T.n > 0 || T.wr) && (T.it.heldBy || T.it.resting) && Math.hypot(T.it.pos.x - c.rag.root.x, T.it.pos.z - c.rag.root.z) < 1.5) return T; return null; }

  update(dt) {
    const c = this.c, g = this.g, p = this.p;
    // a chocolate held up to anybody in the headset is for them
    if (!p.flatMode && (this.scan -= dt) < 0) { this.scan = 0.1; let any = false; for (const h of p.hands) { if (!h.tracked || !this.mine(h.held) || this.off()) continue; for (const q of g.cast) { if ((this.hangry && q.id === 'joan') || !q.rag.mesh || q.down) continue; const d = q.headPos(_a).distanceTo(h.held.pos), asks = q === c && this.phase === 'ask', hand = asks && this.hand(q, _b).distanceTo(h.held.pos) < 0.24; if (d < 0.24 || hand) { any = true; if ((this.upT = (this.upT || 0) + 0.1) > (hand ? 0.05 : 0.35)) { this.upT = 0; this.give(q, h.held); } break; } } } if (!any) this.upT = 0; }
    if (!c) { this.cool -= dt; return; } this.t += dt; if (this.t < 0) return;
    if (this.off() || c.down || c.rag.mode !== 'anim' || (this.phase !== 'perk' && (!c.life || c.life.k !== 'radar')) || (this.mode && this.mode.dz && this.mode.dz.busy(c))) { this.end(true); return; }
    c.habitT = 99; if (this.phase !== 'perk') { c.nextMove = 30; if (c.stickT < 6) c.stickT = 6; }
    if (this.phase === 'perk') {
      if (!this.said) { this.said = true; this.say(c, this.key); ping(); const d = this.dist(c), z = zoneAt(g.room, c.rag.root.x, c.rag.root.z), me = zoneAt(g.room, p.head.x, p.head.z); if (d > 5 || z !== me) g.hud.toast(`🍫📡 ${c.id === 'joan' ? 'Nan' : c.name} heard that from ${Math.max(2, Math.round(d))} metres away`, 3.2); if (c.habit) g.life.habits.stop(c); }
      if (!c.seated) this.look(c); if (this.t < 1.5) return; if (c.seated && g.life) { g.life.release(c); c.life = { k: 'radar', until: 0 }; this.phase = 'up'; this.t = 0; return; } g.life.release(c); this.phase = 'up'; c.life = { k: 'radar', until: 0 }; this.t = 0; }
    else if (this.phase === 'up') { if (c.glide || c.seated) { if (this.t > 6) this.end(true); return; } const s = this.spot(c); if (!s) { if (this.t > 5) this.end(true); return; } this.go(c, s); this.phase = 'come'; this.t = 0; }
    else if (this.phase === 'come') { const h = p.head, d = this.dist(c), moved = Math.hypot(h.x - this.at.x, h.z - this.at.z);
      if (d < 1.55 && (c.state === 'idle' || Math.hypot(c.rag.root.x - this.to.x, c.rag.root.z - this.to.z) < 0.25) && this.sees(c)) { this.phase = 'ask'; this.t = 0; this.asked = false; this.tubT = 0; return; }
      if (this.t > 34) { this.say(c, 'none', 3); this.end(); return; } if (((moved > 1.3 && this.t - (this.reT || 0) > 1.2) || (c.state === 'idle' && this.t - (this.reT || 0) > 1)) && !c.glide) { this.reT = this.t; if (++this.tries > 14) { this.end(true); return; } const s = this.spot(c); if (s) this.go(c, s); } }
    else if (this.phase === 'ask') { const H = g.life.habits; if (c.state === 'walk') return; c.faceYaw = Math.atan2(p.head.x - c.rag.root.x, p.head.z - c.rag.root.z); this.look(c); if (!c.habit || c.habit.kind !== 'chocask') H.start(c, 'chocask', {}); if (!this.asked && this.t > 0.3) { this.asked = true; this.say(c, 'ask'); if (p.flatMode && !this.hint) { this.hint = 1; g.touch && g.touch.hint('Give them one: hold a chocolate and tap them'); } }
      // (a tub open by them: they'll help themselves)
      const T = this.tubBy(c); this.tubT = T ? this.tubT + dt : 0; if (this.tubT > 2.6) { const w = T.n < 1 || (T.wr > 0 && Math.random() < 0.35); if (w) { T.wr--; } else { T.n--; this.T.fill(T); } this.T.rustle(1); g.sfx('pickup', T.it.pos, 0.5); if (T.it.heldBy && T.it.heldBy.pulse) T.it.heldBy.pulse(0.4, 40); this.has(c, T.D.gives, w); return; }
      if (this.dist(c) > 3.2) { this.phase = 'come'; this.reT = -9; H.stop(c); if (++this.tries > 5) { this.say(c, 'none', 3); this.end(); } return; }
      if (this.t > 15) { this.say(c, 'none', 3); this.end(); } }
    else if (this.phase === 'ta') { if (this.t < 0.6) this.look(c); if (this.t > 5.2 && !c.habit) { const f = this.from; this.end(); if (Math.hypot(f.x - c.rag.root.x, f.z - c.rag.root.z) > 2 && Math.random() < 0.7) { c.life = { k: 'wander', x: f.x, z: f.z }; c.goTo(f.x, f.z, 0.9); c.nextMove = rnd(12, 20); } } }
  }
  sees(c) { _a.copy(c.headPos(_a)); _a.y -= 0.3; return this.p.canGrabNow(this.p.head, _a) || this.dist(c) < 0.9; }
  hand(c, out) { return c.rag.grip(c.habit && c.habit.left > 0.5 ? 'lArmL' : 'lArmR', out); }
  look(c) { c.lookAt = (this.lk || (this.lk = V())).copy(this.p.head); c.lookUntil = this.g.life.t + 0.6; c.lookPri = 3; }
}
// the radar: two soft blips, the second further off
function ping() { const B = fxBus(); if (!B) return; const { ctx, out } = B; for (const [d, v] of [[0, 0.16], [0.42, 0.06]]) { const t = ctx.currentTime + 0.01 + d, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1480, t); o.frequency.exponentialRampToValueAtTime(1390, t + 0.5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0006, t + 0.7); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.75); } }
