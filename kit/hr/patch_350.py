S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/xmas/hero/'
F={}
def rd(p):
    if p not in F: F[p]=open(S+p,encoding='utf8').read()
    return F[p]
def ed(p,L):
    s=rd(p)
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    F[p]=s
def lines(p,L):
    s=rd(p).split('\n')
    for a,b in L:
        k=[i for i,l in enumerate(s) if l.startswith(a)]; assert len(k)==1,(p,a[:90],len(k)); s[k[0]:k[0]+1]=[] if b is None else b.split('\n')
    F[p]='\n'.join(s)
lines('round.js',[
 ("// A ROUND (H.round):","// A ROUND (H.round): three and a half minutes on the clock with the army and the robots after him (round_who.js), points for every one he beats, and his score at the end."),
 ("//   wait    a suit's on","//   wait    a suit's on and they're on, but they're not made yet (only if he's changed the moment he's in the house: it's a second or two)"),
 ("//   count   3, 2, 1","//   run     3:30, and down, from the moment the suit's on, wherever he is: indoors, out, or up in the air          end   the board's up: Go again, Keep flying, Take it off"),
 ("//   R.round (raid.js) is this:","//   R.round (raid.js) is this: it's told beat(M, how, at) when one's done for ('cut' | 'smash'). While the clock's running (leads) who comes and when is all round_who.js's, and raid.js's own turns wait; the raids know nothing else about it."),
 ("//   M.mated","//   M.mated  when one was hit by another that was thrown at it (raid_powers.js hit2)\n//   WHATEVER WANTS TO KNOW HOW IT'S GOING (the squad's radio): H.round.hear(fn). fn(what, round) is called once each time, with what: 'start' 'again' (straight round again) 'minute' 'thirty' 'ten' (left) 'run5' 'run10' (that many in a row) 'in' 'out' (of the house) 'time' 'best'. It gives back a way to stop"),
 ("  beep() {",None),
 ("  count() {",None),
 ("    if (this.st !== 'run' || stop)",None),
 ("    if (this.st === 'wait') {","    if (this.st === 'wait') { if (R.P && !R.spent) this.go(); }"),
 ("    else if (this.st === 'count')",None),
])
s=rd('round.js')
i=s.index("    else if (!stop) { this.left -= dt;"); j=s.index("\n",i)
new="""    else if (!stop) {
      this.left -= dt; this.t += dt; if (this.run && (this.runT -= dt) <= 0) { this.run = 0; this.v++; } R.wave = Math.max(R.wave, 1 + Math.floor(this.t / HARDER)); const b = R.inside; if (b !== this.in) { if (this.in != null) this.tell(b ? 'in' : 'out'); this.in = b; }
      const s = Math.ceil(this.left); if (s !== this.sec) { this.sec = s; this.v++; if (MARKS[s]) this.tell(MARKS[s]); if (s > 0 && s <= LAST) { snd('tick', s < 4 ? 1.5 : 1); H.buzz(H.hands[0], s < 4 ? 0.35 : 0.18, 25); } } if (this.left <= 0) this.finish(); }"""
