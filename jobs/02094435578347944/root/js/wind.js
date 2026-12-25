// THE WIND: bushes, hedges, trees, palms and grass moving in the breeze, all in the graphics chip's vertex shader (so it
// costs next to nothing per frame: one time value goes up each frame). Layered like the real thing:
//   - a big slow sway: the whole plant leaning with the wind and rocking back, more the higher up it is
//   - gusts: stronger patches of wind rolling across the garden (they vary over time and from place to place)
//   - a small fast flutter on the leaves
// Each vertex has a weight (aWind: x = how far it sways, y = how much it flutters, in metres at a full gust), worked out
// when the level is built from its height above the plant's own base, so trunks, roots, pots and planters stay put
// (kit.js: parts built inside windy({ ... }, () => ...) from geo.js). Textured hedges (one material for the lot) use the
// height above the ground instead (windMaterial(mat, { y0, y1 })). Shadows sway the same way (their depth material is
// given the same code), so they never come apart from the plant.
// Indoor plants only stir when a door to the outside is open (WIND.draught); the Christmas tree's baubles give a little
// shiver when somebody walks past (WIND.nudge).
import * as THREE from 'three';

export const WIND = {
  time: { value: 0 }, dir: { value: new THREE.Vector2(0.8, 0.6).normalize() }, strength: { value: 1 },
  draught: { value: 0 },                                   // indoor plants: 0 (doors shut) .. 1 (a door to the garden open)
  nudge: { value: new THREE.Vector4(0, 0, 0, 0) },         // the Christmas tree: x, z, how hard it's being brushed (0..1), its radius
};

// (BLOWN: xmWind(where, how far it sways and shivers), for materials of their own: greens.js)
export const BLOWN = /* glsl */`
uniform float uXmT; uniform vec2 uXmD; uniform float uXmS; uniform float uXmDr; uniform vec4 uXmN;
vec3 xmWind(vec3 wp, vec2 aw) {
  float t = uXmT;
  // gusts: two slow waves rolling across the ground with the wind, multiplied, so strong patches come and go
  float g = 0.55 + 0.45 * sin(dot(wp.xz, uXmD) * 0.23 - t * 1.7) * (0.6 + 0.4 * sin(wp.x * 0.047 - wp.z * 0.061 + t * 0.41));
  g *= uXmS;
  float ph = wp.x * 0.37 + wp.z * 0.29;
  float rock = sin(t * 1.3 + ph) * 0.6 + sin(t * 0.71 + ph * 1.9) * 0.4;
  vec3 d = vec3(uXmD.x, 0.0, uXmD.y) * (aw.x * g * (0.55 + 0.45 * rock));
  d += vec3(-uXmD.y, 0.0, uXmD.x) * (aw.x * 0.25 * g * sin(t * 0.93 + ph * 1.3));
  d += aw.y * (0.3 + g) * vec3(sin(t * 9.3 + wp.x * 7.1 + wp.y * 5.3), 0.45 * sin(t * 11.7 + wp.z * 6.1 + wp.x * 2.3), cos(t * 8.1 + wp.z * 6.9 + wp.y * 4.7));
  d.y -= 0.35 * dot(d.xz, d.xz) / max(0.2, aw.x * 8.0 + 0.2);      // (bending, not stretching: a leaning top dips a touch)
  return d;
}`;

// modes: 'attr' (merged plant parts carrying aWind), 'height' (a whole material by height above the ground)
function patch(sh, mode, opts) {
  Object.assign(sh.uniforms, { uXmT: WIND.time, uXmD: WIND.dir, uXmS: WIND.strength, uXmDr: WIND.draught, uXmN: WIND.nudge });
  if (mode === 'height') sh.uniforms.uXmH = { value: new THREE.Vector4(opts.y0 ?? 0, opts.y1 ?? 1.5, opts.sway ?? 0.02, opts.flutter ?? 0.006) };
  let head = BLOWN + (mode === 'attr' ? '\nattribute vec2 aWind;' : '\nuniform vec4 uXmH;');
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + head).replace('#include <begin_vertex>', `#include <begin_vertex>
  {
    vec4 xmWp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      xmWp = instanceMatrix * xmWp;
    #endif
    xmWp = modelMatrix * xmWp;
    ${mode === 'attr' ? 'vec2 xmAw = aWind;' : 'float xmH = smoothstep(uXmH.x, uXmH.y, xmWp.y); vec2 xmAw = uXmH.zw * vec2(xmH * xmH, xmH);'}
    ${opts.indoor ? 'xmAw *= uXmDr;' : ''}
    vec3 xmD = xmWind(xmWp.xyz, xmAw);
    ${opts.tree ? `{ vec2 xmTo = xmWp.xz - uXmN.xy; float xmK = uXmN.z * smoothstep(uXmN.w * 1.6, 0.0, length(xmTo)) * step(0.001, aWind.y);
      xmD += xmK * vec3(sin(uXmT * 13.0 + xmWp.y * 9.0) * 0.006, 0.0, cos(uXmT * 11.0 + xmWp.y * 7.0) * 0.006); }` : ''}
    #ifdef USE_INSTANCING
      xmD = inverse(mat3(instanceMatrix)) * xmD;      // (each tuft turned its own way: the wind still blows them all the same way)
    #endif
    transformed += xmD;
  }`);
}

