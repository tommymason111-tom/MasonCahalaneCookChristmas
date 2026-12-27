// BOTH EYES IN ONE GO. In a headset three.js draws the whole house for the left eye, then gets everything out again (every shader,
// colour, light and picture) and draws it all for the right. Nearly all of that is the same for both: only where the eye is
// changes. So each thing is set up once, for the left eye, and drawn twice there and then: into the left half of the picture,
// and into the right half as seen from the right eye. The chip draws exactly what it always did; the processor, which is what
// holds a headset back here, does about half the work.
//  - plain things (matt, printed, name tags) are lit the same whichever eye looks at them, so just the view into the picture
//    changes ("from the left eye's place, over to the right's, and through the right's lens")
//  - shiny things (and the ones with their own shaders) also look at where the eye itself is, so they're given all of it
//
// AND NOTHING NEW EVER STOPS THE PICTURE. The first time something's drawn its shader has to be built, and everything waits: a
// long time in a headset. So in a headset, a thing whose shader isn't ready is left out of the picture for the moment it takes
// to build it off to the side (a few pictures, once), and the rest of the house carries on moving.
//
// Outside a headset, or if the headset gives anything but two eyes, three.js draws as it always has.
import * as THREE from 'three';
import { Walls } from './occlude.js'; import { Bits } from './bits.js';
import { quiet } from './quiet.js';

