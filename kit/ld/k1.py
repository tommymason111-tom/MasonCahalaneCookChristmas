import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/xmas/main.js', [
# pictures go beside the shaders
("  try { player.rig.updateMatrixWorld(true);\n    // (a piece of the scene at a time, with the scene's own lights, so the loading screen keeps moving between shaders)\n",
"""  // (a headset's first house: its pictures begin to go to the chip now, beside the shaders. They used to wait till every shader was made, and the shapes till every picture had gone: each of them alone, with most of every picture of the hallway to spare. The door opened seconds later for it)
  const BESIDE = AHEAD && !!W.settled && !again, PIX = BESIDE ? picsAhead(yieldF).catch(e => { if (!W.dead) console.warn('warm: pictures', e); }) : null;
  try { player.rig.updateMatrixWorld(true);
    // (a piece of the scene at a time, with the scene's own lights, so the loading screen keeps moving between shaders)
"""),
("  lp(87); PM('warm-tex');\n", """  const shapesGo = async () => { if (AHEAD) try { for (let i = 0; i < 400 && names(); i++) await feed(); } catch (e) { if (W.dead) throw e; console.warn('warm: names', e); } PM('warm-geo'); await drawAside(warmDraw, long, yieldF); PM('shapes-gone'); }, GEO = BESIDE ? shapesGo() : null; if (GEO) GEO.catch(() => {});      // (BESIDE: its shapes, and every way of drawing it, beside the last of its pictures)
  lp(87); PM('warm-tex'); if (PIX) await PIX;
"""),
("  if (AHEAD) try { for (let i = 0; i < 400 && names(); i++) await feed(); } catch (e) { if (W.dead) throw e; console.warn('warm: names', e); }\n  PM('warm-geo'); await drawAside(warmDraw, long, yieldF);\n", "  await (GEO || shapesGo());\n"),
("// (and its pictures: whoever's come in since they were all sent, and what they're carrying,", """// (every picture the house has got on, a thing at a time: what's gone already isn't sent again)
async function picsAhead(rest) { const gone = new Set(); for (const o of scene.children.slice()) { const texs = new Set(); o.traverse(x => picsOf(x, texs)); for (const t of texs) { if (gone.has(t)) continue; gone.add(t); if (t.isRenderTargetTexture || t.isVideoTexture || !(t.version > 0)) continue; const p = renderer.properties.get(t); if (p.__webglTexture && p.__version === t.version) continue; await sendPic(t, rest); if (W.dead) return; if (full()) await rest(); } await step(); } }
// (and its pictures: whoever's come in since they were all sent, and what they're carrying,"""),
# handles and hiding walls, beside
("const bits = getOn(() => true, () => (W.early ? 5 : SLICE())); if (AHEAD) notForEver([bits, WARM]); try { await Promise.all([kin, bits, WARM]); }",
 "const bits = getOn(() => true, () => (W.early ? 5 : SLICE())).then(handles).then(hiders); if (AHEAD) notForEver([bits, WARM]); try { await Promise.all([kin, bits, WARM]); }"),
("const sharps = [], made = new Map();      // (whoever's been made,", """// (where every door's handle is, and which walls hide what's behind them: sums and nothing else, so they're done as soon as the last of the details is in, beside the shapes going to the chip. They were kept till everybody was in, and by then you were waiting at the door)
async function handles() { const R = player.reach; if (!R || W.dead) return; do { R.ready(); await step(); } while (R.todo.length && !W.dead); }
async function hiders() { if (!AHEAD || !stereo || stereo.hide === false || W.dead) return; const w = scene.userData.walls || (scene.userData.walls = new Walls()); while (!w.done && !W.dead) { w.work(scene, Math.min(4, W.early ? 5 : SLICE())); await step(); } }
const sharps = [], made = new Map();      // (whoever's been made,"""),
("const photos = async (rags) => { if (!room.familyPhotos) return;", "const photos = async (rags) => { if (!room.familyPhotos || !photosLeft.length) return;"),
])
