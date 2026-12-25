import re
p='js/xmas/extras/wood_folk.js'; t=open(p).read()
def r(a,b,n=1):
    global t; assert t.count(a)==n,(a[:70],t.count(a)); t=t.replace(a,b)
r("import { babble, sfx } from '../../audio.js';","import { babble, sfx } from '../../audio.js';\nimport { WoodSounds, crunch } from './wood_sounds.js';\nimport { Snowballs, SAY, TAPS } from './wood_play.js';")
r("""// They walk (every""","""// What happens the first time (about a minute, and there's always something to do): the lamp's frozen, and yours are the only warm hands; it's no sooner lit than she's there, wanting to know who
// did that; SNOWBALLS; then a roar out of the trees, and she's off. He'd like a stroke, and that's the end of the winter. Every bit goes on by itself if you'd rather only watch.
//
// They walk (every""")
r("//   const F = new Folks(wood, { name, xr: () => in the headset, small })     await F.build()     F.arrive(first) you're here     F.update(dt, head, fwd)     F.touch(who)     F.leave()",
  "//   const F = new Folks(wood, { name, small, ask(what) say what's wanted: 'lamp' 'snow' 'lion', buzz(k, ms) })   await F.build()   F.arrive() you're here   F.update(dt, head, fwd)   F.touch(who)   F.toss(from, which way) a snowball   F.feel(at) your hand's there   F.leave()")
