exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/hr/ed1.py').read().split("ed('raid.js'")[0])
ed('raid_sound.js',[
("import { fxBus } from '../../audio.js';\n","import { fxBus } from '../../audio.js'; import { baked } from './baked.js';\n"),
("export function din(id, pos = null","const step = baked(MAKE.step, 0.25);\nexport function din(id, pos = null"),
("busy++; const d = f(c, B.noise, g, t);","busy++; const d = id === 'step' ? step(B, g, t) : f(c, B.noise, g, t);"),
])
ed('army_sound.js',[
("import { fxBus } from '../../audio.js';\n","import { fxBus } from '../../audio.js'; import { baked } from './baked.js';\n"),
("export function sound(id, pos = null","const step = baked(MAKE.step, 0.12);\nexport function sound(id, pos = null"),
("busy++; const d = f(c, B.noise, g, t);","busy++; const d = id === 'step' ? step(B, g, t) : f(c, B.noise, g, t);"),
])
ed('army_air_sound.js',[
("  set(dt, q, e, speed = 1, loud = 1) { const A = this.on; if (!A) return; const t","  // (told twenty times a second, not every picture: a dozen things to say each time, and the slides between them are longer than that)\n  set(dt, q, e, speed = 1, loud = 1) { const A = this.on; if (!A) return; this.due = (this.due || 0) + dt; if (this.d != null && this.due < 0.05) return; dt = this.due; this.due = 0; const t"),
])
ed('kit.js',[
("    await picture(); if (this.H.dead) return; this.B = many(await shelved('sky', 'balloon', balloon, ...HOW), shiny, 6, 'balloons');",
 "    // (the balloons are each their own colour, so it's their own material: shared with the cans, its shader was looked up all over again at every drawing of either)\n    const theirs = shiny.clone(); this.own.push(theirs); await picture(); if (this.H.dead) return; this.B = many(await shelved('sky', 'balloon', balloon, ...HOW), theirs, 6, 'balloons');"),
])
ed('tinsel_stick.js',[
("side: THREE.DoubleSide, toneMapped: false, fog: false })); m.visible = false; m.renderOrder = 12;","side: THREE.DoubleSide, forceSinglePass: true, toneMapped: false, fog: false })); m.visible = false; m.renderOrder = 12;"),
])
ed('tinsel.js',[
("side: THREE.DoubleSide, toneMapped: false, fog: false })); c.visible = false; c.renderOrder = 12;","side: THREE.DoubleSide, forceSinglePass: true, toneMapped: false, fog: false })); c.visible = false; c.renderOrder = 12;"),
])
