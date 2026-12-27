// WHAT THE NEIGHBOURS' CARS LOOK LIKE ON THE ROAD (traffic.js drives them). They're the parked ones exactly (levels/seein.js: real glass and a real inside), and it's the very same shapes on the graphics chip: nothing's
// fetched for them but the drivers. HOWEVER MANY THERE ARE IT'S SIX DRAWINGS, and only the ones in front of you are in them: the outsides, the insides, the glass, the plainer ones further off, everybody at the wheel, and one for
// all the soft things (their shadows, their lamps, and the headlights on the road). With none in sight it's nothing at all.
//
// Their wheels go round and steer in the shader: whatever's inside the round of a wheel is turned about its hub. The drivers (tools/things/drivers.mjs) turn their heads, and can shake a fist.
//
//   K[n]                 how big each sort is, where its wheels, its driver's eyes and its lamps are
//   L = new Look(g, o)   g: the game; o: { renderer, camera }. await L.load(). L.show(cars, dt): each picture. L.solo(car): one that's been knocked, in shapes of its own; L.back(car): and put away again
import * as THREE from 'three';
import * as things from '../things.js';
import { early } from '../early.js';
import { unzip } from '../sharper.js';
import { SUN } from '../levels/outsun.js';

export const MOST = 9, K = {
  1: { W: 1.725, L: 3.98, H: 1.455, kg: 1080, front: 1.215, rear: -1.3, track: 0.752, r: 0.305, eye: [-0.3556, 1.215, -0.25], lamps: [[0.6255, 0.72, 1.80], [0.6622, 0.88, -1.86]] },
  2: { W: 1.8, L: 4.5, H: 1.44, kg: 1350, front: 1.42, rear: -1.28, track: 0.779, r: 0.318, eye: [-0.3614, 1.21, -0.11], lamps: [[0.6643, 0.68, 2.08], [0.62, 0.88, -2.16]] },
  3: { W: 1.86, L: 4.34, H: 1.625, kg: 1550, front: 1.3, rear: -1.31, track: 0.8, r: 0.35, eye: [-0.3691, 1.335, -0.17], lamps: [[0.7369, 0.80, 2.02], [0.7514, 0.93, -2.07]] },
  4: { W: 1.63, L: 3.54, H: 1.495, kg: 940, front: 1.165, rear: -1.195, track: 0.708, r: 0.283, eye: [-0.3356, 1.23, -0.142], lamps: [[0.5564, 0.70, 1.66], [0.6667, 0.88, -1.64]] } };
