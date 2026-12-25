import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/levels/sandybay_rooms.js', [
("  instead(k, 'sc-bathmat', [xo, RIM, z1 - 0.38, dir * Math.PI / 2], () => { const mz", "  if (!stand(k, 'sc-bathmat', xo, RIM, z1 - 0.38, dir * Math.PI / 2)) { const mz"),
("TX.fluffyMat(k, 0.035, 0.24, 0.5, xo + dir * 0.012, RIM - 0.08, mz, 0xb01522); });", "TX.fluffyMat(k, 0.035, 0.24, 0.5, xo + dir * 0.012, RIM - 0.08, mz, 0xb01522); }      // (not instead(): the picture for the plain one was painted every time, a fiftieth of a second of it, and thrown away)"),
])
rep('js/levels/park.js', [
("kind: grown(TREES[n], tint) })));      // (every tree there is)", "kind: grown(TREES[n], tint) }))); if (this.dead) return;      // (every tree there is)"),
("this.trees(H.trees.map(", "await slowly(this.treesBit(H.trees.map("),
("tint) }))); if (this.dead)", "tint) })))); if (this.dead)"),
("import { step, onLeave } from '../pace.js';", "import { step, slowly, onLeave } from '../pace.js';"),
])
rep('js/piccache.js', [
("import { fetch } from './line.js';", "import { step, slowly, straight } from './pace.js'; import { fetch } from './line.js';"),
("    const un = (v) => { if (v == null || typeof v !== 'object') return v; if (Array.isArray(v)) return v.map(un);\n", "    const un = function* (v) { if (v == null || typeof v !== 'object') return v; if (Array.isArray(v)) { const L = []; for (const x of v) L.push(yield* un(x)); return L; } if (v.s || v.$a) yield;\n"),
("for (const k in v) o[k] = un(v[k]); return o; };", "for (const k in v) o[k] = yield* un(v[k]); return o; };"),
("m.set(k, { group, v, open: () => un(v) });", "m.set(k, { group, v, open: () => straight(un(v)), some: () => slowly(un(v)) });      // (some: a list of numbers at a time, for behind the headset's hallway)"),
("{ x.out = true; const r = x.open(); mem.set(k,", "{ x.out = true; await step(); const r = await x.some(); mem.set(k,"),
("  const r = q.open(); stats.hits++; put(key,", "  const r = await q.some(); stats.hits++; put(key,"),
])
rep('js/xmas/vrparts.js', [
("  constructor({ w, h, draw, buttons, order = 9000, px = V.PX, hangs = false }) {", "  // slow: its buttons aren't painted till fill(rest) is called, one at a time with a rest before each\n  constructor({ w, h, draw, buttons, order = 9000, px = V.PX, hangs = false, slow = false }) {"),
("    this.things = buttons.map((b) => this.button(b)); this.root.traverse(quiet); this.marks();\n  }\n", "    this.todo = slow ? buttons.slice() : []; this.things = slow ? [] : buttons.map((b) => this.button(b)); this.root.traverse(quiet); this.marks();\n  }\n  async fill(rest) { while (this.todo.length) { await rest(); this.things.push(this.button(this.todo.shift())); } this.root.traverse(quiet); this.marks(); return this; }\n"),
("export function comfortPanel(A, order = 9000, hangs = false) {", "export function comfortPanel(A, order = 9000, hangs = false, slow = false) {"),
("  P = new Panel({ w: W / 1000, h: H / 1000, order, hangs, buttons: bs,", "  P = new Panel({ w: W / 1000, h: H / 1000, order, hangs, slow, buttons: bs,"),
])
rep('js/xmas/vrhouse.js', [
("  paused(extra) {", "  paused(extra, slow = false) {"),
("h: (186 + L.length * 140) / 1000, buttons:", "h: (186 + L.length * 140) / 1000, slow, buttons:"),
("    this.pause = this.paused();\n", "    this.pause = this.paused(null, true); await this.pause.fill(A.rest);\n"),
("this.again = 0.3; }, done: () => this.show(this.pause) });\n", "this.again = 0.3; }, done: () => this.show(this.pause) }, 9000, false, true); await this.comf.fill(A.rest);\n"),
("    this.board = new Panel({ w: 0.84, h: 1.02, buttons:", "    this.board = new Panel({ w: 0.84, h: 1.02, slow: true, buttons:"),
("draw: (g, W) => this.printBoard(g, W) });\n    await A.rest();\n", "draw: (g, W) => this.printBoard(g, W) }); await this.board.fill(A.rest);\n    await A.rest();\n"),
])
rep('js/xmas/carols.js', [
("  has(c) { if (this.kit && this.kit.ctx === c.ctx) return this.kit; const K = this.kit = { ctx: c.ctx, f0: ROUND * c.ctx.sampleRate / LEN }; for (const k in KIT) K[k] = KIT[k](c.ctx); return K; }",
 "  // (one: only one of them made just now, and nothing back till they all are. All four held up the first picture of the headset's hallway)\n  has(c, one = false) { const K = this.kit && this.kit.ctx === c.ctx ? this.kit : (this.kit = { ctx: c.ctx, f0: ROUND * c.ctx.sampleRate / LEN, todo: Object.keys(KIT) }); while (K.todo.length) { const k = K.todo.shift(); K[k] = KIT[k](c.ctx); if (one) return null; } return K; }"),
])
rep('js/xmas/main.js', [
("  try { for (let k = 0; k < REHEARSE && !W.dead && !W.enough; k++) { const t0", """  // (the very first go at any of it takes several times as long as the next. All of it in one picture was a tenth of a second with the hallway stopped, just as the door's about to open: so the big pieces are each run once on their own first, a picture apiece)
  const once = APP.rehearsed ? [] : [(d) => player.update(d, G.time), (d) => items.update(d), (d) => physics.step(d, false), updateCast, (d) => room.update && room.update(d), (d) => details && details.update(d), () => items.keepUp(), () => stereo.ahead(scene, rehCam)];
  try { for (const f of once) { if (W.dead || W.enough) break; f(1 / 72); await gap(); }
    for (let k = 0; k < REHEARSE && !W.dead && !W.enough; k++) { const t0"""),
])
