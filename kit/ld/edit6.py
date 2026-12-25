def load(p): return open(p,encoding='utf8').read()
p='js/xmas/main.js'; s=load(p)
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
bits="""    const bits = (o) => { let lit = false; o.traverse(x => { if (x.isLight) lit = true; }); return lit ? o.children.flatMap(bits) : [o]; };      // (anything with a light in it: the pieces it's made of)
"""
i=s.index(bits); j=s.index("    let t0 = performance.now(); for (const o of hid() || W.early ? bits(scene).flatMap(each)"); block=s[i:j]
print(block[len(bits):][:300]); assert block.count('\n')==4,block.count('\n')
s=s[:i]+"    const each = kindsIn(new Set());\n"+s[j:]
rep("    for (const o of hid() || W.early","    for (const o of hid() || W.early") if False else None
rep("room.built = await asBuilt(scene);","""// (behind a headset's menus: one of each kind of thing at a time, as a big piece can have a dozen shaders in it, and the chip takes them one by one: chipload.js)
function bits(o) { let lit = false; o.traverse(x => { if (x.isLight) lit = true; }); return lit ? o.children.flatMap(bits) : [o]; }      // (anything with a light in it: the pieces it's made of)
function kindsIn(kinds) { return (o) => { const L = []; o.traverse(x => { for (const m of x.material && (x.isMesh || x.isPoints || x.isLine || x.isSprite) ? (Array.isArray(x.material) ? x.material : [x.material]) : []) { const g = x.geometry, k = [m.uuid, x.isInstancedMesh, !!x.instanceColor, x.isSkinnedMesh, x.isBatchedMesh, x.receiveShadow, g && Object.keys(g.attributes).length, g && !!g.morphAttributes.position].join(); if (!kinds.has(k)) { kinds.add(k); L.push(x); break; } } }); return L.map(x => ({ traverse(f) { f(x); }, traverseVisible() {} })); }; }
// (THE CHIP STARTS NOW, on a headset's first house: the walls and what's stood in the rooms have the shaders they'll keep, so they're built while the food, the family's things and
// the rest are still being made. It used to sit there with nothing to do till the whole house was finished, and then have all hundred and fifty of them to get through)
let warming = false; const AHEADSH = !AHEAD || !W.settled ? null : (async () => { const each = kindsIn(new Set()); try { while (!warming && !W.dead) { for (const o of bits(scene).flatMap(each)) { if (warming || W.dead) return; renderer.compile(o, camera, scene); if (full()) await another(); else await step(); } await another(); await another(); } } catch (e) { if (!W.dead) console.warn('ahead: shaders', e); } })();
room.built = await asBuilt(scene);""")
rep("""async function warmUp(again = false) {
""","""async function warmUp(again = false) {
  warming = true; if (window.__early) window.__early.push(renderer.info.programs.length); await AHEADSH;
""")
rep("(hid() ? (W.early ? 4 : 6) : W.early ? 8 : 30)","(hid() ? (APP.wait.choosing ? 4 : 10) : W.early ? 14 : 30)")
rep("frame = () => (waiting() ? calm() : nextFrame()), bit = () => (waiting() ? SLICE() : 8);","frame = () => (waiting() ? calm() : nextFrame()), bit = () => (waiting() ? SLICE() : 14);")
rep("COMING = { sh: 2, mb: 6 }, TITLE = { sh: 4, mb: 16 }","COMING = { sh: 4, mb: 10 }, TITLE = { sh: 4, mb: 16 }")
open(p,'w',encoding='utf8').write(s)
p='js/xmas/vrwait.js'; s=load(p)
rep("""  spare(hz = 72) { return THREE.MathUtils.clamp(1000 / hz - this.own - 3, 2.5, 9); }""","""  // (once the last card's been pressed there's only the bulbs coming on to look at, and it's all about being in there sooner: two pictures' worth at a time. The headset
  // keeps the one you've got steady in front of you in between, whichever way you turn)
  spare(hz = 72) { return this.choosing ? THREE.MathUtils.clamp(1000 / hz - this.own - 3, 2.5, 9) : THREE.MathUtils.clamp(2000 / hz - this.own - 5, 6, 20); }""")
open(p,'w',encoding='utf8').write(s)
