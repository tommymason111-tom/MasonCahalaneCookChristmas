// THE CHRISTMAS TREES IN THE HOUSES (Tewkes Road's and Sandy Bay's), thick with real needles. Made by tools/trees/: every sprig's a picture of a sprig with all its needles, there are
// hundreds of them on each tree, and how much of the room's light and of each fairy light's gets in to every corner of every one was worked out beforehand. What hangs on it's in the
// same shape: glass balls worked out dot by dot (so they're round however near you put your face to them) with the room in them, tinsel, bows, the star, the pot. One tree's one draw.
//   - it's drawn nearest first, whichever side you're on, so what's behind a sprig costs nothing; what's round the back isn't drawn at all
//   - from across the room there are fewer sprigs, each a bit bigger (they grow and shrink on the way, so nothing pops)
//   - the needles turn some of the way towards you, and shiver when somebody brushes past (wind.js)
//
//   start(place) / load(place)     fetch it; it's here (its shape: a phone's pictures come while the house is built). forget(): the graphics chip was taken away
//   has(id)                        is there one to stand where this thing (js/things.js) goes. No: the plainer remade one's stood there, as before
//   stand(id, x, y, z, scene)      put there. Gives back the tree
//   pictures() / sharpen(renderer) its pictures; the full-size ones (things.js asks for them with its own)
//   picture()                      the picture they're made from, once it's in (null: it never came)
//   glow(k)                        how bright its lights are just now, 0..1 (the details' twinkling: xmas/details_25.js)
import * as THREE from 'three';
import { canAstc } from './famtex.js';
import { quality, antialias, PHONE } from './quality.js';
import PACKS from './thingpacks.js';
import { fetch } from './line.js';      // (each in its turn)
import { sharper, unzip } from './sharper.js'; import { once, unzipped } from './spare.js';
import { WIND } from './wind.js';
import { careful } from './xmas/blackbox.js';

const BASE = './assets/things/', at = (f) => BASE + f + (PACKS[f] ? '?v=' + PACKS[f] : ''), HAVE = ['tewkes', 'sandybay'], FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format };
const get = (f) => once(at(f), async () => { let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(at(f)); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } } throw err; });
const open = (blob) => unzipped(blob, async () => { const buf = await unzip(blob), n = new DataView(buf).getUint32(0, true); return { j: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }), levels = (F) => F.j.levels.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, l) }));
let P = null, M = null, ON = null;      // (the pictures; the material; the tree that's up)
const G = new Map();      // (a house's tree)
const setUp = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.userData.keep = true; t.needsUpdate = true; return t; };
export function start(place) { if (!HAVE.includes(place)) return; try {
  if (!P) { const me = P = { t: null }; me.in = (async () => { if (canAstc()) { const F = await open(await get('firs.lo.tex')), lv = me.lo = levels(F); me.block = F.j.block; me.t = setUp(new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[me.block])); if (!careful()) { me.hi = PHONE ? 'later' : get('firs.hi.tex'); if (!PHONE) me.hi.catch(() => {}); } }
    else me.t = setUp(new THREE.Texture(await createImageBitmap(await get('firs.webp'), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))); me.ok = true; })(); me.in.catch(e => { console.warn('the tree', e); if (P === me) P = null; }); }
  if (!G.has(place)) { const g = { F: null }; G.set(place, g); g.in = get(`fir-${place}.tex`).then(open).then(F => { g.F = F; }); g.in.catch(e => { console.warn('the tree', e); G.delete(place); }); } } catch (e) { console.warn('the tree', e); } }
