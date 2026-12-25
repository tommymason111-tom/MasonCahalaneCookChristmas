R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/xmas/hero/'
F={}
def ed(p,L):
    s=F.get(p) or open(R+p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:140]); s=s.replace(a,b)
    F[p]=s
def cut(p,a,b,new):
    s=F.get(p) or open(R+p,encoding='utf8').read(); i=s.index(a); j=s.index(b,i); F[p]=s[:i]+new+s[j:]
ed('hero.js',[
 ("this.who = null; this.info = null; this.busy = null; this.dead = false;","this.who = null; this.info = null; this.next = null; this.kits = new Map(); this.steps = []; this.whole = false; this.dead = false;"),
 ("this.noises = null; this.card","this.card"),
 ("return !!WHO[id] && !this.busy && !this.calm","return !!WHO[id] && !this.calm"),
 ("pick(id) { if (id === this.on) return; this.wear(id).then(y => { if (!y && !this.dead) { this.card.turned(); this.screen.turned(); } }); this.card.turned(); this.screen.turned(); }","pick(id) { if (id !== this.on) this.wear(id); }"),
 ("const [fx, no, sm, su, sa] = await Promise.all([import('./fx.js'), import('./noise.js'), import('./smash.js')","const [fx, sm, su, sa] = await Promise.all([import('./fx.js'), import('./smash.js')"),
 ("this.fx = f; this.noises = no; })()","this.fx = f; })()"),
 ("hum(kind) { return this.noises ? this.noises.hum(kind) : { set() {}, stop() {} }; }","hum(kind) { return noises.hum(kind); }"),
 ("noise(id, pos = null, k = 1) { if (this.noises) try { this.noises.noise(id, pos, k); }","noise(id, pos = null, k = 1) { try { noises.noise(id, pos, k); }"),
])
cut('hero.js',"  // (what's solid about the house, sorted","  // (quick: into another one, not back to his jumper)","""  // (what's solid about the house, sorted: solid.js. The game does it when it's nothing else to do; he'll be flying about it)
  async sorted() { const so = this.g.solid; for (let i = 0; so && !so.done && i < 900 && !this.dead; i++) { so.tick(this.xr ? 1 : 3); await picture(); } }
  // (on a headset their shaders are on the list that comes with the game, but nobody makes them till they're wanted, one at a time with a breather between: shaderahead.js. what: 2 the suits, 3 whoever comes for him)
  shaders(what) { const A = this.o.shaders; return A ? A.want(what, true) : null; }
  // EVERYTHING ABOUT ONE OF THEM, made once and kept till the house is shut: what he can do (h: put on and taken off after that, never made again: keep.js), his suit on the chip, the little pictures of his moves
  kit(id) {
    let K = this.kits.get(id); if (K) return K; this.kits.set(id, K = { id, info: null, h: null, new: null, done: false, all: null }); const t0 = performance.now();
    K.all = (async () => {
      const C = (await FILES[id]()).default; K.info = C.info; await this.base(); if (this.dead) return;
      await Promise.all([this.suit.load(id), (async () => { const h = new C(this); await h.load(); if (this.dead) { if (h.dispose) h.dispose(); return; } await picture(); K.new = remember(h, this); K.h = h; })(), this.card.pics.ahead(id, C.info.moves)]); K.done = true; K.ms = Math.round(performance.now() - t0);
    })().catch(e => { console.warn('hero ' + id, e); this.kits.delete(id); if (this.dead) return; if (this.next === id) { this.next = null; this.body.off(); this.turned(); } else if (this.on === id && !this.who) this.off(); }); return K; }
  // GOT READY AHEAD: ten seconds after he's in, or the moment he opens the menu, a sliver of a picture at a time. All four of them, in the order they're offered, then whoever comes for him. If he's changed before one's ready, that one's made first
  async warm() {
    const quiet = async () => { while (!this.dead && (this.calm || this.next || (this.on && !this.whole))) await new Promise(r => setTimeout(r, 200)); if (this.dead) throw GONE; }, T = this.stages = [], t0 = performance.now(), lap = async (n, p) => { await quiet(); await p(); T.push(n + ' ' + Math.round(performance.now() - t0)); };
    try {
      await lap('shaders', () => this.shaders(2)); await lap('effects', () => this.base()); for (const id of offered()) await lap(id, () => this.kit(id).all);
      await lap('sky', async () => (await import('./sky.js')).Sky.of(this)); await lap('bad guys', () => this.raid.load()); await lap('solid', () => this.sorted()); if (this.xr) await lap('board', () => this.round.ready()); await lap('him', () => this.suit.whole(this.g.me)); this.warmed = 'done';
    } catch (e) { if (e !== GONE) console.warn('hero, ahead', e); } }

  // INTO ONE OF THEM, in the very picture he's pressed it: the light, the noise, the suit and what he can do. (Pressed before it's all been got ready? The noise and the great jumps at once, and the rest the moment each bit's there: he's never kept waiting for the lot)
  wear(id) {
    if (!WHO[id] || this.dead || this.calm || this.g.modeId !== 'roam') return false; if (this.on === id || this.next === id) return true; this.took = []; this.at = performance.now(); this.next = id; this.noise('change', null, 0.8); for (const h of this.hands) this.buzz(h, 0.5, 60); const K = this.kit(id);
    if (this.fx) this.into(id); else { this.body.on(); this.turned(); this.base().then(() => { if (this.next === id && !this.dead) this.into(id); }, () => {}); } if (!K.done && !this.warmed) this.shaders(2); return true; }
  into(id) { if (this.on) this.off(true); this.next = null; this.on = id; this.whole = false; this.lits.clear(); this.waits.clear(); this.body.on(); this.flash(id); this.put(); this.steps = [() => { this.smash.on(); this.lines.on(id); this.say('on'); }, () => this.raid.start(), () => this.turned()]; }
  // (whatever's there by now that he hasn't got on)
  put() {
    const id = this.on, K = this.kits.get(id), lap = (n) => { if (this.took.length < 9) this.took.push(n + ' ' + Math.round(performance.now() - this.at)); }; if (!K) return;
    if (this.suit.id !== id && this.suit.have.has(id)) { this.suit.on(id); lap('suit'); } if (!this.info && K.info) { this.info = K.info; if (!this.steps.length) this.turned(); } if (!this.who && K.h) { this.who = K.h; back(K.new); K.h.on(); lap('moves'); } this.whole = !!this.who && this.suit.id === id; }
  turned() { this.card.turned(); this.screen.turned(); }
""")
ed('hero.js',[
 ("const id = this.on; if (!quick) this.busy = null; if (!id) return; if (!quick) this.say('off'); const last = quick || this.dead || !this.fx ? null : id; this.on = null; const h = this.who; this.who = this.info = null;","const id = this.on; if (!quick && this.next) { this.next = null; if (!id) { this.body.off(); this.turned(); } } if (!id) return; if (!quick) this.say('off'); const last = quick || this.dead || !this.fx ? null : id; this.on = null; this.steps.length = 0; const h = this.who; this.who = this.info = null;"),
 ("[['hero', () => h.off()], ['smash', () => this.smash.off()], ['suit', () => this.suit.off()],","[['hero', () => h && h.off()], ['smash', () => this.smash.off()], ['suit', () => this.suit.off(quick)],"),
 ("this.guard(this.round, 'clear'); } this.card.turned(); this.screen.turned(); }","this.guard(this.round, 'clear'); this.steps.push(() => this.turned()); } }"),
 (".multiplyScalar(0.5 * k), 3, i & 1 ? a : b); } this.noise('change', null, 0.8 * k); }",".multiplyScalar(0.5 * k), 3, i & 1 ? a : b); } }"),
 ("if (last) this.flash(last, 0.5);","if (last) { this.flash(last, 0.5); this.noise('change', null, 0.4); }"),
 ("this.t += dt; if (!this.warmed && this.t > 1.5 && this.still && this.g.modeId === 'roam' && !this.calm) { this.warmed = 'going'; this.warm(); }","this.t += dt; if (!this.warmed && (this.t > SOON ? this.still : this.choosing) && this.g.modeId === 'roam' && !this.calm) { this.warmed = 'going'; this.warm(); } if (this.steps.length) try { this.steps.shift()(); } catch (e) { console.warn('hero on', e); } if (this.on && !this.whole) this.put();"),
 ("this.guard(this.lines, 'update', dt); this.fx.update(dt); }","this.guard(this.lines, 'update', dt); this.fx.update(dt); }\n  // (he's looking at the menu, on his wrist or on the screen)\n  get choosing() { const w = this.g.wrist; return this.xr ? !!(w && w.open) : !!this.screen.menu; }"),
 ("if (this.on && (this.calm || this.g.modeId !== 'roam')) {","if (this.next && !this.on && (this.calm || this.g.modeId !== 'roam')) this.off(); if (this.on && (this.calm || this.g.modeId !== 'roam')) {"),
 ("dispose() { this.off(); this.dead = true;","dispose() { this.off(); this.dead = true; for (const K of this.kits.values()) if (K.h && K.h.dispose) try { K.h.dispose(); } catch (e) { console.warn('hero dispose', e); } this.kits.clear(); this.steps.length = 0;"),
])
F['suit.js']=open(R+'suit.js',encoding='utf8').read()
ed('suit.js',[("import { onLeave } from '../../pace.js';","import { onLeave, picture } from '../../pace.js';"),
 ("P[i] = J.lo[c] + q[i] / 65535 * (J.hi[c] - J.lo[c]); }\n","P[i] = J.lo[c] + q[i] / 65535 * (J.hi[c] - J.lo[c]); } await picture();\n"),
 ("  if (L.length) { S.armL = arm(1); S.armR = arm(-1); } return S; }","  if (L.length) { await picture(); S.armL = arm(1); await picture(); S.armR = arm(-1); } return S; }"),
 ("m.geometry = D.head; if","m.geometry = D.head; if"),
 ("  off(quick = false) { for","  // (the whole of him, for the mirrors: what's left of his own skin under each kind of suit, worked out before it's wanted)\n  async whole(me) { const m = me && me.rag && me.rag.mesh; if (m && !me.rag.suited) for (const h of [false, true]) { await picture(); if (this.H.dead) return; headFor(m.geometry, h); } }\n  off(quick = false) { for"),
 ("head: headOnly(m.geometry, !!S.J.bare && !S.J.bare.skin)","head: headFor(m.geometry, !!S.J.bare && !S.J.bare.skin)"),
 ("if (D.g) D.g.dispose(); D.head.setIndex(null); }","if (D.g) D.g.dispose(); }"),
 ("export function dress(rag, S) {","// (once for each kind, and kept as long as he is)\nconst HEADS = new WeakMap(); const headFor = (geo, hands) => { let q = HEADS.get(geo); if (!q) HEADS.set(geo, q = []); return q[+hands] || (q[+hands] = headOnly(geo, hands)); };\nexport function dress(rag, S) {"),
])
s=F['suit.js']; i=s.index("  async fit(S) {"); j=s.index("  // (not made yet? Then it goes on",i)
s=s[:i]+"""  // (its shaders are made and its pictures sent now, on a stand-in for each way it's worn: nothing's left for when it goes on)
  async fit(S) {
    const H = this.H, G = new THREE.Group(), L = [], B = S.J.bare; G.name = 'suit: ahead'; G.add(new THREE.Mesh(S.armL || new THREE.BoxGeometry(0.1, 0.1, 0.1), S.mats.arm)); this.hands((s, model) => L.push([s, model]));
    for (const [s, model] of L) {
      const m = skinOf(model), D = model.userData.suited; if (!m) continue; if (G.children.length < 2) { const b = new THREE.SkinnedMesh(S.body, S.mats.body); b.bind(m.skeleton, m.bindMatrix); b.receiveShadow = b.castShadow = true; G.add(b); } if (B && !(B.big > 1) && !B.skin) continue;
      await picture(); if (H.dead) return; const own = { geometry: D ? D.geo : m.geometry, material: D ? D.mat : m.material, skeleton: m.skeleton }, k = new THREE.SkinnedMesh(B ? B.big > 1 ? strongGeo(S, s, own) : own.geometry : gloveGeo(S, s, own.geometry), B ? skinFor(S, s, own) : S.mats.hand); k.bind(m.skeleton, m.bindMatrix); G.add(k); }
    await H.ready(G); G.clear(); }
"""+s[j:]
F['suit.js']=s
ed('noise.js',[("tone(c, o, t + 0.3, 'sine', 92, 38, 0.5, 0.8); for (const f of [196, 294, 392]) tone(c, o, t + 0.24,","tone(c, o, t + 0.06, 'sine', 92, 38, 0.5, 0.8); for (const f of [196, 294, 392]) tone(c, o, t + 0.01,"),("air(c, N, o, t + 0.3, 'lowpass', 1300, 140, 0.8, 0.6, 0.6, 0.08); tone(c, o, t + 0.06","air(c, N, o, t + 0.06, 'lowpass', 1300, 140, 0.8, 0.6, 0.6, 0.04); tone(c, o, t + 0.06")])
# the card and the screen: no more waiting to show
cut('card.js',"  // (pressed, and it's on its way: the whole card says so)\n","  choose(g, w, h) {","")
ed('card.js',[("return this.H.busy && p !== 'usual' && p !== 'tip' ? this.changing(g, w) : p === 'usual'","return p === 'usual'"),(" if (H.busy) s += 7 + Math.floor(this.t * 2.5) % 4;"," if (H.next) s += 7;"),("wait = id === H.busy,","wait = id === H.next,"),("`${wait ? 'x' : 'x'}`" if False else "wait ? 'Changing…' : `${W.power}, ${W.credit}${me ? ' (on now)' : ''}`","`${W.power}, ${W.credit}${me ? ' (on now)' : ''}`")])
ed('screen.js',[("t.textContent = H.busy ? 'GETTING READY' : W ? 'MOVES' : 'POWERS'","t.textContent = W ? 'MOVES' : 'POWERS'"),("if (this.menu && !this.H.busy) this.shut(); else if (this.menu) this.fill();","if (this.menu) this.shut();"),(" if (H.busy) b.disabled = true;",""),("${H.busy === id ? 'Changing…' : esc(q.power + ', ' + q.credit)}","${esc(q.power + ', ' + q.credit)}")])
ed('trunk.js',[("this.k > 0.9 && !H.busy)","this.k > 0.9 && !H.next)"),("H.xr || H.busy ||","H.xr || H.next ||")])
s=open(R+'round.js',encoding='utf8').read(); assert s.count("!!H.busy")==1 and s.count("!this.H.busy")==1; F['round.js']=s.replace("!!H.busy","!!H.next").replace("!this.H.busy","!this.H.next")
cut('raid.js',"  // (got ready while the suit goes on; but he's never kept","  // (the first of anything's the slow one","")
for p in F: open(R+p,'w',encoding='utf8').write(F[p])
