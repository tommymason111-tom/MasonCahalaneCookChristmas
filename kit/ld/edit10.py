exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
reps('js/xmas/vrwait.js',[
("o = h && (h.grip && h.grip.visible ? h.grip : h.hand); return o && o.visible ? { p: o.position } : null;","o = h && (h.grip.visible ? h.grip : h.hand.joints && h.hand.joints.wrist); return o && o.visible ? { p: o.position } : null;"),
])
reps('js/xmas/main.js',[
("import { countOn, setCap, full, sent as handed, nextPicture } from '../chipload.js';","import { countOn, setCap, full, sent as handed, nextPicture, onShader, piece } from '../chipload.js';"),
# drawing aside: a part of a thing at a time
("""    while (todo.length) { const some = new Set(), culled = []; let n = 0; do { const o = todo.shift(); some.add(o); drawnAside.add(o); n += sizeOf(o); } while (todo.length && some.size < 6 && n < 1.2e6);
      for (const o of all) { was.set(o, o.visible); o.visible = some.has(o); } scene.matrixWorldAutoUpdate = false;
      for (const o of some) o.traverse(x => { if (x.frustumCulled) { x.frustumCulled = false; culled.push(x); } });
      try { draw(() => renderer.render(scene, camera)); } finally { for (const x of culled) x.frustumCulled = true; back(); }
      if (performance.now() - t0 > long() || full()) { await rest(); if (W.dead) return; t0 = performance.now(); } } }""",
"""    // (part: a big thing's done some of its pieces at a time, the rest of them out of the picture meanwhile. L: what there is of it still to do)
    let part = null;
    while (todo.length || part) { const some = new Set(), culled = [], out = [], much = piece(1.2e6), few = much < 1.2e6; let n = 0;
      if (part) { some.add(part.o); } else do { const o = todo.shift(), z = sizeOf(o); if (few && z > much * 1.5) { const L = []; o.traverse(x => { if (x.isMesh || x.isPoints || x.isLine || x.isSprite) L.push(x); }); if (L.length > 1) { if (n) { todo.unshift(o); break; } part = { o, L }; some.add(o); break; } } some.add(o); drawnAside.add(o); n += z; } while (todo.length && some.size < 6 && n < much);
      if (part) { const now = new Set(); let m = 0; do { const x = part.L.shift(), g = x.geometry; now.add(x); m += g && g.attributes.position ? drawBytes(g) : 0; } while (part.L.length && m < much && now.size < 24); part.o.traverse(x => { if ((x.isMesh || x.isPoints || x.isLine || x.isSprite) && !now.has(x)) { out.push([x, x.layers.mask]); x.layers.mask = 0; } }); }
      for (const o of all) { was.set(o, o.visible); o.visible = some.has(o); } scene.matrixWorldAutoUpdate = false;
      for (const o of some) o.traverse(x => { if (x.frustumCulled) { x.frustumCulled = false; culled.push(x); } });
      try { draw(() => renderer.render(scene, camera)); } finally { for (const x of culled) x.frustumCulled = true; for (const [x, m] of out) x.layers.mask = m; back(); }
      if (part && !part.L.length) { drawnAside.add(part.o); part = null; }
      if (performance.now() - t0 > long() || full()) { await rest(); if (W.dead) return; t0 = performance.now(); } } }"""),
("sizeOf = (o) => { let n = 0; o.traverse(x => { const g = x.geometry; if (!g) return; if (g.index) n += g.index.array.byteLength; for (const k in g.attributes) { const A = g.attributes[k], a = A.array || (A.data && A.data.array); if (a) n += a.byteLength; } }); return n; };",
 "drawBytes = (g) => { let n = g.index && g.index.array ? g.index.array.byteLength : 0; for (const k in g.attributes) { const A = g.attributes[k], a = A.array || (A.data && A.data.array); if (a) n += a.byteLength; } return n; }, sizeOf = (o) => { let n = 0; o.traverse(x => { if (x.geometry) n += drawBytes(x.geometry); }); return n; };"),
# how long at a time
("long = () => (hid() ? (APP.wait.choosing ? 4 : 10) : W.early ? 14 : 30);","long = () => (hid() ? SLICE() : W.early ? 14 : 30);"),
("await drawAside((fn) => into(aside, fn), () => 10, restChip); openAhead(); await nextFrame(); await rehearse(aside, 8);","await drawAside((fn) => into(aside, fn), SLICE, restChip); await calmly(); openAhead(); await calmly(); await rehearse(aside, 8);"),
("await drawAside((fn) => into(aside, fn), () => 10, restChip); handsSeen((fn) => into(aside, fn)); PM('sent');","await drawAside((fn) => into(aside, fn), SLICE, restChip); await calmly(); handsSeen((fn) => into(aside, fn)); PM('sent');"),
("if (known && SEL.mode === 'hangry') { openAhead(); await nextFrame(); } readyAside();","await calmly(); if (known && SEL.mode === 'hangry') { openAhead(); await calmly(); } readyAside(); await calmly();"),
# the practice
("if (k < 3 || (waiting() && APP.wait.choosing)) await nextFrame(); if (k >= FL","if (k < 3 || waiting()) await calmly(); if (k >= FL"),
("if (W.at) W.at(0.96 + 0.04 * (k + 1) / REHEARSE); await nextFrame(); } }","if (W.at) W.at(0.96 + 0.04 * (k + 1) / REHEARSE); await calmly(); } }"),
("while (!W.dead && face()) await nextFrame();","while (!W.dead && face()) await calmly();"),
("if (performance.now() - t > 5) { await nextFrame(); t = performance.now(); } } }","if (performance.now() - t > (waiting() ? 2 : 5)) { await calmly(); t = performance.now(); } } }"),
# names
("if (AHEAD) try { for (const p of renderer.info.programs.slice()) if (p.program && !asked.has(p)) { asked.add(p); p.getUniforms(); p.getAttributes(); await step(); } } catch (e) { if (W.dead) throw e; console.warn('warm: names', e); }",
 "if (AHEAD) try { for (let i = 0; i < 400 && await names(); i++) await another(); } catch (e) { if (W.dead) throw e; console.warn('warm: names', e); }"),
("const asked = new WeakSet(),","const asked = new WeakSet(), names = () => { let left = false; for (const p of renderer.info.programs) if (p.program && !asked.has(p)) { if (!p.isReady()) { left = true; continue; } asked.add(p); p.getUniforms(); p.getAttributes(); return true; } return left; },"),
("if (full()) await another(); else await step(); } await another(); await sleep(30); } }","if (full()) await another(); else await step(); if (names()) await another(); } await another(); await sleep(30); } }"),
])