export const ready = async (place) => { if (!HAVE.includes(place) || !canAstc()) return; for (const f of ['firs.lo.tex', `fir-${place}.tex`]) await open(await get(f)); };      // (another house's, fetched and unzipped and no more: spare.js)
export const load = async (place) => { for (const k of G.keys()) if (k !== place) G.delete(k); ON = null; if (!HAVE.includes(place)) return; start(place); const g = G.get(place); if (g) await g.in.catch(() => {}); };
export const has = (id) => { const g = /^tree-/.test(id) && G.get(id.slice(5)); return !!(g && g.F && P); };
// (its pictures never came: the plainer tree's put back)
export const pictures = async () => { const me = P, on = ON; if (!on) return; if (me) await me.in.catch(() => {}); if (me && me.ok) { M.uniforms.map.value = me.t; if (on.old) { on.old.fine(); on.old = null; } } else if (on.old) { on.old.back(); on.old = null; on.mesh.removeFromParent(); on.shade && on.shade.removeFromParent(); ON = null; } };
export function forget() { if (P && P.t) P.t.dispose(); if (M) M.dispose(); P = M = ON = null; G.clear(); }
export async function sharpen(renderer, { pace = null } = {}) { const me = P; if (!me || !me.ok || !me.hi || !ON) return; const hi = me.hi; me.hi = null; try { const F = await open(await (hi === 'later' ? get('firs.hi.tex') : hi)); if (P !== me) return; if (pace) await pace(); await sharper(renderer, me.t, levels(F), me.lo, { block: me.block, pace, alive: () => P === me }); me.lo = null; } catch (e) { console.warn('the tree', e); } }
// (the pictures, for whoever else makes things of fir and tinsel: xmas/decor_look.js. They're Sandy Bay's and Tewkes Road's own, never thrown away by whoever's borrowed them)
export async function picture() { if (!P) start('sandybay'); const me = P; if (!me) return null; await me.in.catch(() => {}); return me.ok ? me.t : null; }
export const here = () => ON, glow = (k) => { if (ON) M.uniforms.uGlow.value = k; };

// ---------------------------------------------------------------- what it's drawn with
// (the light: the even light of the house and its nearest lamps, a corner at a time; or, where the house's light's been worked out beforehand, the boxes of it, if that's been put in three.js's shaders)
const boxes = () => THREE.ShaderChunk.bsdfs.includes('XM_LIGHT');
const ROOM = (on) => `uniform vec3 uUp, uDn, uQ[ 4 ]; uniform vec4 uP[ 4 ];
${on ? 'uniform sampler3D xmVol; uniform vec4 xmA, xmB, xmC;\nvec4 box( const in vec3 q, const in float way ) { return textureLod( xmVol, vec3( q.xz, ( way + clamp( q.y, 0.5 / xmB.w, 1.0 - 0.5 / xmB.w ) ) / 6.0 ), 0.0 ); }' : ''}
vec3 light( vec3 p, vec3 n ) { vec3 e = mix( uDn, uUp, 0.5 + 0.5 * n.y );
  for ( int i = 0; i < 4; i ++ ) { vec3 d = uP[ i ].xyz - p; float r = dot( d, d ), k = clamp( 1.0 - r * r * uP[ i ].w, 0.0, 1.0 ); e += uQ[ i ] * max( 0.0, 0.2 + 0.8 * dot( n, d ) * inversesqrt( r ) ) * k * k / max( r, 0.01 ); }
${on ? `  if ( xmA.w > 0.0 ) { vec3 q = ( p + n * 0.08 - xmA.xyz ) * xmB.xyz, w = n * n; if ( all( lessThan( abs( q - 0.5 ), vec3( 0.5 ) ) ) ) { vec4 s = vec4( 0.0 ); w *= step( 0.05, w ); if ( w.x > 0.0 ) s += box( q, n.x < 0.0 ? 1.0 : 0.0 ) * w.x; if ( w.y > 0.0 ) s += box( q, n.y < 0.0 ? 3.0 : 2.0 ) * w.y; if ( w.z > 0.0 ) s += box( q, n.z < 0.0 ? 5.0 : 4.0 ) * w.z; s /= w.x + w.y + w.z; e = mix( e, s.rgb * xmC.x, min( 1.0, s.a * 2.02 ) * xmA.w ); } }` : ''}
  return e * 0.3183; }`;
