// THE LOOK: the finishing touches on the picture, on phones and computers that can keep up (quality.js: HIGH and ULTRA,
// and AUTO turns them off first if the frame rate drops; never in a headset). Drawn in a few cheap passes after the scene:
//   - soft shadows in the corners and creases ("ambient occlusion"): worked out from the depth of what's on screen, at half
//     size, smoothed without bleeding over edges (no second drawing of the house)
//   - a glow round the fairy lights, the candles, the fire and anything bright (a small chain of ever-smaller copies)
//   - a warm, cosy Christmas grade (a touch warmer, a gentle S-curve, a little more colour) and a soft vignette
// The scene itself is drawn exactly as it always was (the same ACES tone mapping and colour, into a multisampled picture
// so its edges stay smooth), so with these off it's the same game; with them on it's that, finished.
import * as THREE from 'three';

const VS = `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const IGN = `float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }`;

// ambient occlusion from the depth buffer (half size). Normals from the depth itself (the flatter side of each pixel)
const AO_FS = `
uniform sampler2D tDepth; uniform vec2 uTexel; uniform float uNear, uFar; uniform vec2 uProj; uniform float uRadius, uIntensity;
varying vec2 vUv;` + IGN + `
// (every depth read lands on the centre of one of the full-size picture's pixels, and the position is worked out for that
// very spot: reading between them at half size gave flat ceilings stripes)
vec2 snapUv(vec2 uv) { return (floor(uv / uTexel) + 0.5) * uTexel; }
float vz(vec2 uv) { float d = texture2D(tDepth, uv).x; return (uNear * uFar) / ((uFar - uNear) * d - uFar); }
vec3 vp(vec2 uv, float z) { vec2 n = uv * 2.0 - 1.0; return vec3(n.x * -z / uProj.x, n.y * -z / uProj.y, z); }
vec3 at(vec2 uv) { uv = snapUv(uv); return vp(uv, vz(uv)); }
void main() {
  vec2 uv0 = snapUv(vUv);
  float z = vz(uv0);
  if (z < -uFar * 0.95) { gl_FragColor = vec4(1.0); return; }
  vec3 P = vp(uv0, z);
  vec2 dx = vec2(uTexel.x * 2.0, 0.0), dy = vec2(0.0, uTexel.y * 2.0);      // (one of its own pixels either side: steadier on big flat floors)
  vec3 pr = at(uv0 + dx), pl = at(uv0 - dx), pu = at(uv0 + dy), pd = at(uv0 - dy);
  vec3 ddx = abs(pr.z - P.z) < abs(P.z - pl.z) ? pr - P : P - pl, ddy = abs(pu.z - P.z) < abs(P.z - pd.z) ? pu - P : P - pd;
  vec3 N = normalize(cross(ddx, ddy));
  float rx = uRadius * uProj.x * 0.5 / -z, ry = uRadius * uProj.y * 0.5 / -z;
  float k = min(1.0, 0.12 / max(rx, ry)); rx *= k; ry *= k;            // (never wider than an eighth of the screen up close)
  float rot = ign(gl_FragCoord.xy) * 6.2831853, occ = 0.0, R2 = uRadius * uRadius * k * k;
  for (int i = 0; i < 10; i++) {
    float t = (float(i) + 0.5) / 10.0, a = rot + t * 19.0;
    vec3 S = at(uv0 + vec2(cos(a) * rx, sin(a) * ry) * t), v = S - P; float vv = dot(v, v);
    occ += max(0.0, dot(v, N) * inversesqrt(vv + 1e-4) - 0.22) * max(0.0, 1.0 - vv / R2);
  }
  float ao = clamp(1.0 - uIntensity * occ / 10.0 * 3.4, 0.0, 1.0); ao = ao * ao;
  gl_FragColor = vec4(ao, ao, ao, 1.0);
}`;
// a depth-aware smoothing of it (so it never bleeds from a chair on to the wall far behind)
const BLUR_FS = `
uniform sampler2D tAO; uniform sampler2D tDepth; uniform vec2 uTexel; uniform float uNear, uFar; varying vec2 vUv;
float vz(vec2 uv) { float d = texture2D(tDepth, uv).x; return (uNear * uFar) / ((uFar - uNear) * d - uFar); }
void main() {
  float z0 = vz(vUv), sum = 0.0, wsum = 0.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 o = vec2(float(i), float(j)) * uTexel; float w = exp(-abs(vz(vUv + o) - z0) * 8.0 / max(0.5, -z0 * 0.15)) * (1.0 - 0.12 * float(abs(i) + abs(j)));
    sum += texture2D(tAO, vUv + o).r * w; wsum += w; }
  float ao = sum / max(wsum, 1e-4); gl_FragColor = vec4(ao, ao, ao, 1.0);
}`;
// the glow: the bright parts (a soft threshold), then smaller and smaller, then back up, adding as it goes
const BRIGHT_FS = `
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThresh, uKnee; varying vec2 vUv;
void main() {
  vec3 c = (texture2D(tSrc, vUv + uTexel * vec2(-0.5, -0.5)).rgb + texture2D(tSrc, vUv + uTexel * vec2(0.5, -0.5)).rgb + texture2D(tSrc, vUv + uTexel * vec2(-0.5, 0.5)).rgb + texture2D(tSrc, vUv + uTexel * vec2(0.5, 0.5)).rgb) * 0.25;
  float m = max(c.r, max(c.g, c.b)), s = clamp(m - uThresh + uKnee, 0.0, 2.0 * uKnee); s = s * s / (4.0 * uKnee + 1e-4);
  float w = max(s, m - uThresh) / max(m, 1e-4);
  gl_FragColor = vec4(c * w, 1.0);
}`;
const DOWN_FS = `
uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
void main() { vec3 c = texture2D(tSrc, vUv).rgb * 0.5;
  c += (texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb) * 0.125;
  gl_FragColor = vec4(c, 1.0); }`;
const UP_FS = `
uniform sampler2D tSrc; uniform sampler2D tAdd; uniform vec2 uTexel; varying vec2 vUv;
void main() { vec3 c = texture2D(tSrc, vUv).rgb * 4.0;
  c += (texture2D(tSrc, vUv + uTexel * vec2(-1.0, 0.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 0.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(0.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(0.0, 1.0)).rgb) * 2.0;
  c += texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c / 16.0 + texture2D(tAdd, vUv).rgb, 1.0); }`;
// everything together: the picture (already tone mapped, in display colour), its shading, its glow, the grade, the vignette
const FINAL_FS = `
uniform sampler2D tScene; uniform sampler2D tAO; uniform sampler2D tBloom; uniform float uAO, uBloom, uAspect, uVig, uGrade, uDebug; varying vec2 vUv;` + IGN + `
void main() {
  vec3 c = texture2D(tScene, vUv).rgb;
  float ao = mix(1.0, texture2D(tAO, vUv).r, uAO);
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  c *= mix(ao, 1.0, smoothstep(0.75, 1.0, lum) * 0.6);                    // (light sources and bright highlights stay bright)
  c += texture2D(tBloom, vUv).rgb * uBloom * min(vec3(1.0), 2.0 * max(vec3(0.0), 1.0 - c));      // (all of it on anything up to middling; hardly any on what's nearly white already, or white walls and tiles burn out)
  // the grade: a touch warmer, a gentle S-curve, a little more colour, the shadows lifted warm (cosy, never orange)
  vec3 g = c * vec3(1.03, 1.0, 0.955);
  g = mix(g, g * g * (3.0 - 2.0 * g), 0.14);
  float l2 = dot(g, vec3(0.299, 0.587, 0.114)); g = mix(vec3(l2), g, 1.07);
  g += vec3(0.014, 0.008, 0.0) * (1.0 - smoothstep(0.0, 0.35, l2));
  c = mix(c, g, uGrade);
  vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0); float v = smoothstep(1.05, 0.25, length(q) * 1.1);
  c *= mix(1.0, v, uVig);
  c += (ign(gl_FragCoord.xy) - 0.5) / 255.0;                               // (dither: no banding in the sky)
  if (uDebug > 0.5) c = uDebug < 1.5 ? vec3(texture2D(tAO, vUv).r) : texture2D(tBloom, vUv).rgb;      // (for the developer: the shading, or the glow, alone)
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export class Look {
  constructor(renderer) {
    this.r = renderer; this.enabled = false; this.size = new THREE.Vector2(-1, -1);
    this.opts = { ao: 0.85, aoRadius: 0.55, bloom: 0.55, thresh: 0.86, knee: 0.12, vignette: 0.28, grade: 1 };
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.quad = new THREE.Mesh(g); this.quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.quad);
    const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    const tx = () => ({ value: new THREE.Vector2() });
    this.m = {
      ao: M(AO_FS, { tDepth: { value: null }, uTexel: tx(), uNear: { value: 0.05 }, uFar: { value: 120 }, uProj: tx(), uRadius: { value: 0.55 }, uIntensity: { value: 1 } }),
      blur: M(BLUR_FS, { tAO: { value: null }, tDepth: { value: null }, uTexel: tx(), uNear: { value: 0.05 }, uFar: { value: 120 } }),
      bright: M(BRIGHT_FS, { tSrc: { value: null }, uTexel: tx(), uThresh: { value: 0.86 }, uKnee: { value: 0.12 } }),
      down: M(DOWN_FS, { tSrc: { value: null }, uTexel: tx() }),
      up: M(UP_FS, { tSrc: { value: null }, tAdd: { value: null }, uTexel: tx() }),
      final: M(FINAL_FS, { tScene: { value: null }, tAO: { value: null }, tBloom: { value: null }, uAO: { value: 1 }, uBloom: { value: 0.55 }, uAspect: { value: 1 }, uVig: { value: 0.28 }, uGrade: { value: 1 }, uDebug: { value: 0 } }),
    };
    this.rt = null; this.stats = { ms: 0, frames: 0 };
  }
  // the pictures it draws into, sized to the screen's drawing buffer
  build(w, h) {
    this.free();
    const samples = Math.min(4, this.r.capabilities.maxSamples || 0);
    const rt = this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, samples, depthBuffer: true });
    rt.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);      // (32-bit: no banding when the shading's worked out from it)
    // (drawn exactly as the screen would be: the same tone mapping and display colour. three.js only does that for the screen
    // and for a headset's picture, so this one says it's that kind: see WebGLRenderer's outputColorSpace / toneMapping)
    rt.texture.colorSpace = THREE.SRGBColorSpace; rt.isXRRenderTarget = true;
    rt.texture.internalFormat = 'RGBA8';      // (stored as the shaders write it, already in display colour: no second encoding by the chip)
    const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1), mk = (a, b, t = THREE.UnsignedByteType) => new THREE.WebGLRenderTarget(a, b, { type: t, depthBuffer: false });
    this.aoA = mk(hw, hh); this.aoB = mk(hw, hh);
    const ht = THREE.HalfFloatType;
    this.down = [mk(hw, hh, ht), mk(Math.max(1, w >> 2), Math.max(1, h >> 2), ht), mk(Math.max(1, w >> 3), Math.max(1, h >> 3), ht), mk(Math.max(1, w >> 4), Math.max(1, h >> 4), ht)];
    this.up = [mk(hw, hh, ht), mk(Math.max(1, w >> 2), Math.max(1, h >> 2), ht), mk(Math.max(1, w >> 3), Math.max(1, h >> 3), ht)];
    this.size.set(w, h);
  }
  free() { for (const t of [this.rt, this.aoA, this.aoB, ...(this.down || []), ...(this.up || [])]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } this.rt = null; this.down = this.up = null; }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  setEnabled(on) { if (this.enabled === on) { if (!on && this.rt) this.free(); return; } this.enabled = on; if (!on) this.free(); }
  // (a phone, getting ready behind its loading screen: whatever fn draws, into the very picture the house is drawn in, not the screen. The last of a shader is only made when it's first drawn into a picture of
  //  that kind, and an iPhone counts the screen and this as two: so what had been got ready was made over again, a stop for each thing the first time you saw it)
  aside(fn) { const r = this.r, db = r.getDrawingBufferSize(_v2), w = db.x | 0, h = db.y | 0; if (!this.rt || this.size.x !== w || this.size.y !== h) this.build(w, h); const t = this.rt, was = r.getRenderTarget(); t.viewport.set(0, 0, 64, 64); t.scissor.copy(t.viewport); t.scissorTest = true;      // (just a corner of it: it's only the asking that matters)
    r.setRenderTarget(t); try { fn(); } finally { t.viewport.set(0, 0, w, h); t.scissor.copy(t.viewport); t.scissorTest = false; r.setRenderTarget(was); } }
  // draw a frame: straight to the screen when off (or in a headset), else the scene and then the finishing passes
  render(scene, camera) {
    const r = this.r;
    // (a phone's or computer's picture always goes on the screen, whatever was left pointed elsewhere. A headset has its own, set for every picture)
    if (!r.xr.isPresenting && r.getRenderTarget()) r.setRenderTarget(null);
    const draw = r.look || r.render; if (!this.enabled || r.xr.isPresenting) { draw.call(r, scene, camera); return; }      // (look: less what's behind a wall: stereo.js)
    const t0 = performance.now(), db = r.getDrawingBufferSize(_v2), w = db.x | 0, h = db.y | 0;
    if (!this.rt || this.size.x !== w || this.size.y !== h) this.build(w, h);
    const auto = r.autoClear; r.autoClear = true;
    r.setRenderTarget(this.rt); draw.call(r, scene, camera); this.stats.calls = r.info.render.calls; this.stats.tris = r.info.render.triangles;      // (the scene's own draws, for the stats)
    const o = this.opts, m = this.m, near = camera.near, far = camera.far, pe = camera.projectionMatrix.elements;
    // the shading in the corners
    if (o.ao > 0) {
      const u = m.ao.uniforms; u.tDepth.value = this.rt.depthTexture; u.uTexel.value.set(1 / w, 1 / h); u.uNear.value = near; u.uFar.value = far; u.uProj.value.set(pe[0], pe[5]); u.uRadius.value = o.aoRadius; u.uIntensity.value = 1;
      this.pass(m.ao, this.aoA);
      const b = m.blur.uniforms; b.tAO.value = this.aoA.texture; b.tDepth.value = this.rt.depthTexture; b.uTexel.value.set(1 / this.aoA.width, 1 / this.aoA.height); b.uNear.value = near; b.uFar.value = far;
      this.pass(m.blur, this.aoB);
    }
    // the glow
    if (o.bloom > 0) {
      const br = m.bright.uniforms; br.tSrc.value = this.rt.texture; br.uTexel.value.set(1 / w, 1 / h); br.uThresh.value = o.thresh; br.uKnee.value = o.knee;
      this.pass(m.bright, this.down[0]);
      for (let i = 1; i < this.down.length; i++) { const d = m.down.uniforms; d.tSrc.value = this.down[i - 1].texture; d.uTexel.value.set(1 / this.down[i - 1].width, 1 / this.down[i - 1].height); this.pass(m.down, this.down[i]); }
      let src = this.down[this.down.length - 1];
      for (let i = this.up.length - 1; i >= 0; i--) { const u = m.up.uniforms; u.tSrc.value = src.texture; u.tAdd.value = this.down[i].texture; u.uTexel.value.set(1 / src.width, 1 / src.height); this.pass(m.up, this.up[i]); src = this.up[i]; }
    }
    const f = m.final.uniforms; f.tScene.value = this.rt.texture; f.tAO.value = o.ao > 0 ? this.aoB.texture : null; f.uAO.value = o.ao; f.tBloom.value = o.bloom > 0 ? this.up[0].texture : null; f.uBloom.value = o.bloom;
    f.uAspect.value = w / h; f.uVig.value = o.vignette; f.uGrade.value = o.grade; f.uDebug.value = o.debug || 0;
    const T = this.after && this.after.live ? this.after : null; this.pass(m.final, T ? T.pic(w, h) : null); if (T) T.draw(this, null); r.autoClear = auto;      // (after: one more go over the finished picture, only when there's one wanted: xmas/tipsy.js)
    this.stats.ms += performance.now() - t0; this.stats.frames++;
  }
}
const _v2 = new THREE.Vector2();

