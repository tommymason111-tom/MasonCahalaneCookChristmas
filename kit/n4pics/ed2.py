p='js/xmas/dream/steal.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
i=s.index("    if (!c.gun && c.loot && !c.asked && g && g.pistol"); j=s.index("\n",i)
s=s[:i]+"    this.stock(c, dt);"+s[j:]
r("c.sat = (c.sat || 0) + dt; const g = this.d.guns, p = this.p;","c.sat = (c.sat || 0) + dt; const p = this.p;")
r("if (c.lidTo > 0 && !c.loot && (c.shutT = (c.shutT ?? 2.2) - dt) <= 0)","if (c.lidTo > 0 && !c.loot && (c.shutT = (c.shutT ?? (c.gun ? 7 : 2.2)) - dt) <= 0)")
r("const show = c.loot && !lock &&","const show = (c.loot || c.lidTo > 0 && !!c.gun) && !lock &&")
i=s.index("  // the glove box: open it; and if it's open, take what's in there"); j=s.index("  // (where a ray meets it: its lid, or once that's down",i)
s=s[:i]+"""  // THERE'S ALWAYS A PISTOL IN THERE, but for when it's the one in your hand: got in the car again, got one out of another car, put yours away, begun again, it's no matter (they never run out, and one's as good as another). It's put in while the lid's shut, so
  // it's there as it opens. If they're not here yet the lid sticks, and comes open by itself the moment they are: it never opens on nothing, with the gun turning up after
  stock(c, dt) {
    const d = this.d, g = d.guns, live = this.live, ok = live && g && g.isReady; if (!ok) { if (c.gun) this.empty(c); if (live && !d.loading && (this.againT = (this.againT || 0) - dt) <= 0) { this.againT = 4; d.load(); } }
    else if (!c.gun && !c.lidTo && c.lidA < 0.02 && (c.loot || g.holding !== 'pistol')) { const m = c.gun = g.model('pistol', true); if (m) { m.root.traverse(q => { q.castShadow = false; }); m.root.position.set(-0.03, 0.022, 0.005); m.root.quaternion.setFromRotationMatrix(_m.makeBasis(_a.set(0, -1, 0), _b.set(0, 0, 1), _n.set(-1, 0, 0))); c.box.add(m.root); } }
    if (c.gun) c.gun.root.visible = c.lidA > 0.001 || c.lidTo > 0;
    if (!c.stuck) return; if (c.gun || !live) { const h = c.stuck.h; c.stuck = null; this.lift(c, h); } else if ((c.stuck.t += dt) > 15) { c.stuck = null; this.say("It's jammed. Give it a minute", 4); } else if ((c.stuck.n -= dt) <= 0) { c.stuck.n = 0.8; c.jog = 1; sfx('hit_plastic', this.lidAt(c, _p), 0.3); if (c.stuck.h) c.stuck.h.pulse(0.3, 30); } }
  get live() { const f = this.d.phase; return f === 'stolen' || f === 'on'; }
  empty(c) { const m = c.gun; c.gun = null; if (m) { m.root.removeFromParent(); m.dispose && m.dispose(); } }
  // the glove box: open it; and if it's open, take what's in there
  box(h = null) { const c = this.inn; if (!c || c.stuck) return; if (!c.lidTo) { if (c.loot && !c.gun && this.live) { c.stuck = { h, t: 0, n: 0 }; return; } this.lift(c, h); return; } if (c.gun) { this.take(c, h); return; } c.lidTo = 0; if (this.view) this.view.done = true; }
  lift(c, h) { c.lidTo = 1.3; c.shutT = undefined; sfx('hit_plastic', this.lidAt(c, _p), 0.5); sfx('thud', _p, 0.15); if (h) h.pulse(0.5, 40); if (!this.xr) this.view = { t: 0, yaw: null }; }
  // (into whichever hand it was that took it, from where it's lying)
  take(c, h) { const g = this.d.guns, r = c.gun.root, still = Math.abs(c.v) < 2; r.updateWorldMatrix(true, false); r.matrixWorld.decompose(OUT.p, OUT.q, _s); this.empty(c); c.loot = false; c.shutT = undefined; g.give('pistol', h, still ? OUT : null); if (h) h.pulse(0.8, 70); if (this.view) this.view.done = true; }
"""+s[j:]
r("label(c) { const d = this.dom, w = !c.loot ? '' : !c.lidTo ? 'GLOVE BOX' : c.gun ? 'TAKE IT' : '…';","label(c) { const d = this.dom, w = c.stuck ? '…' : c.lidTo > 0 ? (c.gun ? 'TAKE IT' : '') : c.loot ? 'GLOVE BOX' : '';")
r("const POINT = new THREE.Ray(),","const POINT = new THREE.Ray(), OUT = { p: V(), q: new THREE.Quaternion() },")
r("    this.K.gaps.hide(T); car.group.visible = true;","    this.d.load();      // (you've laid a hand on it: what's in its glove box is sent for now, so it's there by the time you're sat in it)\n    this.K.gaps.hide(T); car.group.visible = true;")
open(p,'w').write(s)
p='js/xmas/dream/steal_car.js'; s=open(p).read()
r("  // the glove box\n  glove(dt) { const d = this.lidTo - this.lidA; if (!d) return; this.lidA = Math.abs(d) < 0.004 ? this.lidTo : this.lidA + d * Math.min(1, dt * 9); this.lid.rotation.x = -this.lidA; }",
  "  // the glove box. (jog: 1 to 0, it's been tried and it's stuck: it rattles)\n  glove(dt) { const d = this.lidTo - this.lidA, j = this.jog || 0; if (!d && !j) return; if (j) this.jog = Math.max(0, j - dt * 3); this.lidA = Math.abs(d) < 0.004 ? this.lidTo : this.lidA + d * Math.min(1, dt * 9); this.lid.rotation.x = -this.lidA - 0.06 * (this.jog || 0) * Math.abs(Math.sin((this.jog || 0) * 9.4)); }")
open(p,'w').write(s)
p='js/xmas/dream/dream.js'; s=open(p).read()
r("  // you've got out of one you took: what was in its glove box is yours, had out or not (guns.js yours()), as soon as they're ready\n  out(c) { if (this.phase !== 'on' && this.phase !== 'stolen') return; this.owed = true; this.load(); if (c.gun) { c.gun.root.removeFromParent(); if (c.gun.dispose) c.gun.dispose(); c.gun = null; } c.loot = false; }",
  "  // you've got out of one you took: what was in its glove box is yours, had out or not (guns.js yours()), as soon as they're ready. (There's still one in there if you hadn't: steal.js stock())\n  out(c) { if (this.phase !== 'on' && this.phase !== 'stolen') return; this.owed = true; this.load(); c.lidTo = 0; c.stuck = null; }")
r("})().catch(e => { this.loading = null; console.warn('dream', e); })); }","})().catch(e => { console.warn('dream', e); for (const k of ['guns', 'cops', 'show']) { const p = this[k]; this[k] = null; if (p) try { p.dispose(); } catch (x) {} } this.loading = null; })); }      // (it didn't all get here: steal.js asks again in a few seconds)")
open(p,'w').write(s)
p='js/xmas/dream/guns.js'; s=open(p).read()
r("const car = this.driving;\n    // indoors","const car = this.driving; if (!xr && this.main !== 'right') this.swap('right');\n    // indoors")
open(p,'w').write(s)
