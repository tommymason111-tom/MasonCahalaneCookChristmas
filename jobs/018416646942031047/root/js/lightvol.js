// THE LIGHT IN A HOUSE, AS IT REALLY FALLS. A lamp lights the wall behind it, the wall lights the ceiling, the red rug warms the skirting board and it's dark under the
// table: none of that can be worked out while you play, so it's worked out beforehand (tools/light/: every lamp, fairy light and window followed round the house by a path tracer)
// and comes with the game in one small file a house (assets/light/):
//   - the light pictures: a dot every two centimetres of the walls, floors, ceilings and tops, with every soft shadow and pool of lamplight there really is on them
//   - the boxes of light: every 12 cm of the air in every room, how much light there is and what colour, coming from each of the six ways. Everything else is lit from these: the
//     furniture, the family, your hands, the food and whatever's thrown, wherever it goes
// They take the place of the even light from all round and the five nearest lamps that three.js worked out for every dot (which is most of what a dot cost), so it's no more work for the chip. The
// sun's still the sun: its shadows are drawn as you play. Out of doors, and wherever there's no file or it isn't here yet, everything's lit exactly as it was.
//   install(renderer)     once, before anything's drawn
//   start(place)          ask for a house's file (with everything else the house is asking for)
//   dress(scene, room)    where each flat surface is on the light pictures (once the house is built and nothing more will be joined up)
//   use(scene, room)      this is the house on show; put(seconds): the light's faded up when it's come
//   forget()              the house is being put away
import * as THREE from 'three'; import './levels/outsun.js';      // (outsun.js first: its own change to the same code is underneath this one)
import { fetch } from './line.js'; import { LIGHT } from './lightpacks.js';
export const OFF = (() => { try { return new URLSearchParams(location.search).get('lit') === '0'; } catch (e) { return false; } })();

