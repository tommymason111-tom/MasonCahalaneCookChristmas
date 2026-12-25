def load(p): return open(p,encoding='utf8').read()
p='js/chipload.js'; s=load(p)
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("let sh = 0, mb = 0, cap = null;","//   given()           how many things it's ever been handed: the same twice running, and whoever's asking hasn't handed it anything in between\nlet sh = 0, mb = 0, cap = null, n = 0; export const given = () => n;")
rep("gl[n] = function (...a) { f(a); return real.apply(gl, a); }; };","gl[k] = function (...a) { n++; f(a); return real.apply(gl, a); }; };")
rep("const on = (n, f) => { const real = gl[n];","const on = (k, f) => { const real = gl[k];")
open(p,'w',encoding='utf8').write(s)
p='js/pace.js'; s=load(p)
rep("import { full } from './chipload.js';","import { full, given } from './chipload.js';")
rep("//                     (or if the graphics chip's been handed enough for one picture: chipload.js)","//                     (or if this job's just handed the graphics chip something and it's had enough for one picture: chipload.js. A job that's all sums doesn't stop for that)")
rep("//                     shaders, a few a picture, the family and the little details all get on side by side: ages went on waiting for one before the next was begun)\n//   await stepOn()    step(), for work that hands the chip next to nothing: it doesn't stop because somebody else has given it enough\n",
"//                     shaders, a few a picture, the family and the little details all get on side by side: ages went on waiting for one before the next was begun. Whoever's\n//                     feeding the chip goes first, as that's soon done and it's got on with meanwhile; if that's taken all there was, the others go first next time)\n")
i=s.index("const Q = [];"); j=s.index("const now = () =>") if "const now = () =>" in s[:s.index("const most")] else None
rep("const Q = []; let going = false, ch = null; const now","const Q = [], C = []; let going = false, passed = false, ch = null; const now")
rep("""t0 = seg = now(); let n = Q.length; do { Q.shift()(); await rest(); } while (--n > 0 && Q.length && now() - t0 < most()); } } finally { going = false; } };""",
"""t0 = seg = now(); const L = passed ? [...Q.splice(0), ...C.splice(0)] : [...C.splice(0), ...Q.splice(0)]; passed = false; do { const r = L.shift(); r(); await rest(); } while (L.length && now() - t0 < most());
  if (L.length) { const c = L.filter(r => r.chip), q = L.filter(r => !r.chip); C.unshift(...c); Q.unshift(...q); passed = q.length > 0; } } } finally { going = false; } };""")
rep("while (Q.length) { const w","while (Q.length || C.length) { const w")
rep("const turn = async () => { await new Promise(r => { Q.push(r); if (!going) turns(); }); CALLED_OFF(); };","const turn = async (chip = false) => { await new Promise(r => { r.chip = chip; (chip ? C : Q).push(r); if (!going) turns(); }); had = given(); CALLED_OFF(); }; let had = 0;")
rep("export const another = () => (next || (play && play()) ? turn() : step());\nexport const step = () => go(false), stepOn = () => go(true);\nasync function go(on) {","export const another = () => (next || (play && play()) ? turn(true) : step());\nexport async function step() {")
rep("  if ((!next && !mine) || (t - t0 < most() && (on || !full()))) { if (S) seg = now(); return; }\n  await turn(); if (S) seg = now(); }","  const fed = given() !== had && full(); had = given(); if ((!next && !mine) || (t - t0 < most() && !fed)) { if (S) seg = now(); return; }\n  await turn(fed); if (S) seg = now(); }")
open(p,'w',encoding='utf8').write(s)
p='js/xmas/main.js'; s=load(p)
rep("import { step, stepOn, another, setPace","import { step, another, setPace")
rep("Ragdoll.pace = () => (covered() ? stepOn() : nextFrame());","Ragdoll.pace = pause;")
# the rehearsal: moved on in one picture and drawn in the next, while there are cards to be pressed
rep("if (k < 3) await nextFrame(); if (k >= FL","if (k < 3 || (waiting() && APP.wait.choosing)) await nextFrame(); if (k >= FL")
rep("(the first few are far the slowest: half in one picture, half in the next)","(the first few are far the slowest: half in one picture, half in the next. All of them, if you're still choosing a card)")
open(p,'w',encoding='utf8').write(s)