r("step(x, z) { _u.set(x + this.W.at.x, this.dy, z + this.W.at.z); sfx('sd_step', _u, 0.16 + 0.1 * this.K.r); snd('brush', _u, 0.10); }","step(x, z) { _u.set(x + this.W.at.x, this.dy, z + this.W.at.z); crunch(_u, 0.20 + 0.16 * this.K.r, 4); }")
# the mouth goes with the recording
r("say = this.talkT > 0 ? max(0,","say = this.mouthing ? (this.mouthing[(this.mouthT += dt) * 30 | 0] || (this.mouthT * 30 >= this.mouthing.length ? (this.mouthing = null, 0) : 0)) * 1.35 : this.talkT > 0 ? max(0,")
r("this.act = null; this.talkT = this.jaw = 0;","this.act = null; this.talkT = this.jaw = 0; this.mouthing = null;")
# the queen, hit
r("shoo = this.k_('drive', 0.1, 0.3), br = sin(t * 1.5)","shoo = max(this.k_('drive', 0.1, 0.3), this.k_('hit', 0.1, 0.5) * 0.6), hit = this.k_('hit', 0.08, 0.5), br = sin(t * 1.5)")
r("B.head.rotation.x = -0.07 + 0.05 * pt; B.head.rotation.z = 0.06 * sin(t * 0.55);","B.head.rotation.x = -0.07 + 0.05 * pt - 0.22 * hit; B.head.rotation.z = 0.06 * sin(t * 0.55) + hit * 0.20 * sin(t * 31); this.shutK = hit * 0.9;")
r("come() { this.way = this.in; this.s = 1;","come(from = 1) { this.way = this.in; this.s = from;")
# the bubble: as long as the recording lasts
r("  say(who, text) {\n","  say(who, text, secs = 0) { if (this.who && this.who !== who) { this.who.talkT = 0; this.who.mouthing = null; }\n")
r("this.t = 1.7 + text.length * 0.058; this.who = who; this.wait = true; who.talkT = min(this.t - 0.7, 0.5 + words * 0.27);","this.t = secs ? secs + 0.35 : 1.4 + text.length * 0.050; this.who = who; this.wait = true; who.talkT = secs || min(this.t - 0.7, 0.5 + words * 0.27);")
r("who.mouth(_u).add(this.W.at); babble(_u, clamp(Math.round(words * 1.35), 3, 22), who.pitch); return this.t;","if (!secs) { who.mouth(_u).add(this.W.at); babble(_u, clamp(Math.round(words * 1.35), 3, 22), who.pitch); } return secs ? secs + 0.10 : this.t;")
r("stop() { this.t = 0; this.who = null;","stop() { this.t = 0; if (this.who) { this.who.talkT = 0; this.who.mouthing = null; } this.who = null;")
# what they say when tapped has moved to wood_play.js
i=t.index("const TAPS = {"); j=t.index("export class Folks {"); t=t[:i]+"const WHO = { f: 'faun', b: 'bert', m: 'bramble', q: 'queen', l: 'lion' }, HOLD = 11.5;      // (HOLD: how far back between the trees he waits, metres short of the clearing)\n"+t[j:]
r("this.head = new V3(); this.fx = 0;","this.snd = new WoodSounds(); this.glim = { eyeAt: new V3(LAMP[0], ground(...LAMP) + 2.6, LAMP[1]) }; this.head = new V3(); this.fx = 0;")
r("this.bub = new Bubble(W, this.o.small);","this.bub = new Bubble(W, this.o.small); this.balls = new Snowballs(W);")
r("  leave() { this.bub.stop();","  leave() { this.bub.stop(); this.snd.close(); this.balls.clear(); this.duel = this.want = null; this.due = null; this.W.gutter = 0;")
r("  arrive() { this.leave(); this.t = 0;","  arrive() { this.leave(); this.snd.open(this.done); this.t = 0; this.got = false; this.ouch = this.nextBall = 0; this.ow = 0; this.hold = true; this.dawnV = 0.25; this.W.freeze(!this.done); this.due = [];")
i=t.index("  say(who, text, act, secs)"); j=t.index("  // the light round the lion, and the winter giving way"); t=t[:i]+"""  // somebody says one of the lines in wood_play.js (words: what's in the bubble, if that's not quite the same). Gives how long it takes
  line(id, act, secs, words) { const who = this[WHO[id[0]]]; if (act) who.do(act, secs || (act === 'bow' ? 1.8 : act === 'slap' ? 0.9 : 1.4)); return this.bub.say(who, words || SAY[id], this.snd.say(id, who.mouth(_u).add(this.W.at), who)); }
  // a noise in the wood (its metres), or the game's own instead if it isn't here
  fx(n, x, y, z, vol, rate, or, k) { _u.set(x + this.W.at.x, y, z + this.W.at.z); if (!this.snd.fx(n, _u, vol, rate) && or) sfx(or, _u, k || 0.5); }
  later(secs, fn) { this.due.push([this.t + secs, fn]); }
"""+t[j:]
i=t.index("  // ---- what happens the first time."); j=t.index("  idle() { this.rest = true; }"); t=t[:i]+r"""  // ---- what happens the first time. (It waits at each yield: so many seconds, or till something's so)
  *tale() {
    const { faun, bert, bramble, queen, lion, sled, snd: S, W } = this, me = this.o.name, up = me.toUpperCase(), three = [faun, bert, bramble], talk = (...a) => this.line(...a), quiet = () => this.bub.t < 0.27, by = (c, d) => hypot(c.x - this.head.x, c.z - this.head.z) < d; let T;
    // THE LAMP'S FROZEN. (He's right there, and he wasn't expecting anybody)
    faun.put(1.15, -1.9, -0.5); faun.face = this.you; S.soon('f1', 'bleat', 'wood'); yield 0.65; T = this.t; yield () => S.has('f1') || !S.on || this.t > T + 1.2;
    this.fx('bleat', faun.x, 2.4, faun.z, 0.8, 1, 'boing', 0.3); talk('f1', 'jump', 1.0); S.soon('f2', 'lampon', 'ice'); yield 1.15; this.come(faun, 0.30, 2.2, 2.0); yield quiet;
    faun.look = this.glim; talk('f2', 'call', 2.6); this.want = 'lamp'; T = this.t; yield 1.4; if (!this.got) this.ask('lamp'); yield () => this.got || this.t > T + 8.5;
    if (!this.got) { talk('f3', 'call', 2); yield () => this.got || this.t > T + 14; } if (!this.got) { faun.go(LAMP[0] - 0.62, LAMP[1] + 0.62, 2.2, { x: LAMP[0], z: LAMP[1] }); T = this.t; yield () => this.got || faun.still || this.t > T + 3.5; if (!this.got) { talk('f4'); T = this.t; yield () => this.got || this.t > T + 1.9; } }
    // LIT. And out they all come
    this.light(); S.soon('f14', 'm1', 'b1'); faun.look = null; yield 0.45; talk('f14', 'jump', 1.0); const a = LODGE[2], bx = LODGE[0] + sin(a) * 1.35, bz = LODGE[1] + cos(a) * 1.35; bramble.put(bx, bz, a); sfx('hatch', _u.set(bx + W.at.x, 1.4, bz + W.at.z), 0.8); this.come(bramble, -0.62, 2.4, 2.4); this.come(faun, 0.48, 2.2, 1.4); yield 0.8; bert.put(bx, bz, a); this.come(bert, -0.16, 2.6, 2.5); yield quiet;
    talk('m1', 'wave'); S.soon('b1', 'f5', 'sledge'); yield quiet; sled.come(13); this.gust = 0.7; talk('b1'); this.later(1.25, () => bert.do('slap', 0.9)); yield 1.6; for (const c of three) c.eyeOn = queen; yield quiet;
    // HER
    this.fx('sledge', sled.x, 2, sled.z, 1.5); S.soon('q1', 'q2', 'q3', 'blizzard'); for (const c of three) c.look = queen; talk('f5'); this.gust = 1; yield 1.2; this.come(faun, 0.95, 2.3, 1.4); this.come(bert, -0.45, 2.3, 1.4); this.come(bramble, -0.95, 2.4, 1.4); yield () => sled.here; yield quiet;
    lion.put(0, 0, 0); this.lionAt = 3; this.glowTo = 0.32; queen.eyeOn = this.glim.eyeAt; yield talk('q1', 'point', 2.4); queen.eyeOn = this.head; yield talk('q2', 'point', 2.8); talk('q3', 'drive', 4.2); S.soon('f6', 'splat', 'q4', 'q5', 'roar'); yield 0.9; this.gust = 2.1; W.gutter = 1; this.fx('blizzard', this.head.x + 2, 3, this.head.z - 2, 1.5, 1, 'gust', 0.8); this.later(2.2, () => this.fx('blizzard', this.head.x - 2, 3, this.head.z - 1, 1.1, 0.86)); yield quiet;
    // SNOWBALLS!
    this.fight(); talk('f6', 'jump', 1.0); yield () => this.won(); this.duel = null; if (this.t < this.ouch) yield quiet; talk('b3', 'wave'); S.soon('roar', 'q7', 'snowfall', 'flee'); yield 1.25;
    // AND HIM
    this.roar(); yield 2.3; talk('q7', 'drive', 5.2); S.soon('l1', 'l2', 'snort'); this.come(bert, -0.95, 2.4, 1.6); this.come(bramble, -0.62, 2.7, 1.6); this.come(faun, 0.70, 2.4, 1.4); yield 3.3; sled.leave(); this.fx('flee', sled.x - 1, 2, sled.z - 1.5, 1.8); this.gust = 0; this.dawnTo = 0.35; yield () => !sled.G.visible || sled.s > sled.from + 9.5; this.hold = false; yield () => this.lionAt === null; yield () => lion.still || by(lion, 3.6);
    for (const c of three) { c.do('bow', 2.4); c.face = lion; } lion.eyeOn = this.head; talk('l1', 'bow', 2.6, `Good evening, ${me}. Don't mind her. Nobody sent her a card.`); S.soon('l2', 'rumble', 'bloom', 'l4'); yield quiet;
    this.got = false; this.want = 'lion'; talk('l2'); T = this.t; yield 1.6; if (!this.got) this.ask('lion'); yield () => this.got || this.t > T + 9; if (!this.got) { talk('l3'); if (!this.o.narrow) this.come(lion, 0, 2.2, 0.8); yield () => this.got || this.t > T + 14.5; } this.want = null;
    // THE THAW
    lion.do('love', 5); this.fx('rumble', lion.x, 1.8, lion.z, 1.6); if (this.o.buzz) this.o.buzz(0.4, 500); if (this.bub.who === lion && this.bub.t > 1) { this.bub.stop(); S.hush(); } yield 0.7; this.bloom(); S.soon('l4', 'm3', 'f7'); for (const c of three) c.face = this.you; yield 1.0; faun.do('jump', 1); yield 0.6; for (const c of [bert, bramble]) c.do('wave', 1.6); yield talk('l4');
    yield talk('m3', 'wave'); this.done = true; this.rest = true; if (this.o.merry) this.o.merry(); snd('windchime', null, 0.5); S.soon('b7'); yield talk('f7', 'jump', 1.0, `Merry Christmas, ${up}! Come back soon!`); yield 0.5; yield talk('b7'); this.idle();
  }
  // and any time after: they're all still there, the lamp's still lit, and she's still not happy about it
  *again() {
    const { faun, bert, bramble, queen, lion, sled, snd: S } = this, up = this.o.name.toUpperCase(), talk = (...a) => this.line(...a), quiet = () => this.bub.t < 0.27; let T; this.rest = true; this.hold = false; faun.put(2.0, -1.4, 0); faun.face = this.you; faun.side = 0.62; faun.dist = 2.3; bert.put(-2.6, -2.0, 0.8); bert.face = this.you; bert.side = -0.95; bert.dist = 2.4; bramble.put(-1.6, -2.8, 0.6); bramble.face = this.you; bramble.side = -0.55; bramble.dist = 2.7; lion.put(-0.4, -5.6, 0); this.glow = this.glowTo = 1; this.dawn = this.dawnTo = 0.6; S.soon('f8', 'wood');
    yield 0.6; T = this.t; yield () => S.has('f8') || !S.on || this.t > T + 1.2; this.come(lion, 0, 2.9, 1.3); talk('f8', 'jump', 1.0, `${up}! You came BACK! I knew it!`); S.soon('l6', 'bloom'); yield quiet; T = this.t; yield () => lion.still || this.t > T + 4; lion.eyeOn = this.head; talk('l6', 'bow', 3); yield 0.8; this.bloom(); yield quiet; yield 11; T = this.t; yield () => quiet() || this.t > T + 6;
    sled.come(13); this.fx('sledge', 14, 2, -8, 2.2); this.gust = 1; S.soon('b2', 'q8', 'splat', 'q4', 'q5'); yield 0.8; for (const c of [faun, bert, bramble]) c.look = queen; talk('b2'); yield () => sled.here; queen.eyeOn = this.head; S.soon('q6', 'roar', 'q7', 'flee'); talk('q8', 'point', 2.2); yield quiet; this.gust = 1.8; this.fight(); yield () => this.won(); this.duel = null; if (this.t < this.ouch) yield quiet; this.roar(); yield 1.9; talk('q7', 'drive', 5.2); yield 3.3; sled.leave(); this.fx('flee', sled.x - 1, 2, sled.z - 1.5, 1.8); this.gust = 0; yield 8; this.idle();
  }
  // what's wanted of you, up on a card
  ask(what) { if (this.o.ask) this.o.ask(what); }
  // the lamp: you've only to come near it, or tap it
  warmed() { if (this.W.litTo || this.done) return false; this.got = true; if (this.want !== 'lamp') this.light(); return true; }
  light() { if (this.W.litTo) return; this.W.thaw(); this.got = true; this.want = null; const y = this.glim.eyeAt.y; this.fx('lampon', LAMP[0], y, LAMP[1], 2.4, 1, 'powerup', 0.4); this.fx('ice', LAMP[0], y, LAMP[1], 1.6, 1.15, 'hit_glass', 0.5); snd('windchime', _u, 0.9); if (this.o.buzz) this.o.buzz(0.7, 160); this.later(1.1, () => { this.robin.put(LAMP[0] + 0.02, ground(...LAMP) + 3.27, LAMP[1]); this.robin.next = 0.1; }); }
  // SNOWBALLS: you, and the three of them (it's over when you've got her three times, or before long whatever happens)
  fight() { this.duel = { hits: 0, yours: 0, t: 0, next: 0.7, n: 0 }; this.ask('snow'); }
  won() { const D = this.duel; return !D || (D.hits >= 3 && D.t > 3.6) || D.t > 9.5; }
  // where on somebody a snowball's going
  mark(c, out) { const K = c.K, s = c.size, f = c.legs.length > 2 ? 0.6 : 0.6, h = c === this.queen ? 0.90 : c.legs.length > 2 ? 0.92 : 0.86; return out.set(c.x + sin(c.yaw) * K.eye[1] * f * s, c.dy + (c.lift || 0) + K.eye[0] * h * s, c.z + cos(c.yaw) * K.eye[1] * f * s); }
  // one of yours. She's hard to miss (anywhere near will do); anybody else you've to aim at; else it goes where it goes
  toss(o, d) {
    if (this.t < this.nextBall || !this.play && !this.rest) return false; this.nextBall = this.t + 0.26; let who = null, best = 9; for (const c of this.list) { if (!c.G.visible || (c === this.lion && this.lionAt !== null)) continue; this.mark(c, _h).sub(o); const l = _h.length(), a = acos(clamp(_h.dot(d) / l, -1, 1)), q = c === this.queen ? (this.duel ? 0.85 : 0.35) : 0.16; if (l > 24 || a > q) continue; const k = c === this.queen ? a * 0.2 : a; if (k < best) { best = k; who = c; } }
    const from = _w.copy(o).addScaledVector(d, 0.35); from.y -= 0.14; if (who) { const c = who; this.balls.throw(from, (out) => this.mark(c, out), (p) => this.struck(c, p, true)); return true; }
    const e = _x.copy(o); for (let s = 0.6; s < 15; s += 0.3) { e.copy(o).addScaledVector(d, s); e.y -= s * s * 0.012; if (e.y < ground(e.x, e.z)) break; } if (e.y > ground(e.x, e.z) + 0.1 && d.y < 0.5) e.y = max(ground(e.x, e.z), e.y - 1.5); this.balls.throw(from, e, (p) => this.fx('splat', p.x, p.y, p.z, 0.5, 0.8 + rnd() * 0.2, 'splat', 0.25), 11); return true;
  }
  struck(c, p, yours) {
    this.fx('splat', p.x, p.y, p.z, yours ? 1.5 : 0.9, 0.9 + rnd() * 0.25, 'splat', 0.5); const D = this.duel, free = this.rest && this.bub.t < 0.3; if (yours && this.o.buzz) this.o.buzz(0.35, 50);
    if (c === this.queen) { if (D) { D.hits += yours ? 1 : 0.34; if (yours) D.yours++; } if (c.act && c.act.n === 'drive' && !D) return; c.do('hit', 0.75); if ((D && this.t > this.ouch && (D.t > 2 || yours)) || free) this.ouch = this.t + this.line(['q4', 'q5', 'q6'][this.ow++ % 3]); if (rnd() < 0.5) this.sled.deer[rnd() < 0.5 ? 0 : 1].do('toss', 0.9); return; }
    if (c.bells) { c.do('toss', 1); c.bells(0.35); this.fx('snort', c.x, 2, c.z, 1.1); return; }
    if (c === this.lion) { c.do('shake', 1.3); if (free) this.line('l9'); return; } if (c === this.faun) { c.do('jump', 1); this.fx('bleat', c.x, 2.4, c.z, 0.7, 1.05); if (free) this.line('f13'); return; } c.do(c === this.bert ? 'slap' : 'wave', 1); if (free) this.line(c === this.bert ? 'b3' : 'm5');
  }
  // the roar: everything stops
  roar() {
    const L = this.lion, x = L.x - this.head.x, z = L.z - this.head.z, d = max(0.1, hypot(x, z)), n = min(d, 3.5); this.bub.stop(); this.snd.hush(); L.do('roar', 3.0); this.fx('roar', this.head.x + x / d * n, 2.4, this.head.z + z / d * n, 2.6, 1, 'roar', 1); this.glowTo = 1; this.glow = max(this.glow, 0.75); this.gust = 0; this.W.gutter = 0; this.queen.eyeOn = L.eyes; for (const c of [this.faun, this.bert, this.bramble]) c.look = L; if (this.o.buzz) this.o.buzz(0.9, 900); for (const q of this.sled.deer) q.do('toss', 1.6); this.later(0.5, () => this.fx('snort', this.sled.x, 2, this.sled.z, 1.3));
    // (and down comes the snow off the trees)
    TREES.forEach(([tx, tz], i) => this.later(0.7 + i * 0.32, () => { const X = tx * 0.88, Z = -4.5 + (tz + 4.5) * 0.88; if (i % 2 === 0) this.fx('snowfall', X, 2, Z, 1.8, 0.85 + rnd() * 0.3, 'land', 0.4); for (let j = 0; j < 7; j++) this.W.puff(X + (rnd() - 0.5) * 1.6, 2.2 + rnd() * 1.6, Z + (rnd() - 0.5) * 1.6, 0, -1.6 - rnd(), 0, 0.45, 1.3, 0.55, 0.62, 0.72); }));
  }
"""+t[j:]
# the thaw, right across the clearing
r("this.W.flower(x, z); this.bl = 0;","this.W.flower(x, z); this.bl = 0; this.dawnTo = 0.85; this.dawnV = 0.7;")
r("snd('windchime', _u, 0.8); sfx('powerup', _u, 0.12); }","snd('windchime', _u, 0.9); if (!this.snd.fx('bloom', _u, 2.0)) sfx('powerup', _u, 0.3); this.later(2.6, () => { this.robin.next = 0; snd('robin', _u.set(LAMP[0] + this.W.at.x, 3, LAMP[1] + this.W.at.z), 0.5); }); }")
r("W.U.uBloom.value = this.bl * 1.3; W.green(this.bx, this.bz, ease(this.bl / 5)); if (this.bl > 6) this.blooming = false;","W.U.uBloom.value = this.bl * 1.7; W.green(this.bx, this.bz, 2.1 * ease(this.bl / 5.5)); if (this.bl > 7) this.blooming = false;")
r("this.dawn = near(this.dawn, this.dawnTo, 0.25, dt);","this.dawn = near(this.dawn, this.dawnTo, this.dawnV, dt);")
r("F.uK.value = clamp(0.8 + 0.3 * this.gustK - 0.55 * this.dawn, 0, 1);","F.uK.value = clamp(0.8 + 0.3 * this.gustK - 0.62 * this.dawn, 0, 1); this.snd.wind(dt, 0.8 + 0.5 * this.gustK);")
# touched
r("if (!who || !who.G.visible || now < (this.hush || 0)) return false; const T = TAPS","if (!who || !who.G.visible || now < (this.hush || 0)) return false; if (who === this.lion && this.want === 'lion') { this.got = true; this.hush = now + 1.2; return true; } const T = TAPS")
r("if (who === this.lion) snd('purr', who.mouth(_u).add(this.W.at), 1.2);","if (who === this.lion) this.fx('rumble', who.x, 1.9, who.z, 1.1); if (who.kind === 'faun' && rnd() < 0.3) this.fx('bleat', who.x, 2.4, who.z, 0.4, 0.9 + rnd() * 0.2);")
r("[text, act] = T[i]; this.say(who, text, act || null, act === 'love' ? 3 : undefined); return true;","[id, act] = T[i]; this.line(id, act === 'slap' ? null : act || null, act === 'love' ? 3 : undefined); if (act === 'slap') this.later(1.25, () => who.do('slap', 0.9)); return true;")
r("  // which of them a ray's on","  // your hand's here (the headset): on the frozen lamp?\n  feel(p) { return !this.W.litTo && hypot(p.x - LAMP[0], p.z - LAMP[1]) < 0.32 && p.y > ground(...LAMP) && this.warmed(); }\n  // a tap on the lamp post\n  post_(o, d) { const x = LAMP[0] - o.x, z = LAMP[1] - o.z, l = hypot(d.x, d.z); if (l < 0.05) return false; const s = (x * d.x + z * d.z) / (l * l), y = o.y + d.y * s - ground(...LAMP); return s > 0 && y > -0.3 && y < 3.5 && abs(x * d.z - z * d.x) / l < 0.42; }\n  // which of them a ray's on")
# every picture
r("    // the lion, on his way down between the trees\n","""    for (let i = this.due.length - 1; i >= 0; i--) if (this.due[i][0] <= this.t) { const f = this.due[i][1]; this.due.splice(i, 1); f(); }
    if (!W.litTo && this.t > 1 && hypot(head.x - LAMP[0], head.z - LAMP[1]) < 1.75) this.warmed(); if (this.want === 'lion' && L.G.visible && hypot(head.x - L.x, head.z - L.z) < 2.0) this.got = true;
    { const D = this.duel; if (D) { D.t += dt; if ((D.next -= dt) < 0) { D.next = 0.85 + rnd() * 0.5; const c = [this.bert, this.bramble, this.faun][D.n++ % 3]; c.do(c === this.faun ? 'jump' : 'wave', 0.8); if (c === this.bramble && D.n < 4 && this.bub.t < 0.3) this.line('m2'); const p = c.mouth(_w, 0.1), side = rnd() - 0.5; this.balls.throw(p, (out) => this.mark(this.queen, out).add(_y.set(side * 0.3, -0.35, 0)), (q) => this.struck(this.queen, q, false), 10); } } } this.balls.update(dt);
    // the lion, on his way down between the trees
""")
r("const w = this.lionWay, wait = this.sled.G.visible && !this.sled.going && this.lionAt > w.L - 4.4; L.v = near(L.v, wait ? 0 : 1.45, 4, dt);","const w = this.lionWay, wait = this.hold && this.lionAt > w.L - HOLD; L.v = near(L.v, wait ? 0 : this.hold ? 1.7 : 2.3, 4, dt);")
r("if (c.look && !this.sled.G.visible && this.lionAt === null) c.look = null;","if (c.look && c.look !== this.glim && !this.sled.G.visible && this.lionAt === null) c.look = null;")
r("sfx('sd_step', _u, 0.2); snd('brush', _u, 0.12); }","crunch(_u, 0.42, 7); }")
r("dispose() { if (this.bub) this.bub.dispose();","dispose() { this.snd.close(); if (this.bub) this.bub.dispose();")
r("_q = new THREE.Quaternion();\n","_q = new THREE.Quaternion(), _w = new V3(), _x = new V3(), _y = new V3();\n")
r("const FLOOR = 0.385, GAP = 2.9;","const FLOOR = 0.385, GAP = 2.9, TREES = [[-5.6, 1.6], [7.4, -4.4], [-7.9, -2.6], [5.8, 0.4], [3.3, 4.9], [-3.4, 4.6]];      // (TREES: the ones round the clearing, for snow to come off)")
open(p,'w').write(t)
p='js/xmas/extras/wood_sounds.js'; t=open(p).read()
r("import { audioCtx, decodeClip, playBuffer, stopVoice, turnDown } from","import { audioCtx, decodeClip, playBuffer, stopVoice, turnDown, fxBus } from")
t+="""
// a foot in the snow: a soft thump, then the crystals giving under it (n of them). Made up on the spot, so no two are the same
export function crunch(at, vol = 0.4, n = 6) {
  if (window.__sfxLog) window.__sfxLog.push('crunch'); const B = fxBus(); if (!B || B.ctx.state !== 'running') return; const { ctx, noise } = B, t = ctx.currentTime + 0.005, g = ctx.createGain(), p = ctx.createPanner(); g.gain.value = vol; p.panningModel = 'equalpower'; p.refDistance = 1.2; p.rolloffFactor = 1; if (p.positionX) { p.positionX.value = at.x; p.positionY.value = at.y; p.positionZ.value = at.z; } else p.setPosition(at.x, at.y, at.z); g.connect(p); p.connect(B.out);
  const one = (s, f, q, peak, len, type) => { const b = ctx.createBufferSource(), k = ctx.createBiquadFilter(), e = ctx.createGain(); b.buffer = noise; k.type = type; k.frequency.value = f; k.Q.value = q; e.gain.setValueAtTime(0.0001, s); e.gain.exponentialRampToValueAtTime(peak, s + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, s + len); b.connect(k); k.connect(e); e.connect(g); b.start(s, Math.random() * 0.8); b.stop(s + len + 0.02); };
  one(t, 210, 0.8, 0.55, 0.12, 'lowpass'); one(t + 0.01, 1500, 0.7, 0.22, 0.17, 'bandpass'); for (let i = 0; i < n; i++) one(t + 0.015 + i / n * 0.13 + Math.random() * 0.02, 1700 + Math.random() * 3200, 2.2, 0.55 - 0.35 * i / n, 0.022 + Math.random() * 0.02, 'bandpass');
  setTimeout(() => { try { g.disconnect(); p.disconnect(); } catch (e) {} }, 700);
}
"""
open(p,'w').write(t)
p='js/xmas/extras/wood_look.js'; t=open(p).read()
r("const n = 34, m = new THREE.InstancedMesh(g, this.matBloom, n)","const n = this.small ? 60 : 84, m = new THREE.InstancedMesh(g, this.matBloom, n)")
r("const d = 0.45 + 1.55 * Math.sqrt(r()), a = r() * TAU;","const d = 0.45 + 3.6 * Math.pow(r(), 0.72), a = r() * TAU;")
r(".setY(ground(x + _p.x, z + _p.z) - 0.012)",".setY(pond(x + _p.x, z + _p.z) < 1.25 ? -9 : ground(x + _p.x, z + _p.z) - 0.012)")
open(p,'w').write(t)
