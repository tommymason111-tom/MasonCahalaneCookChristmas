// BOTH EYES IN ONE GO. In a headset three.js draws the whole house for the left eye, then gets everything out again (every shader,
// colour, light and picture) and draws it all for the right. Nearly all of that is the same for both: only where the eye is
// changes. So each thing is set up once, for the left eye, and drawn twice there and then: into the left half of the picture,
// and into the right half as seen from the right eye. The chip draws exactly what it always did; the processor, which is what
// holds a headset back here, does about half the work.
//  - plain things (matt, printed, name tags) are lit the same whichever eye looks at them, so just the view into the picture
//    changes ("from the left eye's place, over to the right's, and through the right's lens")
//  - shiny things (and the ones with their own shaders) also look at where the eye itself is, so they're given all of it
// Outside a headset, or if the headset gives anything but two eyes, three.js draws as it always has.
import * as THREE from 'three';

const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _p = new THREE.Vector3();
export function bothEyesAtOnce(renderer) {
  const gl = renderer.getContext(), P = renderer.properties, st = renderer.state, info = renderer.info;
  const me = new THREE.PerspectiveCamera(), S = { on: true, last: false, me };      // (me: the left eye's place, with a view wide enough for both, which is what decides what's in the picture)
  me.matrixAutoUpdate = me.matrixWorldAutoUpdate = false; me.viewport = new THREE.Vector4();
  const eye = [0, 1].map(() => ({ port: new THREE.Vector4(), proj: new THREE.Matrix4(), over: new THREE.Matrix4(), view: new THREE.Matrix4(), at: new THREE.Vector3(), shift: new THREE.Vector3() }));
  let two = null, eyes = null, same = true, cur = 0, mat = null, thing = null;

  // is this one that looks at where the eye is?
  const shiny = (m) => m.isMeshPhongMaterial || m.isMeshStandardMaterial || m.isShaderMaterial || m.isMeshMatcapMaterial || m.isMeshToonMaterial || !!m.envMap;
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
    const f = function (a, b, c, d, e, g, h, i) {
      if (!mat) return real.call(this, a, b, c, d, e, g, h, i);
      const U = P.get(mat).currentProgram.getUniforms().map, own = same && (shiny(mat) || !!withEye(thing));
      look(cur, U, own); real.call(this, a, b, c, d, e, g, h, i); cur = 1 - cur;
      look(cur, U, own); real.call(this, a, b, c, d, e, g, h, i);
    };
    f.__two = true; host[name] = f;
  }
  for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) twice(gl, n);
  const md = gl.getExtension('WEBGL_multi_draw'); if (md) for (const n of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL']) twice(md, n);

  const draw = renderer.renderBufferDirect;
  renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    const m0 = mat, o0 = thing, ours = camera === me; mat = ours ? material : null; thing = object; const c = info.render.calls, t = info.render.triangles;
    try { draw.call(renderer, camera, scene, geometry, material, object, group); } finally { mat = m0; thing = o0; }
    if (ours) { info.render.calls += info.render.calls - c; info.render.triangles += info.render.triangles - t; }      // (counted as what the chip really does)
  };

  function begin(cam) {
    if (!cam.isArrayCamera || cam.cameras.length !== 2) return; const [L, R] = cam.cameras; if (!L.viewport || !R.viewport || L.viewport.z !== R.viewport.z || L.viewport.w !== R.viewport.w) return;
    me.near = cam.near; me.far = cam.far; me.layers.mask = L.layers.mask | R.layers.mask; me.viewport.copy(L.viewport);
    me.matrixWorld.copy(L.matrixWorld); me.matrixWorldInverse.copy(L.matrixWorldInverse); me.matrix.copy(L.matrix); me.position.copy(L.position); me.quaternion.copy(L.quaternion); me.scale.copy(L.scale);
    me.projectionMatrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(L.matrixWorld); me.projectionMatrixInverse.copy(me.projectionMatrix).invert();
    [L, R].forEach((c, k) => { const e = eye[k]; e.port.copy(c.viewport); e.proj.copy(c.projectionMatrix); e.view.copy(c.matrixWorldInverse); e.at.setFromMatrixPosition(c.matrixWorld);
      _m.multiplyMatrices(c.matrixWorldInverse, L.matrixWorld); e.shift.setFromMatrixPosition(_m); if (k) { e.over.multiplyMatrices(c.projectionMatrix, _m); same = Math.abs(_m.elements[8]) + Math.abs(_m.elements[9]) + Math.abs(_m.elements[1]) < 1e-3; } else e.over.copy(c.projectionMatrix); });
    two = cam; eyes = cam.cameras; cam.cameras = [me]; cur = 0; S.last = true;
  }
  const end = () => { if (two) { two.cameras = eyes; two = eyes = null; } mat = null; };
  const render = renderer.render;
  renderer.render = function (scene, camera) {
    if (!S.on || two || !renderer.xr.enabled || !renderer.xr.isPresenting || !scene.isScene) return render.call(renderer, scene, camera);
    // (begun once three.js has worked out where the eyes are and the picture's been got ready, and before it draws)
    const before = scene.onBeforeRender; S.last = false;
    scene.onBeforeRender = function (r, s, cam, t) { before.call(this, r, s, cam, t); begin(cam); };
    try { render.call(renderer, scene, camera); } finally { scene.onBeforeRender = before; end(); }
  };
  return S;
}