// a material made windy (in place): its shadow needs windDepth(...) on the mesh too
export function makeWindy(mat, mode = 'attr', opts = {}) {
  const key = 'xmwind:' + mode + (opts.indoor ? ':in' : '') + (opts.tree ? ':tree' : '');
  const before = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => { if (before) before(sh, r); patch(sh, mode, opts); };
  const k0 = mat.customProgramCacheKey && mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => (k0 ? k0() : '') + key + (mode === 'height' ? ':' + [opts.y0, opts.y1, opts.sway, opts.flutter].join(',') : '');
  mat.userData.wind = { mode, ...opts };
  mat.needsUpdate = true;
  return mat;
}
// the matching depth material, for the sun's shadow (and anything else drawn from the light)
export function windDepth(mode = 'attr', opts = {}) {
  return makeWindy(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), mode, opts);
}
// a mesh made windy: its material (cloned, so others sharing it stay still) and its shadow
export function windMesh(mesh, mode = 'attr', opts = {}) {
  const was = mesh.material, m = was.clone(); if (was.userData.surf) { m.onBeforeCompile = was.onBeforeCompile; m.customProgramCacheKey = was.customProgramCacheKey; }      // (a surface's own light: surfaces.js)
  mesh.material = makeWindy(m, mode, opts);
  mesh.customDepthMaterial = windDepth(mode, opts);
  mesh.userData.windy = true;
  return mesh;
}

// each vertex's weight, from the plant's own base and height (tag from geo.js windy({...}))
//   sway: how far the top goes at a full gust (m); flutter: the leaves' quick shiver (m); base / h: the plant's base and height
export function windWeights(g, tag) {
  const p = g.attributes.position, n = p.count, a = new Float32Array(n * 2);
  let base = tag.base, h = tag.h;
  if (base != null && g.userData.windDy) base += g.userData.windDy;      // (built at floor level, then lifted on to the floor: sandybay.js lift)
  if (base == null || h == null) { g.computeBoundingBox(); const b = g.boundingBox; if (base == null) base = b.min.y; if (h == null) h = Math.max(0.05, b.max.y - base); }
  const sway = tag.sway ?? 0.03, fl = tag.flutter ?? 0.008, pw = tag.curve ?? 1.5;
  for (let i = 0; i < n; i++) { const w = Math.min(1, Math.max(0, (p.getY(i) - base) / h)); a[i * 2] = sway * Math.pow(w, pw); a[i * 2 + 1] = fl * Math.min(1, w * 1.5); }
  g.setAttribute('aWind', new THREE.BufferAttribute(a, 2));
  return g;
}

// once a frame (main.js): the clock, the gusts' strength wandering slowly, the draught and the tree's brush
let gustT = 0;
export function updateWind(dt, { draught = null, nudge = null } = {}) {
  WIND.time.value += dt; gustT += dt;
  WIND.strength.value = 0.85 + 0.25 * Math.sin(gustT * 0.11) + 0.15 * Math.sin(gustT * 0.27 + 1.3);
  const a = 0.65 + 0.18 * Math.sin(gustT * 0.019); WIND.dir.value.set(Math.cos(a), Math.sin(a));      // (the wind's direction drifts a little, off the estuary)
  if (draught != null) WIND.draught.value += (draught - WIND.draught.value) * Math.min(1, dt * 1.5);
  if (nudge) { const n = WIND.nudge.value; n.x = nudge.x; n.y = nudge.z; n.w = nudge.r; n.z += ((nudge.k || 0) - n.z) * Math.min(1, dt * 4); }
}
