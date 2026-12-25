exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
reps('js/lightvol.js',[
("import { fetch } from './line.js';","import { fetch } from './line.js'; import { picInStrips, layersIn } from './sharper.js';"),
("if (!step || !await picInStrips(S.r, pic, step, () => 2)) S.r.initTexture(pic); d.pic.close && d.pic.close(); if (step) await step(); const vol = block(d); await layersIn(S.r, vol, step); vol.image.data = null;",
 "const vol = block(d); try { if (!step || !await picInStrips(S.r, pic, step, () => 2)) S.r.initTexture(pic); d.pic.close && d.pic.close(); if (step) await step(); await layersIn(S.r, vol, step); } catch (e) { pic.dispose(); vol.dispose(); throw e; } vol.image.data = null;"),
])
reps('js/xmas/details.js',[
("const BIG = [","// (and the ones that take longest to make: in the headset's hallway each of these has a picture to itself, when you're stood still)\nconst LONG = new Set(['R14', 'R5', 'R25', 'M42', 'M23', 'M38', 'M43', 'M8', 'M65', 'M30', 'M32', 'M51', 'M53', 'M6', 'M52']);\nconst BIG = ["),
])
# ---- what's kept on the device: written once you're playing, one thing at a time
reps('js/piccache.js',[
("function put(key, group, rec) { open()","""// (handing the device something to keep holds everything up while it's copied: everybody's skins at once were a quarter of a second, in the headset's hallway. There, they wait till you're in and
// playing, one every half a second. quietNow(fn): fn() says whether now's a good time; nobody's said: straight away, as ever)
let good = null, late = 0; const toKeep = []; export const quietNow = (fn) => { good = fn; };
const putSome = () => { late = 0; if (!good || good()) { const q = toKeep.shift(); if (q) putNow(...q); } if (toKeep.length) late = setTimeout(putSome, 500); };
function put(...q) { if (!good) { putNow(...q); return; } toKeep.push(q); if (!late) late = setTimeout(putSome, 500); }
function putNow(key, group, rec) { open()"""),
])
# ---- shapes: a few lists of numbers at a time
reps('js/xmas/main.js',[
("async function drawAside(draw, long, rest) {","""// (a shape goes to the chip the first time it's drawn, every list of numbers it's got in one go: nine megabytes for some. So they're shown to it first, as many at a time as a picture has room for, on something
// that isn't drawn, and when it is they're there already)
const onChip = new WeakSet(), shown = new THREE.Scene(), blank = new THREE.MeshBasicMaterial({ visible: false }); let one = null;
async function sendShapes(o, draw, rest) {
  const L = []; o.traverse(x => { const g = x.geometry; if (!g || !g.attributes || g.isInstancedBufferGeometry || !(x.isMesh || x.isPoints || x.isLine)) return; for (const k in g.attributes) { const a = g.attributes[k], d = a.isInterleavedBufferAttribute ? a.data : a; if (!d.array || onChip.has(d) || a.isGLBufferAttribute) continue; onChip.add(d); L.push([a, d.array.byteLength]); } });
  let all = 0; for (const l of L) all += l[1]; if (all < piece(1.2e6) * 1.5) return; if (!one) { one = new THREE.Mesh(new THREE.BufferGeometry(), blank); one.frustumCulled = false; shown.add(one); }
  while (L.length) { const g = new THREE.BufferGeometry(); let n = 0, k = 0; do { const [a, b] = L.shift(); g.setAttribute('a' + k++, a); n += b; } while (L.length && n + L[0][1] < piece(1.2e6)); g.boundingSphere = new THREE.Sphere(); one.geometry = g;
    draw(() => renderer.render(shown, camera)); renderer.info.memory.geometries--; await rest(); if (W.dead || W.enough) return; }
}
async function drawAside(draw, long, rest) {"""),
("      for (const o of all) { was.set(o, o.visible); o.visible = some.has(o); } scene.matrixWorldAutoUpdate = false;","      if (few) for (const o of some) { await sendShapes(o, draw, rest); if (W.dead || W.enough) return; }\n      for (const o of all) { was.set(o, o.visible); o.visible = some.has(o); } scene.matrixWorldAutoUpdate = false;"),
])
s=load('js/xmas/main.js'); a="whenStill(() => {"; assert s.count(a)==1; s=s.replace(a,"if (AHEAD) piccache.quietNow(() => !APP.busy && !waiting()); whenStill(() => {"); save('js/xmas/main.js',s)