// (aN: which way it faces and what it is: 0 needles, 1 tinsel, 2 to 5 balls (glass, satin, glitter, banded), 6 metal, 7 ribbon, 8 anything plain. aAx: the way its stalk goes, and how much it shivers. aSd: from the stalk to this corner.
//  aC: its own colour, and how much of the room it's open to. aG: its fairy lights' light, and whether it's one that's left out from across the room)
// (LEAN: the branches by whoever's looking bend away as they come up to it, more the nearer they are, and spring back as they go: up to four or five centimetres at the very tips, about one at arm's length. uH: where their head is, and how much. Lights and baubles go with the branch they're on)
export const LEAN = `vec3 lean( vec3 p, vec4 h ) { vec2 d = p.xz - h.xz; float r = length( d ); return vec3( d.x, - 0.25 * r, d.y ) / max( r, 0.05 ) * ( h.w * smoothstep( 0.66, 0.16, r ) * ( 1.0 - smoothstep( 0.05, 0.35, p.y - h.y ) ) ); }`;
export const HEAD = { value: new THREE.Vector4(0, 0, 0, 0) };
export const roomLight = () => ROOM(boxes()), roomUniforms = () => { const v3 = () => new THREE.Vector3(), four = (f) => [0, 1, 2, 3].map(f); return { uUp: { value: v3() }, uDn: { value: v3() }, uP: { value: four(() => new THREE.Vector4(0, 9, 0, 0)) }, uQ: { value: four(v3) } }; };      // (for greens.js: what's grown indoors is lit the same way)
const VERT = (on) => `attribute vec4 aAx, aSd, aC, aG, aN; uniform vec3 uFoot; uniform float uFar, uGlow, uTop, uT, uDr; uniform vec4 uN, uH;
varying vec2 vUv; varying vec3 vC, vW; varying vec4 vA; flat varying vec4 vT;
${ROOM(on)}
${LEAN}
// (tip: the outermost needles let some of the light behind them through. The ways a corner hardly faces aren't looked up any more, which pays for it)
void main() { float k = floor( aN.w * 127.0 + 0.5 ); vec3 p = ( modelMatrix * vec4( position, 1.0 ) ).xyz, n = normalize( aN.xyz ), alb = aC.rgb * aC.rgb; float open = aC.a * aC.a; vUv = uv; vT = vec4( alb, k ); vA = vec4( n, 0.0 );
  vec3 li = light( p, n ); float tip = k < 0.5 ? smoothstep( 0.62, 0.95, aC.a ) : 0.0; if ( tip > 0.0 ) li = mix( li, li * 0.86 + light( p, - n ) * 0.34, tip );
  vec3 e = li * open + aG.rgb * aG.rgb * uTop * uGlow; vC = k < 0.5 ? e * alb : e;
  float sw = k > 1.5 && aAx.w > 0.0 ? 0.75 * clamp( distance( p.xz, uFoot.xz ) / 0.35, 0.15, 1.0 ) : aAx.w, by = uN.z * smoothstep( uN.w * 1.6, uN.w * 0.5, distance( p.xz, uN.xy ) ) * 2.0, w = uDr * 0.7; vec3 go = sw * vec3( ( by * sin( uT * 13.0 + p.y * 9.0 + p.x * 5.0 ) + w * sin( uT * 1.9 + p.y * 3.0 ) ) * 0.006, by * sin( uT * 9.0 + p.x * 8.0 ) * 0.003, ( by * cos( uT * 11.0 + p.y * 7.0 + p.z * 6.0 ) + w * cos( uT * 1.5 + p.y * 4.0 ) ) * 0.006 ) + sw * lean( p, uH );
  if ( k < 1.5 ) { vec3 s = aSd.xyz * 0.2; float l = length( s ); if ( l > 0.0001 ) { vec3 V = normalize( cameraPosition - p ), q = cross( aAx.xyz, V ); float m = dot( q, s ); q *= sign( m ) / max( length( q ), 0.1 ); vec3 t = normalize( mix( s / l, q, k < 0.5 ? 0.35 : 1.0 ) ) * l; p += t * ( k > 0.5 ? 1.0 : aG.a > 0.5 ? 1.0 - uFar : 1.0 + 0.32 * uFar ) - s; } }
  p += go; vec4 z = vec4( 0.0 );
  if ( k > 1.5 && k < 5.5 ) { float R = aSd.w * 0.1; vec3 d = normalize( p - cameraPosition ), r = normalize( cross( d, vec3( 0.0, 1.0, 0.0 ) ) ), u = cross( r, d ); vA = vec4( p, R ); vUv = vec2( aSd.x * 1.06, aSd.y > 0.0 ? 1.42 : -1.06 ); vW = p + ( r * vUv.x + u * vUv.y ) * R; gl_Position = projectionMatrix * viewMatrix * vec4( vW, 1.0 ); z = projectionMatrix * viewMatrix * vec4( vW - d * R * 0.8, 1.0 ); gl_Position.z = z.z / z.w * gl_Position.w; }
  else { vW = p; gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); } }`;