const FILES = '97c36c8fbd';      // (drivers.mjs writes this: the files' own fingerprint)
const NEAR = 29, FAR = 150, CLEAR = 19, CLOSE = 7, BIG = 2.5, QUADS = 11, step01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };      // (NEAR, CLEAR, CLOSE, BIG: seein.js's own)
const _m = new THREE.Matrix4(), _c = new THREE.Color(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _d = new THREE.Vector3(), _s = new THREE.Matrix4();
const kind = Object.values(K).map(k => new THREE.Vector4(k.front, k.rear, k.r, k.track));

// a car's paint, and its wheels turned: about their own hubs, the front two steered as well. (which: a batch's own number for it, or, for one by itself, the one it's told)
const WHERE = '#ifdef USE_BATCHING\n  int tfI = int( getIndirectIndex( gl_DrawID ) );\n#else\n  int tfI = tfOne;\n#endif\n';
function rolling(base, wheels, one = -1) {
  const m = base.clone(), was = base.onBeforeCompile, key = base.customProgramCacheKey.call(base), U = { tfW: { value: wheels }, tfK: { value: kind }, tfOne: { value: Math.max(0, one) } }; m.shadowSide = base.shadowSide; m.name = 'traffic: paint';
  m.onBeforeCompile = function (s, r) { was.call(base, s, r); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform vec4 tfW[ ${MOST} ], tfK[ 4 ]; uniform int tfOne;`)
    .replace('#include <beginnormal_vertex>', WHERE + `  vec4 tfw = tfW[ tfI ]; bool tfOn = false; vec3 tfC = vec3( 0.0 ); mat3 tfR = mat3( 1.0 );
  if ( tfw.w >= 0.0 ) { vec4 k = tfK[ int( tfw.w ) ]; vec3 p = position * tfw.z; float z = p.z > 0.0 ? k.x : k.y; tfOn = abs( p.x ) > k.w - 0.17 && distance( p.yz, vec2( k.z, z ) ) < k.z + 0.006;
    if ( tfOn ) { tfC = vec3( sign( p.x ) * k.w, k.z, z ); float c = cos( tfw.x ), s = sin( tfw.x ); tfR = mat3( 1.0, 0.0, 0.0, 0.0, c, s, 0.0, - s, c ); if ( p.z > 0.0 ) { c = cos( tfw.y ); s = sin( tfw.y ); tfR = mat3( c, 0.0, - s, 0.0, 1.0, 0.0, s, 0.0, c ) * tfR; } } }
  vec3 objectNormal = tfR * vec3( normal );`)
    .replace('#include <begin_vertex>', 'vec3 transformed = tfOn ? ( tfR * ( position * tfw.z - tfC ) + tfC ) / tfw.z : vec3( position );'); };
  m.customProgramCacheKey = () => key + '|traffic'; return m; }

// everybody at the wheel, in the one picture: their clothes and hair dyed, their heads turned, a fist shaken
function seated(map, U) {
  const m = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }); m.name = 'traffic: drivers';
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 bone; attribute vec4 fist; uniform vec4 tfP[ ${MOST} ]; uniform vec3 tfT[ ${MOST} ], tfH[ ${MOST} ]; varying vec3 vDye;`)
    .replace('#include <beginnormal_vertex>', `int tfI = int( getIndirectIndex( gl_DrawID ) ); vec4 tfp = tfP[ tfI ]; float tfa = tfp.x * bone.x, tfb = tfp.y * bone.x; mat3 tfR = mat3( cos( tfa ), 0.0, - sin( tfa ), 0.0, 1.0, 0.0, sin( tfa ), 0.0, cos( tfa ) ) * mat3( 1.0, 0.0, 0.0, 0.0, cos( tfb ), sin( tfb ), 0.0, - sin( tfb ), cos( tfb ) );
  int tfg = int( bone.y * 255.0 / 32.0 + 0.5 ); vDye = tfg == 1 ? tfT[ tfI ] : tfg == 2 ? vec3( 1.5 ) : tfg == 3 ? vec3( 0.16, 0.17, 0.2 ) : tfg == 4 ? tfH[ tfI ] : vec3( 1.0 );
  vec3 objectNormal = tfR * vec3( normal );`)
    .replace('#include <begin_vertex>', `vec3 transformed = position + fist.xyz * ( 2.0 * tfp.z ); transformed += bone.z * tfp.z * vec3( - 0.05, 0.05, 0.10 ) * tfp.w; { const vec3 n = vec3( 0.0, - 0.135, - 0.095 ); transformed = tfR * ( transformed - n ) + n; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDye;').replace('#include <color_fragment>', 'diffuseColor.rgb *= vDye;').replace('#include <aomap_fragment>', 'reflectedLight.directDiffuse *= 0.22; reflectedLight.indirectDiffuse *= 0.92;'); };      // (under a roof)
  m.customProgramCacheKey = () => 'traffic-drivers'; return m; }

// the soft things: a square each. what: 0 a lamp's glow, always facing you; 1 a car's shadow, right under it and thrown long by the sun; 2 what its headlights light up of the road
function softs() {
  const n = MOST * QUADS, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const at = {}; for (const k of ['at', 'box', 'tint']) { const a = at[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  const l = Math.hypot(SUN.x, SUN.z), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { sun: { value: new THREE.Vector2(-SUN.x / SUN.y * 1.24, -SUN.z / SUN.y * 1.24) } },
    vertexShader: `attribute vec4 at, box, tint; uniform vec2 sun; varying vec2 vP; varying vec4 vT; varying vec4 vB; void main() { vT = tint; vec2 q = position.xy; vec4 p;
      if ( at.w < 0.5 ) { vP = q * 2.0 - 1.0; vB = vec4( 0.0 ); p = viewMatrix * vec4( at.xyz, 1.0 ); vec3 to = normalize( - p.xyz ); p.xyz += to * 0.14; p.xy += vP * box.x; }
      else { vec2 lo = - box.zw, hi = box.zw, D = vec2( 0.0 ); if ( at.w < 1.5 ) { D = vec2( sun.x * box.y - sun.y * box.x, sun.x * box.x + sun.y * box.y ); lo += min( D, vec2( 0.0 ) ) - 0.4; hi += max( D, vec2( 0.0 ) ) + 0.4; } else { lo = vec2( - box.z, 0.0 ); hi = vec2( box.z, box.w ); }
        vP = mix( lo, hi, q ); vB = at.w < 1.5 ? vec4( box.zw, D ) : vec4( box.zw, - 1.0, - 99.0 ); p = viewMatrix * vec4( at.x + vP.x * box.y + vP.y * box.x, at.y, at.z - vP.x * box.x + vP.y * box.y, 1.0 ); }
      gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec2 vP; varying vec4 vT; varying vec4 vB; vec4 lit( vec3 c ) { return vec4( linearToOutputTexel( vec4( c + 0.05, 1.0 ) ).rgb - linearToOutputTexel( vec4( vec3( 0.05 ), 1.0 ) ).rgb, 0.0 ); }      // (light on top of a darkish road: the same to look at whether it's added up as light, or, straight to the headset, as finished colours)
      float sh( float k ) { return 1.0 - linearToOutputTexel( vec4( vec3( k ), 1.0 ) ).r; }
      void main() { if ( vB.x == 0.0 ) { float d = dot( vP, vP ); if ( d > 1.0 ) discard; float k = pow( 1.0 - d, 3.0 ), h = smoothstep( 0.16, 0.02, d ); vec3 c = vT.rgb * ( k * 0.42 + h * 1.25 ); gl_FragColor = lit( c ); return; }
        if ( vB.w < - 90.0 ) { float v = vP.y / vB.y, w = 0.55 + vP.y * 0.17, a = vP.x + 0.5, b = vP.x - 0.5; float k = ( exp( - a * a / ( w * w ) * 1.6 ) + exp( - b * b / ( w * w ) * 1.6 ) ) * smoothstep( 0.0, 0.10, v ) * pow( 1.0 - v, 1.6 ); gl_FragColor = lit( vT.rgb * k ); return; }
        vec2 r = vB.xy - vec2( 0.1 ), D = vB.zw; vec2 q = abs( vP ) - r + 0.28; float under = 1.0 - smoothstep( - 0.42, 0.34, length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - 0.28 );
        vec2 e = r - 0.08, i = 1.0 / ( D + vec2( 1e-4 ) ), a = ( vP - e ) * i, b = ( vP + e ) * i, lo = min( a, b ), hi = max( a, b ); float t0 = max( max( lo.x, lo.y ), 0.0 ), t1 = min( min( hi.x, hi.y ), 1.0 ), thrown = smoothstep( 0.0, 0.34, ( t1 - t0 ) * length( D ) );
        float k = ( 1.0 - vT.x * under ) * ( 1.0 - vT.y * thrown ); gl_FragColor = vec4( 0.0, 0.0, 0.0, sh( k ) ); }` });
  m.name = 'traffic: soft'; const o = new THREE.Mesh(g, m); o.name = 'traffic: shadows and lamps'; o.renderOrder = 2; o.frustumCulled = false; o.raycast = () => {}; o.userData.live = true; void l; return { o, g, m, at, n: 0 }; }

const furthest = (a, b) => b.far - a.far, _l = new THREE.Vector3(), SIDES = [-1, 1];
export class Look {
  constructor(g, o) { this.g = g; this.o = o; this.dead = false; this.wheels = Array.from({ length: MOST }, () => new THREE.Vector4(0, 0, 1, -1)); this.pose = Array.from({ length: MOST }, () => new THREE.Vector4()); this.top = Array.from({ length: MOST }, () => new THREE.Color(1, 1, 1)); this.hair = Array.from({ length: MOST }, () => new THREE.Color(1, 1, 1)); this.G = null; this.L = []; this.order = []; this.has = [false, false, false]; this.night = 0; this.sunk = 1; this.count = { near: 0, far: 0 }; this.slot = new Array(MOST).fill(null); }
  get see() { return this.g.room.seein; }
  // the ones further off, the soft things and the drivers: before any of them's wanted, a bit a picture
  async load(rest) {
    const far = []; for (const n of [1, 2, 3, 4]) { const P = things.parts('pc-car-' + n + '-far') || things.parts('pc-car-' + n); if (!P) continue; far.push([n, P[0]]); } if (!far.length) throw new Error('no cars'); await rest();
    const V = far.reduce((a, [, [g]]) => a + g.attributes.position.count, 0), I = far.reduce((a, [, [g]]) => a + g.index.count, 0); this.base = things.painted(far[0][1][1]); this.paint = rolling(this.base, this.wheels); const F = this.F = this.batch(new THREE.BatchedMesh(MOST, V, I, this.paint), 'further off', 0); this.farId = {}; for (const [n, [g]] of far) { this.farId[n] = F.addGeometry(g); await rest(); } for (let i = 0; i < MOST; i++) { F.addInstance(0); F.setVisibleAt(i, false); F.setColorAt(i, _c.setRGB(1, 1, 1)); }
    this.S = softs(); const D = await this.drivers(rest).catch(e => { console.warn('drivers', e); return null; }); if (this.dead) return; const W = new THREE.Group(); W.add(F, this.S.o); if (D) W.add(D);
    await early(W, D ? [D.material.map] : [], () => !this.dead); if (this.dead) return; for (const m of [F, this.S.o, D]) if (m) { m.visible = false; this.g.scene.add(m); } }
  batch(b, name, order) { b.name = 'traffic: ' + name; b.sortObjects = b.perObjectFrustumCulled = b.frustumCulled = false; b.castShadow = false; b.receiveShadow = true; b.renderOrder = order; b.raycast = () => {}; b.userData.live = b.userData.park = true; b.visible = false; b.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return b; }      // (the sphere: three would work one out from the shapes, and some of these have none of their own)
  async drivers(rest) {
    const get = (q) => fetch('./assets/parked/drivers.' + q + '?v=' + FILES).then(r => { if (!r.ok) throw new Error('drivers ' + r.status); return r.blob(); }), [bin, pic] = await Promise.all([get('tex').then(async b => { const buf = await unzip(b), n = new DataView(buf).getUint32(0, true); return { list: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }), get('webp').then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))]); if (this.dead) return null; await rest();
    const t = new THREE.Texture(pic); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; this.tex = t;
    const { list, buf, at } = bin, U = { tfP: { value: this.pose }, tfT: { value: this.top }, tfH: { value: this.hair } }, D = this.D = this.batch(new THREE.BatchedMesh(MOST, list.reduce((a, q) => a + q.n, 0), list.reduce((a, q) => a + q.t * 3, 0), seated(t, U)), 'drivers', 0); this.who = [];
    for (const q of list) { const g = new THREE.BufferGeometry(), put = (k, T, n, off) => g.setAttribute(k, new THREE.BufferAttribute(new T(buf, at + off, q.n * n), n, true)); put('position', Int16Array, 4, q.p); put('normal', Int8Array, 4, q.k); put('uv', Uint16Array, 2, q.u); put('bone', Uint8Array, 4, q.b); put('fist', Int16Array, 4, q.f); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, at + q.i, q.t * 3), 1)); this.who.push({ id: D.addGeometry(g), m: q.m, man: q.man }); await rest(); }
    for (let i = 0; i < MOST; i++) { D.addInstance(this.who[0].id); D.setVisibleAt(i, false); } return D; }
  // the near ones: seein.js's own shapes, drawn again somewhere else. (Its lists of what's where are the same lists, so whatever it's fetched is there for these)
  join() {
    const S = this.see, G = S && S.G; if (!G || !S.built || this.joining) return; this.joining = true; const N = this.N = {}; for (const k of ['out', 'inn', 'glass']) { const from = G[k], b = this.batch(new THREE.BatchedMesh(MOST, 3, 3, k === 'out' ? this.paint : from.material), k, from.renderOrder); b.geometry.dispose(); b.geometry = from.geometry; b._geometryInfo = from._geometryInfo; b._geometryInitialized = true; for (let i = 0; i < MOST; i++) { b.addInstance(0); b.setVisibleAt(i, false); if (k !== 'inn') b.setColorAt(i, _c.setRGB(1, 1, 1)); } b.receiveShadow = k !== 'glass'; N[k] = b; }
    const W = new THREE.Group(); W.add(N.out, N.inn, N.glass); early(W, [], () => !this.dead).then(() => { if (this.dead) return; for (const k in N) this.g.scene.add(N[k]); this.G = N; this.slot.fill(null); }).catch(e => console.warn('traffic', e)); }      // (slot: so the ones already out get their own colours on these too)
  kindOf(n) { const S = this.see, Q = S && S.kinds.get(n); return this.G && Q && Q.ids ? Q.ids : null; }

  // ---------------------------------------------------------------- each picture
  show(cars, day) {
    if (!this.S || this.dead) return; if (!this.G) this.join(); const cam = this.o.camera, e = cam.getWorldPosition(_p); cam.getWorldDirection(_d); const l = Math.hypot(_d.x, _d.z) || 1, fx = _d.x / l, fz = _d.z / l, up = Math.abs(_d.y) > 0.62, G = this.G, F = this.F, D = this.D, S = this.S; let near = 0, far = 0, who = 0, n = 0, had = 0; const O = this.order; O.length = 0; this.night = day.night;
    for (const c of cars) { const i = c.i, dx = c.x - e.x, dz = c.z - e.z, d = Math.hypot(dx, dz), on = d < FAR && (up ? d < 60 : dx * fx + dz * fz > 0.3 * d - 6); c.seen = on; c.far = d; had |= 1 << i; const W = this.wheels[i], ids = on && d < NEAR + (c.fine ? 2 : 0) ? this.kindOf(c.n) : null; c.fine = !!ids; const mine = on && !c.apart;
      W.set(c.spin % 6.2831853, c.st, c.fine && !c.apart ? BIG : 1, c.fine || c.apart ? c.n - 1 : -1); if (!on) { this.hide(i); if (c.apart) c.group.visible = false; continue; }
      _m.makeRotationFromEuler(_e.set(c.tip + c.nose, c.ry, c.lean)).setPosition(c.x, c.y, c.z); if (c.apart) { c.group.visible = true; c.group.matrixWorldNeedsUpdate = true; }
      if (mine && ids) { near++; _s.copy(_m); const q = _s.elements; for (let k = 0; k < 11; k++) if (k !== 3 && k !== 7) q[k] *= BIG; const close = c.close = d < CLOSE + (c.close ? 1.5 : 0); G.out.setMatrixAt(i, _s); G.inn.setMatrixAt(i, _s); this.shape(G.out, i, ids.out); this.shape(G.inn, i, close ? ids.whole : ids.light); if (this.slot[i] !== c) { this.slot[i] = c; G.out.setColorAt(i, _c.fromArray(c.lot.col)); F.setColorAt(i, _c); } G.out.setVisibleAt(i, true); G.inn.setVisibleAt(i, true); F.setVisibleAt(i, false); c.glassM = c.glassM || new THREE.Matrix4(); c.glassM.copy(_s); O.push(c); }
      else if (mine) { far++; if (G) { G.out.setVisibleAt(i, false); G.inn.setVisibleAt(i, false); } if (this.slot[i] !== c) { this.slot[i] = c; F.setColorAt(i, _c.fromArray(c.lot.col)); if (G) G.out.setColorAt(i, _c); } F.setMatrixAt(i, _m); this.shape(F, i, this.farId[c.n] ?? 0); F.setVisibleAt(i, true); } else { this.hide(i, true); }
      // whoever's driving. (Through black glass there's nobody to be seen)
      if (D && c.who && ids && d < NEAR - 3) { who++; const E = c.C.eye; _s.makeTranslation(E[0], E[1] + (c.who.drop || 0), E[2]).premultiply(_m); { const q = _s.elements; for (let k = 0; k < 11; k++) if (k !== 3 && k !== 7) q[k] *= 1.0; } D.setMatrixAt(i, _s); this.shape(D, i, this.who[c.who.m].id); D.setVisibleAt(i, true); this.pose[i].set(c.yaw, c.nod, c.fist, c.shake); this.top[i].copy(c.who.top); this.hair[i].copy(c.who.hair); } else if (D) D.setVisibleAt(i, false);
      n = this.soft(c, d, n, day); }
    for (let i = 0; i < MOST; i++) if (!(had >> i & 1)) { this.hide(i); this.slot[i] = null; }
    // (the glass the furthest first, and as black as seein.js would have it)
    if (G) { O.sort(furthest); for (let j = 0; j < MOST; j++) { const c = O[j]; if (!c) { G.glass.setVisibleAt(j, false); continue; } const dk = step01(CLEAR, NEAR - 1, c.far), k = 1 - dk * dk; G.glass.setMatrixAt(j, c.glassM); this.shape(G.glass, j, this.kindOf(c.n).glass); G.glass.setVisibleAt(j, true); G.glass.setColorAt(j, _c.setRGB(k, k, k)); } G.out.visible = G.inn.visible = G.glass.visible = near > 0; }
    F.visible = far > 0; if (D) D.visible = who > 0; this.count.near = near; this.count.far = far; S.g.instanceCount = n; S.o.visible = n > 0; if (n) for (const k in S.at) { const a = S.at[k]; a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; } }
  shape(b, i, id) { if (b.getGeometryIdAt(i) !== id) { b.setGeometryIdAt(i, id); b._visibilityChanged = true; } }
  hide(i, far = false) { const G = this.G; if (G) { G.out.setVisibleAt(i, false); G.inn.setVisibleAt(i, false); } this.F.setVisibleAt(i, false); if (this.D && !far) this.D.setVisibleAt(i, false); }
  one(n, x, y, z, what, a, b, c, d, r, g, bl, w = 0) { const A = this.S.at; let k = n * 4; const p = A.at.array, q = A.box.array, t = A.tint.array; p[k] = x; q[k] = a; t[k++] = r; p[k] = y; q[k] = b; t[k++] = g; p[k] = z; q[k] = c; t[k++] = bl; p[k] = what; q[k] = d; t[k] = w; return n + 1; }
  spot(c, u, v, h) { const s = Math.sin(c.ry), k = Math.cos(c.ry); return _l.set(c.x + u * k + v * s, c.y + h - v * Math.sin(c.tip + c.nose), c.z - u * s + v * k); }
  soft(c, d, n, day) {
    const s = Math.sin(c.ry), k = Math.cos(c.ry), C = c.C, y = c.y; if (d < 80) n = this.one(n, c.x, y + 0.03, c.z, 1, s, k, C.W / 2, C.L / 2, c.apart ? 0 : 0.72, 0.62 * day.sun, 0);      // (one that's been knocked has the family cars' own shadow under it)
    const [P, Q] = C.lamps, e = this.o.camera ? _p : null, fwd = (e.x - c.x) * s + (e.z - c.z) * k, nt = day.night, on = c.on; if (d > 120 || !on) return n;
    if (nt > 0.15) n = this.one(n, c.x + s * (C.L / 2 - 0.1), y + 0.035, c.z + k * (C.L / 2 - 0.1), 2, s, k, 3.2, 13, 0.17 * nt, 0.15 * nt, 0.115 * nt);
    const blink = c.ind && (c.t % 0.72) < 0.4 ? 1 : 0; for (const g of SIDES) {
      if (fwd > -0.5) { const v = this.spot(c, g * P[0], P[2], P[1]), b = 0.16 + 0.95 * nt, z = 0.12 + 0.12 * nt; if (d < 90) n = this.one(n, v.x, v.y, v.z, 0, z, 0, 0, 0, b, b * 0.93, b * 0.78); if (blink && (c.ind === 2 || c.ind === g)) { const v = this.spot(c, g * (P[0] + 0.10), P[2] - 0.08, P[1] - 0.03); n = this.one(n, v.x, v.y, v.z, 0, 0.15, 0, 0, 0, 1.3, 0.5, 0.03); } }
      if (fwd < 0.5) { const b = Math.max(c.brake, 0.45 * nt); if (b > 0.05) { const v = this.spot(c, g * Q[0], Q[2], Q[1]); n = this.one(n, v.x, v.y, v.z, 0, 0.12 + 0.08 * c.brake + 0.06 * nt, 0, 0, 0, 1.35 * b, 0.05 * b, 0.03 * b); } if (blink && (c.ind === 2 || c.ind === g)) { const v = this.spot(c, g * Q[0], Q[2] - 0.01, Q[1] - 0.1); n = this.one(n, v.x, v.y, v.z, 0, 0.15, 0, 0, 0, 1.3, 0.5, 0.03); } } }
    if (c.rev && fwd < 0.5) { const v = this.spot(c, 0.45, Q[2] - 0.02, Q[1] - 0.12); n = this.one(n, v.x, v.y, v.z, 0, 0.11, 0, 0, 0, 0.8, 0.8, 0.78); } return n; }

  // ---------------------------------------------------------------- one that's been hit: shapes of its own, that can be dented (crash_fx.js)
  solo(c) { if (c.apart) return true; const see = this.see && this.see.pieces('pc-car-' + c.n); if (!see) return false; const m = c.paint = rolling(see.paint, this.wheels, c.i), o = new THREE.InstancedMesh(see.out, m, 1); o.setMatrixAt(0, _m.identity()); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(c.lot.col), 3); o.receiveShadow = true; const add = (q, to) => { q.name = 'knocked car'; q.frustumCulled = false; q.raycast = () => {}; q.userData.live = true; to.add(q); return q; }; add(o, c.out); add(new THREE.Mesh(see.glass, see.pane), c.out).renderOrder = 3; add(new THREE.Mesh(see.inn, see.plain), c.body).receiveShadow = true; this.g.scene.add(c.group); c.apart = true; return true; }
  back(c) { if (!c.apart) return; c.apart = false; const X = this.g.driving && this.g.driving.crash; if (X && X.dents) X.dents.mend(c); c.group.removeFromParent(); for (const o of c.out.children) if (o.isInstancedMesh) o.dispose(); c.out.clear(); for (const o of [...c.body.children]) if (o !== c.out) o.removeFromParent(); if (c.paint) c.paint.dispose(); c.paint = null; }
  // (you're coming at one: that sort's own shapes, a bit a picture, and the shader for one by itself)
  ahead(n) { const S = this.see; if (!S || !this.G) return; if (S.ahead('pc-car-' + n)) return; if (this.warm) return; const w = S.pieces('pc-car-' + n); if (!w) return; this.warm = true; const m = rolling(w.paint, this.wheels, 0), o = new THREE.InstancedMesh(w.out, m, 1); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3), 3); o.receiveShadow = true; const W = new THREE.Group(); W.add(o); early(W, [], () => !this.dead).catch(() => {}).then(() => { o.dispose(); this.spare = m; }); }
  dispose() { if (this.dead) return; this.dead = true; const none = new THREE.BufferGeometry(); if (this.N) for (const b of Object.values(this.N)) { b.removeFromParent(); b.geometry = none; b.dispose(); } for (const b of [this.F, this.D]) if (b) { b.removeFromParent(); b.dispose(); } if (this.D) this.D.material.dispose(); if (this.tex) { this.tex.dispose(); if (this.tex.image && this.tex.image.close) this.tex.image.close(); } if (this.S) { this.S.o.removeFromParent(); this.S.g.dispose(); this.S.m.dispose(); } if (this.paint) this.paint.dispose(); if (this.spare) this.spare.dispose(); }
}
