// THE ARMY'S RADIO (H.radio): he's listening in on them. Whatever he does, somebody's telling somebody about it, in both ears the same wherever he is, thin and crackly (it's baked into the recordings: tools/voices/pack.py), a bit under the family's voices.
// What they say, and who they are: radio_lines.js. This is only what's worth saying, who says it, and when.
//   hear(m, o)       every moment there is (hero.js say), and   raid(M, k, o)  every one about somebody that's after him (raid.js say): M who, k what
//   tell(ev, wait)   something's happened: one of the names in EV. Call it as often as you like, it decides.     H.say('ride', { what: 'heli' | 'jet' }) while he's carried along on his line under one (whoever's building that: every picture if it's easier)
//   hail(which)      the loudhailer wants a go (army.js): false if the radio's just said the same          paused(on)      dispose()
// HOW IT'S CHOSEN: one voice at a time, a breath and a half between them, one every four to seven seconds in a fight and every twelve to twenty when it's quiet. What matters most first, then what's newest; what's out of date by its turn is never said. Big things cut in on chat.
// Nothing's said twice till everything else in that lot has been, and that's kept between goes (xm_radio). Nobody talks over the loudhailer or over him, and they're turned right down while anybody's talking right by him.
// It's only on with a suit on and the bad guys on. No voices yet, or none at all? It's read on a phone or a computer, and there's nothing in the headset. Each voice is one small file, fetched one after another once a suit's been on a moment; a line's opened as it's said, off to one side.
import { audioCtx, decodeClip, playBuffer, fadeVoice, duckVoice, voicePlaying, npcMuted, getMix } from '../../audio.js';
import { lineHash } from '../../voices.js'; import { VOICE } from '../npcvoice.js';
import { WHO, LINES, PLUS, PAIRS } from './radio_lines.js';

/*<files>*/const FILES = {"control_squad.bin":"a2571eeb53","sarge_squad.bin":"31fe441531","lad_squad.bin":"c7919c383c","heli_squad.bin":"f30aa80597","jet_squad.bin":"9abab9db7e"};/*</files>*/      // (filled in by tools/voices/squad.mjs --packed)
const KEY = 'hero_radio', KEEP = 'xm_radio', VOL = 0.42, rnd = (a, b) => a + Math.random() * (b - a), now = () => performance.now() / 1000;
// WHAT THERE IS TO SAY: how much it matters (4 cuts in on anything, 3 on chat, 0 is chat), how long till it's worth saying again, and how long till it's old news (seconds)
const EV = {
  on: [3, 0, 9], 'on.mighty': [3, 0, 9], 'on.tinsel': [3, 0, 9], 'on.snow': [3, 0, 9], 'on.sunny': [3, 0, 9], up: [2, 16, 2.5], over: [1, 13, 2], fast: [2, 20, 2.5], high: [1, 30, 3], hover: [1, 20, 2.5], low: [1, 20, 2], water: [1, 45, 3], land: [1, 12, 2.5], leap: [2, 10, 2.5], in: [2, 12, 3], out: [2, 12, 3],
  swing: [1, 13, 2.5], climb: [2, 18, 3], vanish: [2, 7, 2.5], eyes: [2, 12, 3], beam: [2, 12, 3], clap: [2, 12, 3], punch: [1, 9, 2.5], grab: [2, 8, 2.5], throw: [2, 8, 2.5], tie: [2, 10, 3], arm: [3, 5, 3], leg: [3, 5, 3], head: [3, 5, 3], half: [3, 7, 3], shield: [2, 10, 2.5], bounce: [1, 14, 2.5], gun: [2, 10, 3], robot: [1, 11, 2.5],
  'heli.hit': [2, 9, 2.5], 'heli.grab': [3, 8, 3], 'heli.down': [3, 8, 3], 'heli.throw': [3, 5, 3], 'jet.pass': [2, 15, 2.5], 'jet.hit': [2, 9, 2.5], 'jet.grab': [3, 8, 3], 'jet.wing': [3, 6, 3], 'jet.down': [3, 8, 3], 'jet.throw': [3, 5, 3], 'truck.up': [3, 8, 3], 'truck.throw': [3, 5, 3], 'truck.gone': [2, 10, 4], 'ride.heli': [3, 13, 4], 'ride.jet': [3, 13, 4],
  few: [2, 30, 5], more: [2, 40, 6], fresh: [2, 20, 5], hurt: [1, 13, 2.5], down: [4, 3, 3], back: [3, 3, 3], minute: [4, 5, 3], thirty: [4, 5, 3], ten: [4, 5, 2.5], time: [4, 5, 5], best: [4, 5, 14], off: [4, 0, 3], idle: [0, 25, 4], fight: [0, 0, 3], quiet: [0, 0, 4] };
