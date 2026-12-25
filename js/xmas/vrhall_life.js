// NAN'S HALLWAY AS IT WOULD REALLY LOOK, for the headset (the plain one, vrhall.js, stands in if this one's not here in time).
//
// Every bit of its light was worked out beforehand, the way it's done for a film (tools/hall: the fairy lights, the lamp and the candle, how they bounce off
// the walls and shine on the floor), and it's all in the pictures. So the headset has no light to work out at all: it's ten draws, fewer than the plain one's,
// and there's nothing in it that can hold a picture up however fast you look round.
//   the walls, the floor, the things, the door: a picture each
//   the tree, the garlands, the wreath: sprays of real needles, each bent and lit at its corners by the bulbs round it
//   the baubles: small round mirrors, tinted, with the room in them (shine.webp)
//   the bulbs: little glass ones, each with its glow, twinkling a bit
//
//   begin()                      start fetching it        here()   true once there's enough to stand in
//   new LifeHall({ env, soft })  the same as Hall: scene, door, setDoor(k), update(dt)      sharpen(renderer, pace)  its full pictures, a strip at a time
//   forget()                     the graphics chip was taken away: all of it's fetched again
import * as THREE from 'three';
import { canAstc } from '../famtex.js';
import { sharper, unzip } from '../sharper.js';
import PACKS from '../hallpacks.js'; import { fetch } from '../line.js';      // (each in its turn: the hallway before anything of the house's, so PLAY IN VR's there sooner)

const BASE = './assets/hall/', at = (f) => BASE + f + (PACKS[f] ? '?v=' + PACKS[f] : ''), FORMAT = { 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format }, PICS = ['walls', 'floor', 'things', 'firs'];
const get = async (f, priority = 'auto') => { let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(at(f), { priority }); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } } throw err; };
const open = async (blob) => { const buf = await unzip(blob), n = new DataView(buf).getUint32(0, true); return { list: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }, levels = (F) => F.list.levels.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, l) }));
const setUp = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.userData.keep = true; t.needsUpdate = true; return t; };
let P = null;
export function begin() {
  if (P) return P.up; const small = canAstc(), me = P = { ok: false, hi: {} };
  const pic = async (n) => { if (small) { const F = await open(await get(n + '.lo.tex')), lv = levels(F), t = new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[F.list.block]); me.hi[n] = { lo: lv, block: F.list.block, get: get(n + '.hi.tex', 'low') }; me.hi[n].get.catch(() => {}); return setUp(t); } return setUp(new THREE.Texture(await createImageBitmap(await get(n + '.webp'), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))); };
  const shine = async () => { const b = await get('shine.webp'), one = await createImageBitmap(b), N = one.width; one.close(); const t = new THREE.CubeTexture(await Promise.all([0, 1, 2, 3, 4, 5].map(i => createImageBitmap(b, 0, i * N, N, N, { colorSpaceConversion: 'none' })))); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.userData.keep = true; t.needsUpdate = true; return t; };
  me.up = Promise.all([get('room.bin').then(open), shine(), ...PICS.map(pic)]).then(([F, cube, ...t]) => { me.F = F; me.shine = cube; me.t = Object.fromEntries(PICS.map((n, i) => [n, t[i]])); me.ok = true; return true; }, (e) => { console.warn('hallway', e); return false; }); return me.up;
}
export const here = () => !!(P && P.ok);
export function forget() { const was = !!P; P = null; if (was) begin(); }

const KIND = { f: Float32Array, H: Uint16Array, B: Uint8Array, I: Uint32Array, b: Int8Array }, part = (n) => { const r = P.F.list.parts[n]; if (!r) return null; if (r[2][0] === 'd') return undo(r); return new KIND[r[2]](P.F.buf, P.F.at + r[0], r[1]); };
// (kept as how far each number is from the one before it, which zips to half the size: r: where, how many, what, how many to a corner. Out come threes made up to fours, which is how the chip likes them)
function undo([at, n, k, w]) { const two = k === 'dH', b = new Uint8Array(P.F.buf, P.F.at + at, two ? n * 2 : n), W = w === 3 ? 4 : w, m = n / w, out = two ? new Uint16Array(m * W) : new Uint8Array(m * W); if (W > w && !two) out.fill(255);
  for (let j = 0; j < w; j++) { let v = 0; for (let i = 0, s = j * m, o = j; i < m; i++, s++, o += W) { const z = two ? b[s] | b[s + n] << 8 : b[s]; v += z & 1 ? -(z + 1 >> 1) : z >> 1; out[o] = v; } } return out; }
