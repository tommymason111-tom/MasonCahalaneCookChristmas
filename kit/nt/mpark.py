import re,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
s=open(S+'/nt/park_up.js').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("putHome, glassMesh, dyedMesh } from './park_homes.js';","putHome, glassMesh } from './park_homes.js'; import { Lots } from './park_lots.js';") if "homesMesh, putHome, glassMesh, dyedMesh } from './park_homes.js';" not in s else rep("homesMesh, putHome, glassMesh, dyedMesh } from './park_homes.js';","putHome, glassMesh } from './park_homes.js'; import { Lots } from './park_lots.js';")
# Many: always with its colours
rep("constructor(root, geo, mat, tinted = true) { this.root = root; this.geo = geo; this.mat = mat; this.tinted = tinted;","constructor(root, geo, mat) { this.root = root; this.geo = geo; this.mat = mat;")
rep("if (this.tinted) m.instanceColor =","m.instanceColor =")
rep("C = this.tinted ? m.instanceColor.array : null;","C = m.instanceColor.array;")
rep("if (C) { const c = t.col; C[q++] = c[0]; C[q++] = c[1]; C[q++] = c[2]; } }","const c = t.col; C[q++] = c[0]; C[q++] = c[1]; C[q++] = c[2]; }")
rep("sendOn(m.instanceMatrix, n * 16); if (C) sendOn(m.instanceColor, n * 3); }","sendOn(m.instanceMatrix, n * 16); sendOn(m.instanceColor, n * 3); }")
i=s.index("class Dyed {"); j=s.index("class Row {"); s=s[:i]+"""// (just the one kind of thing, or home, each with its own few colours: flowers, rough grass; the homes right by you. park_lots.js. t: { x, z, y, s, c, k, g, dye })
const lotOf = (root, geo, shade = true, name = geo.userData.thing) => { const L = new Lots(root, 'park: ' + name, shade), k = L.add(geo); k.show = () => L.show(); k.dispose = () => L.dispose(); return k; };
"""+s[j:]
rep("class Row {      // (homes: park_homes.js makes the drawing)","class Row {      // (the glass round their decks: park_homes.js makes the drawing)")
m=re.search(r"this\.dyed = \{ posy: new Dyed\(this\.root, posy\(\), true\), tuft: new Dyed\(this\.root, tuft\(\), true\), mown: new Dyed\(this\.root, mown\(\), true\), car: new Dyed\(this\.root, farCar\(\)\) \};",s); assert m
s=s.replace(m.group(0),"this.dyed = { posy: lotOf(this.root, posy()), tuft: lotOf(this.root, tuft()), mown: lotOf(this.root, mown()), car: this.farCars };")
rep("for (let i = 0; i < RL.length; i++) RL[i].show(); yield;","for (let i = 0; i < RL.length; i++) RL[i].show(); this.across.show(); this.beyond.show(); yield;")
rep("const q = 'lights' + (h.id & 1) + (d > 24 ? 'f' : ''); let m = this.many.get(q); if (!m) { const g = string(h.id & 1, d > 24); this.own.push(g); this.many.set(q, m = new Many(this.root, g, PM.material(), false)); this.manyL.push(m); } for (let i","const m = this.bulbs[(h.id & 1) * 2 + (d > 24 ? 1 : 0)]; for (let i")
rep("return a[lv] || (a[lv] = this.row(d, lv)); }","if (a[lv]) return a[lv]; const r = this.row(d, lv); if (r !== NONE) a[lv] = r; return r; }")
i=s.index("  row(d, lv) {"); j=s.index("\n",i); s=s[:i]+"""  // (lv: 0 near, 1 across the road, 2 further off, 3 its glass. Every design across the road is in the one drawing, with everybody's lights; and all those further off in another, with the cars that are too)
  row(d, lv) { const k = d.id + lv, R = this.rows; let r = R.get(k); if (r) return r; const put = (k, r) => { R.set(k, r); this.rowsL.push(r); return r; }; if (lv === 3) return put(k, new Row(this.root, (n) => glassMesh(d, n))); if (!d.near) { NONE.clear(); return NONE; }
    if (!lv) return put(k, lotOf(this.root, d.near, true, d.id + ' near')); for (const h of HOMES) if (h.mid) { put(h.id + 1, this.across.add(h.mid)); put(h.id + 2, this.beyond.add(h.far)); } return R.get(k); }"""+s[j:]
rep("for (const m of this.many.values()) m.dispose(); if (this.dyed)","for (const m of this.many.values()) m.dispose(); this.across.dispose(); this.beyond.dispose(); if (this.dyed)")
rep("R.name = 'park'; R.userData.live = true; R.matrixAutoUpdate = false; scene.add(R);","R.name = 'park'; R.userData.live = true; R.matrixAutoUpdate = false; scene.add(R); this.rowsL = []; this.manyL = [];\n    this.across = new Lots(R, 'park: homes across the road, and lights'); this.beyond = new Lots(R, 'park: homes and cars further off', false); const mine = (L, g) => { this.own.push(g); return L.add(g); }; this.farCars = mine(this.beyond, farCar()); this.bulbs = [0, 1, 2, 3].map(i => mine(this.across, string(i >> 1, !!(i & 1)))); this.manyL.push(...this.bulbs);")
rep("if (!d.near) { NONE.clear(); return NONE; }","if (!d.near) return NONE;")
rep("for (const h of HOMES) if (h.mid) {","for (const h of HOMES) if (h.mid && !R.has(h.id + 1)) {")
rep("return R.get(k); }","return R.get(k) || NONE; }")
rep("class Row {      // (the glass","const NONE = { list: [], n: 0, m: null, add() {}, clear() {}, show() {}, dispose() {} };      // (a home whose shape isn't here yet)\nclass Row {      // (the glass")
open(S+'/nt/park_new.js','w').write(s); print('ok')