// (what the rest of the game calls them)
const HEAR = { up: 'up', fly: 'up', fast: 'fast', hover: 'hover', leap: 'leap', swing: 'swing', climb: 'climb', vanish: 'vanish', laser: 'eyes', beam: 'beam', bang: 'clap', clap: 'clap', 'army.bounce': 'bounce', 'raid.bat': 'bounce', 'raid.hurt': 'hurt', 'raid.spent': 'down', 'raid.back': 'back' };
const DONE = { 'raid.lift': 'grab', 'raid.throw': 'throw', 'raid.launch': 'throw', 'raid.mate': 'throw', 'raid.tie': 'tie', 'raid.stick': 'tie', 'raid.head': 'head', 'raid.arm': 'arm', 'raid.leg': 'leg', 'raid.cut': 'half', 'raid.hit': 'punch', 'raid.ram': 'punch', 'raid.car': 'throw' };
const MACHINE = { heli: { 'raid.lift': 'heli.grab', 'raid.throw': 'heli.throw', 'raid.launch': 'heli.throw', 'raid.head': 'heli.hit', 'raid.arm': 'heli.hit', 'raid.leg': 'heli.hit', 'raid.hit': 'heli.hit', 'raid.cut': 'heli.down' }, jet: { 'raid.lift': 'jet.grab', 'raid.throw': 'jet.throw', 'raid.launch': 'jet.throw', 'raid.arm': 'jet.wing', 'raid.rip': 'jet.wing', 'raid.hit': 'jet.hit', 'raid.cut': 'jet.wing' }, truck: { 'raid.lift': 'truck.up', 'raid.throw': 'truck.throw', 'raid.launch': 'truck.throw', 'raid.done': 'truck.gone', 'raid.big': 'truck.gone', 'raid.cut': 'truck.gone' } };

// every line there is, each once: who, what, and how many times it's been said (kept as one letter each, in this order)
const ALL = [], BY = new Map(), item = (w, text) => { const k = w.toLowerCase(), id = WHO[k][0] + '/' + lineHash(text); let q = BY.get(id); if (!q) { BY.set(id, q = { who: WHO[k][0], name: WHO[k][1], text, id: lineHash(text), by: w === 'H' ? 'heli' : w === 'J' ? 'jet' : '', n: 0 }); ALL.push(q); } return q; };
const BANK = {}; for (const k in LINES) BANK[k] = LINES[k].map(([w, t]) => item(w, t)); const TWO = PAIRS.map(p => ({ on: p.on, n: 0, by: p.say.some(s => s[0] === 'J') ? 'jet' : p.say.some(s => s[0] === 'H') ? 'heli' : '', say: p.say.map(([w, t]) => item(w, t)) }));
const COUNTS = [...ALL, ...TWO], LOTS = {}; for (const k in BANK) LOTS[k] = [...BANK[k], ...(PLUS[k] || []).flatMap(q => BANK[q])];
try { const s = localStorage.getItem(KEEP) || ''; if (s.length === COUNTS.length) COUNTS.forEach((q, i) => { q.n = parseInt(s[i], 36) || 0; }); } catch (e) { /* private window: never mind */ }
const keep = () => { try { localStorage.setItem(KEEP, COUNTS.map(q => Math.min(35, q.n).toString(36)).join('')); } catch (e) { /* never mind */ } };

