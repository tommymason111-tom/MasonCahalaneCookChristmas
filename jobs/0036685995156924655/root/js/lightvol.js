// THE LIGHT IN A HOUSE, AS IT REALLY FALLS. A lamp lights the wall behind it, the wall lights the ceiling, the red rug warms the skirting board and it's dark under the
// table: none of that can be worked out while you play, so it's worked out beforehand (tools/light/: every lamp, fairy light and window followed round the house by a path tracer)
// and comes with the game in one small file a house (assets/light/):
//   - the light pictures: a dot every two centimetres of the walls, floors, ceilings and tops, with every soft shadow and pool of lamplight there really is on them
//   - the boxes of light: every 12 cm of the air in every room, how much light there is and what colour, coming from each of the six ways. Everything else is lit from these: the
//     furniture, the family, your hands, the food and whatever's thrown, wherever it goes
// They take the place of the even light from all round and the five nearest lamps that three.js worked out for every dot (which is most of what a dot cost), so it's no more work for the chip. The
// sun's still the sun: its shadows are drawn as you play. Out of doors has files of its own (lightout.js); wherever there's no file or it isn't here yet, everything's lit exactly as it was.
//   install(renderer)     once, before anything's drawn
//   start(place)          ask for a house's file (with everything else the house is asking for)
//   dress(scene, room)    where each flat surface is on the light pictures (once the house is built and nothing more will be joined up)
//   use(scene, room)      this is the house on show; put(seconds): the light's faded up when it's come
//   forget()              the house is being put away
import { light as twinLight } from './levels/twin.js';
import * as THREE from 'three'; import './levels/outsun.js';      // (outsun.js first: its own change to the same code is underneath this one)
import { fetch } from './line.js'; import { picInStrips, layersIn } from './sharper.js'; import { LIGHT } from './lightpacks.js'; import * as feet from './lightfeet.js'; import * as out from './lightout.js'; const { OUT_PARS, OUT_AIR, OUT_FLAT } = out;
export const OFF = (() => { try { return new URLSearchParams(location.search).get('lit') === '0'; } catch (e) { return false; } })();

