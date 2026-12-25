import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/xmas/main.js', [
("import { step, slowly, still, whenStill, another, feed,", "import { step, slowly, still, whenStill, another, feed, picture,"),
("// (every picture the house has got on, a thing at a time: what's gone already isn't sent again)\n",
"""// (WHAT NOBODY CAN SEE YET. The headset's own cards (Y's, the comfort one, the surprises, the board at the end) and everybody's speech bubbles, still blank, were forty-odd megabytes of the hundred and fifty that went to the chip before
//  the door would open. They're put by, and go up while you're still at the cards with everything else done, or a thin strip a picture once you've been in five seconds. Opened before that, a card's simply sent as it's shown)
const PUTBY = new Set(), byAndBy = (o) => !!(APP.ui && APP.ui.root && ((o.parent === APP.ui.root && !o.visible) || (o.isSprite && !o.visible && o.userData.place)));
const wearing = (o, texs) => { if (byAndBy(o)) { o.traverse(x => { const m = x.material; for (const q of m ? [].concat(m) : []) if (q && q.map && q.map.image instanceof HTMLCanvasElement && q.map.image.width * q.map.image.height > 60000) PUTBY.add(q.map); else if (q) picsOf(x, texs); }); return; } picsOf(o, texs); for (const c of o.children) wearing(c, texs); };
async function putBy(on, rest) { for (const t of PUTBY) { if (!on()) return; PUTBY.delete(t); const p = renderer.properties.get(t); if (p.__webglTexture || !(t.version > 0)) continue; try { if (!await inStrips(renderer, t, rest, 0.3)) renderer.initTexture(t); } catch (e) { return; } await rest(); } }
// (every picture the house has got on, a thing at a time: what's gone already isn't sent again)
"""),
("const texs = new Set(); o.traverse(x => picsOf(x, texs)); for (const t of texs) { if (gone.has(t)) continue; gone.add(t);", "const texs = new Set(); wearing(o, texs); for (const t of texs) { if (gone.has(t)) continue; gone.add(t);"),
("    scene.traverse(o => { picsOf(o, texs); });\n", "    if (BESIDE) wearing(scene, texs); else scene.traverse(o => { picsOf(o, texs); });\n"),
("  while (on() && boxNext(game)) await step();\n  if (on() && driving && !driving.early)", "  while (on() && boxNext(game)) await step();\n  await putBy(on, another);\n  if (on() && driving && !driving.early)"),
])
