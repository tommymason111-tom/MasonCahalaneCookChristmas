import re,sys
p='js/xmas/main.js'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# 1. the family made, the details, then who, then everybody in
rep("""if (W.settled) { W.up = true; PM('family-ahead'); for (const id of ORDER) { if (W.dead) break; try { const m = await make(id); if (m) made.set(id, m); } catch (e) { console.warn('ahead ' + id, e); if (W.dead) throw e; } }
  PM('waiting'); const p = await W.settled; PM('chosen'); ME = SEL.me""",
"""// (a headset: the same, behind the title page and the cards in the hallway, and further. The little details are the same whoever you are, so they're next; the first card says
// who you are, and everybody else comes in while you're still on the others; then nearly(), below. Which game it is comes last: settle())
if (W.settled) { W.up = true; PM('family-ahead'); for (const id of ORDER) { if (W.dead) break; try { const m = await make(id); if (m) made.set(id, m); } catch (e) { console.warn('ahead ' + id, e); if (W.dead) throw e; } }
  if (AHEAD) { startDetails(); await getOn(() => true, () => (W.early ? 5 : SLICE())); }
  PM('waiting'); const p = await (AHEAD ? W.who : W.settled); if (W.dead) throw new Error('called off'); PM('chosen'); W.me = p.me; ME = SEL.me""")
rep("""  if (p.mode !== SEL.mode) { if (mode && mode.dispose) mode.dispose(); mode = null; SEL.mode = game.modeId = p.mode;""",
"""  if (AHEAD) await settle(p); else if (p.mode !== SEL.mode) { if (mode && mode.dispose) mode.dispose(); mode = null; SEL.mode = game.modeId = p.mode;""")
rep("""const bringing = (async () => {
  await pause();""","""// WHICH GAME, once it's known (a headset: the house, and everybody in it, were got ready before the last card was pressed). The game's own things are made and their
// shaders built off to the side, and Nan's never the one stood there as you walk in, when she's who you've to find
async function settle(p) {
  SEL.test = !!p.test; if (p.mode === SEL.mode) return; const roam = SEL.mode === 'roam' || p.mode === 'roam'; if (mode && mode.dispose) mode.dispose(); mode = null; SEL.mode = game.modeId = p.mode;
  if (p.mode === 'hangry') { const had = new Set(scene.children); await shapesAhead(step); mode = new Hangry(game); const mine = scene.children.filter(o => !had.has(o)); for (const o of mine) { settleMaterials(o); scene.remove(o); stage.add(o); } if (mine.length) await Promise.race([renderer.compileAsync(stage, camera, scene), sleep(2000)]); for (const o of mine) if (o.parent === stage) { stage.remove(o); scene.add(o); }
    const j = who('joan'); if (j && greeters && greeters.includes('joan')) { const s = freeSpot(); onFeet(j, s.x, s.y, Math.random() * 6); try { j.rag.sync(); } catch (e) {} } }
  else hud.objective('');
  window.XM.mode = mode; hud.setMode(p.mode); if (roam && extras) { extras.dispose(); extras = game.extras = null; setTimeout(wakeExtras, 1500); }      // (some of the surprises are only there in Free Roam)
}
const startDetails = () => { PM('details'); detKnown = new Set(scene.children); if (AHEAD && W.settled) game.unsure = SEL.mode !== 'fling'; try { details = game.details = initDetails(game); XM.details = details; } catch (e) { console.warn('details', e); } };      // (then built a few milliseconds a frame: details.update)
const bringing = (async () => {
  await pause();""")
rep("""  PM('details');
  detKnown = new Set(scene.children);
  try { details = game.details = initDetails(game); XM.details = details; } catch (e) { console.warn('details', e); }      // (then built a few milliseconds a frame: details.update)
""","""  if (!details) startDetails();
""")
# function hoisting: startDetails is a const used above -> make it a function
s=s.replace("const startDetails = () => { PM('details');","function startDetails() { PM('details');").replace("catch (e) { console.warn('details', e); } };      // (then built a few milliseconds a frame: details.update)","catch (e) { console.warn('details', e); } }      // (then built a few milliseconds a frame: details.update)")
# 2. ready in two halves
rep("""async function ready() {
  if (!renderer.xr.isPresenting) return; PM('ready'); const aside = asideTarget();
  try {""","""// (in two halves. nearly(): all that can be got on with whichever game it is, while you're still at the cards. Then ready(): the game itself, and a last look round)
let half = null, open1 = false; const nearly = () => half || (half = getReady().catch(e => { if (!W.dead) console.warn('nearly', e); }));
async function ready() { if (!renderer.xr.isPresenting) return; await nearly(); if (W.dead) return; const aside = asideTarget();
  try { if (!open1) { await drawAside((fn) => into(aside, fn), () => 10, restChip); openAhead(); await nextFrame(); await rehearse(aside, 8); } PM('rehearsed'); }
  catch (e) { console.warn('ready', e); } finally { aside.dispose(); allDown(); if (!renderer.xr.isPresenting) game.vr = null; } }
async function getReady() {
  PM('ready'); const aside = asideTarget();
  try {""")