// ---------------------------------------------------------------- in the shaders
const C = THREE.ShaderChunk, put = (k, a, b) => { if (C[k].includes(a)) C[k] = C[k].replace(a, b); else console.warn('lightvol: no ' + a.slice(0, 40) + ' in ' + k); };
C.shadowmap_pars_vertex += '\nattribute vec2 xmLm; varying vec2 vXmLm;\n'; C.shadowmap_vertex += '\nvXmLm = xmLm * 2.0;\n';
// (xmA: the block's corner, how much of this light there is. xmB: one over its size, how many layers. xmC: how bright the boxes, and the pictures; how far off the surface it's looked up; how much relief)
C.bsdfs += `
#define XM_LIGHT
uniform sampler3D xmVol; uniform sampler2D xmPic; uniform vec4 xmA, xmB, xmC; varying vec2 vXmLm; vec3 xmShine = vec3( 0.0 ), xmTint = vec3( 1.0 );
vec4 xmFrom( const in vec3 q, const in float way ) { return texture( xmVol, vec3( q.xz, ( way + clamp( q.y, 0.5 / xmB.w, 1.0 - 0.5 / xmB.w ) ) / 6.0 ) ); }
${OUT_PARS}`;
put('lights_fragment_begin', 'IncidentLight directLight;', `IncidentLight directLight;
float xmHere = 0.0; vec3 xmLight = vec3( 0.0 ); float xmSun = 1.0; bool xmPeople = false; vec3 xmDim = vec3( 0.0 );
#ifdef XM_LIGHT
if ( xmA.w > 0.0 || xmE.w > 0.0 ) { mat3 xmT = transpose( mat3( viewMatrix ) ); vec3 xmN = xmT * geometryNormal, xmF = xmT * nonPerturbedNormal, xmW = xmT * ( - vViewPosition - viewMatrix[ 3 ].xyz ), xmQ = ( xmW + xmF * xmC.z - xmA.xyz ) * xmB.xyz;
  bool xmFlat = vXmLm != vec2( 0.0 ), xmRoom = xmA.w > 0.0 && all( lessThan( abs( xmQ - 0.5 ), vec3( 0.5 ) ) ), xmOut = vXmLm.y < 0.0; if ( xmFlat || xmRoom || xmE.w > 0.0 ) { vec4 s = vec4( 0.0 ); vec3 w = xmN * xmN, xmO = vec3( 0.0 ); float xmK = xmA.w, o = 0.0; w *= step( 0.02, w );
    // (from the boxes: the ways it hardly faces at all aren't looked up, so most things take one look or two)
    if ( ! xmOut && ( xmFlat ? vXmLm.x > 0.0 : xmRoom ) ) { if ( w.x > 0.0 ) s += w.x * xmFrom( xmQ, xmN.x < 0.0 ? 1.0 : 0.0 ); if ( w.y > 0.0 ) s += w.y * xmFrom( xmQ, xmN.y < 0.0 ? 3.0 : 2.0 ); if ( w.z > 0.0 ) s += w.z * xmFrom( xmQ, xmN.z < 0.0 ? 5.0 : 4.0 ); s /= w.x + w.y + w.z; }
${OUT_AIR}
    // (a flat thing: one look at its picture. Its own bumps and brush marks catch it as they would light from above and a bit to one side. If the sun gets to it that's on the picture already:
    // only somebody standing in the way is worked out as you play, and there it's no lighter than the air round it)
${OUT_FLAT}
    else if ( xmFlat ) { vec3 p = texture2D( xmPic, abs( vXmLm ) ).rgb * ( xmC.y * clamp( 1.0 + xmC.w * dot( xmN - xmF, vec3( 0.32, 0.70, 0.26 ) ), 0.4, 1.7 ) ); xmSun = 0.0; xmPeople = vXmLm.x > 0.0; xmDim = mix( p, min( p, s.rgb * xmC.x + xmO ), min( 1.0, s.a * 2.02 + o ) ) * xmA.w; s = vec4( p, 1.0 ); }
    // (anything else: how much of the sun gets to where it is comes with the air)
    else { float a = s.a; s.a = min( 1.0, a * 2.02 ); s.rgb = s.rgb * xmC.x + xmO; xmSun = a < 0.5 ? 1.0 - s.a : clamp( ( a - 0.51 ) * 2.1, 0.0, 1.0 ); s.a = min( 1.0, s.a + o ); }
    s *= xmK; xmHere = s.a; xmLight = s.rgb; xmSun = mix( 1.0, xmSun, xmK ); } }
#endif`);
// (the lamps near you: only where there's none of this light, but shiny things still catch the glint of them)
C.lights_fragment_begin = C.lights_fragment_begin.replace(/(#if \( NUM_POINT_LIGHTS > 0 \) && defined\( RE_Direct \))([\s\S]*?#pragma unroll_loop_end)(\s*#endif)/, (m, a, b, c) => `${a}\n\t#if defined( PHONG ) || defined( STANDARD )\n\t{\n\t#else\n\tif ( xmHere < 0.99 ) {\n\t#endif${b}\n\treflectedLight.directDiffuse *= 1.0 - xmHere; }${c}`)
  // (nor the sun, where it never gets to: that's sixteen looks at its shadow picture saved for nearly every dot indoors)
  .replace(/(#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \))([\s\S]*?#pragma unroll_loop_end)(\s*#endif)/, (m, a, b, c) => `${a}\n\tif ( xmSun > 0.0 || xmPeople ) {${b.replace(/RE_Direct\( directLight/, 'if ( xmPeople ) { float q = dot( directLight.color, vec3( 1.0 ) ) / max( dot( directionalLight.color, vec3( 1.0 ) ), 1e-4 );\n#ifdef XM_LIGHT\n\t\tif ( q < 0.99 && xmLate.w > 0.5 ) xmDim = mix( xmDim, min( xmDim, xmAir( xmLate.xyz, xmLate.w - 1.0 ) * xmU[ 9 ].xyz * ( xmLateO * xmU[ 2 ].x * xmE.w ) ), xmLateO );\n#endif\n\t\txmLight = mix( xmDim, xmLight, clamp( q, 0.0, 1.0 ) ); }\n\t\tdirectLight.color *= xmSun;\n#ifdef XM_LIGHT\n\t\tdirectLight.color *= xmTint;\n#endif\n\t\tRE_Direct( directLight')}\n\t}${c}`)
  .replace(/#if defined\( RE_IndirectSpecular \)\s*vec3 radiance/, (m) => `#if defined( RE_IndirectDiffuse )\n\tirradiance = irradiance * ( 1.0 - xmHere ) + xmLight;\n#endif\n#ifdef XM_LIGHT\n\treflectedLight.directDiffuse += xmShine;\n#endif\n${m}`);
if (C.lights_fragment_begin.split('xmHere').length < 6 || !C.lights_fragment_begin.includes('directLight.color *= xmSun')) console.warn('lightvol: the lighting code has changed');

// ---------------------------------------------------------------- on the chip. (The two pictures stay in two places of their own that three.js never gets as far as, so nothing's
// handed over again for each thing that's drawn: each shader's told where they are the first time it's used, and again only when something about them changes)
const S = { r: null, gl: null, scene: null, on: false, amount: 0, want: 0, ver: 1, A: new Float32Array(4), B: new Float32Array(4), C: new Float32Array(4), pic: null, vol: null, info: null, times: {} }, UNIT = 14;
export function install(renderer) { const gl = S.gl = renderer.getContext(); S.r = renderer; const real = gl.useProgram.bind(gl);
  gl.useProgram = (p) => { real(p); if (p && p.xmVer !== S.ver) tell(p); };
  const draw = renderer.render; renderer.render = function (scene, cam) { const on = scene === S.scene && S.amount > 0; if (on !== S.on && (on || lamps(scene))) { S.on = on; changed(); }      // (a picture of something else with lights of its own: it's lit by them. The flat sheets the finishing touches are drawn with have none, and nothing's handed over for those)
    return draw.call(this, scene, cam); };
  bind(null, null); out.install(S); }
const lamps = (s) => { const c = s.children; if (c) for (let i = 0; i < c.length; i++) if (c[i].isLight) return true; return false; };
S.changed = () => changed(); S.bind = (unit, kind, t) => { const st = S.r.state; S.r.initTexture(t); st.activeTexture(S.gl.TEXTURE0 + unit); st.bindTexture(kind, S.r.properties.get(t).__webglTexture); st.activeTexture(S.gl.TEXTURE0); };
function changed() { S.ver++; S.A[3] = S.on ? S.amount : 0; S.r.state.useProgram(null); }
function tell(p) { const gl = S.gl; let u = p.xmAt; if (!u) { const a = (n) => gl.getUniformLocation(p, n); u = p.xmAt = { v: a('xmVol'), p: a('xmPic'), A: a('xmA'), B: a('xmB'), C: a('xmC') }; if (u.p) gl.uniform1i(u.p, UNIT); if (u.v) gl.uniform1i(u.v, UNIT + 1); }
  p.xmVer = S.ver; if (!u.A) return; gl.uniform4fv(u.A, S.A); gl.uniform4fv(u.B, S.B); gl.uniform4fv(u.C, S.C); if (S.more) S.more(p, gl); }      // (more: out of doors)
let none = null;
function bind(pic, vol) { const r = S.r, gl = S.gl, st = r.state; if (!none) { none = [new THREE.DataTexture(new Uint8Array(4), 1, 1), new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1)]; for (const t of none) { t.userData.keep = true; t.needsUpdate = true; } }
  [[pic || none[0], gl.TEXTURE_2D], [vol || none[1], gl.TEXTURE_3D]].forEach(([t, kind], i) => { r.initTexture(t); st.activeTexture(gl.TEXTURE0 + UNIT + i); st.bindTexture(kind, r.properties.get(t).__webglTexture); }); st.activeTexture(gl.TEXTURE0); }

// ---------------------------------------------------------------- the file. Opening it, and finding every flat thing's place on the pictures, is all sums: another part of the processor does them
// while the house's shaders are being built (opened, blockOf and matcher are handed over to it as they're written here, so they use nothing from outside themselves). Anywhere that can't: done here
let F = null;      // { place, in: a promise of { j, pic, vol, match } }
async function opened(buf) { const n = buf.byteLength > 8 ? new DataView(buf).getUint32(0, true) : 0; if (!n || n + 4 > buf.byteLength) throw new Error('not light'); const j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n; if (at + j.bits.at + j.bits.len > buf.byteLength) throw new Error('only some of it came');
  const open = (q) => createImageBitmap(new Blob([new Uint8Array(buf, at + q.at, q.len)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), [pic, boxes, there] = await Promise.all([open(j.pic), open(j.vol), new Response(new Blob([new Uint8Array(buf, at + j.bits.at, j.bits.len)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()]); return { j, pic, boxes, there: new Uint8Array(there) }; }
// (the boxes' picture: each way's layers one after another, sixteen across. There: which boxes have any light in them, a bit for each way, and two for how much of the sun gets there) into one block for the chip
function blockOf(j, boxes, there) { const SUN = [0x80000000, 0xaa000000, 0xd5000000, 0xff000000], [nx, ny, nz] = j.n, { cols } = j.vol, W = boxes.width, Hh = boxes.height, c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, Hh) : Object.assign(document.createElement('canvas'), { width: W, height: Hh }), g = c.getContext('2d', { willReadFrequently: true, alpha: false }); g.drawImage(boxes, 0, 0); boxes.close && boxes.close(); const d = new Uint32Array(g.getImageData(0, 0, W, Hh).data.buffer), out = new Uint32Array(nx * nz * ny * 6);
  for (let f = 0; f < 6; f++) for (let y = 0; y < ny; y++) { const s = f * ny + y, sx = (s % cols) * nx, sy = (s / cols | 0) * nz; let o = s * nx * nz, q = y * nx * nz; for (let z = 0; z < nz; z++) { let p = (sy + z) * W + sx; for (let x = 0; x < nx; x++, o++, p++, q++) if ((there[q] >> f) & 1) out[o] = (d[p] & 0xffffff) | SUN[there[q] >> 6]; } } return new Uint8Array(out.buffer); }
// where each flat thing is on the light pictures. Told by where it is and which way it faces, not by whose it is, so a wall that's been moved since the light was worked out just goes without (it's lit
// from the boxes). A pair of small numbers a corner: nought is 'not on them'. q: one shape: its corners (pp, so many numbers each: ps, times pk), which way they face (nn, ns), what's joined (I), where it's stood (e)
function matcher(j) { const W = j.pic.w, Hh = j.pic.h, G = 0.004, CH = j.charts, b = j.box;
  // (a chart: which way it faces, where it is, the rectangle its triangles fill, and the piece of that which can be seen, which is what's on the picture: x, y, w, h. Last, whether the sun ever gets to it: if not it's the wrong side of nought)
  // (looked up by where it is, in 4 mm steps: a number for each step each way, and what's there)
  const LO = Math.min(b[0], b[2], b[4]) - 1, M = Math.ceil((Math.max(b[1], b[3], b[5]) + 1 - LO) / G), at = new Uint16Array(M * 6), lists = [null]; CH.forEach((c, id) => { const i = Math.floor((c[2] - LO) / G); for (const q of [i - 1, i, i + 1]) { if (q < 0 || q >= M) continue; const k = (c[0] * 2 + (c[1] > 0 ? 0 : 1)) * M + q; if (!at[k]) { at[k] = lists.length; lists.push([]); } lists[at[k]].push(id); } });
  return ({ pp, ps, pk, nn, ns, e, cnt, I }) => { const T = Math.floor((I ? I.length : cnt) / 3), way = new Int8Array(cnt).fill(-2), on = new Int16Array(T).fill(-1), X = [new Float32Array(cnt), new Float32Array(cnt), new Float32Array(cnt)]; let got = 0;
    // (which way a corner faces: only if it's square on to one of the six; and then where it is. The house is never turned askew, only things are, so a turned one's worked out the long way. How long its arrow is says what it's made of: finish.js)
    const c0 = Math.hypot(e[0], e[1], e[2]) ** 2, c1 = Math.hypot(e[4], e[5], e[6]) ** 2, c2 = Math.hypot(e[8], e[9], e[10]) ** 2, face = (i) => { const a = nn[i * ns] / c0, q = nn[i * ns + 1] / c1, c = nn[i * ns + 2] / c2, x = e[0] * a + e[4] * q + e[8] * c, y = e[1] * a + e[5] * q + e[9] * c, z = e[2] * a + e[6] * q + e[10] * c, ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), l = (ax + ay + az) * 0.997; let w = -1; if (l > 0) { if (ax >= l) w = x > 0 ? 0 : 1; else if (ay >= l) w = y > 0 ? 2 : 3; else if (az >= l) w = z > 0 ? 4 : 5; }
      if (w >= 0) { const u = pp[i * ps] * pk, v = pp[i * ps + 1] * pk, s = pp[i * ps + 2] * pk; X[0][i] = e[0] * u + e[4] * v + e[8] * s + e[12]; X[1][i] = e[1] * u + e[5] * v + e[9] * s + e[13]; X[2][i] = e[2] * u + e[6] * v + e[10] * s + e[14]; } return way[i] = w; };
    for (let i = 0; i < T; i++) { const a = I ? I[i * 3] : i * 3, w = way[a] === -2 ? face(a) : way[a]; if (w < 0) continue; const m = w >> 1, A = X[m], here = A[a], k = Math.floor((here - LO) / G); if (k < 0 || k >= M) continue; const li = at[w * M + k]; if (!li) continue; const q = I ? I[i * 3 + 1] : i * 3 + 1, s = I ? I[i * 3 + 2] : i * 3 + 2; if ((way[q] === -2 ? face(q) : way[q]) !== w || (way[s] === -2 ? face(s) : way[s]) !== w || Math.abs(A[q] - here) > 0.001 || Math.abs(A[s] - here) > 0.001) continue;
      const U = X[m === 0 ? 1 : 0], V = X[m === 2 ? 1 : 2], u0 = Math.min(U[a], U[q], U[s]) + 0.003, u1 = Math.max(U[a], U[q], U[s]) - 0.003, v0 = Math.min(V[a], V[q], V[s]) + 0.003, v1 = Math.max(V[a], V[q], V[s]) - 0.003; let best = -1, size = 1e9;
      for (const id of lists[li]) { const c = CH[id]; if (Math.abs(here - c[2]) < 0.0022 && u0 > c[3] && u1 < c[5] && v0 > c[4] && v1 < c[6]) { const z = (c[5] - c[3]) * (c[6] - c[4]); if (z < size) { size = z; best = id; } } } if (best >= 0) { on[i] = best; got++; }
    }
    if (!got) return null; const whose = new Int16Array(cnt).fill(-1); if (I) for (let go = true, k = 0; go && k < 12; k++) { go = false; whose.fill(-1); for (let i = 0; i < T; i++) for (let c = 0; c < 3; c++) { const v = I[i * 3 + c]; if (whose[v] === -1) whose[v] = on[i]; else if (whose[v] !== on[i]) whose[v] = -2; if (on[i] < 0) whose[v] = -2; } for (let i = 0; i < T; i++) if (on[i] >= 0 && (whose[I[i * 3]] < 0 || whose[I[i * 3 + 1]] < 0 || whose[I[i * 3 + 2]] < 0)) { on[i] = -1; got--; go = true; } }      // (corners shared with something that isn't on the same one: neither is)
    else for (let i = 0; i < T; i++) whose[i * 3] = whose[i * 3 + 1] = whose[i * 3 + 2] = on[i];
    if (got <= 0) return null; const lm = new Int16Array(cnt * 2); for (let i = 0; i < cnt; i++) { const c = CH[whose[i]]; if (!c) continue; const m = c[0], u = X[m === 0 ? 1 : 0][i], v = X[m === 2 ? 1 : 2][i]; lm[i * 2] = (Math.round((c[11] + (u - c[7]) / (c[9] - c[7]) * c[13]) / W * 16383.5) || 1) * (c[15] ? 1 : -1); lm[i * 2 + 1] = Math.round((c[12] + (v - c[8]) / (c[10] - c[8]) * c[14]) / Hh * 16383.5); }
    return { lm, got }; }; }
const kindOf = (o) => (Array.isArray(o.material) ? o.material[0] : o.material), whole = (a) => (!a.normalized ? 1 : a.array instanceof Int16Array ? 1 / 32767 : a.array instanceof Uint16Array ? 1 / 65535 : a.array instanceof Int8Array ? 1 / 127 : a.array instanceof Uint8Array ? 1 / 255 : 1);
const WORK = () => `${opened}\n${blockOf}\n${matcher}\nlet M = null; onmessage = async ({ data: d }) => { try { if (d.buf) { const r = await opened(d.buf), vol = blockOf(r.j, r.boxes, r.there); M = matcher(r.j); postMessage({ n: 0, r: { j: r.j, pic: r.pic, vol } }, [r.pic, vol.buffer]); } else { const r = M(d.q); postMessage({ n: d.n, r }, r ? [r.lm.buffer] : []); } } catch (e) { postMessage({ n: d.n || 0, err: String(e) }); } };`;
function helper() { if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return null; let w; try { const u = URL.createObjectURL(new Blob([WORK()], { type: 'text/javascript' })); w = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 5000); } catch (e) { return null; }
  const wait = new Map(); let n = 0; w.onmessage = ({ data: d }) => { const p = wait.get(d.n); wait.delete(d.n); if (p) d.err ? p[1](new Error(d.err)) : p[0](d.r); }; w.onerror = (e) => { for (const p of wait.values()) p[1](new Error('helper: ' + (e.message || ''))); wait.clear(); }; w.onmessageerror = w.onerror;
  return { ask: (d, move) => new Promise((a, b) => { d.n = d.buf ? 0 : ++n; wait.set(d.n, [a, b]); w.postMessage(d, move || []); }), end: () => { w.terminate(); for (const p of wait.values()) p[1](new Error('put away')); wait.clear(); } }; }
export function start(place) { if (OFF) return; out.start(place); if (!LIGHT[place] || (F && F.place === place)) return; if (F && F.w) F.w.end(); F = null; if (G && G.place === place) { F = G; G = null; return; } F = fetched(place); }
// (another house's, opened and no more: it's the one start() uses, if it's that house next)
let G = null; export async function ready(place) { if (OFF || !LIGHT[place] || (F && F.place === place) || (G && G.place === place)) return; putBack(); G = fetched(place); try { await Promise.all([G.in, out.ready(place)]); } catch (e) { G = null; } }
export function putBack() { if (G && G.w) G.w.end(); G = null; }
function fetched(place) { const f = { place, w: null }; f.in = (async () => { const r = await fetch(`./assets/light/${place}.lit?v=${LIGHT[place]}`); if (!r.ok) throw new Error('not there: ' + r.status); const buf = await r.arrayBuffer(); f.near = true; let d = null;
    if (F !== f && G !== f) throw new Error('put away'); if ((f.w = helper())) try { d = await f.w.ask({ buf }); d.match = (q) => f.w.ask({ q }); } catch (e) { if (F !== f && G !== f) throw e; console.warn('light: on its own', e); f.w.end(); f.w = null; }
    if (!d) { const o = await opened(buf); d = { j: o.j, pic: o.pic, vol: blockOf(o.j, o.boxes, o.there) }; const m = matcher(o.j); d.match = async (q) => m(q); }      // (a structured copy went over, so it's still here)
    f.done = true; return d; })(); f.in.catch(e => { if (F === f) { console.warn('light', place, e); F = null; } }); return f; }
export const here = () => !!(F && F.done), near = () => !!(F && F.near), come = async () => { const f = F; if (!f) return false; try { await f.in; return F === f; } catch (e) { return false; } };      // (is it here and opened; has it come at all; tell me when it's opened)
function block({ j, vol }) { const [nx, ny, nz] = j.n, t = new THREE.Data3DTexture(vol, nx, nz, ny * 6); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.internalFormat = 'SRGB8_ALPHA8'; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 4; t.needsUpdate = true; t.userData.keep = true; return t; }
// (its picture and its block, on their way to the chip a strip at a time: sixty megabytes. That's all the chip's asked for, so it can be got on with while the house is still being worked out. ahead(step): begin; use() takes them from there)
function sendUp(f, d, step) { return f.up || (f.up = (async () => { const pic = new THREE.Texture(d.pic); pic.colorSpace = THREE.SRGBColorSpace; pic.flipY = false; pic.generateMipmaps = false; pic.minFilter = pic.magFilter = THREE.LinearFilter; pic.needsUpdate = true; pic.userData.keep = true; const vol = block(d);
  try { if (!step || !await picInStrips(S.r, pic, step, () => 2)) S.r.initTexture(pic); d.pic.close && d.pic.close(); if (step) await step(); await layersIn(S.r, vol, step); } catch (e) { pic.dispose(); vol.dispose(); throw e; } vol.image.data = null; return { pic, vol }; })()); }
export async function ahead(step) { const f = F; if (OFF || !f || !S.r) return; let d; try { d = await f.in; } catch (e) { return; } if (F !== f || f.used || f.up) return; try { await sendUp(f, d, step); } catch (e) {} }
// put on the chip (step: a breath between the big bits), then faded up
export async function use(scene, room, { step = null, fade = 0 } = {}) { const f = F; if (OFF || !f || !S.r) return false; let d; try { d = await f.in; } catch (e) { return false; } if (F !== f || f.used) return false; f.used = true; const { j } = d, T0 = performance.now(); if (step) await step();
  let up; try { up = await sendUp(f, d, step); } catch (e) { f.up = null; throw e; } const { pic, vol } = up; f.up = d.vol = null;      // (seven megabytes, and only ever wanted for that)
  if (F !== f) { pic.dispose(); vol.dispose(); return false; }
  drop(); S.pic = pic; S.vol = vol; bind(pic, vol); const b = j.box; S.A.set([b[0], b[2], b[4]]); S.B.set([1 / (b[1] - b[0]), 1 / (b[3] - b[2]), 1 / (b[5] - b[4]), j.n[1]]); S.C.set([j.vol.k, j.pic.k, j.push ?? 0.05, j.relief ?? 1]); S.info = j; S.scene = scene; S.want = 1; S.fade = fade; S.amount = fade ? 0 : 1; S.on = false; changed(); feet.ready(scene); S.times.use = Math.round(performance.now() - T0); return true; }
// out of doors: now if its file's here already, or faded up when it comes
export async function outside(scene, { step = null, fade = 0 } = {}) { if (OFF || !S.r) return; const go = (o) => out.use(S, scene, o).then(ok => { if (ok && !S.scene) { S.scene = scene; S.on = false; } return ok; }).catch(e => console.warn('light out of doors', e)); if (out.here()) await go({ step, fade }); else go({ step, fade: 0.8 }); }
export const sharpen = (r, o) => out.sharpen(r, o);
export function tick(dt, people, floorAt, cars = null) { out.tick(dt); if (S.scene && people) feet.update(S.scene, people, floorAt, S.amount, cars, out.amount()); if (S.amount === S.want) return; S.amount = S.fade ? Math.min(S.want, S.amount + dt / S.fade) : S.want; if (S.on) changed(); }
function drop() { if (S.pic) { bind(null, null); S.pic.dispose(); S.vol.dispose(); S.pic = S.vol = null; } }
export function forget() { feet.forget(); out.forget(); S.scene = null; S.amount = S.want = 0; S.on = false; if (S.r) { changed(); drop(); } if (F && F.w) F.w.end(); if (F && F.up) F.up.then(u => { u.pic.dispose(); u.vol.dispose(); }, () => {}); F = null; }
export const inside = (p) => S.amount > 0.5 && !!S.info && ((b) => p.x > b[0] && p.x < b[1] && p.y < b[3] && p.z > b[4] && p.z < b[5])(S.info.box);      // (somewhere lit by this)
export const now = () => S;
// ---------------------------------------------------------------- every shape in the house shown to the matcher, a few megabytes at a time, and what comes back put with it. (dress(root, step): how many triangles are on the pictures)
export async function dress(root, step) { const f = F; if (OFF || !f) return 0; let d; try { d = await f.in; } catch (e) { return 0; } const b = d.j.box, T0 = performance.now(); let t0 = T0, n = 0, own = 0, sent = 0, room = null;
  const all = []; root.updateMatrixWorld(true); root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isBatchedMesh && o.geometry && o.geometry.attributes.position && o.geometry.attributes.normal && !kindOf(o).isMeshBasicMaterial && !kindOf(o).isShaderMaterial) all.push(o); }); const bb = new THREE.Box3(), done = [], mine = (a) => (a.byteLength === a.buffer.byteLength ? a : a.slice());
  for (const o of all) { if (F !== f) return 0; const g = o.geometry, pa = g.attributes.position, na = g.attributes.normal; if (g.attributes.xmLm || g.userData.xmLm || pa.isInterleavedBufferAttribute || na.isInterleavedBufferAttribute || !pa.array || !pa.array.length || !na.array || !na.array.length) continue; let moves = false; for (let p = o; p; p = p.parent) if (p.userData && (p.userData.live || p.userData.loose)) { moves = true; break; } if (moves) continue; if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (bb.max.x < b[0] || bb.min.x > b[1] || bb.max.z < b[4] || bb.min.z > b[5]) continue;
    const q = { pp: mine(pa.array), ps: pa.itemSize, pk: whole(pa), nn: mine(na.array), ns: na.itemSize, e: Array.from(o.matrixWorld.elements), cnt: pa.count, I: g.index ? mine(g.index.array) : null }, size = q.pp.byteLength + q.nn.byteLength; g.userData.xmLm = true; sent += size;
    done.push(d.match(q).then(r => { if (r) { n += r.got; g.setAttribute('xmLm', new THREE.BufferAttribute(twinLight(g, r.lm), 2, true)); } }).finally(() => { sent -= size; if (room) { room(); room = null; } })); done[done.length - 1].catch(() => {});
    while (sent > 8e6) await new Promise(r => { room = r; }); if (step && performance.now() - t0 > 10) { own += performance.now() - t0; await step(); t0 = performance.now(); } }
  own += performance.now() - t0; await Promise.all(done); if (f.w) { f.w.end(); f.w = null; } S.times.dress = Math.round(performance.now() - T0); S.times.own = Math.round(own); S.times.flat = n; return n; }
