// THE PICTURES IN THE PHONE. Kept on the graphics chip and nowhere else: nothing's ever written to the device, so they're gone when the page is refreshed. They stay as long as this game does (the same
// house, the same kind of game): put the phone down, change rooms, hand the headset to the next player, they're still there. The 25th takes the place of the first.
// Each is small: how light every bit of it is at full size, and its colours at half (the way a photo on a real phone's kept), one number each: half a megabyte, where a plain picture that size is 1.3.
import * as THREE from 'three';
import { stays } from '../ledger.js';

export const PW = 768, PH = 432, MOST = 24;
const L = []; let game = null, seen = null;
// the pictures, oldest first
export const roll = L;
// (the colours go above the picture, side by side, half size each way. The picture it's worked out from is the way a screen shows it: lens.js)
const VS = 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FS = `uniform sampler2D tPic; uniform vec2 uPx; varying vec2 vUv;
void main() { float h = 2.0 / 3.0; vec3 K = vec3(0.299, 0.587, 0.114);
  if (vUv.y < h) { gl_FragColor = vec4(dot(texture2D(tPic, vec2(vUv.x, vUv.y / h)).rgb, K)); return; }
  bool r = vUv.x > 0.5; vec2 uv = vec2(fract(vUv.x * 2.0), (vUv.y - h) / (1.0 - h));
  vec3 c = (texture2D(tPic, uv + uPx * vec2(-0.5, -0.5)).rgb + texture2D(tPic, uv + uPx * vec2(0.5, -0.5)).rgb + texture2D(tPic, uv + uPx * vec2(-0.5, 0.5)).rgb + texture2D(tPic, uv + uPx * vec2(0.5, 0.5)).rgb) * 0.25; float y = dot(c, K);
  gl_FragColor = vec4(0.5 + (r ? (c.r - y) * 0.713 : (c.b - y) * 0.564)); }`;
// (and back again, for whoever's showing one: phone_look.js)
export const SHOW = `vec3 photo(sampler2D t, vec2 uv) { float h = 2.0 / 3.0; uv = clamp(uv, vec2(${(1 / PW).toFixed(6)}, ${(1 / PH).toFixed(6)}), vec2(${(1 - 1 / PW).toFixed(6)}, ${(1 - 1 / PH).toFixed(6)}));
  float y = texture2D(t, vec2(uv.x, uv.y * h)).r, b = texture2D(t, vec2(uv.x * 0.5, h + uv.y * (1.0 - h))).r - 0.5, r = texture2D(t, vec2(0.5 + uv.x * 0.5, h + uv.y * (1.0 - h))).r - 0.5;
  return clamp(vec3(y + 1.403 * r, y - 0.714 * r - 0.344 * b, y + 1.773 * b), 0.0, 1.0); }`;

let quad = null, scene = null, cam = null;
export function maker() { if (quad) return quad; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); quad = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { tPic: { value: null }, uPx: { value: new THREE.Vector2(1 / PW, 1 / PH) } }, depthTest: false, depthWrite: false })); quad.frustumCulled = false; quad.name = 'phone roll'; scene = new THREE.Scene(); scene.add(quad); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); stays.add(g); stays.add(quad.material); return quad; }
const blank = () => { const t = new THREE.WebGLRenderTarget(PW, PH * 1.5, { format: THREE.RedFormat, depthBuffer: false, generateMipmaps: false }); t.texture.colorSpace = THREE.NoColorSpace; stays.add(t); stays.add(t.texture); return t; };
const drop = (t) => { stays.delete(t); stays.delete(t.texture); t.dispose(); };
// which game this is: another one, and it's an empty phone
export function start(name) { if (name !== game) clear(); game = name; }
export function clear() { for (const t of L.splice(0)) drop(t); }
// what the camera's just drawn goes in (and it's shown the way it is there: flip, a picture off the front one)
export function add(r, pic) {
  if (seen !== r) { seen = r; r.domElement.addEventListener('webglcontextlost', () => { for (const t of L.splice(0)) { stays.delete(t); stays.delete(t.texture); } }); }      // (the chip was taken away, and they went with it)
  const t = L.length >= MOST ? L.shift() : blank(), xr = r.xr.enabled, rt = r.getRenderTarget(), auto = r.autoClear; maker().material.uniforms.tPic.value = pic;
  try { r.xr.enabled = false; r.autoClear = false; r.setRenderTarget(t); r.render(scene, cam); } finally { r.setRenderTarget(rt); r.xr.enabled = xr; r.autoClear = auto; quad.material.uniforms.tPic.value = null; }
  L.push(t); return t; }
