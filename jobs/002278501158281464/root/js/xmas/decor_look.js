// WHAT SANDY BAY'S CHRISTMAS DECORATIONS ARE DRAWN WITH: the clubhouse's (club_deck.js) and the park's (extras/decor.js). Made by tools/decor/.
// Fir, tinsel, glass balls, foil, ribbon, paper, food and printed things are all in the one shape with the one shader, so a whole room of them's a drawing or two: every corner knows what kind of thing
// it is, its own colour, how much light there is there and how much of the fairy lights' gets to it, all worked out beforehand. No light in it costs anything.
// The fir's the houses' trees' own pictures (firs.js), which are here already; the printed things have a small picture of their own.
//   await open(file)                      one of tools/decor/'s files, opened out
//   await art() / letGo()                 the printed things' picture (whoever wants it, holds it; it goes when the last has let go. paint() holds it too)
//   paint({ seen, uniforms, end })        the shader. seen: what a shiny thing sees (a function in its language), end: what's done to the colour last (tail: and after it's been made ready for the screen), lit: what's lit from inside
//   await shape(F, part)                  one of its drawings, a bit at a time
//   lights(F) / marks(F)                  every fairy light and candle in one drawing; the soft shadows, the glow on the floor and the snow on the windows in another
//   T.uT, T.uDark                         the time, for the twinkling (tick(dt)), and how dark it is outside, 0 to 1
import * as THREE from 'three';
import { canAstc } from '../famtex.js';
import { fetch } from '../line.js';
import { unzip } from '../sharper.js';
import { step } from '../pace.js';
import { antialias } from '../quality.js';
import { WIND } from '../wind.js';
import { picture } from '../firs.js';

/*<files>*/const FILES = {"decor.webp": "3c65c1d1", "decor.tex": "77d5eedd", "clubdeck.tex": "648954a9", "deck_back.tex": "e46ed43c", "deck_club.tex": "a89849cc", "deck_green.tex": "bfd1f0c3", "deck_pool.tex": "3fa37c0a", "deck_road.tex": "37f205dd", "deck_roade.tex": "8c153e3c", "deck_roadw.tex": "282719b5", "deck_way.tex": "0705779b"};/*</files>*/
const BASE = './assets/park/', get = async (f) => { let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(BASE + f + '?v=' + (FILES[f] || 0)); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } throw err; };
export async function open(f) { const buf = await unzip(await get(f)); await step(); const n = new DataView(buf).getUint32(0, true); return { j: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }
const FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format }; let P = null, held = 0;
export async function art() {
  held++; if (!P) { const me = P = { t: null }; me.in = (async () => { let t; if (canAstc()) { const F = await open('decor.tex'), lv = F.j.levels.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, l) })); t = new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[F.j.block]); }
    else { t = new THREE.Texture(await createImageBitmap(await get('decor.webp'), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.generateMipmaps = true; }
    t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.userData.keep = true; t.name = 'the decorations\' picture'; t.needsUpdate = true; me.t = t; return t; })(); me.in.catch(() => { if (P === me) P = null; }); }
  return P.in; }
export function letGo() { if (--held > 0) return; held = 0; if (P && P.t) P.t.dispose(); P = null; }
export const T = { uT: { value: 0 }, uDark: { value: 0 } }; export const tick = (dt) => { T.uT.value = (T.uT.value + dt) % 628.3185; };

