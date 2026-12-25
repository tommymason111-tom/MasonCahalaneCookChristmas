import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/pace.js', [
("//   whenStill(fn)     fn() says if they are\n", "//   whenStill(fn)     fn() says if they are\n//   await slowly(job)   a long job written as function*, with a yield everywhere it may stop: got on with a slice at a time, and what it gives back. straight(job): all of it now, for whoever can't wait\n"),
("let spent = 0; export const worked", "export async function slowly(job) { for (;;) { const r = job.next(); if (r.done) return r.value; await step(); } }\nexport function straight(job) { let r; do r = job.next(); while (!r.done); return r.value; }\nlet spent = 0; export const worked"),
])
rep('js/lampson.js', [
(" this.lightMap(spots); this.reals(spots);\n", " this.rest = this.lightMap(spots); this.reals(spots);      // (rest: the longest bit of it, begun but not done: evening.js sees to it)\n"),
("  lightMap(S) { if (!S.length) return;", "  *lightMap(S) { if (!S.length) return;"),
("    for (const s of S) { const r = s.r; for (let j = Math.max(0,", "    for (const s of S) { yield; const r = s.r; for (let j = Math.max(0,"),
("    for (let k = 0; k < 2; k++) for (let j = 1; j < D - 1; j++) for (let i = 1; i < W - 1; i++) { const o = (j * W + i) * 4; if (d[o + 1]) continue; for (const e of [-4, 4, -W * 4, W * 4]) if",
 "    const E = [-4, 4, -W * 4, W * 4]; for (let k = 0; k < 2; k++) for (let j = 1; j < D - 1; j++) { if (!(j & 7)) yield; for (let i = 1; i < W - 1; i++) { const o = (j * W + i) * 4; if (d[o + 1]) continue; for (const e of E) if"),
("{ d[o + 1] = d[o + e + 1]; break; } }\n", "{ d[o + 1] = d[o + e + 1]; break; } } }\n"),
])
rep('js/evening.js', [
("import { step } from './pace.js';", "import { step, straight } from './pace.js';"),
("elsewhere = () => false }) {", "elsewhere = () => false, slow = false }) {"),
("""    try { this.lamps = new LampsOn({ scene, room }); } catch (e) { console.warn('the lamps', e); }
    if (renderer) this.rooms = new NightRooms(renderer, place);      // (and the daylight goes out of the rooms)
    this.apply();
  }
""", """    this.more = this.rest(scene, room, renderer, place); if (!slow) straight(this.more);
  }
  // (what takes longest: the lamps, and how much of their light falls where. slow: main.js gets on with it a bit at a time, or it stopped the headset's hallway for a tenth of a second)
  *rest(scene, room, renderer, place) {
    yield; try { this.lamps = new LampsOn({ scene, room }); yield; if (this.lamps.rest) yield* this.lamps.rest; } catch (e) { console.warn('the lamps', e); }
    yield; if (renderer) this.rooms = new NightRooms(renderer, place);      // (and the daylight goes out of the rooms)
    yield; this.apply();
  }
"""),
])
rep('js/physics.js', [
("export function createPhysics(room) {", "export function createPhysics(room, slow = false) {      // (slow: what's solid in the house isn't in yet: it's put in a bit at a time by whoever asked (.fill, pace.js slowly()), behind the headset's hallway)"),
("  for (const b of room.blockers) {\n    if (b.car) continue;", "  const fill = (function* () { let n = 0; for (const b of room.blockers.slice()) {\n    if (b.car) continue; if (!(++n & 31)) yield;"),
("  for (const c of room.colliders) {\n", "  for (const c of room.colliders.slice()) { if (!(++n & 31)) yield;\n"),
("c.min.z + c.max.z) / 2, null, true);\n  }\n", "c.min.z + c.max.z) / 2, null, true);\n  } })(); if (!slow) for (const _ of fill);\n"),
("    world, removeBox, addBox,\n", "    world, removeBox, addBox, fill,\n"),
])
rep('js/nav.js', [
("  sampleSpots(n, minGap = 2.2) {\n    const out = [], cand = [];\n    for (let k = 0; k < this.free.length; k++) {\n      if (!this.free[k]) continue;",
 "  sampleSpots(n, minGap = 2.2) { return straight(this.spotsBit(n, minGap)); }\n  *spotsBit(n, minGap = 2.2) {      // (the same, a bit at a time: pace.js slowly())\n    const out = [], cand = [];\n    for (let k = 0; k < this.free.length; k++) {\n      if (!(k & 4095)) yield; if (!this.free[k]) continue;"),
("    for (let tries = 0; tries < 3000 && out.length < n && cand.length; tries++) {\n", "    for (let tries = 0; tries < 3000 && out.length < n && cand.length; tries++) { if (!(tries & 255)) yield;\n"),
])
rep('js/levels/sandybay.js', [
("base = nav.sampleSpots.bind(nav), inLiving", "base = nav.spotsBit.bind(nav), inLiving"),
("    nav.sampleSpots = (n, minGap = 2.2) => {\n      const cand = [];\n      for (let k2 = 0; k2 < nav.free.length; k2++) { if (!nav.free[k2]) continue;", "    nav.spotsBit = function* (n, minGap = 2.2) {      // (sampleSpots() is this straight through)\n      const cand = [];\n      for (let k2 = 0; k2 < nav.free.length; k2++) { if (!(k2 & 4095)) yield; if (!nav.free[k2]) continue;"),
("return [...inside, ...base(n, minGap).filter(", "return [...inside, ...(yield* base(n, minGap)).filter("),
("    room.tommySpots = nav.sampleSpots(30); }\n  // a low winter sun", "    room.tommySpots = await slowly(nav.spotsBit(30)); }\n  // a low winter sun"),
("import { step } from '../pace.js';", "import { step, slowly } from '../pace.js';"),
])
rep('js/xmas/main.js', [
("import { step, still, whenStill, another, feed, setPace,", "import { step, slowly, still, whenStill, another, feed, setPace,"),
("elsewhere: () => !!(game.extras && game.extras.away && game.extras.away.on) }); } catch (e) { console.warn('the evening', e); }\n", "slow: true, elsewhere: () => !!(game.extras && game.extras.away && game.extras.away.on) }); } catch (e) { console.warn('the evening', e); }\nif (eve) await slowly(eve.more);\n"),
("const physics = createPhysics(room);\n", "await step(); const physics = createPhysics(room, true); await slowly(physics.fill);\n"),
("inside = room.indoors && room.nav ? room.nav.sampleSpots(240).filter(", "inside = room.indoors && room.nav ? (await slowly(room.nav.spotsBit(240))).filter("),
])
