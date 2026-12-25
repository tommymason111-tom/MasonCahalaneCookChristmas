p='js/pace.js'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""//   await picture()   playing:""","""//                     (more than one job at a time? They share the one slice of each picture between them, whoever's waited longest first. So the graphics chip's
//                     shaders, a few a picture, the family and the little details all get on side by side: ages went on waiting for one before the next was begun)
//   await stepOn()    step(), for work that hands the chip next to nothing: it doesn't stop because somebody else has given it enough
//   await another()   the next picture whatever's left of this one's slice (or, with nothing to keep moving, straight on)
//   await picture()   playing:""")
rep("""const turns = async () => { going = true; try { while (Q.length) { const w = next || (play && play()); if (w) await w(); t0 = seg = now(); let n = Q.length; do { Q.shift()(); await rest(); } while (--n > 0 && now() - t0 < bit); } } finally { going = false; } };""",
"""const most = () => (next ? (typeof slice === 'function' ? slice() : slice) : bit);
const turns = async () => { going = true; try { while (Q.length) { const w = next || (play && play()); if (w) await w(); t0 = seg = now(); let n = Q.length; do { Q.shift()(); await rest(); } while (--n > 0 && Q.length && now() - t0 < most()); } } finally { going = false; } };""")
rep("""export async function step() { CALLED_OFF(); const t = now(), S = self.__steps; if (S) S.push([seg || t, t, new Error().stack]); const mine = !next && play && play();
  if ((!next && !mine) || (t - t0 < (mine ? bit : typeof slice === 'function' ? slice() : slice) && !full())) { if (S) seg = now(); return; }
  if (mine) { await turn(); if (S) seg = now(); return; } await next(); CALLED_OFF(); t0 = seg = now(); }""",
"""export const another = () => (next || (play && play()) ? turn() : step());
export const step = () => go(false), stepOn = () => go(true);
async function go(on) { CALLED_OFF(); const t = now(), S = self.__steps; if (S) S.push([seg || t, t, new Error().stack]); const mine = !next && play && play();
  if ((!next && !mine) || (t - t0 < most() && (on || !full()))) { if (S) seg = now(); return; }
  await turn(); if (S) seg = now(); }""")
open(p,'w',encoding='utf8').write(s)
p='js/xmas/main.js'; s=open(p,encoding='utf8').read()
rep("import { step, setPace, whilePlaying, callOff, later, nextHouse } from '../pace.js';","import { step, stepOn, another, setPace, whilePlaying, callOff, later, nextHouse } from '../pace.js';")
rep("Ragdoll.pace = pause;","Ragdoll.pace = () => (covered() ? stepOn() : nextFrame());")
# drawAside: what's visible is put back as it was found, each time
rep("""  try { const kids = scene.children.slice(), was = new Map(kids.map(o => [o, o.visible])), lit =""","""  try { const kids = scene.children.slice(), was = new Map(), lit =""")
rep("""back = () => { for (const [o, v] of was) o.visible = v; scene.matrixWorldAutoUpdate = true; };""","""back = () => { for (const [o, v] of was) o.visible = v; was.clear(); scene.matrixWorldAutoUpdate = true; };      // (as it was found just before: the rest of the house is being got on with in between)""")
rep("""      for (const o of all) o.visible = some.has(o); scene.matrixWorldAutoUpdate = false;""","""      for (const o of all) { was.set(o, o.visible); o.visible = some.has(o); } scene.matrixWorldAutoUpdate = false;""")
rep("const restChip = () => (waiting() ? chipRest() : step());","const restChip = () => (waiting() ? another() : step());")
rep("if (hid()) return restChip(); await nextFrame(); await step(); }, long","if (hid()) return restChip(); if (AHEAD && W.early) return another(); await nextFrame(); await step(); }, long")
rep("""await warmUp();
if (W.dead) throw new Error('called off');
""","""// (a headset's first house: the family are made and the little details built at the same time as its shaders and pictures go to the chip, below)
const SIDE = AHEAD && !!W.settled, WARM = warmUp(); WARM.catch(() => {}); if (!SIDE) await WARM;
if (W.dead) throw new Error('called off');
""")
rep("""if (W.settled) { W.up = true; PM('family-ahead'); for (const id of ORDER) { if (W.dead) break; try { const m = await make(id); if (m) made.set(id, m); } catch (e) { console.warn('ahead ' + id, e); if (W.dead) throw e; } }
  if (AHEAD) { startDetails(); await getOn(() => true, () => (W.early ? 5 : SLICE())); }
""","""if (W.settled) { W.up = true; PM('family-ahead'); const kin = (async () => { for (const id of ORDER) { if (W.dead) break; try { const m = await make(id); if (m) made.set(id, m); } catch (e) { console.warn('ahead ' + id, e); if (W.dead) throw e; } } })();
  if (SIDE) { game.afterWarm = null; startDetails(); const bits = getOn(() => true, () => (W.early ? 5 : SLICE())); try { await Promise.all([kin, bits, WARM]); } catch (e) { W.dead = true; await Promise.allSettled([kin, bits, WARM]); throw e; } PM('made'); } else await kin;
""")
rep("""  try { await Promise.race([famtex.settle(FAMILY[id].model, renderer, pause), sleep(covered() ? 400 : 1500)]); } catch (e) {}      // (at full size straight away, if the big pictures are here; but nobody's kept outside for it)
""","""  const sharp = famtex.settle(FAMILY[id].model, renderer, pause).catch(() => {}); if (SIDE) sharps.push(sharp); else await Promise.race([sharp, sleep(covered() ? 400 : 1500)]);      // (at full size straight away, if the big pictures are here; but nobody's kept outside for it. Got ready behind the headset's cards, the next one's made meanwhile: they're all waited for together, in getReady)
""")
rep("""const made = new Map();      // (whoever's""","""const sharps = [], made = new Map();      // (whoever's""")
rep("""    await quality.readyShadows(step);
""","""    await quality.readyShadows(step); if (sharps.length) await Promise.race([Promise.all(sharps), sleep(W.early ? 4000 : 600)]);
""")
open(p,'w',encoding='utf8').write(s)