s=s[:i]+new+s[j:]
i=s.index("  go() { const R = this.H.raid"); j=s.index("  // one of them's done for: M")
s=s[:i]+"""  go(again = false) {
    const H = this.H, R = H.raid, c = H.card, w = H.g.wrist, u = H.o.hud; this.fresh('run'); this.sec = SECS; this.in = null; if (R.spent) R.full(); R.hp = 1; R.wave = 1; R.fighting = true; this.who.go(); if (H.xr) this.ready();
    if (c.page !== 'moves' && !(w && w.open)) c.go('moves'); snd('go'); for (const h of H.hands) H.buzz(h, 0.7, 120); if (!this.told && u && u.toast) { this.told = true; u.toast('Three and a half minutes! Beat as many as you can', 3); } H.say('raid.come'); this.tell(again ? 'again' : 'start'); }
  // (raid.js asks: is it round_who.js that's sending them?)
  get leads() { return this.st === 'run'; }
  lead(dt) { this.who.look(dt); if (!this.choosing) this.who.update(dt); }
  post(M) { return this.who.post(M); }
  get way() { return this.who.way; }
  hear(fn) { this.ears.add(fn); return () => this.ears.delete(fn); }
  tell(what) { if (typeof window !== 'undefined' && window.__sfxLog) window.__sfxLog.push('tell ' + what); for (const f of this.ears) try { f(what, this); } catch (e) { console.warn('round, told', e); } }
"""+s[j:]
i=s.index("  get said() {"); j=s.index("\n",i); s=s[:i]+"  get said() { return this.st === 'wait' ? 'Getting ready' : this.st === 'end' ? \"Time's up\" : ''; }"+s[j:]
F['round.js']=s
ed('round.js',[
 ("import { picture } from '../../pace.js';","import { picture } from '../../pace.js'; import { Who } from './round_who.js';"),
 ("const SECS = 150, LAST = 10, CHAIN = 4, MOST = 5, FIRST = 1.4, SHOW = [0.3, 0.9], NEXT = [5, 8], HARDER = 28, ARMY = 40, ROOM = 8, HIGH = 36, KEEP = 'xm_hero_best';","const SECS = 210, LAST = 10, CHAIN = 4, MOST = 5, SHOW = [0.3, 0.9], HARDER = 45, ROOM = 8, KEEP = 'xm_hero_best_210', MARKS = { 60: 'minute', 30: 'thirty', 10: 'ten' };"),
 ("HARDER: every so many seconds they're a step harder, however few he's beaten; ARMY: and so's what the army sends. ROOM:","HARDER: every so many seconds they're a step quicker and braver, up to the last half minute. KEEP: his best, for a round this long. ROOM:"),
 ("this.loose = [false, false]; this.saidWas = '';","this.loose = [false, false]; this.who = new Who(this); this.ears = new Set(); this.in = null;"),
 ("this.t = 0; this.n = 3; this.score = 0;","this.t = 0; this.score = 0;"),
 ("this.v++; snd('points', x);","this.v++; snd('points', x); if (this.run === 5 || this.run === 10) this.tell('run' + this.run);"),
 ("    snd('time'); H.noise('cheer', R.near(), 0.7);","    snd('time'); this.tell('time'); if (this.isBest) this.tell('best'); H.noise('cheer', R.near(), 0.7);"),
 ("snd('count'); if (k === 'again') this.fresh('wait');","if (k !== 'again') snd('count'); if (k === 'again') { if (R.P && R.on) this.go(true); else this.fresh('wait'); }"),
 ("if (this.st !== 'run' && this.st !== 'count') return null; let c = this.face_;","if (this.st !== 'run') return null; let c = this.face_;"),
 ("    if (this.st === 'count') put(String(Math.max(1, Math.ceil(this.n))), 104, 170, '#ffffff'); else { put(clock(this.left)","    { put(clock(this.left)"),
 ("V.fit(g, run ? clock(this.left) : String(Math.max(1, Math.ceil(this.n))), w / 2, 20.5","V.fit(g, clock(this.left), w / 2, 20.5"),
 ("V.fit(g, run ? num(this.score) + (this.run > 1 ? '   x' + Math.min(MOST, this.run) : '') : 'Get ready', w / 2, 42","V.fit(g, num(this.score) + (this.run > 1 ? '   x' + Math.min(MOST, this.run) : ''), w / 2, 42"),
 ("const on = (this.st === 'run' || this.st === 'count') && !this.H.calm;","const on = this.st === 'run' && !this.H.calm;"),
 ("b.textContent = run ? clock(this.left) : this.st === 'count' ? String(Math.max(1, Math.ceil(this.n))) : this.said;","b.textContent = run ? clock(this.left) : this.said;"),
 (" : this.st === 'count' ? 'count' : 'said'; }"," : 'said'; }"),
 (" #hero-clock.count b { font-size: 40px; }",""),
])
ed('raid.js',[
 ("      if (this.on && this.P) { if (!this.fighting) {","      const Q = this.round && this.round.leads ? this.round : null; if (this.on && this.P && Q) Q.lead(dt);      // (a round on: round_who.js says who's next)\n      if (this.on && this.P) { if (!this.fighting) {"),
 ("        else { if (!this.inside) for (let i = this.due.length - 1;","        else { if (!this.inside || Q) for (let i = this.due.length - 1;"),
 ("if (!this.due.length && !this.L.length && !(this.army && this.army.more)) this.won(); } } }","if (!Q && !this.due.length && !this.L.length && !(this.army && this.army.more)) this.won(); } } }"),
 ("o = _p, n = q.n || 0, ok","o = _p, n = q.n || (this.inside ? 2 : 0), ok"),
 ("f.pos.set(o.x, o.y + (fly ? 26 : 34), o.z);","f.pos.set(o.x, o.y + (q.y || (fly ? 26 : 34)), o.z);"),
 ("for (const M of this.L) if (M.st === 'leave' || !M.f.alive) n++; return n; }","for (const M of this.L) if (M.st === 'leave' || M.f.st === 'leave' || !M.f.alive) n++; return n; }"),
 ("setTimeout(() => { if (this.H.on && !this.H.dead) this.load(); }, 1500); }","this.load(); }"),
 ("it sets R.wait and R.wave itself, just before update (nothing comes till it's \"go\", then 5 to 8 s between them), and calls away() when time's up;","while round.leads it's round_who.js that puts them in R.due and R.army.due, robots and army together, indoors or out, and none of the turns and waits below count; and it calls away() when time's up;"),
 ("  // (the first of anything's the slow one:","  // (got ready while the suit goes on; but he's never kept waiting longer than that for it)\n  soon(ms) { return this.army || !this.on || this.broke ? Promise.resolve() : Promise.race([Promise.resolve(this.load()), new Promise(r => setTimeout(r, ms))]); }\n  // (the first of anything's the slow one:"),
])
ed('raid_mind.js',[
 ("    if (R.inside) { this.st = 'wait'; this.face(this.way, 2.5, dt);","""    // (in a round: each to a window or a door, and there it stands and looks in at him: round_who.js)
    const q = R.inside && R.round && R.round.leads ? R.round.post(this) : null; if (q) { this.st = 'wait'; const l = Math.hypot(q.x - p.x, q.z - p.z); if (l > 2.5 && this.stop > 1 && this.pace === 1 && this.leap(q.at)) return; if (l > 0.4 && (l > 1.5 || this.stop < 1)) { const run = l > 2.5; this.pose(run ? 'run' : 'walk'); this.face(Math.atan2(q.x - p.x, q.z - p.z), 6, dt); this.walk(q.x, q.z, run ? this.K.run : this.K.walk, dt); } else { this.face(this.way, 4, dt); this.still(dt); this.pose((this.jeerT -= dt) < 1.6 ? 'jeer' : 'stand'); if (this.jeerT < 0) { this.jeerT = rnd(5, 10); R.jeer(this); } } return; }
    if (R.inside) { this.st = 'wait'; this.face(this.way, 2.5, dt);"""),
 ("if (R.inside) { _b.copy(p); _b.y = Math.max(p.y, this.floor(p.x, p.z) + 3);","if (R.inside) { const q = R.round && R.round.leads ? R.round.post(this) : null; if (q) _b.set(q.x, q.y + Math.sin(this.bob * 1.7) * 0.15, q.z); else { _b.copy(p); _b.y = Math.max(p.y, this.floor(p.x, p.z) + 3); }"),
])
ed('army.js',[
 ("if (this.on && this.H.on && !R.inside) for (let i = this.due.length - 1;","if (this.on && this.H.on && (!R.inside || (R.round && R.round.leads))) for (let i = this.due.length - 1;"),
 ("  post(M) { const R = this.R, e = this.H.eye,","  post(M) { const R = this.R, q = R.inside && R.round && R.round.leads ? R.round.post(M) : null; if (q) { M.spot.copy(q.at); return; } const e = this.H.eye,"),
])
ed('raid_powers.js',[
 ("if (s < bs) { bs = s; b = M; } }\n    if (!b) { m.visible = false; return; }","if (s < bs) { bs = s; b = M; } }\n    if (R.inside && R.round && R.round.leads) b = R.round.way;      // (they're all outside: this way out)\n    if (!b) { m.visible = false; return; }"),
])
ed('hero.js',[
 ("two and a half minutes on the clock with them after him","three and a half minutes on the clock with them after him"),
 ("if (this.xr) await this.round.ready(); this.warmed = 'done';","if (this.xr) await this.round.ready(); if (!await quiet()) return; await this.raid.load(); this.warmed = 'done';      // (and whoever's coming for him: they're there the moment he's changed)"),
 ("this.card.pics.ahead(id, m.default.info.moves).then(() => lap('pictures'))]);","this.card.pics.ahead(id, m.default.info.moves).then(() => lap('pictures')), this.raid.soon(5000).then(() => lap('bad guys'))]);"),
 ("this.guard(this.trunk, 'update', dt); this.guard(this.round, 'update', dt);","this.guard(this.trunk, 'update', dt); if (!this.on) { this.look.copy(this.g.player.fwd); this.eye.copy(this.g.player.head); } this.guard(this.round, 'update', dt);"),
])
ed('card.js',[("Q ? `${R.left} left`","Q ? `${R.left} about`")])
ed('lines.js',[
 ("Two and a half minutes. That's shorter than my lunch.","Three and a half minutes. That's shorter than my lunch."),
 ("Two and a half minutes, and it didn't cost a penny!","Three and a half minutes, and it didn't cost a penny!"),
])
for p in F: open(S+p,'w',encoding='utf8').write(F[p])
print('done',len(F))