const LOOKS = `#hero-radio { position: fixed; z-index: 5; pointer-events: none; top: calc(max(10px, env(safe-area-inset-top)) + 54px); left: 50%; transform: translateX(-50%); width: max-content; max-width: min(560px, calc(100vw - 300px)); box-sizing: border-box; padding: 6px 12px; border-radius: 12px; color: #fff; background: rgba(20,28,44,0.8); font: 600 14px/1.3 var(--fb, sans-serif); text-align: left; text-wrap: balance; } #hero-radio b { font: 800 12px/1.3 var(--fh, sans-serif); letter-spacing: 0.04em; color: #9fe0b0; margin-right: 6px; }
#hero-radio[hidden], body.paused #hero-radio, body.in-vr #hero-radio, body:not(.playing) #hero-radio, body.hero-open #hero-radio { display: none; }
@media (max-width: 700px) { #hero-radio { left: max(12px, env(safe-area-inset-left)); transform: none; max-width: calc(100vw - 158px); font-size: 13px; } } @media (orientation: landscape) and (max-height: 540px) { #hero-radio { left: max(12px, env(safe-area-inset-left)); transform: none; max-width: 44vw; font-size: 13px; } }`;

export class Radio {
  constructor(H) { this.H = H; this.live = this.bye = this.dead = false; this.packs = {}; this.log = []; this.t = 0; this.todo = []; this.now = null; this.last = {}; this.free = this.hold = 0; this.el = null; this.who = ''; this.fresh(); }
  fresh() { this.todo.length = 0; this.air = this.peak = this.inT = this.tick = this.lowT = this.menT = 0; this.wasIn = null; this.flying = false; this.did = this.t; this.nextQuiet = this.t + rnd(12, 18); this.left = null; this.st = ''; this.n = (this.H.raid && this.H.raid.army && this.H.raid.army.n) || 0; this.men = 0; this.few = false; this.hitT = -9; this.sh = 0; this.on = this.t; for (const k in this.last) if (!/^(idle|quiet)$/.test(k)) delete this.last[k]; }
  get wanted() { const R = this.H.raid; return !!(this.H.on && R && R.on && !this.dead); }
  // can they be heard just now: sound's going, the voices are turned up, and there's one here to hear
  get sound() { const c = audioCtx(), m = getMix(); return !!(c && c.state === 'running') && !npcMuted() && m.master * m.voices > 0.005; }
  get any() { for (const k in this.packs) if (this.packs[k].clips) return true; return false; }

