import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/firs.js', [
("T = j.pieces, all = [], R = this.ranges = []", "T = j.pieces, all = new Uint16Array(j.ni * WAYS * 2), R = this.ranges = []"),
("    for (const far of [0, 1]) for (let w = 0; w < WAYS; w++) { const a = w", "    let N = 0; for (const far of [0, 1]) for (let w = 0; w < WAYS; w++) { const a = w"),
("const from = all.length; for (const [, [f, m]] of L) for (let i = f; i < f + m; i++) all.push(I[i]); R.push([from, all.length - from]); }", "const from = N; for (const [, [f, m]] of L) for (let i = f; i < f + m; i++) all[N++] = I[i]; R.push([from, N - from]); }"),
("new THREE.BufferAttribute(new Uint16Array(all), 1)", "new THREE.BufferAttribute(all.slice(0, N), 1)"),
])
rep('js/xmas/gestures.js', [
("let TEX = null; const atlas = () => { if (TEX) return TEX; const cv", "let TEX = null; const atlas = () => TEX || straight(paint()), paint = function* () { const cv"),
("DRAW[n](x, w, h); x.restore(); } TEX = new THREE.CanvasTexture(cv); TEX.colorSpace = THREE.SRGBColorSpace; TEX.anisotropy = 4; return TEX; };", "DRAW[n](x, w, h); x.restore(); yield; } if (TEX) return TEX; TEX = new THREE.CanvasTexture(cv); TEX.colorSpace = THREE.SRGBColorSpace; TEX.anisotropy = 4; return TEX; };\n// (painted before they're wanted, one at a time: all of them at once held up a picture of the headset's hallway. main.js)\nexport const snapsAhead = async () => TEX || slowly(paint());"),
])
rep('js/xmas/main.js', [
("await still(); let life = null; try { life = new Life(game);", "await snapsAhead(); await still(); let life = null; try { life = new Life(game);"),
("import { Life } from './life.js';", "import { snapsAhead } from './gestures.js'; import { Life } from './life.js';"),
("if (SIDE) { game.afterWarm = null; startDetails();", "if (SIDE) { game.afterWarm = null; await step(); startDetails();"),
("(d) => physics.step(d, false), updateCast, (d) => room.update && room.update(d), (d) => details && details.update(d), () => items.keepUp()];",
 "(d) => physics.step(d, false), updateCast, (d) => { if (teddy) teddy.update(d); if (life) life.update(d); }, (d) => room.update && room.update(d), (d) => { lit.tick(d, cast, room.floorAt, driving && driving.cars); if (eve) eve.tick(d, driving); }, (d) => details && details.update(d), () => items.keepUp(), () => APP.ui && APP.ui.late()];\n  let last = 9;      // (how long the last look round took: two halves that'd make this picture late between them go in one each, and it's no slower for it)"),
("    frame(1 / 72); rehCam.position.set(room.start.x,", "    frame(1 / 72); if (!k) await gap(); rehCam.position.set(room.start.x,"),
("else if (waiting() && APP.wait.steady.moving && (APP.wait.choosing || performance.now() - t0 > 14)) await gap(); if (k >= FL || !face()) into(aside, () => stereo.through(scene, rehCam));      // (the first few are far the slowest: half in one picture, half in the next. All of them, if you're moving about: at the door, only the ones that need it)",
 "else if (waiting() && ((APP.wait.steady.moving && APP.wait.choosing) || performance.now() - t0 + last > 11)) await gap(); const t1 = performance.now(); if (k >= FL || !face()) into(aside, () => stereo.through(scene, rehCam)); last = performance.now() - t1;      // (the first few are far the slowest: half in one picture, half in the next. All of them, if you're moving about at the cards: standing still, only the ones that need it)"),
])