const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _p = new THREE.Vector3();
export function bothEyesAtOnce(renderer) {
  const gl = renderer.getContext(); let P, st, info;      // (three.js's own notes on everything it's put on the chip: gotIt() below)
  const me = new THREE.PerspectiveCamera(), S = { on: true, last: false, me };      // (me: the left eye's place, with a view wide enough for both, which is what decides what's in the picture)
  me.matrixAutoUpdate = me.matrixWorldAutoUpdate = false; me.viewport = new THREE.Vector4();
  const eye = [0, 1].map(() => ({ port: new THREE.Vector4(), proj: new THREE.Matrix4(), over: new THREE.Matrix4(), view: new THREE.Matrix4(), at: new THREE.Vector3(), shift: new THREE.Vector3() }));
  let two = null, eyes = null, same = true, cur = 0, mat = null, thing = null, walls = null, here = null, flat = null, runs = 0, many = null;      // (walls: what's behind one isn't drawn: occlude.js. runs: only some of what's being drawn is wanted, in this many runs of its triangles: bits.js. many: the drawing call that takes a list of them. flat: the camera, when it's a phone's or a computer's screen)
  const bits = S.bits = new Bits();

  // is this one that looks at where the eye is?
  const shiny = (m) => m.isMeshPhongMaterial || m.isMeshStandardMaterial || m.isShaderMaterial || m.isMeshMatcapMaterial || m.isMeshToonMaterial || !!m.envMap || !!m.userData.eyeOwn;      // (eyeOwn: matt, but its shader moves points along the way the eye's looking: the family, legs.js underMarks)
  // (the sky goes along with whichever eye's looking, so it's never any nearer: userData.withEye)
  const withEye = (o) => o.userData.withEye || (o.parent && o.parent.userData.withEye);
  function look(k, U, own) {
    const e = eye[k]; st.viewport(e.port); const pr = U.projectionMatrix;
    if (!own) { if (pr) pr.setValue(gl, e.over); return; }
    if (pr) pr.setValue(gl, e.proj); if (U.viewMatrix) U.viewMatrix.setValue(gl, e.view); if (U.cameraPosition) U.cameraPosition.setValue(gl, e.at);
    const w = thing.matrixWorld, far = k && withEye(thing) ? _w.makeTranslation(e.at.x - eye[0].at.x, e.at.y - eye[0].at.y, e.at.z - eye[0].at.z).multiply(w) : w;
    if (U.modelViewMatrix) U.modelViewMatrix.setValue(gl, _m.multiplyMatrices(e.view, far)); if (withEye(thing) && U.modelMatrix) U.modelMatrix.setValue(gl, far);
    const pl = U.pointLights, at = pl && pl.map && (P.get(mat).uniforms.pointLights || {}).value; if (at) for (let i = 0; i < at.length; i++) { const u = pl.map[i] && pl.map[i].map.position; if (u) u.setValue(gl, _p.copy(at[i].position).add(e.shift)); }
  }
  // the chip's own drawing calls: once for whichever eye it's already looking through, then over to the other
  function twice(host, name) {
    const real = host[name]; if (!real || real.__two) return;
    const f = function (a, b, c, d, e, g, h, i, j) {
      if (runs === 1 && name === 'drawElements') { b = bits.counts[0]; d = bits.starts[0]; } else if (runs === 1 && name === 'drawArrays') { b = bits.starts[0]; c = bits.counts[0]; }
      else if (runs && (name === 'drawElements' || name === 'drawArrays')) return name === 'drawElements' ? many.multiDrawElementsWEBGL(a, bits.counts, 0, c, bits.starts, 0, runs) : many.multiDrawArraysWEBGL(a, bits.starts, 0, bits.counts, 0, runs);      // (that comes back here for each eye)
      if (!mat) return real.call(this, a, b, c, d, e, g, h, i, j);
      const U = P.get(mat).currentProgram.getUniforms().map, own = same && (shiny(mat) || !!withEye(thing));
      look(cur, U, own); real.call(this, a, b, c, d, e, g, h, i, j); cur = 1 - cur;
      look(cur, U, own); real.call(this, a, b, c, d, e, g, h, i, j);
    };
    f.__two = true; host[name] = f;
  }
  for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) twice(gl, n);
  // (if the graphics are taken away and given back, three.js starts all its notes again, and the many-things-at-once call is a new
  // one too: so they're looked up again whenever they've changed)
  function gotIt() { if (P === renderer.properties) return; P = renderer.properties; st = renderer.state; info = renderer.info; waiting.clear(); quiet(renderer);      // (and three.js's numbers go to the chip without any rubbish made)
    const md = many = gl.getExtension('WEBGL_multi_draw'); if (md) for (const n of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL', 'multiDrawElementsInstancedWEBGL']) twice(md, n); }

  // (new things: noted as they're missed, built between pictures, a few thousandths of a second's worth at a time)
  const waiting = new Map(), missed = []; let late = 0;
  gotIt();
  function isReady(m, o) {
    const p = P.get(m).currentProgram; if (p && p.isReady()) { if (waiting.size) waiting.delete(m); return true; }
    const w = waiting.get(m); if (!w) { waiting.set(m, { o, n: 0, begun: !!p }); late++; if (missed.length < 60) missed.push(`${m.type} ${o.name || (o.parent && o.parent.name) || o.type}`); return false; }
    return ++w.n > 150;      // (something's wrong with it: the ordinary way, wait and all)
  }
  function buildNew(scene, camera) {
    const t = performance.now(); for (const [m, w] of waiting) { if (w.begun) { if (w.n > 200) waiting.delete(m); w.n++; continue; } w.begun = true;
      const o = Object.create(w.o); o.children = []; o.material = m; try { renderer.compile(o, camera, scene); } catch (e) { w.n = 1e3; } if (performance.now() - t > 4) break; }
  }

  const draw = renderer.renderBufferDirect;
  renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    const ours = camera === me; if (ours && (!isReady(material, object) || (walls && walls.hides(object, material)))) { if (object.isSkinnedMesh) object.behindAt = performance.now(); return; }      // (behindAt: main.js, updateCast)
    const one = flat !== null && camera === flat; if (one && walls.hides(object, material)) return; if (walls && (ours || one) && object.leave && !object.leave(walls, material)) return; const some = (ours || one) && walls && many ? bits.ask(object, geometry, material) : -1; if (!some) return; const r0 = runs; runs = some > 0 ? some : 0;
    const m0 = mat, o0 = thing; mat = ours ? material : null; thing = object; const c = info.render.calls, t = info.render.triangles;
    try { draw.call(renderer, camera, scene, geometry, material, object, group); } finally { mat = m0; thing = o0; runs = r0; }
    if (ours) { info.render.calls += info.render.calls - c; info.render.triangles += info.render.triangles - t; if (some > 0) info.render.triangles = t + bits.tris * 2; } else if (some > 0) info.render.triangles = t + bits.tris;      // (counted as what the chip really does)
  };

  function begin(cam) {
    if (!cam.isArrayCamera || cam.cameras.length !== 2) return; const [L, R] = cam.cameras; if (!L.viewport || !R.viewport || L.viewport.z !== R.viewport.z || L.viewport.w !== R.viewport.w) return;
    me.near = cam.near; me.far = cam.far; me.layers.mask = L.layers.mask | R.layers.mask; me.viewport.copy(L.viewport);
    me.matrixWorld.copy(L.matrixWorld); me.matrixWorldInverse.copy(L.matrixWorldInverse); me.matrix.copy(L.matrix); me.position.copy(L.position); me.quaternion.copy(L.quaternion); me.scale.copy(L.scale);
    me.projectionMatrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(L.matrixWorld); me.projectionMatrixInverse.copy(me.projectionMatrix).invert();
    [L, R].forEach((c, k) => { const e = eye[k]; e.port.copy(c.viewport); e.proj.copy(c.projectionMatrix); e.view.copy(c.matrixWorldInverse); e.at.setFromMatrixPosition(c.matrixWorld);
      _m.multiplyMatrices(c.matrixWorldInverse, L.matrixWorld); e.shift.setFromMatrixPosition(_m); if (k) { e.over.multiplyMatrices(c.projectionMatrix, _m); same = Math.abs(_m.elements[8]) + Math.abs(_m.elements[9]) + Math.abs(_m.elements[1]) < 1e-3; } else e.over.copy(c.projectionMatrix); });
    two = cam; eyes = cam.cameras; cam.cameras = [me]; cur = 0; S.last = true; if (walls) { walls.begin(eye, cam.near, here); bits.begin(walls, here); }
  }
  const end = () => { if (two) { two.cameras = eyes; two = eyes = null; } mat = walls = here = null; };
  const render = renderer.render;
  renderer.render = function (scene, camera) {
    if (!S.on || two || !scene.isScene || (camera !== pair && (!renderer.xr.enabled || !renderer.xr.isPresenting))) return render.call(renderer, scene, camera);
    gotIt();
    // (begun once three.js has worked out where the eyes are and the picture's been got ready, and before it draws)
    const before = scene.onBeforeRender; S.last = false; if (waiting.size) buildNew(scene, camera);
    walls = null; if (S.hide !== false && scene.children.length > 100) { walls = S.walls = scene.userData.walls || (scene.userData.walls = new Walls()); walls.work(scene, 0.4); if (walls.done) bits.work(0.3); here = scene; }      // (the house, not the hallway)
    scene.onBeforeRender = function (r, s, cam, t) { before.call(this, r, s, cam, t); begin(cam); };
    try { render.call(renderer, scene, camera); } finally { scene.onBeforeRender = before; end(); }
  };
  // ON A PHONE OR A COMPUTER there's one eye, and three.js draws it all as it always has; but what's behind a wall is left out there as well. look.js asks for its picture of the house by this
  const single = [eye[0], eye[0]];
  renderer.look = function (scene, camera) {
    if (two || flat || renderer.xr.isPresenting || S.hide === false || S.flat === false || !scene.isScene || scene.children.length <= 100) return renderer.render(scene, camera);
    gotIt(); const w = S.walls = scene.userData.walls || (scene.userData.walls = new Walls()); w.work(scene, 0.4); if (!w.done) return renderer.render(scene, camera); bits.work(0.3);
    const before = scene.onBeforeRender; scene.onBeforeRender = function (r, s, cam, t) { before.call(this, r, s, cam, t); if (cam !== camera) return; const e = eye[0]; e.proj.copy(cam.projectionMatrix); e.view.copy(cam.matrixWorldInverse); e.at.setFromMatrixPosition(cam.matrixWorld); walls = w; flat = cam; walls.begin(single, cam.near, scene); bits.begin(walls, scene); };
    try { renderer.render(scene, camera); } finally { scene.onBeforeRender = before; walls = flat = null; }
  };
  // (a picture for both eyes that nobody sees, into the little one off to the side (64 x 64), so the browser's as quick at drawing the
  //  house for the headset as it'll ever be by the time the door opens)
  let pair = null;
  S.through = (scene, cam) => { if (!pair) { pair = new THREE.ArrayCamera([0, 1].map(k => { const c = new THREE.PerspectiveCamera(); c.matrixAutoUpdate = c.matrixWorldAutoUpdate = false; c.viewport = new THREE.Vector4(k * 32, 0, 32, 64); return c; })); pair.matrixAutoUpdate = pair.matrixWorldAutoUpdate = false; }
    cam.updateMatrixWorld(); [pair, ...pair.cameras].forEach((c, k) => { c.near = cam.near; c.far = cam.far; c.layers.mask = cam.layers.mask; c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); c.matrixWorld.copy(cam.matrixWorld); if (k) c.matrixWorld.multiply(_m.makeTranslation(k === 1 ? -0.032 : 0.032, 0, 0)); c.matrix.copy(c.matrixWorld); c.matrix.decompose(c.position, c.quaternion, c.scale); c.matrixWorldInverse.copy(c.matrixWorld).invert(); });
    renderer.render(scene, pair); };
  // (which walls hide what, looked at from a spot before anybody's stood there: main.js, rehearse. The first picture from anywhere has the
  //  size of everything in the house to work out, and it's all new to the browser: so that's done by the time you're in)
  S.ahead = (scene, cam) => { const w = scene.userData.walls; if (S.hide === false || !w || !w.done || !w.on || two) return; cam.updateMatrixWorld();
    for (const e of eye) { e.proj.copy(cam.projectionMatrix); e.view.copy(cam.matrixWorldInverse); e.at.setFromMatrixPosition(cam.matrixWorld); } w.begin(eye, cam.near, scene);
    scene.traverseVisible(o => { const m = o.material; if (!m || !o.geometry) return; if (Array.isArray(m)) for (const x of m) w.hides(o, x); else w.hides(o, m); }); };
  S.late = () => ({ sofar: late, waiting: waiting.size, missed: missed.splice(0) });      // (for the tests and the readout: what's been held back)
  return S;
}
