import sys
D=sys.argv[1]
def ed(f, L):
    p=D+'/'+f; t=open(p,encoding='utf8').read()
    for a,b in L:
        n=t.count(a)
        if n!=1: print('!!',f,n,a[:90]); sys.exit(1)
        t=t.replace(a,b)
    open(p,'w',encoding='utf8').write(t)
ed('guns_police.js',[
 (" S.cut_ = 0;",""),
 (" if (this.warm !== c.wheels.material) this.warm = c.wheels.material;",""),
 ("    const c = A.who, G = this.G, pel = kind === 'pellet', some","    d = _dir.copy(d); const c = A.who, G = this.G, pel = kind === 'pellet', some"),
 ("G.land(_o.clone(), d, _p.clone()","G.land(_o.clone(), d.clone(), _p.clone()"),
 ("_back = V(), _one","_back = V(), _dir = V(), _one"),
 ("  stop() { for (const [c, S]","  // (what'll be wanted, made as you drive off, so nothing is with the first shot)\n  start() { this.stop(); const K = this.C && this.C.kit; if (!K || !K.wheel) return; if (!this.rub) this.rags(); this.panes(K.shutGlass); this.panes(K.open[1][0]); for (const q of K.doors) { const p = q.find(e => e[1] === K.pane); if (p) this.panes(p[0]); } }\n  stop() { for (const [c, S]"),
])
ed('guns.js',[
 ("import { Alive } from './guns_alive.js';","import { Alive } from './guns_alive.js';\nimport { Police } from './guns_police.js';"),
 ("//   guns_true.js  what's really drawn there, and the holes    guns_aim.js  the line and the ring where it's pointing    guns_wheel.js  the weapon wheel","//   guns_true.js  what's really drawn there, and the holes    guns_aim.js  the line and the ring where it's pointing    guns_wheel.js  the weapon wheel\n//   guns_police.js  their cars: through the windows, and the tyres"),
 ("this.hits = new Hits(this.d); this.fx.then = () => this.hits.true.follow(this.fx);","this.hits = new Hits(this.d); this.police = this.hits.police = new Police(this); this.fx.then = () => { this.police.follow(); this.hits.true.follow(this.fx); };"),
 ("  start() { if (!this.isReady) return; this.lying.start(this.d.at); }","  start() { if (!this.isReady) return; this.lying.start(this.d.at); this.police.start(); }"),
 ("const who = A.who; if (who && who.isCar) { this.dent(","const who = A.who; if (who && who.isCar && this.police.shot(A, o, A.dir, kind, power, see)) return; if (who && who.isCar) { this.dent("),
 ("this.hits.true.tick(at); this.hits.true.update(dt, this.fx, at); this.fx.update(dt);","this.hits.true.tick(at); this.police.update(dt); this.hits.true.update(dt, this.fx, at); this.fx.update(dt);"),
])
ed('guns_fx.js',[("if (this.then && this.n) this.then();","if (this.then) this.then();")])
ed('guns_alive.js',[("LIKE[id].lit * 0.7","(LIKE[id] || LIKE.pistol).lit * 0.7")])
ed('guns_true.js',[
 ("W.d = t * k; T.face(","W.d = t * k; W.tri = T.tri; T.face("),
 ("  car(c, o, d, W) { if (!this.by(","  car(c, o, d, W) { if (c.big || !this.by("),
 ("if (c.isCar) this.tree(c.shut.geometry); }","if (c.isCar && !c.big) this.tree(c.shut.geometry); }"),
])
ed('guns_hits.js',[
 ("on: null, glass: false, wheel: false });","on: null, glass: false, wheel: false, tyre: -1, tri: -1 });"),
 ("out.who = null; out.helped = false; out.dir.copy(d);","out.who = null; out.tyre = -1; out.helped = false; out.dir.copy(d);"),
 ("  aim(o, d, max = 160, wide = 0) {\n","  aim(o, d, max = 160, wide = 0) { const A = this.them(o, d, max, wide); if (this.police) this.police.tyre(A, o, d, max, wide); return A; }      // (or one of their tyres: guns_police.js. A.tyre says which)\n  them(o, d, max, wide) {\n"),
 ("A.on = null; A.glass = A.wheel = false; A.dir.copy(d);","A.on = null; A.glass = A.wheel = false; A.tyre = A.tri = -1; A.dir.copy(d);"),
 ("A.glass = W.glass; A.wheel = W.wheel; }","A.glass = W.glass; A.wheel = W.wheel; A.tri = W.tri; }"),
])
ed('guns_sfx.js',[
 ("""* 1.1) * 0.6; } return o; },
};""","""* 1.1) * 0.6; } return o; },
  // a tyre going, and the air out of it; what's left of one slapping round; a window coming out all at once; a horn with somebody slumped on it
  burst: () => make(0.95, (o, n) => { const a = hush(n, (t) => 700 + 6000 * Math.exp(-t / 0.018)), h = hush(n, (t) => 2000 + 4200 * Math.exp(-t / 0.35), 900); let ph = 0; for (let i = 0; i < n; i++) { const t = i / RATE; ph += TAU * (58 + 170 * Math.exp(-t / 0.028)) / RATE; o[i] = Math.tanh((a[i] * 11 * Math.exp(-t / 0.045) + Math.sin(ph) * 1.4 * Math.exp(-t / 0.075)) * 2.2) + h[i] * 3.4 * Math.exp(-t / 0.24) * Math.min(1, t / 0.03) * (0.7 + 0.3 * Math.sin(TAU * 27 * t)); } }),
  flap: () => make(0.15, (o, n) => { const a = hush(n, (t) => 260 + 1500 * Math.exp(-t / 0.012)); for (let i = 0; i < n; i++) { const t = i / RATE; o[i] = Math.tanh(a[i] * 12 * Math.exp(-t / 0.028) + Math.sin(TAU * 88 * t) * 0.8 * Math.exp(-t / 0.035)); } }),
  smash: () => make(1.1, (o, n) => { const a = hush(n, (t) => 3000 + 6000 * Math.exp(-t / 0.06), 1400); for (let i = 0; i < n; i++) { const t = i / RATE; o[i] = a[i] * 6 * (Math.exp(-t / 0.05) + 0.25 * Math.exp(-t / 0.22)); } for (let q = 0; q < 26; q++) { const at = Math.floor((0.01 + Math.pow((R() + 1) / 2, 1.8) * 0.7) * RATE), f = 2600 + (R() + 1) * 3100, k = 0.10 + 0.13 * (R() + 1), l = 0.02 + 0.02 * (R() + 1); for (let i = at; i < Math.min(n, at + 6000); i++) { const t = (i - at) / RATE; o[i] += k * (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 1.62 * t)) * Math.exp(-t / l); } } }),
  horn: () => make(1.9, (o, n) => { for (let i = 0; i < n; i++) { const t = i / RATE; let v = 0; for (const f of [404, 508]) for (let k = 1; k < 9; k++) v += Math.sin(TAU * f * k * t + k) / k * (k === 3 || k === 4 ? 1.5 : 1); o[i] = Math.tanh(v * 0.7) * Math.min(1, t / 0.012) * Math.min(1, (1.9 - t) / 0.09); } }),
};"""),
])
ed('cops_foot.js',[
 ("shots: 0, fired: 0, leanT: 0,","shots: 0, fired: 0, leanT: 0, limp: 0,"),
 ("window(dt) { const A = this.A, you = A.you, car = this.car; if (this.seat !== 1 ||","window(dt) { const A = this.A, you = A.you, car = this.car; if (this.seat !== 1 || this.limp || car.spun ||"),
 ("  ride(dt) { const car = this.car, r","  ride(dt) { if (!this.car) { this.off(); return; } const car = this.car, r"),
 ("this.c.setIdlePose(this.c.t); this.sitPose(1); if (r._fs)","this.c.setIdlePose(this.c.t); this.sitPose(1); if (this.limp) this.flop(dt); if (r._fs)"),
 ("if (this.c.lookAt) this.c.lookAt(this.A.lost ? null : you.at); r.moveVel.set(0, 0, 0); if (this.leanT > 0)","if (this.c.lookAt) this.c.lookAt(this.A.lost || this.limp ? null : you.at); r.moveVel.set(0, 0, 0); if (this.leanT > 0)"),
 ("  getOut() { if (this.mode !== 'car') return;","""  // shot at through a window of it (guns_police.js): true if that was enough, and they're slumped in their seat, out of it. They roll out of the door once it's stopped, or fade away in their own time
  shotAt(dir, power) { if (this.mode !== 'car' || this.limp) return false; this.hp -= power; this.leanT = 0; if (this.hp > 0) { this.c.flinch(dir, 0.6 + power * 0.6); this.jobT = Math.max(this.jobT, 0.9); this.say('hit'); return false; } this.limp = 0.01; const L = this.car.crew, k = L.indexOf(this); if (k >= 0) L.splice(k, 1); this.say('down'); if (!this.got) { this.got = true; this.A.d.gotOne(this); } return true; }
  flop(dt) { this.limp = Math.min(1, this.limp + dt * 2.6); this.downT += dt; const r = this.c.rag, k = ease(this.limp), s = this.seat ? 1 : -1; _v.set(1, 0, -s * 0.30).normalize(); r.pose.pelvis.setFromAxisAngle(_v, -0.10 + 0.14 * k); r.pose.chest.setFromAxisAngle(_v, -0.16 + 0.72 * k); r.pose.head.setFromAxisAngle(_v, 1.15 * k); for (const [S, x] of [['L', 1], ['R', -1]]) { r.aim('uArm' + S, x * 0.14, -1, 0.10 + 0.25 * k); r.aim('lArm' + S, x * 0.05, -1, 0.20); } this.c.updateStars(k > 0.7 && !this.gone, r.pos('head', _w)); if (this.downT > 11) { this.gone += dt / 1.3; this.c.fade(Math.max(0, 1 - this.gone)); if (this.gone >= 1) this.off(); } }
  tumble() { if (this.mode !== 'car' || this.gone) return; this.mode = 'out'; this.k = -0.30; this.car.doorsTo[this.seat] = 1; }
  getOut() { if (this.mode !== 'car' || this.limp) return;"""),
 ("    if (this.k < 1) return; if (inn)","    if (this.limp && this.k > 0.78) { const S = Math.sin(car.ry), C = Math.cos(car.ry); this.limp = this.hp = 0; this.mode = 'foot'; this.hit({ point: null, dir: { x: C * s, y: 0, z: -S * s }, power: 0.3, kind: 'bullet' }); return; }\n    if (this.k < 1) return; if (inn)"),
])
