def load(p): return open(p,encoding='utf8').read()
def save(p,s): open(p,'w',encoding='utf8').write(s)
def reps(p, L):
    s=load(p)
    for a,b,*n in L:
        n=n[0] if n else 1
        assert s.count(a)==n,(p,s.count(a),a[:110]); s=s.replace(a,b)
    save(p,s)
# ---- the hallway
reps('js/xmas/vrwait.js',[
("import { handsIn, handsIdle, handsReady, controllerOf } from '../player.js';","import { handsIn, handsIdle, handsReady, controllerOf } from '../player.js';\nimport { Steady } from './steady.js';"),
("this.quiet = this.gap = 0; this.undress","this.steady = new Steady(); this.undress"),
("""  // (once the last card's been pressed there's only the bulbs coming on to look at, and it's all about being in there sooner: two pictures' worth at a time. The headset
  // keeps the one you've got steady in front of you in between, whichever way you turn)
  spare(hz = 72) { return this.choosing ? THREE.MathUtils.clamp(1000 / hz - this.own - 3, 2.5, 9) : THREE.MathUtils.clamp(2000 / hz - this.own - 5, 6, 20); }
  // while you're choosing: nothing's got ready at all for the first moment you're stood in here, nor in the picture after a late one
  rest(hz = 72) { if (!this.choosing) return false; if (performance.now() < this.quiet) return true; if (this.gap > 1500 / hz && !this.rested) { this.rested = true; return true; } this.rested = false; return false; }""",
"""  // (steady.js: and less while you're moving, or when one's just been late. Nothing at all for the first moment you're stood in here)
  spare(hz = 72) { return this.steady.ms(this.own, hz); }
  rest() { return this.steady.rest(performance.now()); }"""),
("this.gap = t - this.last; this.last = t; if (xr && !this.inXR) this.quiet = t + 1100; this.inXR = xr;",
 "gap = t - this.last; this.last = t; if (xr && !this.inXR) this.steady.hush(t); this.inXR = xr;\n    if (xr) { const c = this.r.xr.getCamera(), s = this.r.xr.getSession(); this.steady.picture(t, gap, (s && s.frameRate) || 72, { p: c.position, q: c.quaternion }, ['left', 'right'].map(k => { const h = controllerOf(k), o = h && (h.grip && h.grip.visible ? h.grip : h.hand); return o && o.visible ? { p: o.position } : null; })); }"),
])
# ---- the chip
reps('js/chipload.js',[
("//   given()           how many","""//   chipFree()        may another shader be begun? Not while one's still being made, nor straight after one, if setCap says how far apart ({ apart: pictures }): pace.js keeps those jobs back
//   piece(n)          how many bytes to send in one go: n, or what a picture can take if that's less
//   given()           how many"""),
("export const nextPicture = () => { sh = mb = 0; };","""// (the shaders that are still being made. Asking whether one's done doesn't wait for it, where the browser can say; where it can't, they're given a few pictures)
let gl0 = null, can = null, out = [], since = 99, begun = null; const DONE = 0x91B1; export const onShader = (fn) => { begun = fn; };
function look() { since++; if (!out.length) return; if (can === null) can = !!gl0.getExtension('KHR_parallel_shader_compile'); out = out.filter(o => { if (++o.n > 150) return false; if (!can) return o.n < 4; try { return gl0.getProgramParameter(o.p, DONE) === false; } catch (e) { return false; } }); }
export const nextPicture = () => { sh = mb = 0; look(); };
export function chipFree() { const c = cap && cap(); return !c || !c.apart || (!out.length && since >= c.apart); }
export const piece = (n) => { const c = cap && cap(); return c && c.apart ? Math.min(n, Math.max(0.25, c.mb) * 1048576) : n; };"""),
("export function countOn(gl) {","export function countOn(gl) { gl0 = gl; out = [];"),
("on('linkProgram', () => { sh++; });","on('linkProgram', (a) => { sh++; since = 0; if (cap) out.push({ p: a[0], n: 0 }); if (begun) begun(); });"),
])
reps('js/pace.js',[
("import { full, given } from './chipload.js';","import { full, given, chipFree } from './chipload.js';"),
("const L = passed ? [...Q.splice(0), ...C.splice(0)] : [...C.splice(0), ...Q.splice(0)]; passed = false; do { const r = L.shift(); r(); await rest(); } while (L.length && now() - t0 < most());",
 "const c0 = !w || chipFree() ? C.splice(0) : [], L = passed ? [...Q.splice(0), ...c0] : [...c0, ...Q.splice(0)]; passed = false; while (L.length) { const r = L.shift(); r(); await rest(); if (now() - t0 >= most()) break; }"),
("//   setPace(fn, ms)   fn:","//                     (and nobody who's feeding the chip has a go at all while it's still busy with the last shader: chipFree())\n//   setPace(fn, ms)   fn:"),
])
# ---- strips
reps('js/sharper.js',[
("import * as THREE from 'three';\nconst STRIP = 524288;","import * as THREE from 'three';\nimport { piece } from './chipload.js';\nconst STRIP = 524288;"),
("each = strips ? Math.max(1, Math.floor(STRIP / row)) : rows;","each = strips ? Math.max(1, Math.floor(piece(STRIP) / row)) : rows;"),
("c.width * c.height < 786432 || c.width > 2048 || c.height > 4096 ||","c.width * c.height < Math.min(786432, piece(1e9) / 4) || c.width > 4096 || c.height > 4096 ||"),
("const each = Math.max(64, Math.floor(mb * 262144 / W)), mine","const each = () => Math.max(16, Math.floor(piece(mb * 1048576) / 4 / W)), mine"),
("for (let y = 0; y < H; y += each) { if (y) await pace(); if (!mine()) return true; const h = Math.min(each, H - y), s = strip;","for (let y = 0, h = 0; y < H; y += h) { if (y) await pace(); if (!mine()) return true; h = Math.min(each(), H - y); const s = strip;"),
("c.width * c.height >= 2e6 &&","c.width * c.height >= Math.min(2e6, piece(1e9) / 4) &&"),
("Math.max(64, Math.floor(mb() * 262144 / W))","Math.max(16, Math.floor(piece(mb() * 1048576) / 4 / W))"),
])
# ---- main
reps('js/xmas/main.js',[
("const CHOOSING = { sh: 1, mb: 2 }, COMING = { sh: 4, mb: 10 }, TITLE = { sh: 4, mb: 16 };","const HALLWAY = { sh: 1, mb: 0.25, apart: 3 }, TITLE = { sh: 4, mb: 16 }; onShader(() => { if (APP.wait) APP.wait.steady.shader(); });"),
(": APP.wait.choosing ? CHOOSING : COMING));",": Object.assign(HALLWAY, { mb: APP.wait.steady.mb, apart: APP.wait.steady.apart })));"),
("While you're stood in the hallway choosing, next to nothing: there's all the time in the world. Once you've chosen, a bit more. Behind the title page, more again.","While you're stood in the hallway, next to nothing: one shader, and none till it's done, and as much else as pictures turn out to have room for (steady.js). Behind the title page, a lot more."),
("APP.wait.rest((APP.session && APP.session.frameRate) || 72)); };      // (and while you're choosing in the hallway, it leaves it alone when it needs it: vrwait.js)","APP.wait.rest()); }, calmly = () => (waiting() && renderer.xr.isPresenting ? calm() : nextFrame());      // (and the hallway's left alone when it needs it: vrwait.js)"),
])
