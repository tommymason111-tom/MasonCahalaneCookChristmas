def edit(p, L):
    p='js/xmas/hero/'+p; s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(p,a[:90],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('js/xmas/hero/snow_more.js').read()
s=s.replace("// THE REST OF WHAT THE VANISHER DOES (snow.js): a thing from across the room that's suddenly in his hand; three of him made of snow, who do whatever he does till somebody touches one; and a snowstorm in a room that puts everything back.","// THE REST OF VANISHING (snow.js): a thing from across the room that's suddenly in his hand, and a snowstorm in a room that puts everything back where it lives.")
s=s.replace("const LAST = 26, BLOW = 3.4, FAR = 13;      // (how long the snow ones stand there; how long the storm blows, and how far off it still tidies)","const BLOW = 3.4, FAR = 13;      // (how long the storm blows, and how far off it still tidies)")
s=s.replace("this.men = []; ","").replace(", _m = new THREE.Matrix4(), _n = new THREE.Matrix4()","")
a=s.index("  async load() {"); b=s.index("  off() {"); s=s[:a]+s[b:]
s=s.replace("this.H.hush && 0; for (const m of [...this.men]) this.gone(m); ","").replace(" if (this.mat) this.mat.dispose();","")
a=s.index("  // ---------------------------------------------------------------- three of him"); b=s.index("  // ---------------------------------------------------------------- the storm"); s=s[:a]+s[b:]
s=s.replace(" for (let i = this.men.length - 1; i >= 0; i--) this.stand(this.men[i], dt);","")
open('js/xmas/hero/snow_more.js','w').write(s)
edit('snow.js',[
 ("import { Folk } from './folk.js';","import { Folk, thing } from './folk.js'; import { More } from './snow_more.js';"),
 ("//   HAT      reach up","//   STEAL    point at something to eat, or anything lying about, and squeeze the grip: gone from there, and in your hand (snow_more.js, and the storm)\n//   STORM    both hands up in the air and both triggers: a snowstorm all round the room, and everything's back where it lives\n//   HAT      reach up"),
 ("    { id: 'skip',","    { id: 'steal', name: 'STEAL', key: 'B', how: { vr: 'Point at a mince pie, or anything lying about, and squeeze the grip', phone: 'Look at a mince pie, or anything lying about, and tap', pc: 'Look at a mince pie, or anything lying about, and press B' } },\n    { id: 'storm', name: 'SNOWSTORM', key: 'G', secs: 3.5, how: { vr: 'Both hands up in the air and both triggers: everything goes back where it lives', phone: 'Tap, and everything goes back where it lives', pc: 'Press G, and everything goes back where it lives' } },\n    { id: 'skip',"),
 ("this.folk = new Folk(H, 40);","this.folk = new Folk(H, 40); this.more = new More(H, this); this.up = [false, false];"),
 ("this.held = []; this.hat.off();","this.held = []; this.hat.off(); this.more.off();"),
 ("    if (k === 'trigger') { this.by = h;","    if (k === 'trigger') { const high = (q) => q.here && q.palm.y > this.H.eye.y + 0.12; if (high(h) && high(this.H.hands[1 - h.i]) && !this.hat.by) { this.up[h.i] = true; if (this.up[1 - h.i]) { this.up[0] = this.up[1] = false; this.more.storm(); } return true; } this.by = h;"),
 ("if (c) return this.swap(c, h); return false; }\n  release(h, k) {","if (c) return this.swap(c, h); const q = thing(this.H, h.palm, h.aim); return q ? this.more.steal(q, h) : false; }\n  release(h, k) { if (k === 'trigger') this.up[h.i] = false;"),
 ("if (id === 'hat') return this.hat.tap(); return false; }","if (id === 'hat') return this.hat.tap(); if (id === 'steal') { const q = thing(H, H.eye, H.look, 14); return q ? this.more.steal(q, h) : false; } if (id === 'storm') return this.more.storm(); return false; }"),
 ("this.hat.update(dt); this.smoke.update(dt); }","this.hat.update(dt); this.more.update(dt); this.smoke.update(dt); }"),
])
edit('tinsel_more.js',[
 ("import { sfx } from '../../audio.js';\n","import { thing, where, carry, give } from './folk.js';\n"),
])
s=open('js/xmas/hero/tinsel_more.js').read()
a=s.index("  thing(from, way) {"); b=s.index("  // ---------------------------------------------------------------- a bauble bomb")
s=s[:a]+"""  thing(from, way) { return thing(this.H, from, way, REACH); }
  yank(q, h) { const from = where(q, V()), l = this.T.shoot(h, from); this.pull = { q, h, l, t: 0, from }; this.T.sound.bells(true, 0.8); this.H.buzz(h, 0.5, 40); this.H.did('yank'); return true; }
  yanking(dt) { const p = this.pull, h = p.h, q = p.q; if (!q.it || q.it.dead || !h.here) { if (p.l) p.l.drop(); this.pull = null; return; } p.t += dt; if (p.t < 0.14) { where(q, p.from); if (p.l) p.l.end.copy(p.from); return; } const e = clamp((p.t - 0.14) / 0.34, 0, 1); _a.lerpVectors(p.from, h.palm, e * e); _a.y += Math.sin(e * Math.PI) * 0.35; carry(q, _a); if (p.l) p.l.end.copy(_a);
    if (e >= 1) { if (p.l) p.l.hide(); this.pull = null; give(this.H, q, h, !this.H.xr || h.trigger); this.H.buzz(h, 0.7, 40); this.H.noise('pop', _a, 0.4); } }

"""+s[b:]
s=s.replace("whipped into your hand: food and drink, wherever it is, even out of somebody else's","whipped into your hand: food and drink, and anything lying about that isn't too big")
open('js/xmas/hero/tinsel_more.js','w').write(s)
s=open('js/xmas/hero/tinsel.js').read().replace("Point at something to eat or drink and pull the trigger'","Point at food, or anything lying about, and pull the trigger'").replace("Look at something to eat or drink and tap'","Look at food, or anything lying about, and tap'").replace("Look at something to eat or drink and press G'","Look at food, or anything lying about, and press G'")
open('js/xmas/hero/tinsel.js','w').write(s)