  // ---------------------------------------------------------------- their voices, one after another, once it's settled
  async fetch() {
    if (this.coming) return; this.coming = true; for (const w of ['control', 'sarge', 'lad', 'heli', 'jet']) { const f = w + '_squad.bin'; if (!FILES[f] || (this.packs[w] && this.packs[w].clips)) continue;
      for (let i = 0; i < 3 && !this.dead; i++) try { const r = await fetch('./assets/voices/' + f + '?v=' + FILES[f], { priority: 'low' }); if (!r.ok) throw 0; const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true); this.packs[w] = { b, at: 4 + n, clips: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))).clips }; break; } catch (e) { await new Promise(r => setTimeout(r, 5000)); } }
    this.coming = false; }
  clip(q) { const K = this.packs[q.who]; return K && K.clips ? K.clips[q.id] || null : null; }

  // ---------------------------------------------------------------- what's going on
  hear(m, o) {
    if (m === 'on') { this.start(); return; } if (m === 'off') { this.stop(); return; } if (!this.live) return; if (m === 'ride') { const k = 'ride.' + ((o && (o.what || o.kind)) || 'heli'); this.did = this.t; if (EV[k]) this.tell(k, 0.5); return; }
    const e = HEAR[m]; if (e) this.tell(e, e === 'hover' ? 0.7 : e === 'eyes' || e === 'beam' ? 0.3 : 0.15); }
  raid(M, k) {
    if (!this.live || !M || !M.f) return; const f = M.f, kind = f.kind || M.kind, X = MACHINE[kind], h = f.has || {}; this.did = this.t; if (k === 'raid.hit' || k === 'raid.ram') this.hitT = this.t;
    if (X) { if (X[k]) { this.tell(X[k], 0.2); if (/throw/.test(X[k])) f.hurled = this.t; } return; } if (M.F === this.H.raid.F) { if (k === 'raid.done' || k === 'raid.cut' || k === 'raid.big') this.tell('robot', 0.4); return; }
    if (k === 'raid.done') { if (this.t - this.hitT < 1.5) this.tell('punch', 0.3); return; } if (k === 'raid.hit') return;      // (hit, and still stood there: it's only worth a word when he's down)
    // (pulled something off him. All still there? It was what he was holding: his rifle, or his shield, and that's worth more once it's on its way back)
    if (k === 'raid.rip') { const e = h.armL === false || h.armR === false ? 'arm' : h.legL === false || h.legR === false ? 'leg' : ''; if (e) this.tell(e, 0.2); else if (h.head !== false && !f.armed) { if (M.gun === false) this.sh = this.t; else this.tell('gun', 0.3); } return; }
    if (DONE[k]) this.tell(DONE[k], 0.2); }
  tell(ev, wait = 0) {
    if (!this.live && ev !== 'off') return false; const E = EV[ev]; if (!E) return false; if (E[0]) this.did = this.t; const w = this.last[ev]; if (w !== undefined && this.t - w < E[1]) return false; for (const q of this.todo) if (q.ev === ev) return false;
    if (this.todo.length > 4) { let i = 0; this.todo.forEach((q, j) => { if (q.pri < this.todo[i].pri) i = j; }); if (this.todo[i].pri > E[0]) return false; this.todo.splice(i, 1); } this.todo.push({ ev, pri: E[0], at: this.t + wait, till: this.t + wait + E[2] }); return true; }

  start() { const was = this.live; this.quiet(); this.bye = false; if (!this.H.raid.on) { this.live = false; return; } this.live = true; this.fresh(); this.free = this.t + (was ? 0.4 : 1.2); this.tell('on.' + this.H.on, 0.6); clearTimeout(this.soon); this.soon = setTimeout(() => { if (this.H.on && !this.dead) this.fetch(); }, 900); }
  // the suit's off: they stop there and then. One of them signs off (if he's really taken it off, and not just got in a car), and that's the last of it
  stop() { const y = this.live && this.H.raid.on && !this.dead && !this.H.calm && this.H.g.modeId === 'roam' && this.t - this.on > 4 && (!this.H.xr || (this.sound && this.any)); this.quiet(); this.live = false; keep(); if (y) { this.bye = true; this.hold = 0; this.free = this.t + 0.5; this.tell('off'); } }
  // (nobody says another word)
  quiet() { this.todo.length = 0; if (this.now) { this.now = null; fadeVoice(KEY, 0.05); } this.tok = null; this.show(null); }
  paused(on) { if (on && (this.now || this.todo.length)) { this.quiet(); keep(); } }
  hail(which) {
    if (which === 'off') return !this.bye; if (!this.live || !(this.H.xr ? this.sound && this.any : true)) return true; if (which === 'spent' || which === 'last') return false; if (which === 'more' && (this.now || this.todo.length)) return false;
    if (this.now) { this.now = null; fadeVoice(KEY, 0.12); this.show(null); } this.hold = this.t + 2.7; return true; }

  // ---------------------------------------------------------------- each picture (it's next to nothing), and ten times a second a look at what he's up to
  update(dt) {
    this.t += dt; if (this.dead || (!this.live && !this.bye)) { if (this.H.on && !this.live && this.wanted) this.start(); return; } if (this.live && !this.wanted) { this.quiet(); this.live = false; return; }
    if (this.live && (this.tick -= dt) < 0) { const d = 0.1 - this.tick; this.tick = 0.1; this.look(d); }
    const N = this.now; if (N) { if ((N.duck -= dt) < 0) { N.duck = 0.2; if (voicePlaying(KEY) && this.near()) duckVoice(KEY, 0.35); } if (this.t >= N.until) { if (N.i + 1 < N.L.length) { N.i++; this.begin(N); } else { const p = N.pri; this.now = null; this.show(null); this.free = this.t + 1.5; this.slack = this.free + (p > 1 ? rnd(0, 1.2) : rnd(0.6, 2.4)); this.nextQuiet = this.t + (this.men && this.live ? rnd(4, 6.5) : rnd(12, 20)); if (this.bye) { this.bye = false; keep(); } } } }
    if (this.todo.length) this.choose(); else if (this.bye && !this.now) this.bye = false; }
  choose() {
    let b = null; const T = this.todo; for (let i = T.length - 1; i >= 0; i--) { const q = T[i]; if (this.t > q.till) { T.splice(i, 1); continue; } if (this.t >= q.at && (!b || q.pri > b.pri || (q.pri === b.pri && q.at > b.at))) b = q; } if (!b || this.t < this.hold) return; const N = this.now;
    if (N) { if (!(b.pri > 3 ? N.pri < 4 : b.pri === 3 ? N.pri < 2 : b.pri === 2 && N.pri < 1)) return; } else if (this.t < this.free || (b.pri < 3 && this.t < (this.slack || 0))) return;
    // (while he's got something to say himself, they wait. And for the very first, their voices are on their way: it's worth hanging on for)
    const S = this.H.lines; if (b.pri < 4 && S && S.t - S.meT < 1.3) return; if (b.pri < 2 && this.near()) return; if (/^on/.test(b.ev) && !this.any && b.till - this.t > 1) return;
    T.splice(T.indexOf(b), 1); const L = this.pick(b.ev); if (!L) return; if (N) fadeVoice(KEY, 0.08); this.last[b.ev] = this.t; this.now = { ev: b.ev, pri: b.pri, L, i: 0, until: 0, duck: 0.1 }; this.begin(this.now); }
  // who, and what: of what's been said least in that lot, its own before what'll do as well, and somebody else than last time
  pick(ev) {
    const say = this.any && this.sound, xr = this.H.xr, A = this.H.raid.army, up = (k) => { if (A && A.air) for (const f of A.air.list) if (f.kind === k && f.alive) return true; return false; }, can = (q) => (!say || !!this.clip(q)) && (!q.by || up(q.by)); if (xr && !say) return null;      // (nothing to hear, and nowhere to read it)
    const P = TWO.filter(p => p.on.includes(ev) && p.say.every(can) && (!p.by || up(p.by))), L = LOTS[ev] ? LOTS[ev].filter(can) : [], low = (X) => { let m = 99; for (const q of X) m = Math.min(m, q.n); return m; }, m = low(L); if (P.length && (!L.length || (Math.random() < 0.3 && low(P) <= m))) { const n = low(P), Q = P.filter(q => q.n === n), p = Q[Math.random() * Q.length | 0]; p.n++; return p.say; }
    if (!L.length) return null; let best = null, bs = -1; const own = BANK[ev].length; for (const q of L) { if (q.n > m) continue; const s = Math.random() + (LOTS[ev].indexOf(q) < own ? 0.45 : 0) + (q.who === this.who ? 0 : 0.4); if (s > bs) { bs = s; best = q; } } best.n++; return [best]; }
  // (a headset with its hands full can take a good second to open one: it's waited for. After four it's let go)
  begin(N) {
    const q = N.L[N.i], e = this.sound ? this.clip(q) : null, guess = 0.9 + q.text.length * 0.055; this.who = q.who; N.until = this.t + (e ? 4 : Math.max(1.8, guess)); N.t0 = this.t; this.log.push({ t: +this.t.toFixed(1), ev: N.ev, who: q.who, text: q.text, loud: !!e }); if (this.log.length > 80) this.log.shift(); if (window.__sfxLog) window.__sfxLog.push('radio ' + q.who); if (!e) { this.show(q); return; }
    const K = this.packs[q.who], tok = this.tok = {}; decodeClip(K.b.slice(K.at + e[0], K.at + e[0] + e[1])).then(b => { if (this.tok !== tok || this.now !== N || document.body.classList.contains('paused')) return; const d = playBuffer(b, null, VOL, KEY, 'voices'); N.until = this.t + d + (N.i + 1 < N.L.length ? 0.1 : 0); if (this.near()) duckVoice(KEY, 0.4); this.show(q); }, () => {}); }
  // is somebody talking right by him?
  near() { const g = this.H.g, h = g.player.head, me = g.player.me, by = (c) => { const p = c !== me && c.rag && c.rag.root; return !!p && (p.x - h.x) ** 2 + (p.y - h.y) ** 2 + (p.z - h.z) ** 2 < 25; }; for (const c of g.cast) if (c.speakT > 0 && by(c)) return true; for (const c of VOICE.talking) if (by(c)) return true; return false; }

  look(dt) {
    const H = this.H, B = H.body, R = H.raid, A = R.army, P = B.pos, v = B.vel.length(), u = R.under || 0, up = !B.grounded && B.air !== 'walk', fly = up && B.air === 'fly', F = B.FLY || {}, flat = F.flat || 100, r = H.round;
    // in and out of doors, up and down
    if (this.wasIn === null) this.wasIn = R.inside; if (R.inside !== this.wasIn) { if ((this.inT += dt) > 0.5) { this.wasIn = R.inside; this.inT = 0; if (this.t - this.on > 3) this.tell(R.inside ? 'in' : 'out'); } } else this.inT = 0;
    if (up && !R.inside) { this.air += dt; this.peak = Math.max(this.peak, u);
      if (this.air > 2.5 && v > 6 && u > 6 && u < 60) this.tell('over'); if (v > flat * 0.62) this.tell('fast', 0.2); if (u > (B.ceiling || 130) * 0.6) this.tell('high'); if (H.g.room.park && P.x > 68) this.tell('water');
      if (fly && v > 10 && (this.lowT -= dt) < 0) { this.lowT = 0.3; const f = B.floor(P.x, P.z), t = B.top(P.x, P.z); if (t - f > 2.2 && P.y - t < 5) this.tell('low'); } }
    else if (this.air) { if (this.peak > 4 && B.grounded) this.tell('land', 0.2); if (B.grounded || R.inside) this.air = this.peak = 0; }
    if (this.sh && !(R.P && R.P.club)) { this.sh = 0; this.tell('shield', 0.3); }
    // their machines: turning up, hit, and on their way down
    if (A && A.air) for (const f of A.air.list) { const q = f.radio || (f.radio = { st: '', hp: f.hp, down: false }); if (f.kind === 'jet' && f.st === 'pass' && q.st !== 'pass') this.tell('jet.pass', 0.2); q.st = f.st; if (f.hp < q.hp - 0.3 && f.alive && !f.doomed && !f.grab && f.kind !== 'truck') this.tell(f.kind + '.hit', 0.1); q.hp = f.hp; if (f.doomed && !q.down) { q.down = true; if (f.kind !== 'truck' && !(this.t - f.hurled < 2.5)) this.tell(f.kind + '.down', 0.2); } }
    // how many of them there are
    if (A && (this.menT -= dt) < 0) { this.menT = 0.5; if (A.n !== this.n) { if (A.n > 1 && A.on) this.tell('fresh', 1); this.n = A.n; this.few = false; } const n = A.here, was = this.men; this.men = n; if (n && !was) this.nextQuiet = Math.min(this.nextQuiet, this.t + 6); if (n < was && A.had > 2) { if (n && n <= 2 && !this.few) { this.few = true; this.tell('few', 1.2); } else if (n && n <= A.had / 2) this.tell('more', 1.5); } }
    // the clock (round.js)
    if (r) { if (r.st === 'end' && this.st !== 'end' && this.st) { this.todo.length = 0; this.tell('time', 0.3); if (r.isBest && r.score > 0) this.tell('best', 3.2); } if (r.st === 'run') { const l = r.left, w = this.left; if (w !== null) for (const [s, e] of CLOCK) if (w > s && l <= s) this.tell(e); this.left = l; } else this.left = null; this.st = r.st; if (r.st === 'end') return; }
    // nothing doing? Then they talk about that
    if (this.now || this.todo.length || this.t < this.nextQuiet) return; this.nextQuiet = this.t + 4; if (this.men && !R.inside && !R.spent && this.t - this.did < 20) { this.tell('fight'); return; } const still = !up && v < 0.5 && this.t - this.did > 9; if (still && this.tell('idle')) return; if (up && !R.inside && u > 6 && this.tell('over')) return; if (!R.inside || Math.random() < 0.5) this.tell('quiet'); }

  // (read, on a phone or a computer)
  show(q) { if (!q) { if (this.el) this.el.hidden = true; return; } if (this.H.xr) return; if (!this.el) { const s = document.createElement('style'); s.textContent = LOOKS; const d = this.el = document.createElement('div'); d.id = 'hero-radio'; d.setAttribute('aria-live', 'off'); d.append(document.createElement('b'), document.createElement('span')); this.css = s; document.head.appendChild(s); document.body.appendChild(d); } this.el.firstChild.textContent = q.name + ':'; this.el.lastChild.textContent = q.text; this.el.hidden = false; }
  dispose() { this.quiet(); keep(); this.dead = true; this.live = this.bye = false; clearTimeout(this.soon); this.packs = {}; if (this.el) { this.el.remove(); this.css.remove(); this.el = null; } }
}
const CLOCK = [[60, 'minute'], [30, 'thirty'], [10, 'ten']];
