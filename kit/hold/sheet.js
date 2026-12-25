// the hand and what's in it, on its own: no house. window.sheet(list, opts) -> a picture of every one, from two sides, each hand
import * as THREE from 'three';
import { OwnHand as ControllerHand } from '/js/ownhand.js'; import '/js/xmas/mygrips.js';
import * as HOLD from '/js/hold.js';
import * as GRIPS from '/js/xmas/grips.js';
import * as CFG from '/js/config.js';
import * as FOODSJS from '/js/foods.js';
import * as XF from '/js/xmas/xfood.js';
import * as THINGS from '/js/things.js';
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); document.body.append(R.domElement);
window.__R = R;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fb4c4); scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 2.2)); const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(0.5, 1.2, 0.8); scene.add(sun); const s2 = new THREE.DirectionalLight(0xffffff, 0.8); s2.position.set(-1, 0.3, -0.6); scene.add(s2);
const V = (x, y, z) => new THREE.Vector3(x, y, z), H = {}, G = {};
for (const s of ['left', 'right']) { H[s] = new ControllerHand(s); await H[s].load('/assets/hands/'); H[s].root.visible = true; G[s] = new THREE.Group(); G[s].add(H[s].root); scene.add(G[s]); }
XF.addChristmasFood(); if (HOLD.sizedBy) HOLD.sizedBy(FOODSJS.foodSize);
try { await THINGS.load('sandybay'); const RM = await import('/js/xmas/remade.js'); RM.dressFood(); await THINGS.pictures(); } catch (e) { console.log('things', e.message); }
const mods = {}; const BAR = await import('/js/xmas/bar_things.js'), SET = await import('/js/xmas/bar_set.js'); BAR.mats();
window.L = { R, THREE, H, G, HOLD, GRIPS, CFG, FOODSJS, THINGS, BAR, SET, V, scene };
const food = (type, v = 0) => { const it = new FOODSJS.Item(type, v); it.obj.scale.setScalar(1); it.obj.traverse(o => { if (o.isLOD) { o.autoUpdate = false; o.levels.forEach((l, i) => { l.object.visible = i === 0; }); } }); return it.obj; };
// how a thing sits: { o: its mesh, p, q (grip space), pose or curl }
const kinds = {
  food(id, side, vr) { const o = food(id), ht = HOLD.holdTransform(id, side, vr); return { o, p: ht.p, q: ht.q, pose: ht.pose || GRIPS.foodPose(id) }; },
  bar(id, side, vr) { const g = new THREE.Group(), v = BAR.KIND[id] ? new BAR.Vessel(id) : null, o = v ? v.root : BAR.thing(id); if (id === 'scoop' ) o.userData.ice.visible = true; const P = { id, o, v, at: v ? v.root.userData.at || { r: v.d.gr ?? v.d.R, grip: v.d.grip, h: v.d.h } : o.userData.at }; const t = SET.typeOf ? SET.typeOf(P) : null, gr = SET.gripOf ? SET.gripOf(P) : [0, 0, 0]; if (!t) throw new Error('no typeOf'); o.position.set(-gr[0], -gr[1], -gr[2]); g.add(o); const ht = HOLD.holdTransform(t, side, vr); return { o: g, p: ht.p, q: ht.q, pose: ht.pose || GRIPS.foodPose(t), t }; },
};
window.K = kinds;
const VR = Math.PI / 4;
window.sheet = (list, { cell = 230, vr = true, views = ['eye', 'in'], sides = ['right', 'left'], cols = 1, zoom = 1 } = {}) => {
  const per = views.length * sides.length, W = cell * per * cols, rows = Math.ceil(list.length / cols), cv = document.createElement('canvas'); cv.width = W; cv.height = rows * cell; const g = cv.getContext('2d'); R.setSize(cell, cell);
  list.forEach((name, n) => { const [kind, id] = name.split(':'), cx = (n % cols) * per, cy = Math.floor(n / cols) * cell; let k = 0;
    for (const side of sides) for (const view of views) { const s = side === 'right' ? 1 : -1; for (const q of ['left', 'right']) G[q].visible = q === side; const gr = G[side]; gr.position.set(0, 0, 0); if (vr) gr.rotation.set(VR, 0, 0); else gr.rotation.set(window.FLATREST ?? (HOLD.LEAN || 1.45), 0.3 * s, 0);
      let r; try { r = (typeof kinds[kind] === 'function' ? kinds[kind] : null)(id, side, vr); } catch (e) { g.fillStyle = '#a00'; g.fillText(name + ' ' + e.message.slice(0, 60), cx * cell + 4, cy + 20 + k * 12); k++; continue; }
      const h = H[side], pose = r.pose; for (const f in h.curl) h.curl[f] = typeof pose === 'object' ? pose[f] ?? 0.6 : pose; if (h.ask) { h.oppK = 1; h.ask(pose); } h.update();
      r.o.position.copy(r.p); r.o.quaternion.copy(r.q); gr.add(r.o); gr.updateMatrixWorld(true);
      const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 10), c = V(-0.02 * s, -0.035, 0.0).applyMatrix4(gr.matrixWorld), d = view === 'eye' ? V(-0.25 * s, 0.42, 0.5) : view === 'in' ? V(-0.6 * s, 0.1, -0.05) : view === 'front' ? V(-0.2 * s, 0.1, -0.6) : view === 'out' ? V(0.6 * s, 0.1, 0.1) : V(0, 0.65, 0.05); d.normalize().multiplyScalar(0.62 / zoom); cam.position.copy(c).add(d); cam.lookAt(c); R.render(scene, cam); g.drawImage(R.domElement, (cx + k) * cell, cy); r.o.removeFromParent(); if (r.done) r.done(); if (!k) { g.font = '13px sans-serif'; g.fillStyle = '#c00000'; g.fillText(name.split(':').slice(1).join(':') + (r.t ? ' (' + r.t + ')' : ''), cx * cell + 4, cy + 14); } k++; } });
  return cv.toDataURL('image/jpeg', 0.85); };
await new Promise(r => { const s = document.createElement("script"); s.src = "/__s/solve.js"; s.onload = () => { const t = document.createElement("script"); t.src = "/__s/solve2.js"; t.onload = () => { const u = document.createElement("script"); u.src = "/__s/fit.js"; u.onload = () => { const w = document.createElement("script"); w.src = "/__s/lists.js"; w.onload = () => { const z = document.createElement("script"); z.src = "/__s/flat.js"; z.onload = r; document.head.append(z); }; document.head.append(w); }; document.head.append(u); }; document.head.append(t); }; document.head.append(s); }); window.READY = true;
