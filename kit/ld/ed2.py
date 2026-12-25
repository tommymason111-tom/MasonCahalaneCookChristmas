import sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/shade/'
def edit(f,L):
    s=open(S+f).read()
    for o,n in L:
        assert s.count(o)==1,(f,s.count(o),o[:90]); s=s.replace(o,n)
    open(S+f,'w').write(s)
edit('js/pace.js',[
("//   await another()   the next picture whatever's left",
"""//                     (IN A HEADSET, ONE JOB A PICTURE: whilePlaying's third, { on(), ok() }. Getting things ready for later is never worth a late picture now. So while on() says so, whoever's turn it is has the picture to
//                     itself, two thousandths of a second at most; one that couldn't stop in time is made up for, with nothing at all for as many pictures as it took too long by; and there's nothing in a picture that's late, or while you're turning your
//                     head fast (main.js waits for those in fn). newPicture(): there's been another. myTurn('floor'): the same, for a job that isn't waiting in here: may it have this picture? Turn about with whoever's waiting)
//   await another()   the next picture whatever's left"""),
("let next = null, slice = 12, t0 = 0, play = null, bit = 3;\nexport const whilePlaying = (fn, ms = 3) => { play = fn; bit = ms; };",
"""let next = null, slice = 12, t0 = 0, play = null, bit = 3, lone = null, shown = 0, usedIn = -1, usedBy = '', owed = 0;
export const whilePlaying = (fn, ms = 3, one = null) => { play = fn; bit = ms; lone = one; };
const single = () => !next && !!lone && !!play && !!play() && lone.on(), LONE = 2;
export const newPicture = () => { shown++; };
export const myTurn = (k) => { if (!single()) return true; if (usedIn === shown || owed > 0 || !lone.ok() || (usedBy === k && Q.length + C.length)) return false; usedIn = shown; usedBy = k; return true; };"""),
("const most = () => (next ? (typeof slice === 'function' ? slice() : slice) : typeof bit === 'function' ? bit() : bit);",
 "const most = () => { if (next) return typeof slice === 'function' ? slice() : slice; const m = typeof bit === 'function' ? bit() : bit; return single() ? Math.min(LONE, m) : m; };"),
("if (w) await w(); t0 = seg = now();",
 "if (w) await w(); while (w && single() && (owed > 0 || usedIn === shown)) { owed--; await w(); } owed = 0; const one = !!w && single(); if (one) { usedIn = shown; usedBy = ''; } t0 = seg = now();"),
("r(); await rest(); if (now() - t0 >= most()) break; } spent += now() - t0; L.unshift(...over);",
 "const a = now(); r(); await rest(); if (now() - t0 >= most() || (one && now() - a > 0.2)) break; } spent += now() - t0; if (one) owed = Math.min(6, Math.floor((now() - t0) / LONE)); L.unshift(...over);"),
])
edit('js/xmas/main.js',[
("import { step, slowly, still, whenStill, another, feed, setPace, whilePlaying,","import { step, slowly, still, whenStill, another, feed, picture as itsTurn, newPicture, myTurn, setPace, whilePlaying,"),
("return t - inFor > 15000 && APP.gap < 1400 / ((APP.session && APP.session.frameRate) || 72); }); }","return t - inFor > 15000 && APP.gap < 1400 / ((APP.session && APP.session.frameRate) || 72) && myTurn('keep'); }); }"),
("const easy = async () => { await nextFrame(); if (renderer.xr.isPresenting && !hurry()) { if (hushed()) for (let i = 0; i < 3; i++) await nextFrame(); for (let i = 0; i < 6 && late(); i++) await nextFrame(); } };",
"""// (AND NOTHING WHILE YOU'RE TURNING ROUND: that's when a late picture shows, black down the side you're turning to. seventy degrees a second and up, and a sixth of a second after. Not for ever, or somebody who never stops looking about would never have any of it ready: a second and a bit)
let spin = 0; const lookWas = { x: 0, y: 0, z: 0 }, turning = () => spin > 1.2, looked = (dt) => { const f = window.XM && XM.player && XM.player.fwd; if (!f) return; const d = Math.min(1, f.x * lookWas.x + f.y * lookWas.y + f.z * lookWas.z); lookWas.x = f.x; lookWas.y = f.y; lookWas.z = f.z; spin = Math.max(Math.min(4, Math.acos(Math.max(-1, d)) / Math.max(0.004, dt)), spin * Math.exp(-dt * 7)); };
const easy = async () => { await nextFrame(); if (renderer.xr.isPresenting && !hurry()) { if (hushed()) for (let i = 0; i < 3 && !hurry(); i++) await nextFrame(); const t = performance.now(); for (let i = 0; !hurry() && ((late() && i < 20) || (turning() && performance.now() - t < 1300)); i++) await nextFrame(); } };"""),
("performance.now() - drawnAt < 500 ? easy : null), sideMs);","performance.now() - drawnAt < 500 ? easy : null), sideMs, { on: () => renderer.xr.isPresenting && !hurry(), ok: () => !hushed() && !late() && !turning() });"),
("pause = () => (covered() ? step() : easy());","pause = () => (covered() ? step() : renderer.xr.isPresenting && !APP.busy && window.XM && XM.allIn ? itsTurn() : easy());"),
("const wake = () => { const t = performance.now(); APP.gap = t - drawnAt; drawnAt = t; nextPicture();","const wake = () => { const t = performance.now(); APP.gap = t - drawnAt; drawnAt = t; nextPicture(); newPicture(); if (renderer.xr.isPresenting) looked(APP.gap / 1000);"),
("(floor.ready || (!hushed() && !(xr && late()))))","(floor.ready || (!hushed() && !(xr && (late() || !myTurn('floor'))))))"),
])
edit('js/xmas/hero/hero.js',[
("if (this.ups.length && this.soon) for (let i = this.hurry ? 3 : 2; i > 0 && this.ups.length; i--) this.ups[0]();",
 "if (this.ups.length && this.soon) for (let i = this.hurry ? 3 : !this.xr ? 2 : myTurn('hero') ? 1 : 0; i > 0 && this.ups.length; i--) this.ups[0]();"),
("import { picture } from '../../pace.js';","import { picture, myTurn } from '../../pace.js';"),
])