rep("""    if (SEL.mode === 'hangry') { openAhead(); await nextFrame(); } readyAside(); await rehearse(aside); if (SEL.mode !== 'hangry') openAhead(); APP.rehearsed = true; PM('rehearsed'); } catch (e) { console.warn('ready', e); } finally { aside.dispose(); allDown(); if (!renderer.xr.isPresenting) game.vr = null; }
}""","""    const known = !W.settled || !W.early; if (known && SEL.mode === 'hangry') { openAhead(); await nextFrame(); } readyAside(); await rehearse(aside, REHEARSE); if (known && SEL.mode !== 'hangry') openAhead(); open1 = known; APP.rehearsed = true; PM('nearly'); } finally { aside.dispose(); }
}""")
rep("""async function rehearse(aside) {""","""async function rehearse(aside, REHEARSE) {""")
rep("""hold, peopleIn, ready, inAt,""","""hold, peopleIn, nearly, settle, ready, inAt,""")
rep("""  try { await Promise.race([bringing, sleep(10000)]); } catch (e) {}
""","""  try { await Promise.race([Promise.all([bringing, half]), sleep(10000)]); } catch (e) {}
""")
# 3. chosen()
rep("""  const same = (a, b) => a.me === b.me && a.place === b.place && a.mode === b.mode, frame""","""  const same = (a, b) => a.me === b.me && a.place === b.place && a.mode === b.mode, fits = (p, W) => sameHouse(p, W.pick) && (!W.me || W.me === p.me), frame""")
rep("""went = null, stir = () => {}, failed = 0; const hear = () => stir(), news""","""went = null, said = false, stir = () => {}, failed = 0; const hear = () => { if (waiting()) said = true; stir(); }, news""")
rep("""const pick = APP.pick = want(), W = { first: true, early: !went, again }; let world = null, wrong = null;""","""const pick = APP.pick = want(), W = { first: true, early: !went, again, pick: { ...pick } }; let world = null, wrong = null, knew, sure; W.who = new Promise(r => { knew = r; }); W.settled = new Promise(r => { sure = r; });      // (who: the first card in the hallway's been pressed. settled: they all have)
    const tell = () => { if (said || went) knew(want()); if (went) sure(want()); };""")
rep("""const done = buildWorld(pick, W).then(w => { world = w; }, e => { wrong = e; });
    while (same(want(), pick) && !(went && (world || wrong))) { const n = news(); hurry(); await (world || wrong ? n : Promise.race([done, n])); }
    hurry(); if (world && same(want(), pick)) { pick.test = !!want().test; return world; }      // (the test room's the same house as Nan's Hangry: whichever it's for)
    if (wrong && same(want(), pick) && ++failed > 1) throw wrong;""","""const done = buildWorld(pick, W).then(w => { world = w; if (waiting()) w.peopleIn.then(() => { if (!W.dead) w.nearly(); }); }, e => { wrong = e; });
    while (fits(want(), W) && !(went && (world || wrong))) { const n = news(); tell(); hurry(); await (world || wrong ? n : Promise.race([done, n])); }
    hurry(); tell(); if (world && fits(want(), W)) { await world.peopleIn; await world.settle(want()); APP.pick = want(); return world; }
    if (wrong && fits(want(), W) && ++failed > 1) throw wrong;""")
rep("""    W.dead = true; callOff(true); setPace(null); await done; callOff(false);""","""    W.dead = true; callOff(true); setPace(null); knew(want()); sure(want()); await done; if (world) await Promise.race([world.nearlyIs(), sleep(3000)]); callOff(false);""")
rep("""hold, peopleIn, nearly, settle,""","""hold, peopleIn, nearly, nearlyIs: () => half, settle,""")
rep("""    while (!went) { const was = want(); await Promise.race([sleep(350), news()]); if (same(was, want())) break; }      // (they've settled on it, not just passing through)""","""    while (!went && !waiting()) { const was = want(); await Promise.race([sleep(350), news()]); if (same(was, want())) break; }      // (they've settled on it, not just passing through. The cards in the hallway are only ever pressed on purpose)""")
open(p,'w',encoding='utf8').write(s)
p='js/xmas/details_more1.js'; s=open(p,encoding='utf8').read()
rep("""  if (D.game.modeId === 'roam' && things.has('ps5-pad')) run(""","""  // (a headset's house is made before it's known which game it's for: the one to look at's put there, and game.sure() takes it away again if it's Free Roam)
  if (D.game.unsure && things.has('ps5-pad')) run('M25', "Jimmy's controller", () => { const s = spot(D, [A.ct, A.lounge && [...A.lounge, 2.5]], ...sz(['ps5-pad'], 0.17, 0.12, 0.06), { lo: 0.3, hi: 0.9 }); if (!s) return 'no clear surface for it'; const b = D.builder(); b.thing('ps5-pad'); const o = obj(D, b, s.x, s.y, s.z, s.ry); D.game.sure = (roam) => { o.visible = !roam; D.game.padAt = roam ? s : null; }; return true; });
  else if (D.game.modeId === 'roam' && things.has('ps5-pad')) run(""")
open(p,'w',encoding='utf8').write(s)
p='js/xmas/details_25b.js'; s=open(p,encoding='utf8').read()
rep("""  const cast = D.game.cast || []; if (!cast.length) return 'nobody here';
""","""  const cast = D.game.cast || [], coming = !cast.length && D.game.unsure != null; if (!cast.length && !coming) return 'nobody here';      // (coming: a headset's house, made before it's known who's in it. Theirs are handed out once everybody's here)
""")
open(p,'w',encoding='utf8').write(s)
