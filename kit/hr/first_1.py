T='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/'
def ed(p,L):
    s=open(T+p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:160]); s=s.replace(a,b)
    open(T+p,'w',encoding='utf8').write(s)
ed('xmas/hero/raid_shots.js',[
 ("  bolt(from, by, off = 0) { const o","  bolt(from, by, off = 0) { if (!this.ok) return; const o"),
 ("  lump(from, by) { const o","  lump(from, by) { if (!this.ok) return; const o"),
 ("  update(dt) {","  update(dt) { if (!this.ok) return;      // (they're here a moment before what they fire is: raid.js)"),
])
ed('xmas/hero/raid.js',[
 ("""  load() { if (this.F || this.coming || !this.on) return this.coming; return this.coming = (async () => {
    const H = this.H; H.shaders(3); const [""","""  // (THE ROBOTS FIRST: the moment one of them's ready, and what he does to them, the clock's off and it's on its way down. What they fire is there before it's landed; then the squad; then the helicopter, the jet and the truck.
  //  He's in a suit already? Then they're what's being waited for: every bit of it in the very next picture, and nobody else's suit till they're here. hero.js H.soon)
  get busy() { return this.on && !this.broke && (!this.P || !!this.coming); }
  // (a promise: the first of them's ready to come, or none's going to)
  here() { if (this.P || !this.on || this.broke) return Promise.resolve(); this.load(); return this.nearly; }
  load() { if (this.F || this.coming || !this.on) return this.coming; const p = this.nearly = this.robots().catch(e => { console.warn('hero, robots', e); this.broke = true; }); return this.coming = p.then(() => this.rest()).finally(() => { this.coming = null; }); }
  async robots() {
    const H = this.H; H.shaders(3); const ["""),
 ("""    await H.shaders(3); if (H.dead) return; const F = new (f.Foes || f.default)(H); await F.load(); if (H.dead) { F.dispose(); return; } await this.first(F, ['walker', 'flyer', 'big']); const S = new s.Shots(this); await S.load(); this.join(F);""",
  """    const F = new (f.Foes || f.default)(H), P = new p.Powers(this), S = new s.Shots(this), over = () => { if (H.dead) for (const o of [S, P, F]) o.dispose(); return H.dead; };
    await H.shaders(3, '#define USE_BATCHING'); if (H.dead) return; await Promise.all([F.load(), P.load()]); if (over()) return; await this.first(F, ['walker', 'flyer', 'big']); if (over()) return; this.join(F);"""),
 (""" const P = new p.Powers(this); await P.load(); if (H.dead) { S.dispose(); P.dispose(); F.dispose(); return; } this.F = F; this.shots = S; this.P = P;
    if (ARMY) try { const A = new (await import('./army.js')).Army(this); await A.load(); if (H.dead) A.dispose(); else { for (const q of this.sets) if (q !== F) await this.first(q); this.army = A; } } catch (e) { console.warn('hero, army', e); } })().catch(e => { console.warn('hero, robots', e); this.broke = true; }).finally(() => { this.coming = null; }); }""",
  """ this.F = F; this.shots = S; this.P = P; await S.load(); }
  async rest() {
    const H = this.H, F = this.F; if (!ARMY || !F || H.dead) return; let A = null; try { A = new (await import('./army.js')).Army(this); await A.load(true); if (H.dead) { A.dispose(); return; } const had = new Set([F]); for (const q of this.sets) if (!had.has(q)) { had.add(q); await this.first(q); } if (H.dead) { A.dispose(); return; } this.army = A;
      if (A.rest) await A.rest(); for (const q of this.sets) if (!had.has(q) && !H.dead) await this.first(q); } catch (e) { console.warn('hero, army', e); } }"""),
 ("S.clear(); } await picture(); if (H.dead) return; }","S.clear(); } await H.turn(); if (H.dead) return; }"),
 ("m.updateMatrixWorld(); } await picture(); } if (free())","m.updateMatrixWorld(); } await H.turn(); } if (free())"),
 ("""if (this.on && !this.broke && !this.army) { const H = this.H, K = H.kits.get(H.on); (K ? K.more() : Promise.resolve()).then(() => { if (H.on && !H.dead && this.on) this.load(); }); } }      // (his own things first, if he's been too quick for them)""",
  """if (this.on && !this.broke && !this.army) { const H = this.H, K = H.kits.get(H.on); (K ? K.all : Promise.resolve()).then(() => { if (H.on && !H.dead && this.on) this.load(); }); } }      // (the suit, his hands and the first of what he does before them, if he's been too quick for that. The rest of what he does after: hero.js wear)"""),
])
s=open(T+'xmas/hero/raid.js',encoding='utf8').read(); print('picture left', s.count('picture()'))
if s.count('picture()')==0: ed('xmas/hero/raid.js',[("import { picture } from '../../pace.js';\n","")])
ed('early.js',[
 ("export async function inParts(o, on = () => true) {\n  if (!G) return; const { scene } = G, ok = () => on() && !!G && G.scene === scene; await sendOff(o.geometry, ok);",
  "export async function inParts(o, on = () => true, first = NO) {\n  if (!G) return; const { scene } = G, picture = first.turn || turn, ok = () => on() && !!G && G.scene === scene; await sendOff(o.geometry, ok, picture);"),
 ("o.castShadow = s; scene.add(o); await turn(); } }","o.castShadow = s; scene.add(o); await picture(); } }"),
 ("//   await inParts(o, on)         a great lot","//   await inParts(o, on, first)  a great lot"),
])
ed('shaderahead.js',[
 ("//   .said()    ","//   .some(3, line)          the same, but only those with that line in them (they're started from the top of the list). A promise\n//   .hurry(fn)              fn(): is somebody stood waiting for them this very moment? Then there's less of a breather between\n//   .said()    "),
 ("  const tell = () => { for (const [n, q] of wants) if (dead || (!todo.some(o => o.late === n && (o.h === '' || o.h.includes(place()[0]))) && ![...going].some(g => g.n === n))) q.go(); };",
  "  let brisk = () => false; const with_ = (o, k) => k < 0 || (!!o.L && lines.n.subarray(o.L[0][0], o.L[0][1]).includes(k));\n  const tell = () => { for (const { n, k, go } of wants.values()) if (dead || (!todo.some(o => o.late === n && (o.h === '' || o.h.includes(place()[0])) && with_(o, k)) && ![...going].some(g => g.n === n && with_(g.o, k)))) go(); };"),
 ("const want = (n, now = false) => { if (now) first = n; let q = wants.get(n); if (!q) { q = {}; q.p = new Promise(r => { q.go = r; setTimeout(r, 25000); }); wants.set(n, q); } if (wake) wake(); tell(); return q.p; };",
  "const want = (n, now = false, k = -1) => { if (now) first = n; const id = k < 0 ? n : n + ' ' + k; let q = wants.get(id); if (!q) { q = { n, k }; q.p = new Promise(r => { q.go = r; setTimeout(r, 25000); }); wants.set(id, q); } if (wake) wake(); tell(); return q.p; };\n  const some = (n, line) => { const all = want(n, true), k = lines ? lines.t.indexOf(line) : -1; return k < 0 ? all : want(n, true, k); };"),
 ("going.add({ p, n: o.late,","going.add({ p, o, n: o.late,"),
 ("o.late > 1 && o.late === first ? 110 : 250);","o.late > 1 && o.late === first ? (brisk() ? 16 : 110) : 250);"),
 ("want, keep, stop:","want, some, hurry: (fn) => { brisk = fn || (() => false); }, keep, stop:"),
])
ed('xmas/hero/hero.js',[
 ("this.wanted = () => !!this.hurry;","this.wanted = () => this.soon; if (o.shaders && o.shaders.hurry) o.shaders.hurry(this.wanted);"),
 ("this.bite = async () => { if (!this.hurry) return step();","this.bite = async () => { if (!this.soon) return step();"),
 ("  shaders(what) { const A = this.o.shaders; return A ? A.want(what, true) : null; }","  // (line: only those with that line in them)\n  shaders(what, line) { const A = this.o.shaders; return !A ? null : line && A.some ? A.some(what, line) : A.want(what, true); }"),
 ("while (!this.dead && (this.calm || this.next || (this.on && !this.whole)))","while (!this.dead && (this.calm || this.next || (this.on && (!this.whole || this.raid.busy))))"),
 ("await lap('shaders', () => this.shaders(2)); await lap('files', () => this.base()); this.suits.fetched(offered()); const ids = [this.first, ...offered().filter(id => id !== this.first)]; for (const id of ids) await lap(id, () => this.kit(id).all);",
  "await lap('files', () => this.base()); const ids = [this.first, ...offered().filter(id => id !== this.first)]; await lap(this.first, () => this.kit(this.first).all); await lap('bad guys', () => this.raid.load()); this.suits.fetched(offered()); await lap('shaders', () => this.shaders(2)); for (const id of ids.slice(1)) await lap(id, () => this.kit(id).all);"),
 ("      await lap('bad guys', () => this.raid.load()); await lap('solid'","      await lap('solid'"),
 ("All four of them, in the order they're offered, then the rest of what they do, then whoever comes for him.","The one he wore last, then whoever comes for him (they're after him the moment it's on), then the other three, then the rest of what they all do."),
 ("if (!K.done) K.more().then(() => this.after()).then(","if (!K.done) K.all.then(() => this.raid.here()).then(() => K.more()).then(() => this.after()).then("),
 ("if (this.ups.length && this.hurry) for (let i = 0; i < 3 && this.ups.length; i++) this.ups[0]();","if (this.ups.length && this.soon) for (let i = this.hurry ? 3 : 2; i > 0 && this.ups.length; i--) this.ups[0]();"),
 ("  get hurry() {","  // (soon: that, or he's in it and nobody's come for him yet, because they're still being got ready)\n  get soon() { return !this.dead && (!!this.hurry || (!!this.on && this.raid.busy)); }\n  get hurry() {"),
 ("() => (this.hurry ? 4 : 1), 5e5)","() => (this.hurry ? 4 : this.soon ? 2 : 1), 5e5)"),
 ("await inParts(m, () => !this.dead);","await inParts(m, () => !this.dead, this.wanted);"),
 ("dispose() { this.off(); this.dead = true;","dispose() { this.off(); this.dead = true; if (this.o.shaders && this.o.shaders.hurry) this.o.shaders.hurry(null);"),
])