// ---------------------------------------------------------------- in the shaders
const C = THREE.ShaderChunk, put = (k, a, b) => { if (C[k].includes(a)) C[k] = C[k].replace(a, b); else console.warn('lightvol: no ' + a.slice(0, 40) + ' in ' + k); };
C.shadowmap_pars_vertex += '\nattribute vec2 xmLm; varying vec2 vXmLm;\n'; C.shadowmap_vertex += '\nvXmLm = xmLm;\n';
// (xmA: the block's corner, how much of this light there is. xmB: one over its size, how many layers. xmC: how bright the boxes, and the pictures; how far off the surface it's looked up; how much relief)
C.bsdfs += `
#define XM_LIGHT
uniform sampler3D xmVol; uniform sampler2D xmPic; uniform vec4 xmA, xmB, xmC; varying vec2 vXmLm;
vec4 xmFrom( const in vec3 q, const in float way ) { return texture( xmVol, vec3( q.xz, ( way + clamp( q.y, 0.5 / xmB.w, 1.0 - 0.5 / xmB.w ) ) / 6.0 ) ); }
`;
put('lights_fragment_begin', 'IncidentLight directLight;', `IncidentLight directLight;
float xmHere = 0.0; vec3 xmLight = vec3( 0.0 );
#ifdef XM_LIGHT
if ( xmA.w > 0.0 ) { mat3 xmT = transpose( mat3( viewMatrix ) ); vec3 xmN = xmT * geometryNormal, xmF = xmT * nonPerturbedNormal, xmQ = ( xmT * ( - vViewPosition - viewMatrix[ 3 ].xyz ) + xmF * xmC.z - xmA.xyz ) * xmB.xyz;
  if ( all( lessThan( abs( xmQ - 0.5 ), vec3( 0.5 ) ) ) ) { vec3 w = xmN * xmN;
    #ifdef USE_NORMALMAP
    bool xmBoxes = true;
    #else
    bool xmBoxes = vXmLm.x <= 0.0;
    #endif
    vec4 s = vec4( 0.0 ), x, y, z; if ( xmBoxes ) { x = xmFrom( xmQ, xmN.x < 0.0 ? 1.0 : 0.0 ); y = xmFrom( xmQ, xmN.y < 0.0 ? 3.0 : 2.0 ); z = xmFrom( xmQ, xmN.z < 0.0 ? 5.0 : 4.0 ); s = x * w.x + y * w.y + z * w.z; }
    if ( vXmLm.x > 0.0 ) { vec3 p = texture2D( xmPic, vXmLm ).rgb * xmC.y;
      #ifdef USE_NORMALMAP
      vec3 f = xmF * xmF, g = x.rgb * f.x + y.rgb * f.y + z.rgb * f.z; p *= mix( 1.0, clamp( dot( s.rgb, vec3( 1.0 ) ) / max( dot( g, vec3( 1.0 ) ), 1e-4 ), 0.4, 1.8 ), xmC.w );
      #endif
      s = vec4( p, 1.0 ); } else s.rgb *= xmC.x;
    s *= xmA.w; xmHere = s.a; xmLight = s.rgb; } }
#endif`);
// (the lamps near you: only where there's none of this light)
C.lights_fragment_begin = C.lights_fragment_begin.replace(/(#if \( NUM_POINT_LIGHTS > 0 \) && defined\( RE_Direct \))([\s\S]*?#pragma unroll_loop_end)(\s*#endif)/, (m, a, b, c) => `${a}\n\tif ( xmHere < 0.99 ) {${b}\n\treflectedLight.directDiffuse *= 1.0 - xmHere; reflectedLight.directSpecular *= 1.0 - xmHere; }${c}`)
  .replace(/#if defined\( RE_IndirectSpecular \)\s*vec3 radiance/, (m) => `#if defined( RE_IndirectDiffuse )\n\tirradiance = irradiance * ( 1.0 - xmHere ) + xmLight;\n#endif\n${m}`);
if (C.lights_fragment_begin.split('xmHere').length < 9) console.warn('lightvol: the lighting code has changed');

// ---------------------------------------------------------------- on the chip. (The two pictures stay in two places of their own that three.js never gets as far as, so nothing's
// handed over again for each thing that's drawn: each shader's told where they are the first time it's used, and again only when something about them changes)
const S = { r: null, gl: null, scene: null, on: false, amount: 0, want: 0, ver: 1, A: new Float32Array(4), B: new Float32Array(4), C: new Float32Array(4), pic: null, vol: null, info: null }, UNIT = 14;
export function install(renderer) { const gl = S.gl = renderer.getContext(); S.r = renderer; const real = gl.useProgram.bind(gl);
  gl.useProgram = (p) => { real(p); if (p && p.xmVer !== S.ver) tell(p); };
  const draw = renderer.render; renderer.render = function (scene, cam) { const on = scene === S.scene && S.amount > 0; if (on !== S.on) { S.on = on; changed(); } return draw.call(this, scene, cam); };
  bind(null, null); }
function changed() { S.ver++; S.A[3] = S.on ? S.amount : 0; S.r.state.useProgram(null); }
function tell(p) { const gl = S.gl; let u = p.xmAt; if (!u) { const a = (n) => gl.getUniformLocation(p, n); u = p.xmAt = { v: a('xmVol'), p: a('xmPic'), A: a('xmA'), B: a('xmB'), C: a('xmC') }; if (u.p) gl.uniform1i(u.p, UNIT); if (u.v) gl.uniform1i(u.v, UNIT + 1); }
  p.xmVer = S.ver; if (!u.A) return; gl.uniform4fv(u.A, S.A); gl.uniform4fv(u.B, S.B); gl.uniform4fv(u.C, S.C); }
let none = null;
function bind(pic, vol) { const r = S.r, gl = S.gl, st = r.state; if (!none) { none = [new THREE.DataTexture(new Uint8Array(4), 1, 1), new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1)]; for (const t of none) { t.userData.keep = true; t.needsUpdate = true; } }
  [[pic || none[0], gl.TEXTURE_2D], [vol || none[1], gl.TEXTURE_3D]].forEach(([t, kind], i) => { r.initTexture(t); st.activeTexture(gl.TEXTURE0 + UNIT + i); st.bindTexture(kind, r.properties.get(t).__webglTexture); }); st.activeTexture(gl.TEXTURE0); }

// ---------------------------------------------------------------- the file
let F = null;      // { place, in: a promise of { j, pic, vol } }
export function start(place) { if (OFF || !LIGHT[place] || (F && F.place === place)) return; const f = F = { place, j: null }; f.in = (async () => { const buf = await (await fetch(`./assets/light/${place}.lit?v=${LIGHT[place]}`)).arrayBuffer(), n = new DataView(buf).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n;
    const open = (q) => createImageBitmap(new Blob([new Uint8Array(buf, at + q.at, q.len)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); f.j = j; const [pic, boxes, there] = await Promise.all([open(j.pic), open(j.vol), new Response(new Blob([new Uint8Array(buf, at + j.bits.at, j.bits.len)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()]); f.done = true; return { j, pic, boxes, there: new Uint8Array(there) }; })(); f.in.catch(e => { console.warn('light', place, e); if (F === f) F = null; }); }
export const here = () => !!(F && F.done), come = async () => { const f = F; if (!f) return false; try { await f.in; return F === f; } catch (e) { return false; } };      // (is it here; tell me when it is)
// (the boxes' picture: each way's layers one after another, sixteen across. There: which boxes have any light in them, a bit for each way) into one block for the chip
function block({ j, boxes, there }) { const [nx, ny, nz] = j.n, { cols } = j.vol, W = boxes.width, Hh = boxes.height, c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, Hh) : Object.assign(document.createElement('canvas'), { width: W, height: Hh }), g = c.getContext('2d', { willReadFrequently: true, alpha: false }); g.drawImage(boxes, 0, 0); boxes.close && boxes.close(); const d = new Uint32Array(g.getImageData(0, 0, W, Hh).data.buffer), out = new Uint32Array(nx * nz * ny * 6);
  for (let f = 0; f < 6; f++) for (let y = 0; y < ny; y++) { const s = f * ny + y, sx = (s % cols) * nx, sy = (s / cols | 0) * nz; let o = s * nx * nz, q = y * nx * nz; for (let z = 0; z < nz; z++) { let p = (sy + z) * W + sx; for (let x = 0; x < nx; x++, o++, p++, q++) if ((there[q] >> f) & 1) out[o] = d[p]; } }
  const t = new THREE.Data3DTexture(new Uint8Array(out.buffer), nx, nz, ny * 6); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.internalFormat = 'SRGB8_ALPHA8'; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 4; t.needsUpdate = true; t.userData.keep = true; return t; }
// put on the chip (step: a breath between the big bits), then faded up
export async function use(scene, room, { step = null, fade = 0 } = {}) { const f = F; if (OFF || !f || !S.r) return false; let d; try { d = await f.in; } catch (e) { return false; } if (F !== f || f.used) return false; f.used = true; const { j } = d; if (step) await step();
  const pic = new THREE.Texture(d.pic); pic.colorSpace = THREE.SRGBColorSpace; pic.flipY = false; pic.generateMipmaps = false; pic.minFilter = pic.magFilter = THREE.LinearFilter; pic.needsUpdate = true; pic.userData.keep = true; S.r.initTexture(pic); d.pic.close && d.pic.close(); if (step) await step(); const vol = block(d); if (step) await step(); S.r.initTexture(vol); vol.image.data = null; if (F !== f) { pic.dispose(); vol.dispose(); return false; }
  drop(); S.pic = pic; S.vol = vol; bind(pic, vol); const b = j.box; S.A.set([b[0], b[2], b[4]]); S.B.set([1 / (b[1] - b[0]), 1 / (b[3] - b[2]), 1 / (b[5] - b[4]), j.n[1]]); S.C.set([j.vol.k, j.pic.k, j.push ?? 0.05, j.relief ?? 1]); S.info = j; S.scene = scene; S.want = 1; S.fade = fade; S.amount = fade ? 0 : 1; S.on = false; changed(); return true; }
export function tick(dt) { if (S.amount === S.want) return; S.amount = S.fade ? Math.min(S.want, S.amount + dt / S.fade) : S.want; if (S.on) changed(); }
function drop() { if (S.pic) { bind(null, null); S.pic.dispose(); S.vol.dispose(); S.pic = S.vol = null; } }
export function forget() { S.scene = null; S.amount = S.want = 0; S.on = false; if (S.r) { changed(); drop(); } F = null; }
export const now = () => S;
// ---------------------------------------------------------------- where each flat thing is on the light pictures. Told by where it is and which way it faces, not by whose it is, so a wall
// that's been moved since the light was worked out just goes without (it's lit from the boxes). A pair of small numbers a corner: nought is 'not on them'
const UP = new THREE.Vector3(), NM = new THREE.Matrix3();
export async function dress(root, step) { const f = F; if (OFF || !f) return 0; let d; try { d = await f.in; } catch (e) { return 0; } const j = d.j, W = j.pic.w, Hh = j.pic.h, by = new Map(), G = 0.004, k3 = (ax, sg, i) => (i + 20000) * 6 + ax * 2 + (sg > 0 ? 0 : 1); let t0 = performance.now(), n = 0;
  j.charts.forEach((c) => { const i = Math.floor(c[2] / G); for (const q of [i - 1, i, i + 1]) { const k = k3(c[0], c[1], q); (by.get(k) || by.set(k, []).get(k)).push(c); } });
  const all = []; root.updateMatrixWorld(true); root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isBatchedMesh && o.geometry && o.geometry.attributes.position && o.geometry.attributes.normal && !(Array.isArray(o.material) ? o.material[0] : o.material).isMeshBasicMaterial && !(Array.isArray(o.material) ? o.material[0] : o.material).isShaderMaterial) all.push(o); });
  const b = j.box, P = [0, 0, 0];
  for (const o of all) { let moves = false; for (let p = o; p; p = p.parent) if (p.userData && (p.userData.live || p.userData.loose)) { moves = true; break; } if (moves) continue; const g = o.geometry; if (g.attributes.xmLm || g.attributes.position.isInterleavedBufferAttribute) continue; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox.clone().applyMatrix4(o.matrixWorld); if (bb.max.x < b[0] || bb.min.x > b[1] || bb.max.z < b[4] || bb.min.z > b[5]) continue;
    const pa = g.attributes.position, na = g.attributes.normal, e = o.matrixWorld.elements, cnt = pa.count; NM.getNormalMatrix(o.matrixWorld); let lm = null; const turned = Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[4]) + Math.abs(e[6]) + Math.abs(e[8]) + Math.abs(e[9]) > 1e-4;
    for (let i = 0; i < cnt; i++) { if ((i & 4095) === 4095 && step && performance.now() - t0 > 12) { await step(); t0 = performance.now(); }
      let x = na.getX(i), y = na.getY(i), z = na.getZ(i); if (turned) { UP.set(x, y, z).applyMatrix3(NM); x = UP.x; y = UP.y; z = UP.z; } const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), l = ax + ay + az; if (!l) continue; const m = ax > ay ? (ax > az ? 0 : 2) : ay > az ? 1 : 2, v = m === 0 ? x : m === 1 ? y : z; if (Math.abs(v) < 0.997 * l) continue;
      const px = pa.getX(i), py = pa.getY(i), pz = pa.getZ(i); P[0] = e[0] * px + e[4] * py + e[8] * pz + e[12]; P[1] = e[1] * px + e[5] * py + e[9] * pz + e[13]; P[2] = e[2] * px + e[6] * py + e[10] * pz + e[14]; const L = by.get(k3(m, v, Math.floor(P[m] / G))); if (!L) continue; const u = P[m === 0 ? 1 : 0], w = P[m === 2 ? 1 : 2];
      for (const c of L) if (Math.abs(P[m] - c[2]) < 0.0022 && u > c[3] - 0.03 && u < c[5] + 0.03 && w > c[4] - 0.03 && w < c[6] + 0.03) { if (!lm) lm = new Uint16Array(cnt * 2); lm[i * 2] = Math.round((c[7] + (u - c[3]) / (c[5] - c[3]) * c[9]) / W * 65535); lm[i * 2 + 1] = Math.round((c[8] + (w - c[4]) / (c[6] - c[4]) * c[10]) / Hh * 65535); n++; break; } }
    if (lm) { // (a triangle's on them with all three of its corners or not at all)
      const I = g.index, t = I ? I.count : cnt; for (let i = 0; i + 2 < t; i += 3) { const a = I ? I.getX(i) : i, c = I ? I.getX(i + 1) : i + 1, q = I ? I.getX(i + 2) : i + 2, k = (lm[a * 2] ? 1 : 0) + (lm[c * 2] ? 1 : 0) + (lm[q * 2] ? 1 : 0); if (k && k < 3 && !I) lm[a * 2] = lm[a * 2 + 1] = lm[c * 2] = lm[c * 2 + 1] = lm[q * 2] = lm[q * 2 + 1] = 0; }
      g.setAttribute('xmLm', new THREE.BufferAttribute(lm, 2, true)); } }
  return n; }