// ---------------------------------------------------------------- the shader
// (aN: which way it faces and what it is: 0 needles, 1 tinsel, 2 to 5 balls (glass, satin, glitter, banded), 6 foil and metal, 7 cloth and ribbon, 8 anything plain, 9 printed, 10 lit from inside. aAx: the way its stalk
//  goes, and how much it shivers. aSd: from the stalk to this corner; a ball's: which corner, and how big. aC: its own colour, and how shiny. aL: the light there, and is it on the big tree. aG: the fairy lights' light, and is it one that's left out from across the room)
const VERT = `attribute vec4 aAx, aSd, aC, aL, aG, aN; uniform float uGlow, uFar, uT, uDr; uniform vec4 uN; uniform vec3 uFoot; uniform vec2 uTop;
varying vec2 vUv; varying vec3 vC, vW, vEye; varying vec4 vA; flat varying vec4 vT; flat varying vec3 vG;
void main() { float k = floor( aN.w * 127.0 + 0.5 ); vec3 p = position, n = normalize( aN.xyz ), alb = aC.rgb * aC.rgb; vUv = uv; vT = vec4( alb, k ); vA = vec4( n, 0.0 ); vEye = ( cameraPosition - modelMatrix[ 3 ].xyz ) * mat3( modelMatrix ); vG = vec3( aC.a, k > 1.5 && k < 5.5 ? step( 0.5, dot( aN.xyz, aN.xyz ) ) : 0.0, aL.a );
  LIGHT
  vec3 e = l + aG.rgb * aG.rgb * uTop.y * uGlow; vC = k < 0.5 ? e * alb * 0.95 / ( 1.0 + 0.55 * max( e.r, e.g ) ) : e;      // (fir takes in most of a strong light: it stays green right by a window)
  float w = uDr * 0.7; vec3 q = ( modelMatrix * vec4( p, 1.0 ) ).xyz; float by = uN.z * smoothstep( uN.w * 1.6, uN.w * 0.5, distance( q.xz, uN.xy ) ) * 2.0;
  vec3 go = aAx.w * vec3( ( by * sin( uT * 13.0 + p.y * 9.0 + p.x * 5.0 ) + w * sin( uT * 1.9 + p.y * 3.0 ) ) * 0.006, by * sin( uT * 9.0 + p.x * 8.0 ) * 0.003, ( by * cos( uT * 11.0 + p.y * 7.0 + p.z * 6.0 ) + w * cos( uT * 1.5 + p.y * 4.0 ) ) * 0.006 );
  if ( k < 1.5 ) { vec3 s = aSd.xyz * 0.2; float l = length( s ); if ( l > 0.0001 ) { vec3 V = normalize( vEye - p ), q = cross( aAx.xyz, V ); float m = dot( q, s ); q *= sign( m ) / max( length( q ), 0.1 ); vec3 t = normalize( mix( s / l, q, k < 0.5 ? 0.35 : 1.0 ) ) * l; p += t * ( k > 0.5 || aL.a < 0.5 ? 1.0 : aG.a > 0.5 ? 1.0 - uFar : 1.0 + 0.32 * uFar ) - s; } }
  p += go; gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 ); vW = p;
  if ( k > 1.5 && k < 5.5 ) { float R = aSd.w * aSd.w * 0.5; vec3 d = normalize( p - vEye ), r = normalize( cross( d, vec3( 0.0, 1.0, 0.001 ) ) ), u = cross( r, d ); vA = vec4( p, R ); vUv = vec2( aSd.x * 1.06, aSd.y > 0.0 ? 1.42 : -1.06 ); vW = p + ( r * vUv.x + u * vUv.y ) * R; gl_Position = projectionMatrix * modelViewMatrix * vec4( vW, 1.0 ); vec4 z = projectionMatrix * modelViewMatrix * vec4( vW - d * R * 0.8, 1.0 ); gl_Position.z = z.z / z.w * gl_Position.w; vG.z = aL.a; vC = e; }
}`;
const FRAG = (soft) => `uniform sampler2D map, uArt; uniform vec4 uCore; uniform vec3 uFoot; varying vec2 vUv; varying vec3 vC, vW, vEye; varying vec4 vA; flat varying vec4 vT; flat varying vec3 vG;
vec3 bits( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.xxy + p.yxx ) * p.zyx ); }
SEEN
void main() { float k = vT.w, a = 1.0; vec3 c, V = normalize( vW - vEye ); float hid = clamp( dot( vC, vec3( 0.55 ) ) + 0.12, 0.0, 1.0 ), some = mix( hid, 1.0, 0.3 );
  if ( k < 1.5 ) { vec4 q = texture2D( map, vUv ); vec2 z = vUv * vec2( textureSize( map, 0 ) ); float m = max( length( dFdx( z ) ), length( dFdy( z ) ) ); a = ( q.a - 0.5 ) * clamp( 1.2 / m, 1.0, 8.0 ) + 0.5; if ( a < ${soft ? '0.06' : '0.5'} ) discard;
    if ( k < 0.5 ) c = q.rgb * vC * 0.6 * vec3( 1.10, 1.0, 0.74 );
    else { float g = fract( q.g * 5.3 + dot( bits( floor( vW * 260.0 ) ), vec3( 1.0 ) ) - dot( V, vec3( 9.0, 6.0, 7.0 ) ) ); g = smoothstep( 0.72, 1.0, g ); c = vT.rgb * q.rgb * ( vC * 0.75 + seen( vW, reflect( V, normalize( vA.xyz + ( bits( floor( vW * 260.0 ) ) - 0.5 ) * 1.6 ) ), 0.5 ) * some * ( 0.25 + 3.4 * g * q.g ) ); } }
  else if ( k < 5.5 ) { vec3 o = vEye - vA.xyz; float R = vA.w, b = dot( o, V ), h = 1.0 - ( dot( o, o ) - b * b ) / ( R * R ), e = fwidth( h ); a = h / max( e, 0.0001 ) + 0.5;
    if ( a < 0.5 && vUv.y > 0.5 ) { float w = 1.5 * fwidth( vUv.y ), x = abs( vUv.x ), y = vUv.y; vec2 l = vec2( x, y - 1.27 ); float cap = min( smoothstep( 0.20 + w, 0.20 - w, x ), smoothstep( 1.17 + w, 1.17 - w, y ) ), ring = 1.0 - smoothstep( 0.024, 0.024 + w * 1.5, abs( length( l ) - 0.085 ) ); a = max( cap, ring ); if ( a < ${soft ? '0.1' : '0.5'} ) discard; float t = vUv.x / 0.2, s = abs( fract( vUv.x * 14.0 ) - 0.5 ); c = vec3( 0.80, 0.52, 0.17 ) * ( vC * ( 0.5 + s ) + 0.4 * some * smoothstep( 0.35, 0.0, abs( t + 0.35 ) ) ); }
    else { if ( a < ${soft ? '0.06' : '0.5'} ) discard; vec3 S = normalize( o + V * ( - b - sqrt( max( h, 0.0 ) ) * R ) ), N = S, col = vT.rgb;
      if ( k > 4.5 ) { float y = S.y * 5.0, v = abs( fract( y ) - 0.5 ), w = fwidth( y ); col = mix( col, vec3( 0.80, 0.74, 0.62 ), smoothstep( 0.30 - w, 0.30 + w, v + 0.10 * sin( atan( S.z, S.x ) * 12.0 ) * step( 0.5, fract( y * 0.5 ) ) ) * smoothstep( 0.72, 0.62, abs( S.y ) ) ); }
      if ( k > 3.5 && k < 4.5 ) N = normalize( N + ( bits( floor( S * 30.0 ) + 7.0 ) - 0.5 ) * 1.1 );
      vec3 r = reflect( V, N ); float f = pow( clamp( 1.0 + dot( V, S ), 0.0, 1.0 ), 4.0 ), lod = k < 2.5 || k > 4.5 ? 0.0 : k < 3.5 ? 0.62 : 0.3; vec3 e = seen( vA.xyz, r, lod ) * some;
      if ( vG.z > 0.5 ) { vec3 i = normalize( vec3( uFoot.x - vA.x, 0.0, uFoot.z - vA.z ) ), t = textureLod( map, uCore.xy + uCore.zw * fract( vec2( r.x + r.z, r.y ) * 0.8 ), 1.0 + lod * 3.0 ).rgb * 0.18; e = mix( e, t, smoothstep( -0.10, 0.50, dot( r, i ) ) ); }
      vec3 d = vC * ( 0.65 + 0.35 * S.y ); c = k < 2.5 || k > 4.5 ? col * ( e * 1.05 + d * 0.30 ) + e * ( 0.045 + 0.5 * f ) : k < 3.5 ? col * ( d * 0.75 + e * 0.75 ) + e * 0.12 * f : col * ( d * 0.45 + e * 1.2 + 2.6 * e * smoothstep( 0.75, 1.0, bits( floor( S * 30.0 ) + 3.0 ).x ) ); } }
  else { vec3 N = normalize( vA.xyz ); if ( dot( N, V ) > 0.0 ) N = - N; float f = pow( 1.0 - clamp( - dot( N, V ), 0.0, 1.0 ), 4.0 );
    if ( k < 6.5 ) { if ( vUv.y > 0.0 ) N = normalize( N + ( bits( floor( vW * 190.0 ) ) - 0.5 ) * vUv.y ); vec3 e = seen( vW, reflect( V, N ), vUv.x ) * some; c = vT.rgb * ( e * 1.05 + vC * 0.30 ) + e * 0.25 * f; }
    else if ( k < 7.5 ) { vec3 e = seen( vW, reflect( V, N ), 0.62 ) * some, col = vT.rgb; if ( vUv.y > 0.001 ) { float w = fwidth( vUv.y ); col = mix( col, vec3( 0.72, 0.44, 0.13 ), smoothstep( 0.415 - w, 0.415 + w, abs( vUv.y - 0.5 ) ) ); } c = col * ( vC * mix( 0.85, 1.08, vUv.x ) + e * ( 1.0 - vUv.x ) * 0.95 ) + e * ( 0.10 + 0.18 * vUv.x ) * f; }
    else if ( k < 9.5 ) { float g = k < 8.5 ? vUv.x : vG.x; vec3 e = seen( vW, reflect( V, N ), ( 1.0 - g ) * ( 1.0 - 0.35 * g ) ) * hid, col = k < 8.5 ? vT.rgb : vT.rgb * texture2D( uArt, vUv ).rgb; c = col * vC + e * ( 0.04 + 0.85 * f * g ) * min( 1.0, g * 1.5 ); }
    else c = LIT; }
  a = min( a, 1.0 ); END
  gl_FragColor = vec4( c, a );
  TAIL
}`;
export async function paint({ light, seen, end, uniforms = {}, defs = '', lit = 'vT.rgb * vG.x * 2.0 * ( 0.8 - 0.3 * dot( N, V ) )', tail = '#include <colorspace_fragment>', toned = false }) {
  const fir = await picture(), own = await art(); if (!fir) throw new Error('no fir'); const soft = antialias(), m = new THREE.ShaderMaterial({ name: 'the decorations', side: THREE.DoubleSide, alphaToCoverage: soft, toneMapped: toned, vertexShader: defs + VERT.replace('LIGHT', light), fragmentShader: defs + FRAG(soft).replace('SEEN', seen).replace('LIT', lit).replace('END', end).replace('TAIL', tail),
    uniforms: { map: { value: fir }, uArt: { value: own }, uGlow: { value: 1 }, uFar: { value: 0 }, uTop: { value: new THREE.Vector2(12, 1.5) }, uFoot: { value: new THREE.Vector3() }, uCore: { value: new THREE.Vector4() }, uT: WIND.time, uDr: WIND.draught, uN: WIND.nudge, ...uniforms } }); m.userData.eyeOwn = true; return m; }