const BALL = new THREE.Sphere(new THREE.Vector3(0.5, 0.5, 0.5), 1);
// (its corners are kept in sixty-five thousandths of the room, as they came: the matrix it's drawn with makes metres of them)
function shape(n) { const g = new THREE.BufferGeometry(), uv = part(n + '.uv'), c = part(n + '.c'); g.setAttribute('position', new THREE.BufferAttribute(part(n + '.p'), 4, true)); if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); if (c) g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setIndex(new THREE.BufferAttribute(part(n + '.i'), 1)); g.boundingSphere = BALL.clone(); g.boundingBox = new THREE.Box3(new THREE.Vector3(), new THREE.Vector3(1, 1, 1)); return g; }
// (the leaf's edge: near to, as sharp as can be; from further off a needle's thinner than a dot, so how much of the dot it covers is what counts)
const OUT = '#include <colorspace_fragment>\n';

export class LifeHall {
  constructor({ env = null, soft = true } = {}) {
    const S = this.scene = new THREE.Scene(), t = P.t, L = P.F.list, [bx, by, bz, bs] = L.box; S.background = new THREE.Color(0x1a1009); this.t = 0; this.life = true; S.environment = env; S.environmentIntensity = 0.5;
    // (these are only for what's in it that moves: your hands, and the cards)
    S.add(new THREE.HemisphereLight(0xffe2bd, 0x9a6a48, 1.7)); const key = new THREE.DirectionalLight(0xffe6c4, 1.5); key.position.set(0.6, 2.2, 1.6); S.add(key); const rim = new THREE.PointLight(0xffb060, 0.5, 5, 2); rim.position.set(0.5, 1.7, -0.9); S.add(rim);
    const room = new THREE.Matrix4().makeScale(bs, bs, bs).setPosition(bx, by, bz), stand = (o, m) => { o.matrixAutoUpdate = false; o.matrix.copy(m || room); o.matrixWorldNeedsUpdate = true; o.updateMatrixWorld(true); return o; };
    const pic = (map) => new THREE.MeshBasicMaterial({ map, toneMapped: false, fog: false }), things = pic(t.things);
    this.uni = { t: { value: 0 } };
    // ---- the firs, and the small bits (berries, cones, bark, wire): the colour at each corner is the light there, and the last line's the same camera's curve the other pictures were taken with
    const leaf = this.leaf = new THREE.ShaderMaterial({ name: 'hall fir', uniforms: { map: { value: t.firs }, top: { value: L.top } }, vertexColors: true, side: THREE.DoubleSide, toneMapped: false, alphaToCoverage: soft,
      vertexShader: 'uniform float top; varying vec2 vUv; varying vec3 vC;\nvoid main() { vUv = uv; vec3 c = color.rgb; vC = c * ( c * ( c * 0.305306011 + 0.682171111 ) + 0.012522878 ) * top; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vC;\nvoid main() { vec4 q = texture2D( map, vUv ); vec2 z = vUv * vec2( textureSize( map, 0 ) ); float m = max( length( dFdx( z ) ), length( dFdy( z ) ) ), a = ( q.a - 0.5 ) * clamp( 1.2 / m, 1.0, 8.0 ) + 0.5; if ( a < ${soft ? '0.06' : '0.5'} ) discard; vec3 c = pow( q.rgb * vC, vec3( 1.45 ) ); gl_FragColor = vec4( c / ( c + 0.14 ), min( a, 1.0 ) );\n${OUT}}` });
    for (const [n, m] of [['walls', pic(t.walls)], ['floor', pic(t.floor)], ['things', things], ['tree', leaf], ['leaf', leaf]]) { const o = stand(new THREE.Mesh(shape(n), m)); o.name = 'hall ' + n; S.add(o); }
    // ---- the door to the living room, on its hinge, and what's the other side of it
    const door = this.door = new THREE.Group(), [hx, hy, hz] = L.hinge; door.position.set(hx, hy, hz); S.add(door); { const m = new THREE.Matrix4().makeTranslation(-hx, -hy, -hz).multiply(room); for (const [n, k] of [['door', things], ['doorleaf', leaf]]) { const o = new THREE.Mesh(shape(n), k); o.name = 'hall ' + n; o.matrixAutoUpdate = false; o.matrix.copy(m); door.add(o); } }
    { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, '#f2c98a'); r.addColorStop(0.55, '#e0a45c'); r.addColorStop(0.8, '#a8683a'); r.addColorStop(1, '#7a4526'); g.fillStyle = r; g.fillRect(0, 0, 128, 256); let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { const x = R() * 128, y = 20 + R() * 170, q = 5 + R() * 11, h = g.createRadialGradient(x, y, 0, x, y, q), k = ['255,226,160', '255,196,110', '255,150,110', '255,240,205'][i % 4]; h.addColorStop(0, `rgba(${k},0.6)`); h.addColorStop(0.8, `rgba(${k},0.45)`); h.addColorStop(1, `rgba(${k},0)`); g.fillStyle = h; g.fillRect(x - q, y - q, q * 2, q * 2); }
      const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; q.userData.keep = true; const m = this.beyond = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.2), pic(q)); m.position.set(0, 1.08, -3.05); S.add(m); }
    // ---- the bulbs, and the flame of the candle
    const B = part('bulbs'), nb = B.length / 8, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(); { const pts = [[0, -0.0125], [0.0016, -0.0118], [0.0030, -0.0088], [0.0034, -0.0050], [0.0030, -0.0010], [0.0022, 0.0012]].map(([x, y]) => new THREE.Vector2(x, y)), g = new THREE.LatheGeometry(pts, 8), im = new THREE.InstancedMesh(g, null, nb + 1), ph = new Float32Array(nb + 1);
      for (let i = 0; i < nb; i++) { im.setMatrixAt(i, _m.compose(_p.set(B[i * 8], B[i * 8 + 1], B[i * 8 + 2]), _q.set(B[i * 8 + 3], B[i * 8 + 4], B[i * 8 + 5], B[i * 8 + 6]), _s.setScalar(1.45))); ph[i] = (i * 0.618034) % 1; } const f = this.flame = L.flame; im.setMatrixAt(nb, _m.compose(_p.set(f[0], f[1], f[2]), _q.identity(), _s.set(1.25, 2.3, 1.25))); ph[nb] = 2;
      g.setAttribute('phase', new THREE.InstancedBufferAttribute(ph, 1)); im.material = new THREE.ShaderMaterial({ name: 'hall bulbs', uniforms: this.uni, toneMapped: false, vertexShader: 'attribute float phase; uniform float t; varying vec3 vC;\nvoid main() { vec4 p = modelViewMatrix * instanceMatrix * vec4( position, 1.0 ); vec3 n = normalize( ( modelViewMatrix * instanceMatrix * vec4( normal, 0.0 ) ).xyz ); float f = abs( dot( n, normalize( p.xyz ) ) ), k = phase > 1.5 ? 0.95 + 0.05 * sin( t * 9.0 ) : 0.82 + 0.18 * sin( t * ( 0.7 + phase * 1.3 ) + phase * 40.0 ); vC = mix( vec3( 1.0, 0.66, 0.30 ), vec3( 1.0, 0.96, 0.84 ), smoothstep( 0.05, 0.6, f ) ) * ( 0.3 + 0.7 * k ); gl_Position = projectionMatrix * p; }', fragmentShader: `varying vec3 vC;\nvoid main() { gl_FragColor = vec4( vC, 1.0 );\n${OUT}}` }); im.frustumCulled = false; im.name = 'hall bulbs'; S.add(im); }
    // ---- the glow round each (and round the candle and the lamp): flat on to whichever eye's looking. (As far as what's in front of what goes, it's nearer than it is: a wall it's right up against doesn't cut it in half)
    { const n = nb + 2, a = new Float32Array(n * 4), z = new Float32Array(n); for (let i = 0; i < nb; i++) { a.set([B[i * 8], B[i * 8 + 1], B[i * 8 + 2], B[i * 8 + 7] === 2 ? 1.02 + 0.4 * ((i * 0.618034) % 1) : (i * 0.618034) % 1], i * 4); z[i] = [0.036, 0.034, 0.042, 0.05][B[i * 8 + 7]] || 0.036; } a.set([L.flame[0], L.flame[1], L.flame[2], 2], nb * 4); z[nb] = 0.11; a.set([L.lamp[0], L.lamp[1], L.lamp[2], 3], nb * 4 + 4); z[nb + 1] = 0.42;
      const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('spot', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('wide', new THREE.InstancedBufferAttribute(z, 1)); g.instanceCount = n;
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'hall glow', uniforms: this.uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, vertexShader: 'attribute vec4 spot; attribute float wide; uniform float t; varying vec2 vP; varying float vK;\nvoid main() { vP = position.xy; float s = spot.w; vK = s > 2.5 ? 0.16 : s > 1.5 ? 0.55 + 0.06 * sin( t * 9.0 ) + 0.05 * sin( t * 23.0 ) : 0.50 + 0.20 * sin( t * ( 0.7 + s * 1.3 ) + s * 40.0 ); vec4 p = modelViewMatrix * vec4( spot.xyz, 1.0 ); p.xy += position.xy * wide; gl_Position = projectionMatrix * p; p.z += s > 1.0 ? 0.34 : 0.05; vec4 o = projectionMatrix * p; gl_Position.z = o.z / o.w * gl_Position.w; }', fragmentShader: `varying vec2 vP; varying float vK;\nvoid main() { float r = min( 1.0, length( vP ) ), h = 1.0 - r; gl_FragColor = vec4( vK * ( vec3( 1.0, 0.86, 0.60 ) * 1.1 * exp( -r * r * 34.0 ) + vec3( 1.0, 0.56, 0.22 ) * 0.30 * h * h * h ), 1.0 );\n${OUT}}` })); m.frustumCulled = false; m.renderOrder = 2; m.name = 'hall glow'; S.add(m); }
    // ---- the baubles: each one's a flat square turned to the eye with a ball worked out in it dot by dot, so it's perfectly round however near you put your face to it
    { const A = part('balls'), n = A.length / 8, a = new Float32Array(n * 4), k = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a.set([A[i * 8], A[i * 8 + 1], A[i * 8 + 2], A[i * 8 + 3]], i * 4); k.set([A[i * 8 + 4], A[i * 8 + 5], A[i * 8 + 6], A[i * 8 + 7]], i * 4); }
      const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('ball', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('tint', new THREE.InstancedBufferAttribute(k, 4)); g.instanceCount = n;
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'hall baubles', uniforms: { shine: { value: P.shine } }, toneMapped: false, alphaToCoverage: soft,
        vertexShader: 'attribute vec4 ball, tint; varying vec4 vT, vB; varying vec3 vW;\nvoid main() { vT = tint; vB = ball; vec3 d = ball.xyz - cameraPosition; float D = length( d ); d /= D; vec3 r = normalize( cross( d, vec3( 0.0, 1.0, 0.0 ) ) ), u = cross( r, d ); vW = ball.xyz + ( r * position.x + u * position.y ) * ball.w * 1.12; gl_Position = projectionMatrix * viewMatrix * vec4( vW, 1.0 ); }',
        fragmentShader: `uniform samplerCube shine; varying vec4 vT, vB; varying vec3 vW;\nvec3 bits( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.xxy + p.yxx ) * p.zyx ); }
void main() { vec3 V = normalize( vW - cameraPosition ), o = cameraPosition - vB.xyz; float b = dot( o, V ), h = 1.0 - ( dot( o, o ) - b * b ) / ( vB.w * vB.w ), a = h / max( fwidth( h ), 0.0001 ) + 0.5; if ( a < ${soft ? '0.06' : '0.5'} ) discard;
  vec3 S = normalize( o + V * ( - b - sqrt( max( h, 0.0 ) ) * vB.w ) ), N = S; float k = vT.w; if ( k > 1.5 ) N = normalize( N + ( bits( floor( S * 26.0 ) + 7.0 ) - 0.5 ) * 0.9 ); vec3 R = reflect( V, N ); float f = pow( clamp( 1.0 + dot( V, S ), 0.0, 1.0 ), 4.0 );
  vec3 far = textureLod( shine, N, 4.5 ).rgb, e = textureLod( shine, R, k < 0.5 ? 0.0 : k < 1.5 ? 3.4 : 1.5 ).rgb; float hot = smoothstep( 0.55, 1.0, max( e.r, e.g ) ); e *= mix( 0.30, k > 1.5 ? 3.4 : 2.4, hot );
  vec3 c = vT.rgb * ( e * ( k < 0.5 ? 1.0 : 0.9 ) + far * far * 0.5 ) + ( k < 1.5 ? 0.035 + 0.35 * f : 0.015 ) * e; gl_FragColor = vec4( min( c, vec3( 1.0 ) ), min( a, 1.0 ) );\n${OUT}}` })); m.frustumCulled = false; m.name = 'hall baubles'; S.add(m); }
    S.updateMatrixWorld(true);
  }
  // open: 0 shut .. 1 wide open on to the living room
  setDoor(k) { this.door.rotation.y = -k * 1.5; }
  update(dt) { this.t += dt; this.uni.t.value = this.t % 600; }
  // (its full pictures, once they're here: a strip between two pictures of the headset's, nobody sees it happen)
  async sharpen(renderer, { pace = null, fade = 0.25 } = {}) { const me = P; if (!me || !me.ok) return; for (const n of ['things', 'walls', 'floor', 'firs']) { const h = me.hi[n]; if (!h || h.done) continue; h.done = true; try { const F = await open(await h.get); h.get = null; if (P !== me) return; if (pace) await pace(); if (!await sharper(renderer, me.t[n], levels(F), h.lo, { block: h.block, pace, fade, alive: () => P === me })) continue; h.lo = null; } catch (e) { console.warn('hallway', n, e); } } }
}