// THE MATERIALS, RICHER (HIGH / ULTRA, once, while the game loads):
//   - glossy things reflect the room: tiles, marble, worktops, glass, the cars' paint, the TV (a soft painted room, made
//     into a properly blurred reflection: no extra drawing of the house)
//   - surfaces with a repeating picture (wood, tiles, brick, carpet, fabric) get a little relief from their own picture
//     (a normal map worked out from it), so the light catches the grain, the grout and the weave
// Returns how many of each it did. yieldF: awaited now and then, so the loading screen keeps moving.
export async function richMaterials(scene, renderer, { envTex = null, yieldF = null, normals = true, was = null } = {}) {      // (was: what it gave back last time, for things added since: the same reflections and the same bumps)
  const out = { env: 0, normals: 0, ms: 0 }, t00 = performance.now();
  let env = was ? was.tex : null;
  if (envTex) try { const pm = new THREE.PMREMGenerator(renderer); env = pm.fromEquirectangular(envTex).texture; pm.dispose(); envTex.dispose(); } catch (e) { console.warn('look: env', e); }
  const mats = new Set(); scene.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.userData.loose) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m) mats.add(m); });
  const normalOf = was ? was.of : new Map(); let t0 = performance.now(); out.tex = env; out.of = normalOf;
  for (const m of mats) {
    // reflections: anything with a shine (Phong with some shininess), or marked glossy by its level (userData.gloss)
    if (env && !m.envMap && (m.isMeshPhongMaterial || m.isMeshLambertMaterial) && !m.userData.wind && (m.userData.gloss || (m.isMeshPhongMaterial && m.shininess >= 40))) {
      const k = m.userData.gloss ?? THREE.MathUtils.clamp((m.shininess - 25) / 420, 0.05, 0.24);
      m.envMap = env; m.combine = THREE.MixOperation; m.reflectivity = k; m.needsUpdate = true; out.env++; }
    // relief from the picture: big repeating surfaces only (not signs, labels, photos, the sky)
    const map = m.map;
    if (normals && map && !m.normalMap && (m.isMeshPhongMaterial || m.isMeshLambertMaterial) && map.wrapS === THREE.RepeatWrapping && map.image && map.image.width >= 128 && !m.transparent && !m.userData.noRelief) {
      let n = normalOf.get(map.image);
      if (n === undefined) { n = reliefFrom(map); normalOf.set(map.image, n); }
      if (n) { const nn = n.clone(); nn.repeat.copy(map.repeat); nn.offset.copy(map.offset); nn.rotation = map.rotation; nn.center.copy(map.center); nn.wrapS = map.wrapS; nn.wrapT = map.wrapT; nn.needsUpdate = true; m.normalMap = nn;      // (each its own tiling, the same picture on the chip)
        m.normalScale = new THREE.Vector2(0.55, 0.55); m.needsUpdate = true; out.normals++; }
      if (yieldF && performance.now() - t0 > 24) { await yieldF(); t0 = performance.now(); }
    }
  }
  out.ms = Math.round(performance.now() - t00);
  return out;
}
// a normal map from a picture's brightness (its darker grooves are lower): half its size is plenty
function reliefFrom(map) {
  try {
    const im = map.image, W = Math.max(64, Math.min(512, (im.width >> 1))), H = Math.max(64, Math.min(512, Math.round(W * im.height / im.width)));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, W, H);
    const src = g.getImageData(0, 0, W, H), d = src.data, L = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) L[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
    const out = g.createImageData(W, H), o = out.data, at = (x, y) => L[((y + H) % H) * W + ((x + W) % W)], S = 2.2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
      const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
      let nx = -dx * S, ny = dy * S, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * W + x) * 4; o[i] = (nx * 0.5 + 0.5) * 255; o[i + 1] = (ny * 0.5 + 0.5) * 255; o[i + 2] = (nz * 0.5 + 0.5) * 255; o[i + 3] = 255; }
    g.putImageData(out, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = map.anisotropy || 4; t.userData.keep = true;
    return t;
  } catch (e) { return null; }
}