// what's the same in each: it never moves, and it's never asked what a ray hits
export const still = (m, name) => { m.name = name; m.userData.live = m.userData.park = m.userData.decor = true; m.raycast = () => {}; m.matrixAutoUpdate = false; return m; };
export async function shape({ j, buf, at }, r) {
  await step(); const n = r.n, B = r.box, q = new Uint16Array(buf, at + r.p, n * 3), p = new Float32Array(n * 3), g = new THREE.BufferGeometry(); for (let i = 0; i < p.length; i += 3) { if (i && i % 9216 === 0) await step(); p[i] = B[0] + q[i] / 65535 * B[3]; p[i + 1] = B[1] + q[i + 1] / 65535 * B[4]; p[i + 2] = B[2] + q[i + 2] / 65535 * B[5]; }
  await step(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(buf.slice(at + r.u, at + r.u + n * 4)), 2, true)); for (const [k, a, K] of [['x', 'aAx', Int8Array], ['s', 'aSd', Int8Array], ['c', 'aC', Uint8Array], ['l', 'aL', Uint8Array], ['g', 'aG', Uint8Array], ['f', 'aN', Int8Array]]) { await step(); g.setAttribute(a, new THREE.BufferAttribute(new K(buf.slice(at + r[k], at + r[k] + n * 4)), 4, true)); }
  await step();
  const I = r.wide ? new Uint32Array(buf.slice(at + r.i, at + r.i + r.ni * 4)) : new Uint16Array(buf.slice(at + r.i, at + r.i + r.ni * 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingBox = new THREE.Box3(new THREE.Vector3(B[0] - 0.1, B[1] - 0.1, B[2] - 0.1), new THREE.Vector3(B[0] + B[3] + 0.1, B[1] + B[4] + 0.1, B[2] + B[5] + 0.1)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); g.userData.keep = true; return g; }

// ---------------------------------------------------------------- the fairy lights and the candles
// (two triangles each, turned to face you. rk: how big, and what sort: 0 steady with the odd twinkle, 1 takes its turn, 2 up and down slowly, 3 a flame, 4 a broken one, 5 a big soft one. From a long way off none gets smaller than a dot on the screen, only fainter: they'd crawl otherwise)
const LV = `attribute vec3 at; attribute vec4 hue; attribute vec2 rk; uniform float uT, uGlow, uDark, uThin; varying vec2 vP; varying vec3 vC; varying vec3 vK;
float rnd( float n ) { return fract( sin( n * 91.7 ) * 4371.3 ); }
void main() { vec3 h = hue.rgb * hue.rgb; float k = rk.y, ph = hue.a, on, t = uT; vec4 m = modelViewMatrix * vec4( at, 1.0 ); float d = max( 0.05, length( m.xyz ) ), r = rk.x;
  if ( k < 0.5 ) { float s = sin( t * ( 0.7 + ph ) + ph * 40.0 ); on = 0.9 + 0.1 * s - 0.55 * smoothstep( 0.985, 1.0, sin( t * ( 1.1 + 0.8 * rnd( ph ) ) + ph * 90.0 ) ); }
  else if ( k < 1.5 ) { float s = fract( t * 0.36 - ph ); on = 0.16 + 0.84 * smoothstep( 0.0, 0.06, s ) * smoothstep( 0.62, 0.50, s ); }
  else if ( k < 2.5 ) on = 0.62 + 0.38 * sin( t * 0.9 + ph * 6.283 );
  else if ( k < 3.5 ) on = 0.86 + 0.10 * sin( t * 11.0 + ph * 50.0 ) * sin( t * 7.3 + ph * 20.0 ) + 0.06 * sin( t * 23.0 + ph * 9.0 );
  else if ( k < 4.5 ) { float g = floor( ph * 3.99 ), s = floor( t * 14.0 + g * 5.0 ), b = rnd( floor( t * 0.55 + g * 0.37 ) + g * 7.0 + 3.0 ); on = max( 0.05, ( b > 0.62 ? step( 0.45, rnd( s ) ) : b > 0.36 ? 0.0 : 1.0 ) * step( 0.2, rnd( ph * 17.0 ) ) ); }
  else on = 1.0;
  on *= uGlow; float big = max( r, d * 0.0011 ), H = big * ( k > 2.5 && k < 3.5 ? 6.5 : k > 4.5 ? 9.0 : 5.6 ); vP = position.xy; vK = vec3( big / H, k, 0.55 + 0.45 * uDark ); vC = h * on * ( uThin > 1.0 ? pow( r / big, uThin ) : mix( 1.0, r / big, uThin ) ); m.xyz *= 1.0 - min( 0.4, r * 1.6 / d ); m.xy += position.xy * H; gl_Position = projectionMatrix * m; if ( on < 0.004 ) gl_Position = vec4( 0.0, 0.0, 2.0, 0.0 ); }`;
const LF = `varying vec2 vP; varying vec3 vC; varying vec3 vK; void main() { vec2 p = vP; float a, core, r = length( p ); if ( r > 1.0 ) discard; float b = max( vC.r, max( vC.g, vC.b ) ); vec3 h = vC / max( b, 0.001 );
  if ( vK.y > 2.5 && vK.y < 3.5 ) { p.y = ( p.y + 0.10 ) * 0.52; float w = 1.0 + 1.6 * smoothstep( - 0.04, 0.16, p.y ); core = smoothstep( vK.x * 1.0, vK.x * 0.45, length( vec2( p.x * w, p.y ) ) ); } else { float e = max( fwidth( r ), vK.x * 0.12 ); core = smoothstep( vK.x + e, vK.x - e, r ); }
  float halo = ( 1.0 - r ) * ( 1.0 - r ); halo *= halo * vK.z; a = core * min( 1.0, 0.35 + b ); gl_FragColor = vec4( vC * halo * 0.62 + ( h * 0.16 + mix( h, vec3( 1.0, 0.94, 0.82 ), 0.66 ) * b * 1.15 ) * core, a );
  #include <colorspace_fragment>
}`;
const OVER = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false };
export function lights({ j, buf, at }, glow, box, thin = 0.45) { const b = j.bulbs; if (!b) return null; const n = b.n, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(buf.slice(at + b.p, at + b.p + n * 12)), 3)); g.setAttribute('hue', new THREE.InstancedBufferAttribute(new Uint8Array(buf.slice(at + b.c, at + b.c + n * 4)), 4, true)); g.setAttribute('rk', new THREE.InstancedBufferAttribute(new Float32Array(buf.slice(at + b.r, at + b.r + n * 8)), 2)); g.instanceCount = n; g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); g.userData.keep = true;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'fairy lights and candles', vertexShader: LV, fragmentShader: LF, uniforms: { uT: T.uT, uDark: T.uDark, uGlow: glow, uThin: { value: thin } }, ...OVER })); m.material.userData.eyeOwn = true; m.renderOrder = 2; return m; }
// (sh: how far across and up from its middle, in metres, then half its size with what sort it is, then half its height with how soft its edge is. 0 a soft shadow, 1 a round glow, 2 snow out of a can, thickest at its right-hand foot, 3 a flat pool of light)
const MV = `attribute vec4 sh, col; varying vec4 vS, vC; varying vec3 vP; uniform float uGlow; void main() { float k = floor( sh.z / 100.0 ), s = floor( sh.w / 100.0 ) / 1000.0; vS = vec4( sh.z - k * 100.0, sh.w - floor( sh.w / 100.0 ) * 100.0, max( s, 0.001 ), k ); vP = vec3( sh.xy, position.y + position.z * 3.1 ); vC = col; if ( k > 0.5 && k < 1.5 || k > 2.5 ) vC *= uGlow; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`;
const MF = `varying vec4 vS, vC; varying vec3 vP; float hash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5 ); } float lump( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hash( i ), hash( i + vec2( 1, 0 ) ), f.x ), mix( hash( i + vec2( 0, 1 ) ), hash( i + vec2( 1, 1 ) ), f.x ), f.y ); }
void main() { vec2 q = max( abs( vP.xy ) - vS.xy, 0.0 ) / vS.z; float l = length( q ), a;
  if ( vS.w < 0.5 ) { a = 1.0 - min( l, 1.0 ); a = a * a * ( 3.0 - 2.0 * a ) * vC.a; gl_FragColor = vec4( vC.rgb * a, a ); }
  else if ( vS.w < 1.5 || vS.w > 2.5 ) { a = 1.0 - min( l, 1.0 ); a *= a * vC.a; gl_FragColor = vec4( vC.rgb * a, 0.0 ); }
  else { vec2 u = vec2( 0.5 - vP.x / vS.x * 0.5, vP.y / vS.y * 0.5 + 0.5 ), z = vec2( vP.x, vP.z ); float n = lump( z * 14.0 ) * 0.5 + lump( z * 41.0 ) * 0.3 + lump( z * 110.0 ) * 0.2, d = pow( u.x, 0.78 ) + pow( u.y, 0.78 ); a = smoothstep( 1.02, 0.30, d + ( n - 0.5 ) * 0.34 ); a = clamp( a * 1.15 - ( 1.0 - a ) * a * 1.6 * hash( floor( z * 420.0 ) ), 0.0, 1.0 ) * vC.a; gl_FragColor = vec4( vC.rgb * a, a ); }
  #include <colorspace_fragment>
}`;
export function marks({ j, buf, at }, glow, box) { const b = j.marks; if (!b) return null; const n = b.n, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf.slice(at + b.p, at + b.p + n * 12)), 3)); g.setAttribute('sh', new THREE.BufferAttribute(new Float32Array(buf.slice(at + b.s, at + b.s + n * 16)), 4)); g.setAttribute('col', new THREE.BufferAttribute(new Float32Array(buf.slice(at + b.c, at + b.c + n * 16)), 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(at + b.i, at + b.i + b.ni * 2)), 1)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); g.userData.keep = true;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'soft shadows and snow', vertexShader: MV, fragmentShader: MF, uniforms: { uGlow: glow }, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, ...OVER })); m.material.userData.eyeOwn = true; m.renderOrder = 1; return m; }