const FRAG = (soft) => `uniform sampler2D map; uniform vec3 uFoot; uniform vec4 uShine, uCore; uniform float uLeaf, uK; varying vec2 vUv; varying vec3 vC, vW; varying vec4 vA; flat varying vec4 vT;
vec3 bits( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.xxy + p.yxx ) * p.zyx ); }
vec3 seen( vec3 r, float soft ) { vec3 c = textureLod( map, uShine.xy + uShine.zw * vec2( atan( r.z, r.x ) * 0.159155 + 0.5, clamp( acos( clamp( r.y, -1.0, 1.0 ) ) * 0.31831, 0.03, 0.97 ) ), soft ).rgb; return c / ( 1.02 - c ) * uK; }
void main() { float k = vT.w, a = 1.0; vec3 c;
  if ( k < 1.5 ) { vec4 q = texture2D( map, vUv ); vec2 z = vUv * vec2( textureSize( map, 0 ) ); float m = max( length( dFdx( z ) ), length( dFdy( z ) ) ); a = ( q.a - 0.5 ) * clamp( 1.2 / m, 1.0, 8.0 ) + 0.5; if ( a < ${soft ? '0.06' : '0.5'} ) discard;
    if ( k < 0.5 ) c = q.rgb * vC * uLeaf * vec3( 1.10, 1.0, 0.74 );
    else { vec3 V = normalize( cameraPosition - vW ); float g = fract( q.g * 5.3 + dot( bits( floor( vW * 260.0 ) ), vec3( 1.0 ) ) + dot( V, vec3( 9.0, 6.0, 7.0 ) ) ); g = smoothstep( 0.72, 1.0, g ); c = vT.rgb * q.rgb * ( vC * 0.75 + seen( reflect( -V, normalize( vA.xyz + ( bits( floor( vW * 260.0 ) ) - 0.5 ) * 1.6 ) ), 2.0 ) * ( 0.25 + 3.4 * g * q.g ) ); } }
  else if ( k < 5.5 ) { vec3 V = normalize( vW - cameraPosition ), o = cameraPosition - vA.xyz; float R = vA.w, b = dot( o, V ), h = 1.0 - ( dot( o, o ) - b * b ) / ( R * R ), e = fwidth( h ); a = h / max( e, 0.0001 ) + 0.5; vec3 S, N;
    if ( a < 0.5 && vUv.y > 0.5 ) { float w = 1.5 * fwidth( vUv.y ), x = abs( vUv.x ), y = vUv.y; vec2 l = vec2( x, y - 1.27 ); float cap = min( smoothstep( 0.20 + w, 0.20 - w, x ), smoothstep( 1.17 + w, 1.17 - w, y ) ), ring = 1.0 - smoothstep( 0.024, 0.024 + w * 1.5, abs( length( l ) - 0.085 ) ); a = max( cap, ring ); if ( a < ${soft ? '0.1' : '0.5'} ) discard; float t = vUv.x / 0.2, s = abs( fract( vUv.x * 14.0 ) - 0.5 ); c = vec3( 0.80, 0.52, 0.17 ) * ( vC * ( 0.5 + s ) + 0.55 * uK * smoothstep( 0.35, 0.0, abs( t + 0.35 ) ) ); a = min( a, 1.0 ); }
    else { if ( a < ${soft ? '0.06' : '0.5'} ) discard; S = N = normalize( o + V * ( - b - sqrt( max( h, 0.0 ) ) * R ) ); vec3 T = vT.rgb;
      if ( k > 4.5 ) { float y = S.y * 5.0, v = abs( fract( y ) - 0.5 ), w = fwidth( y ); T = mix( T, vec3( 0.80, 0.74, 0.62 ), smoothstep( 0.30 - w, 0.30 + w, v + 0.10 * sin( atan( S.z, S.x ) * 12.0 ) * step( 0.5, fract( y * 0.5 ) ) ) * smoothstep( 0.72, 0.62, abs( S.y ) ) ); }
      if ( k > 3.5 && k < 4.5 ) { float f = 30.0; N = normalize( N + ( bits( floor( S * f ) + 7.0 ) - 0.5 ) * 1.1 ); }
      vec3 r = reflect( V, N ), i = normalize( vec3( uFoot.x - vA.x, 0.0, uFoot.z - vA.z ) ); float f = pow( clamp( 1.0 + dot( V, S ), 0.0, 1.0 ), 4.0 ), in_ = smoothstep( -0.10, 0.50, dot( r, i ) ), lod = k < 2.5 || k > 4.5 ? 0.0 : k < 3.5 ? 3.0 : 1.5; vec3 e = seen( r, lod );
      vec3 t = textureLod( map, uCore.xy + uCore.zw * fract( vec2( r.x + r.z, r.y ) * 0.8 ), lod + 1.0 ).rgb * uLeaf * uK * 0.30; e = mix( e, t, in_ );
      vec3 d = vC * ( 0.65 + 0.35 * S.y ); c = k < 2.5 || k > 4.5 ? T * ( e * 1.05 + d * 0.30 ) + e * ( 0.045 + 0.5 * f ) : k < 3.5 ? T * ( d * 0.75 + e * 0.75 ) + e * 0.12 * f : T * ( d * 0.45 + e * 1.2 + 2.6 * e * smoothstep( 0.75, 1.0, bits( floor( S * 30.0 ) + 3.0 ).x ) ); a = min( a, 1.0 ); } }
  else { vec3 N = normalize( vA.xyz ), V = normalize( cameraPosition - vW ); if ( dot( N, V ) < 0.0 && k < 7.5 ) N = - N; float f = pow( 1.0 - clamp( dot( N, V ), 0.0, 1.0 ), 4.0 );
    if ( k < 6.5 ) { if ( vUv.y > 0.0 ) N = normalize( N + ( bits( floor( vW * 190.0 ) ) - 0.5 ) * vUv.y ); vec3 e = seen( reflect( - V, N ), vUv.x * 5.0 ); c = vT.rgb * ( e * 1.05 + vC * 0.30 ) + e * 0.25 * f; }
    else if ( k < 7.5 ) { vec3 e = seen( reflect( - V, N ), 3.0 ), T = vT.rgb; if ( vUv.y > 0.001 ) { float w = fwidth( vUv.y ); T = mix( T, vec3( 0.72, 0.44, 0.13 ), smoothstep( 0.415 - w, 0.415 + w, abs( vUv.y - 0.5 ) ) ); } c = T * ( vC * mix( 0.85, 1.15, vUv.x ) + e * ( 1.0 - vUv.x ) * 0.95 ) + e * 0.10 * f * ( 1.0 - vUv.x ); }
    else c = vT.rgb * vC + seen( reflect( - V, N ), 2.0 ) * vUv.x * ( 0.05 + 0.4 * f ); }
  gl_FragColor = vec4( c, a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function material(J) { const soft = antialias(), on = boxes(), v3 = () => new THREE.Vector3(), four = (f) => [0, 1, 2, 3].map(f); if (M) M.dispose();
  M = new THREE.ShaderMaterial({ name: 'the tree', side: THREE.DoubleSide, alphaToCoverage: soft, vertexShader: VERT(on), fragmentShader: FRAG(soft), uniforms: { map: { value: P.t }, uFoot: { value: v3() }, uFar: { value: 0 }, uGlow: { value: 1 }, uTop: { value: J.glow }, uT: WIND.time, uDr: WIND.draught, uN: WIND.nudge, uH: HEAD, uUp: { value: v3() }, uDn: { value: v3() }, uP: { value: four(() => new THREE.Vector4(0, 9, 0, 0)) }, uQ: { value: four(v3) }, uShine: { value: new THREE.Vector4(...J.shine) }, uCore: { value: new THREE.Vector4(...J.core) }, uLeaf: { value: 0.60 }, uK: { value: 1 } } });
  M.onBeforeRender = (r, scene, camera, g) => { if (ON && g === ON.mesh.geometry) ON.look(scene, camera); }; return M; }

// (the lamps of the house, and the light of them at one spot in it, f: the even light, and the four nearest)
export const lampsOf = (scene) => { const L = []; scene.traverse(o => { if (o.isLight && !o.isDirectionalLight && !/out of doors/.test(o.name)) L.push(o); }); return L; };
export function lampsAt(lamps, f, U) { const up = U.uUp.value.setScalar(0), dn = U.uDn.value.setScalar(0), L = []; for (const l of lamps) { const on = l.visible ? l.intensity : 0; _c.copy(l.color); if (l.isHemisphereLight) { up.x += _c.r * on; up.y += _c.g * on; up.z += _c.b * on; _c.copy(l.groundColor); dn.x += _c.r * on; dn.y += _c.g * on; dn.z += _c.b * on; } else if (l.isAmbientLight) for (const v of [up, dn]) { v.x += _c.r * on; v.y += _c.g * on; v.z += _c.b * on; } else if (l.isPointLight && on > 0) { _v.setFromMatrixPosition(l.matrixWorld); const D = l.distance || 30, r = Math.hypot(_v.x - f.x, _v.y - f.y - 1.2, _v.z - f.z); if (r < D) L.push([on / Math.max(0.3, r * r), l, D, on, _v.x, _v.y, _v.z]); } }
    L.sort((a, b) => b[0] - a[0]); let sum = up.x + up.y + dn.x + dn.y; for (let i = 0; i < 4; i++) { const q = L[i], P4 = U.uP.value[i], Q = U.uQ.value[i]; if (!q) { Q.setScalar(0); continue; } P4.set(q[4], q[5], q[6], 1 / q[2] ** 4); Q.set(q[1].color.r * q[3], q[1].color.g * q[3], q[1].color.b * q[3]); sum += q[0] * 1.4; } return sum; }
// ---------------------------------------------------------------- one put up
const WAYS = 12, NEAR = 3.3, FAR = 4.3, _c = new THREE.Color(), _v = new THREE.Vector3();
class Tree {
  constructor(F, x, y, z, scene) { const { j } = F, B = F.buf, o = F.at, n = j.n, A = j.at, p = new Float32Array(n * 3), q = new Uint16Array(B, o + A.p, n * 3), b = j.box; this.j = j; this.foot = new THREE.Vector3(x, y, z); for (let i = 0; i < p.length; i += 3) { p[i] = x + b[0] + q[i] / 65535 * b[3]; p[i + 1] = y + b[1] + q[i + 1] / 65535 * b[4]; p[i + 2] = z + b[2] + q[i + 2] / 65535 * b[5]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(B, o + A.u, n * 2), 2, true)); for (const [k, a, K] of [['x', 'aAx', Int8Array], ['s', 'aSd', Int8Array], ['c', 'aC', Uint8Array], ['g', 'aG', Uint8Array], ['n', 'aN', Int8Array]]) g.setAttribute(a, new THREE.BufferAttribute(new K(B, o + A[k], n * 4), 4, true));
    // (which pieces, in what order, from each of twelve ways round it; then the same again for from across the room)
    const I = new Uint16Array(B, o + A.i, j.ni), T = j.pieces, all = new Uint16Array(T.reduce((n, t) => n + t[1], 0) * WAYS * 2), R = this.ranges = [], D = T.map(([, , a, , c]) => Math.max(0.09, Math.hypot(a, c)));
    let N = 0; for (const far of [0, 1]) for (let w = 0; w < WAYS; w++) { const a = w / WAYS * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), L = []; T.forEach((t, i) => { const d = t[2] * c + t[4] * s; if ((far && t[5] & 1) || (!(t[5] & 2) && d < -0.34 * D[i])) return; L.push([d, t]); }); L.sort((m, k) => k[0] - m[0]); const from = N; for (const [, [f, m]] of L) for (let i = f; i < f + m; i++) all[N++] = I[i]; R.push([from, N - from]); }
    g.setIndex(new THREE.BufferAttribute(all.slice(0, N), 1)); g.setDrawRange(...R[0]); g.boundingBox = new THREE.Box3(new THREE.Vector3(x - 0.62, y, z - 0.62), new THREE.Vector3(x + 0.62, y + j.top + 0.24, z + 0.62)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const m = this.mesh = new THREE.Mesh(g, material(j)); m.name = 'the tree'; m.matrixAutoUpdate = false; m.raycast = () => {}; M.uniforms.uFoot.value.copy(this.foot); this.spare = j.spare.map(([a, h, c]) => [x + a, y + h, z + c]); scene.add(m); m.updateMatrixWorld(true); this.shade = this.under(F, scene); this.t = -1; }
  // its soft shadow on the walls and the floor by it, and its lights' colours on them: how dark and what colour at each corner of a grid, worked out with the rest. (Where the house's light's been worked out beforehand the tree's shadow is in that, so this one's only its colours)
  under({ j, buf, at }, scene) { const s = j.shade; if (!s) return null; const n = s.n, p = new Float32Array(new Float32Array(buf.slice(at + s.p, at + s.p + n * 12))), g = new THREE.BufferGeometry(), f = this.foot, on = boxes(); for (let i = 0; i < n * 3; i += 3) { p[i] += f.x; p[i + 1] += f.y; p[i + 2] += f.z; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Uint8Array(buf, at + s.c, n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, at + s.i, s.ni), 1)); g.computeBoundingBox(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'under the tree', uniforms: { uGlow: M.uniforms.uGlow, uTop: { value: s.top } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
      vertexShader: `attribute vec4 aC; uniform float uGlow, uTop; varying vec4 vC;\n${on ? 'uniform vec4 xmA;' : ''}\nvoid main() { float k = ${on ? '1.0 - xmA.w' : '1.0'}; vC = vec4( aC.rgb * aC.rgb * uTop * uGlow, aC.a * k ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`, fragmentShader: 'varying vec4 vC;\nvoid main() { gl_FragColor = vec4( vC.rgb, vC.a );\n#include <colorspace_fragment>\n}' })); m.name = 'under the tree'; m.matrixAutoUpdate = false; m.renderOrder = 1; m.raycast = () => {}; scene.add(m); m.updateMatrixWorld(true); return m; }
  // just before it's drawn: which way it's being looked at from, how far off, and (now and then) how light it is there
  look(scene, camera) { const e = camera.matrixWorld.elements, f = this.foot, x = e[12] - f.x, y = e[13] - f.y - 1.1, z = e[14] - f.z, d = Math.hypot(x, y, z), w = (Math.round(Math.atan2(z, x) / (Math.PI * 2) * WAYS) + WAYS) % WAYS, k = Math.min(1, Math.max(0, (d - NEAR) / (FAR - NEAR))), U = M.uniforms; U.uFar.value = k * k * (3 - 2 * k); HEAD.value.set(e[12], e[13], e[14], 0.05); this.mesh.geometry.setDrawRange(...this.ranges[k >= 1 ? w + WAYS : w]);
    const t = WIND.time.value; if (Math.abs(t - this.t) < 0.2 && this.lamps) return; if (!this.lamps || t - (this.found || 0) > 20) { this.found = t; this.lamps = lampsOf(scene); } this.t = t; this.lit(U); }
  lit(U) { const sum = lampsAt(this.lamps, this.foot, U); if (!this.full) this.full = sum; U.uK.value = Math.min(1.3, sum / Math.max(0.01, this.full)); }
}
// THE FAIRY LIGHTS (they were six-sided lumps of plain colour): little coloured glass bulbs in green holders, lit from inside, each at its own tilt. Two triangles each, turned to whoever's
// looking, and worked out dot by dot. (at: where a house has all its little lights in one lot, candles and all, where its tree is: only the ones on that, the rest stay plain round ones.) Their places and colours, and the twinkling, are the house's own: only how one's drawn is changed
export function bulbs(im, at = null) { if (!im || !im.isInstancedMesh || im.material.name === 'fairy lights') return; const g = new THREE.PlaneGeometry(2, 2), was = [im.geometry, im.material], soft = antialias(); for (const w of was) w.dispose();
  im.geometry = g; im.material = new THREE.ShaderMaterial({ name: 'fairy lights', side: THREE.DoubleSide, alphaToCoverage: soft, uniforms: { uH: HEAD, uAt: { value: at ? new THREE.Vector4(at[0], at[1], 0.75, 0.0195) : new THREE.Vector4(0, 0, 0, 0) } },
    vertexShader: `uniform vec4 uAt, uH; ${LEAN} varying vec2 vP; varying vec3 vC; flat varying float vB;\nvoid main() { mat4 m = modelMatrix * instanceMatrix; vec3 p = m[ 3 ].xyz, d = normalize( p - cameraPosition ), r = normalize( cross( d, vec3( 0.0, 1.0, 0.0 ) ) ), u = cross( r, d ); float s = length( m[ 0 ].xyz ); vB = uAt.w > 0.0 && ( s > uAt.w || distance( p.xz, uAt.xy ) > uAt.z ) ? 1.0 : 0.0; if ( uAt.w > 0.0 && s < 0.015 ) s *= mix( 0.84, 1.0, vB ); float t = ( fract( sin( dot( p, vec3( 41.3, 17.7, 29.1 ) ) ) * 951.1 ) - 0.5 ) * 1.1 * ( 1.0 - vB ), c = cos( t ), n = sin( t ); vP = position.xy * ( vB > 0.5 ? vec2( 1.0 ) : vec2( 0.95, 1.7 ) ); vC = instanceColor; p += 0.75 * ( 1.0 - vB ) * lean( p, uH );
  vec2 q = vec2( vP.x * c - vP.y * n, vP.x * n + vP.y * c ) * s; vec4 o = viewMatrix * vec4( p + r * q.x + u * q.y, 1.0 ); gl_Position = projectionMatrix * o; o.z += s * 1.2; o = projectionMatrix * o; gl_Position.z = o.z / o.w * gl_Position.w; }`,
    fragmentShader: `varying vec2 vP; varying vec3 vC; flat varying float vB;\nvoid main() { vec3 c; float a; if ( vB > 0.5 ) { float r = length( vP ), e = fwidth( r ); a = clamp( ( 0.86 - r ) / e + 0.5, 0.0, 1.0 ); if ( a < ${soft ? '0.06' : '0.5'} ) discard; c = vC; } else { float t = clamp( ( vP.y + 1.62 ) / 2.25, 0.0, 1.0 ), w = 0.80 * sqrt( max( 0.0, 1.0 - pow( 1.0 - min( t * 1.45, 1.0 ), 2.0 ) ) ) * mix( 1.0, 0.60, smoothstep( 0.55, 1.0, t ) ), e = fwidth( vP.x ) + fwidth( vP.y ), x = abs( vP.x );
  float glass = clamp( ( w - x ) / e + 0.5, 0.0, 1.0 ) * step( - 1.62, vP.y ) * step( vP.y, 0.66 ), cap = clamp( ( 0.50 - x ) / e + 0.5, 0.0, 1.0 ) * smoothstep( 0.52, 0.52 + e, vP.y ) * clamp( ( 1.5 - vP.y ) / e + 0.5, 0.0, 1.0 ); a = max( glass, cap ); if ( a < ${soft ? '0.06' : '0.5'} ) discard;
  float b = max( vC.r, max( vC.g, vC.b ) ), k = max( 0.0, 1.0 - x * x / max( w * w, 0.01 ) ), hot = exp( - ( vP.x * vP.x * 5.0 + ( vP.y + 0.25 ) * ( vP.y + 0.25 ) * 1.9 ) ); vec3 h = vC / max( b, 0.001 ); b *= b;
  c = h * ( 0.09 + b * ( 0.45 + 0.95 * k ) ) + mix( h, vec3( 1.0, 0.95, 0.85 ), 0.62 ) * hot * b * 1.9; c += 0.55 * smoothstep( 0.05, 0.0, length( ( vP - vec2( - 0.30, 0.12 ) ) * vec2( 1.0, 0.45 ) ) - 0.07 );
  vec3 green = vec3( 0.012, 0.045, 0.018 ) * ( 0.6 + 1.6 * max( 0.0, 1.0 - 4.0 * x * x ) ) + h * b * 0.05; c = mix( c, green, cap ); } gl_FragColor = vec4( c, a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }); }
export function stand(id, x, y, z, scene, old) { const g = G.get(id.slice(5)); ON = null; try { ON = new Tree(g.F, x, y, z, scene); ON.old = old; } catch (e) { console.warn('the tree', e); if (ON) ON.mesh.removeFromParent(); ON = null; old.back(); } return ON; }
