// WHAT A SHOT LOOKS LIKE (dream/guns.js): flashes, streaks, puffs, smoke, sparks, stars, marks on walls and the ray gun's rings, all drawn in ONE go:
// one square, copied for each of them, turned to face you (or along its way, or flat on a wall) by the graphics chip. And the empty shells, that
// bounce and tinkle; and the rockets in flight. All of it's made once and used over and over: a shot makes nothing new. No real lights: a flash is a bright picture.
import * as THREE from 'three';
const MOST = 260, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
// the pictures (4 x 2 squares): 0 a muzzle flash, 1 soft round glow, 2 a puff of smoke, 3 a ring, 4 a streak, 5 a star, 6 a mark on a wall, 7 a spark / bit
let ATLAS = null;
function atlas() {
  if (ATLAS) return ATLAS; const N = 128, c = document.createElement('canvas'); c.width = N * 4; c.height = N * 2; const g = c.getContext('2d'), cell = (i, fn) => { g.save(); g.beginPath(); g.rect((i % 4) * N, (i >> 2) * N, N, N); g.clip(); g.translate((i % 4) * N + N / 2, (i >> 2) * N + N / 2); fn(N / 2 - 2); g.restore(); };
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, soft = (r, s) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [a, b] of s) q.addColorStop(a, `rgba(255,255,255,${b})`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  cell(0, (r) => { for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + R() * 0.3, l = r * (0.55 + R() * 0.45), w = r * (0.10 + R() * 0.07); const q = g.createLinearGradient(0, 0, Math.cos(a) * l, Math.sin(a) * l); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.5, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(Math.cos(a + 1.57) * w, Math.sin(a + 1.57) * w); g.quadraticCurveTo(Math.cos(a + 0.12) * l * 0.5, Math.sin(a + 0.12) * l * 0.5, Math.cos(a) * l, Math.sin(a) * l); g.quadraticCurveTo(Math.cos(a - 0.12) * l * 0.5, Math.sin(a - 0.12) * l * 0.5, Math.cos(a - 1.57) * w, Math.sin(a - 1.57) * w); g.fill(); } soft(r * 0.62, [[0, 1], [0.35, 0.85], [1, 0]]); });
  cell(1, (r) => soft(r, [[0, 1], [0.18, 0.72], [0.45, 0.26], [0.75, 0.06], [1, 0]]));
  cell(2, (r) => { for (let i = 0; i < 26; i++) { const a = R() * 7, d = Math.sqrt(R()) * r * 0.5, s = r * (0.24 + R() * 0.24); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); soft(s, [[0, 0.32], [0.55, 0.20], [1, 0]]); g.restore(); } });
  cell(3, (r) => { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = r * 0.26; g.beginPath(); g.arc(0, 0, r * 0.80, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = r * 0.09; g.beginPath(); g.arc(0, 0, r * 0.80, 0, 7); g.stroke(); });
  cell(4, (r) => { const im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = Math.abs(x / (N - 1) * 2 - 1), v = y / (N - 1), e = Math.exp(-u * u * 26) + 0.35 * Math.exp(-u * u * 5), k = Math.min(1, v * 9) * Math.pow(1 - v, 0.55); const a = Math.min(1, e * k) * (u > 0.96 ? 0 : 1); im.data.set([255, 255, 255, a * 255], (y * N + x) * 4); } g.restore(); g.putImageData(im, 0, N); g.save(); });      // (its bright end at the top)
  cell(5, (r) => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, q = (i % 2 ? 0.44 : 0.95) * r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); });
  cell(6, (r) => { soft(r * 0.92, [[0, 0.55], [0.3, 0.42], [0.6, 0.12], [1, 0]]); g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, q = r * (0.24 + R() * 0.12); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.4; for (let i = 0; i < 6; i++) { let a = R() * 7, x = 0, y = 0; g.beginPath(); g.moveTo(0, 0); for (let k = 0; k < 4; k++) { x += Math.cos(a) * r * 0.17; y += Math.sin(a) * r * 0.17; a += (R() - 0.5) * 1.1; g.lineTo(x, y); } g.stroke(); } });
  cell(7, (r) => { soft(r * 0.95, [[0, 1], [0.5, 1], [0.7, 0.5], [1, 0]]); });
  const t = ATLAS = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 2; return t;
}
const VERT = `
  attribute vec4 iPos; attribute vec4 iDir; attribute vec4 iCol; attribute vec4 iHow;      // where + how big | the way it lies + how long | its colour | which picture, how far round, how much it adds light, how it's turned (0 facing you, 1 along its way, 2 flat)
  varying vec2 vUv; varying vec4 vCol; varying float vAdd;
  #include <common>
  #include <fog_pars_vertex>
  void main() {
    vec2 q = position.xy; float c = cos( iHow.y ), s = sin( iHow.y ), cell = floor( iHow.x + 0.5 ); vec4 mvPosition;
    vUv = ( vec2( mod( cell, 4.0 ), floor( cell / 4.0 ) ) + vec2( 0.5 + q.x * 0.98, 0.5 - q.y * 0.98 ) ) * vec2( 0.25, 0.5 ); vCol = iCol; vAdd = iHow.z;
    if ( iHow.w < 0.5 ) { mvPosition = modelViewMatrix * vec4( iPos.xyz, 1.0 ); mvPosition.xy += vec2( q.x * c - q.y * s, q.x * s + q.y * c ) * iPos.w; mvPosition.z += min( iDir.w, - mvPosition.z * 0.5 ); }
    else if ( iHow.w < 1.5 ) { vec4 a = modelViewMatrix * vec4( iPos.xyz, 1.0 ), b = modelViewMatrix * vec4( iPos.xyz + iDir.xyz * iDir.w, 1.0 ); vec3 d = b.xyz - a.xyz, m = mix( a.xyz, b.xyz, 0.5 ); vec3 side = cross( d, m ); float l = length( side ); side = l > 1e-6 ? side / l : vec3( 1.0, 0.0, 0.0 ); float w = max( iPos.w, - m.z * 0.0011 ); mvPosition = vec4( mix( a.xyz, b.xyz, q.y + 0.5 ) + side * q.x * w, 1.0 ); }
    else { vec3 n = normalize( iDir.xyz ), t = normalize( abs( n.y ) > 0.9 ? cross( n, vec3( 1.0, 0.0, 0.0 ) ) : cross( n, vec3( 0.0, 1.0, 0.0 ) ) ), u = cross( n, t ); vec2 p = vec2( q.x * c - q.y * s, q.x * s + q.y * c ) * iPos.w; mvPosition = modelViewMatrix * vec4( iPos.xyz + t * p.x + u * p.y, 1.0 ); }
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
const FRAG = `
  uniform sampler2D map; varying vec2 vUv; varying vec4 vCol; varying float vAdd;
  #include <common>
  #include <fog_pars_fragment>
  void main() {
    float a = texture2D( map, vUv ).a * vCol.a; if ( a < 0.004 ) discard; gl_FragColor = vec4( vCol.rgb, 1.0 );
    #include <fog_fragment>
    #include <colorspace_fragment>
    gl_FragColor = vec4( gl_FragColor.rgb * a, a * ( 1.0 - vAdd ) );
  }`;

export class Fx {
  // scene; ground(x, z): how high the ground is there; near(p): how far off you are
  constructor(scene, { ground, sound = null } = {}) {
    this.ground = ground; this.sound = sound; this.n = 0; this.t = 0; this.shake = 0; const g = this.geo = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.A = {}; for (const k of ['iPos', 'iDir', 'iCol', 'iHow']) { const a = this.A[k] = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0;
    this.mat = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), map: { value: atlas() } }, fog: true, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const m = this.mesh = new THREE.Mesh(g, this.mat); m.name = 'dream fx'; m.frustumCulled = false; m.renderOrder = 6; m.visible = false; m.userData.live = true; scene.add(m);
    // (every bit of it: where it is and is going, how big and how quickly it grows, how long it's got, its colour, and what it's a picture of)
    this.P = Array.from({ length: MOST }, () => ({ on: false, p: V(), v: V(), d: V(0, 1, 0), s: 0, grow: 0, len: 0, rot: 0, spin: 0, r: 1, g: 1, b: 1, a: 1, r2: 1, g2: 1, b2: 1, t: 0, life: 1, cell: 0, add: 0, how: 0, drag: 0, fall: 0, fade: 0, still: false, pop: 0, pull: 0, keep: false })); this.at = 0; this.carry = V();      // (carry: how fast what's making the flash is going itself: a car)
    // the shells: brass ones and red ones
    const prof = [[0, 0], [0.0052, 0], [0.0052, 0.0014], [0.0043, 0.002], [0.0049, 0.003], [0.0048, 0.0150], [0.0040, 0.0160], [0.0036, 0.0160]].map(([x, y]) => new THREE.Vector2(x, y - 0.008)); this.shellGeo = new THREE.LatheGeometry(prof, 9); this.shellMat = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, emissive: 0x2a1a04 });
    this.S = Array.from({ length: 48 }, () => ({ on: false, p: V(), v: V(), q: new THREE.Quaternion(), ax: V(1, 0, 0), w: 0, t: 0, k: 1, hits: 0 })); this.sAt = 0; const I = this.shells = new THREE.InstancedMesh(this.shellGeo, this.shellMat, this.S.length); I.name = 'dream shells'; I.count = 0; I.frustumCulled = false; I.visible = false; I.userData.live = true; I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < this.S.length; i++) I.setColorAt(i, _c.set(0xffffff)); scene.add(I);
  }
  // one bit of something (reuses the oldest if there are none left). Whoever asks fills it in
  one(cell, p, s, life) { let q = null; for (let i = 0; i < 12; i++) { q = this.P[this.at = (this.at + 1) % MOST]; if (!q.on) break; } while (q.keep) q = this.P[this.at = (this.at + 1) % MOST]; q.on = true; q.p.copy(p); q.v.set(0, 0, 0); q.d.set(0, 1, 0); q.s = s; q.grow = 0; q.len = 0; q.rot = Math.random() * 6.28; q.spin = 0; q.r = q.g = q.b = q.a = 1; q.r2 = null; q.t = 0; q.life = life; q.cell = cell; q.add = 0; q.how = 0; q.drag = 0; q.fall = 0; q.fade = 0; q.pop = 0; q.pull = 0; q.still = false; return q; }
  // one that stays till it's let go of (free): the glow round a gun that's lying about, the dot where you're pointing
  hold(cell, p, s) { const q = this.one(cell, p, s, Infinity); q.keep = q.still = true; return q; }
  free(q) { if (q) q.on = q.keep = false; return null; }
  col(q, r, g, b, a = 1) { q.r = r * r; q.g = g * g; q.b = b * b; q.a = a; return q; }      // (as you'd see them: squared is near enough what the graphics chip wants)
  to(q, r, g, b) { q.r2 = r * r; q.g2 = g * g; q.b2 = b * b; return q; }

  // ---------------------------------------------------------------- what everybody can ask for
  // (a glow, a ragged orange star, a smaller hotter one in the middle of it)
  flash(p, dir, size = 0.16, r = 1, g = 0.58, b = 0.10) { const c = this.one(1, p, size * 1.9, 0.075); this.col(c, r, g * 0.9, b, 0.8); c.add = 0.9; _v.copy(p).addScaledVector(dir, size * 0.25); const k = this.one(0, _v, size * rnd(1.35, 1.05), 0.055); this.col(k, r, g, b, 1); k.add = 0.45; k.pull = 0.01; const s = this.one(0, _v, size * 0.72, 0.055); this.col(s, r * 0.4 + 0.6, g * 0.4 + 0.58, b * 0.5 + 0.38, 1); s.add = 0.6; s.pull = 0.02; k.v.copy(this.carry); c.v.copy(this.carry); s.v.copy(this.carry); }
  streak(from, to, { w = 0.02, r = 1, g = 0.86, b = 0.5, a = 0.9, speed = 260 } = {}) { const L = _v.subVectors(to, from).length(); if (L < 0.8) return; const k = this.one(4, from, w, Math.max(0.035, L / speed)); _v.divideScalar(L); k.how = 1; k.d.copy(_v); k.len = Math.min(L * 0.55, 7); k.v.copy(_v).multiplyScalar(Math.max(0, L - k.len) / k.life); this.col(k, r, g, b, a); k.add = 1; k.still = true; }
  puff(p, size = 0.2, r = 0.72, g = 0.70, b = 0.66, n = 2) { for (let i = 0; i < n; i++) { const k = this.one(2, p, size * rnd(0.9, 0.5), rnd(0.7, 0.42)); k.v.set(rnd(1, -1), rnd(1.2, 0.2), rnd(1, -1)).multiplyScalar(size * 1.4); k.grow = size * 2.2; k.drag = 3; this.col(k, r, g, b, 0.62); k.spin = rnd(1, -1); } }
  smoke(p, size = 0.6, dark = 0.5, life = 1.6) { const k = this.one(2, p, size * rnd(1, 0.7), life * rnd(1.2, 0.8)); k.v.set(rnd(0.3, -0.3), rnd(0.9, 0.5), rnd(0.3, -0.3)); k.grow = size * 0.9; k.drag = 0.8; this.col(k, dark, dark, dark * 1.02, 0.5); k.spin = rnd(0.6, -0.6); return k; }
  sparks(p, n = null, many = 4, r = 1, g = 0.8, b = 0.4) { for (let i = 0; i < many; i++) { const k = this.one(4, p, 0.010, rnd(0.30, 0.14)); k.how = 1; k.v.set(rnd(1, -1), rnd(1, -0.3), rnd(1, -1)).multiplyScalar(2.6); if (n) k.v.addScaledVector(n, 2.4); k.d.copy(k.v).normalize(); k.len = 0.09; k.fall = 7; this.col(k, r, g, b, 1); k.add = 1; } }
  bits(p, n, many = 3, r = 0.35, g = 0.3, b = 0.24) { for (let i = 0; i < many; i++) { const k = this.one(7, p, rnd(0.026, 0.012), rnd(0.55, 0.3)); k.v.set(rnd(1, -1), rnd(1.2, 0.2), rnd(1, -1)).multiplyScalar(1.5); if (n) k.v.addScaledVector(n, 1.4); k.fall = 8; this.col(k, r, g, b, 1); } }
  mark(p, n, size = 0.09, r = 0.06, g = 0.055, b = 0.05, a = 0.8, life = 14) { const k = this.one(6, p, size * rnd(1.15, 0.85), life); k.how = 2; k.d.copy(n); k.p.addScaledVector(n, 0.004); k.fade = 0.8; this.col(k, r, g, b, a); k.still = true; }
  ring(p, n, size = 1.2, life = 0.45, r = 0.4, g = 1, b = 0.85, a = 0.9, facing = false) { const k = this.one(3, p, 0.05, life); if (!facing) { k.how = 2; k.d.copy(n); k.p.addScaledVector(n, 0.02); } k.grow = size / life; k.pop = 1; this.col(k, r, g, b, a); k.add = 0.8; return k; }
  stars(p, many = 6, size = 0.10) { for (let i = 0; i < many; i++) { const a = i / many * 6.28 + rnd(0.5), k = this.one(5, p, size * rnd(1.1, 0.7), rnd(0.8, 0.5)); k.v.set(Math.cos(a) * 1.7, rnd(2.6, 1.3), Math.sin(a) * 1.7); k.fall = 5; k.spin = rnd(6, -6); const c = STARS[i % 4]; this.col(k, c[0], c[1], c[2], 1); } }
  // a cartoon bang: a flash, a fireball that rolls up and turns to smoke, dirt thrown up and dust along the ground, a column of smoke that hangs there a few seconds, a ring and a scorch mark.
  // Only to be seen, heard and felt (felt: guns.js): whoever asks does the throwing about (cops.blast). n: which way what it hit faces
  boom(p, r = 6, quiet = false, n = null) { const s = r / 6, g = this.ground ? this.ground(p.x, p.z) : 0, low = p.y - g < 2.5; let k = this.one(1, p, 15 * s, 0.20); this.col(k, 1, 0.88, 0.62, 1); k.add = 1; k.pull = 1.5; for (let i = 0; i < 2; i++) { k = this.one(0, p, (i ? 5.5 : 9) * s, i ? 0.17 : 0.13); this.col(k, 1, i ? 0.97 : 0.80, i ? 0.80 : 0.35, 1); k.add = 0.7; k.pull = 1.2; }
    // (the smoke first, so the fire's in front of it)
    for (let i = 0; i < 10; i++) { _p.copy(p); _p.y += i * 0.5 * s; k = this.smoke(_p, rnd(3.7, 2.6) * s, rnd(0.42, 0.24), 3.0); k.life = rnd(3.4, 2.7); k.v.set(rnd(0.7, -0.7) * s, (1.5 + i * 0.42) * s, rnd(0.7, -0.7) * s); k.drag = 0.65; k.grow = 1.5 * s; k.a = 0.66; k.t = -0.10 - 0.045 * i; k.spin = rnd(0.5, -0.5); }
    for (let i = 0; i < 13; i++) { k = this.one(2, p, rnd(4.4, 2.6) * s, rnd(1.0, 0.55)); k.v.set(rnd(1, -1), rnd(1.4, 0.1), rnd(1, -1)).normalize().multiplyScalar(rnd(15, 7) * s); k.v.y += 3 * s; k.drag = 5; k.grow = 5.5 * s; this.col(k, 1, i % 4 ? rnd(0.62, 0.36) : 0.86, i % 4 ? 0.07 : 0.34, 1); this.to(k, 0.34, 0.20, 0.15); k.add = 0.32; k.pull = 0.6; k.spin = rnd(2, -2); }
    if (low) for (let i = 0; i < 8; i++) { const a = (i + rnd(0.7)) / 8 * 6.283; _p.set(p.x + Math.cos(a) * 0.5 * s, g + 0.35 * s, p.z + Math.sin(a) * 0.5 * s); k = this.one(2, _p, rnd(1.7, 1.1) * s, rnd(1.5, 1.0)); k.v.set(Math.cos(a) * 8.5 * s, 0.7 * s, Math.sin(a) * 8.5 * s); k.drag = 3.2; k.grow = 1.7 * s; this.col(k, 0.62, 0.53, 0.42, 0.55); k.spin = rnd(1, -1); }
    for (let i = 0; i < 24; i++) { const hot = i % 3 === 0; k = this.one(hot ? 4 : 7, p, hot ? 0.09 * s : rnd(0.30, 0.10) * s, rnd(1.35, 0.75)); k.v.set(rnd(1, -1), hot ? rnd(1.3, 0.2) : rnd(1.9, 0.8), rnd(1, -1)).multiplyScalar((hot ? 11 : 7) * s); k.fall = 13; if (hot) { k.how = 1; k.d.copy(k.v).normalize(); k.len = 0.8 * s; this.col(k, 1, 0.74, 0.3, 1); k.add = 1; } else { const c = rnd(1, 0.6); this.col(k, 0.40 * c, 0.29 * c, 0.19 * c, 1); } }
    if (low) { _p.set(p.x, g + 0.05, p.z); k = this.ring(_p, UP, 13 * s, 0.40, 1, 0.88, 0.68, 0.6); k.add = 0.5; this.mark(_p, UP, 4.4 * s, 0.10, 0.09, 0.08, 0.8, 22); } if (n && n.y < 0.6) this.mark(_q.copy(p).addScaledVector(n, -0.10), n, 2.6 * s, 0.10, 0.09, 0.08, 0.75, 22);
    this.shake = Math.max(this.shake, 1.4 * s); (this.boomAt || (this.boomAt = V())).copy(p); if (this.felt && !quiet) this.felt(p, s); if (this.sound && !quiet) this.sound('boom', p, 1); }
  // the ray gun's: it wobbles its way there, rings running along it, and lands in a bigger one
  ray(from, to, dist) { _v.subVectors(to, from); const L = _v.length() || 1; _v.divideScalar(L); _u.crossVectors(_v, UP); if (_u.lengthSq() < 0.01) _u.set(1, 0, 0); _u.normalize(); _w.crossVectors(_u, _v); const n = Math.min(26, Math.max(6, Math.round(L * 1.6))), ph = Math.random() * 6; let k; _p.copy(from);
    for (let i = 1; i <= n; i++) { const t = i / n, A = Math.min(0.13, L * 0.03) * Math.sin(t * Math.PI), a = ph + t * L * 2.3; _q.copy(from).addScaledVector(_v, L * t).addScaledVector(_u, Math.cos(a) * A).addScaledVector(_w, Math.sin(a) * A); k = this.one(4, _p, 0.12, 0.26 + t * 0.10); k.how = 1; k.d.subVectors(_q, _p); const l = k.d.length() || 1; k.d.divideScalar(l); { const back = i > 1 ? l * 0.3 : 0; k.len = l * 1.3 + back; k.p.addScaledVector(k.d, -back); } this.col(k, i % 2 ? 0.25 : 1, i % 2 ? 1 : 0.45, i % 2 ? 0.8 : 0.95, 0.85); k.add = 1; _p.copy(_q); }
    for (let i = 0; i < 7; i++) { const t = (i + 0.3) / 7; _q.copy(from).addScaledVector(_v, L * t); k = this.ring(_q, _v, 0.42 + 0.5 * t, 0.42, i % 2 ? 1 : 0.35, i % 2 ? 0.5 : 1, i % 2 ? 0.95 : 0.85, 0.9); k.t = -0.028 * i; k.v.copy(_v).multiplyScalar(3); } }
  boing(p, n) { const f = n && n.lengthSq() ? n : UP; for (let i = 0; i < 4; i++) { const k = this.ring(p, f, 2.4 + i * 0.9, 0.5, i % 2 ? 1 : 0.35, i % 2 ? 0.45 : 1, i % 2 ? 0.95 : 0.8, 0.95); k.t = -0.07 * i; } const q = this.ring(p, f, 3.0, 0.4, 0.7, 1, 0.95, 0.7, true); q.add = 1; const g = this.one(1, p, 2.2, 0.25); this.col(g, 0.4, 1, 0.85, 0.8); g.add = 1; this.stars(p, 5, 0.12); }

  // an empty case out of the side: kind 0 brass, 1 a red one with a brass end (bigger)
  shell(p, right, up, vel, big = 1, colour = 0xe8b356) { const i = this.sAt = (this.sAt + 1) % this.S.length, s = this.S[i]; s.on = true; s.p.copy(p); s.v.copy(right).multiplyScalar(rnd(2.3, 1.6)).addScaledVector(up, rnd(2.0, 1.2)); if (vel) s.v.add(vel); s.v.x += rnd(0.3, -0.3); s.v.z += rnd(0.3, -0.3); s.ax.set(rnd(1, -1), rnd(1, -1), rnd(1, -1)).normalize(); s.w = rnd(26, 12); s.q.setFromAxisAngle(s.ax, rnd(6)); s.t = 0; s.k = big; s.hits = 0; this.shells.setColorAt(i, _c.set(colour)); this.shells.instanceColor.needsUpdate = true; }

  update(dt) {
    this.t += dt; const { iPos, iDir, iCol, iHow } = this.A, a = iPos.array, d = iDir.array, c = iCol.array, h = iHow.array; let n = 0; this.shake = Math.max(0, this.shake - dt * 3);
    for (const q of this.P) { if (!q.on) continue; q.t += dt; if (q.t < 0) continue; if (q.t >= q.life) { q.on = false; continue; } const u = q.t / q.life;
      if (dt > 0 && !(q.still && q.v.lengthSq() === 0)) { if (q.fall) q.v.y -= q.fall * dt; if (q.drag) q.v.multiplyScalar(Math.exp(-q.drag * dt)); q.p.addScaledVector(q.v, dt); if (q.fall && q.how === 1) q.d.copy(q.v).normalize(); } q.s += q.grow * dt * (q.pop ? 1 : 1 - u * 0.6); q.rot += q.spin * dt;
      const o = n * 4, al = q.a * (q.fade ? 1 - Math.max(0, (u - q.fade) / (1 - q.fade)) : q.still ? 1 : 1 - u * u), m = q.r2 === null ? 0 : Math.min(1, u * 1.5); a[o] = q.p.x; a[o + 1] = q.p.y; a[o + 2] = q.p.z; a[o + 3] = q.s; d[o] = q.d.x; d[o + 1] = q.d.y; d[o + 2] = q.d.z; d[o + 3] = q.how === 0 ? q.pull : q.len;
      c[o] = m ? q.r + (q.r2 - q.r) * m : q.r; c[o + 1] = m ? q.g + (q.g2 - q.g) * m : q.g; c[o + 2] = m ? q.b + (q.b2 - q.b) * m : q.b; c[o + 3] = al; h[o] = q.cell; h[o + 1] = q.rot; h[o + 2] = m ? q.add * (1 - m) : q.add; h[o + 3] = q.how; n++; }
    this.geo.instanceCount = n; this.mesh.visible = n > 0; if (n) for (const k in this.A) { const A = this.A[k]; A.clearUpdateRanges(); A.addUpdateRange(0, n * 4); A.needsUpdate = true; } this.n = n;
    let m = 0, top = 0; for (let i = 0; i < this.S.length; i++) { const s = this.S[i]; if (!s.on) { _m.makeScale(0, 0, 0); this.shells.setMatrixAt(i, _m); continue; } top = i + 1; m++; s.t += dt; if (s.t > 7) { s.on = false; continue; }
      if (s.w > 0 || s.v.lengthSq() > 0.001) { s.v.y -= 9.8 * dt; s.p.addScaledVector(s.v, dt); const g = (this.ground ? this.ground(s.p.x, s.p.z) : 0) + 0.006 * s.k; if (s.p.y < g && s.v.y < 0) { s.p.y = g; s.hits++; const hard = -s.v.y; if (hard > 0.7 && s.hits < 4) { s.v.y = hard * rnd(0.45, 0.3); s.v.x *= 0.6; s.v.z *= 0.6; s.w *= 0.7; if (this.sound && s.hits === 1 && Math.random() < 0.6) this.sound('tinkle', s.p, 0.5); } else { s.v.set(0, 0, 0); s.w = 0; s.ax.set(rnd(1, -1), 0, rnd(1, -1)).normalize(); s.q.setFromUnitVectors(UP, s.ax); } }
        if (s.w > 0) { _r.setFromAxisAngle(s.ax, s.w * dt); s.q.premultiply(_r); } }
      const k = s.k * Math.min(1, (7 - s.t) * 2); _m.compose(s.p, s.q, _s.set(k, k, k)); this.shells.setMatrixAt(i, _m); }
    this.shells.count = top; this.shells.visible = m > 0; if (top) this.shells.instanceMatrix.needsUpdate = true;
  }
  clear() { for (const q of this.P) q.on = q.keep = false; for (const s of this.S) s.on = false; this.geo.instanceCount = 0; this.mesh.visible = false; this.shells.count = 0; this.shells.visible = false; this.shake = 0; }
  dispose() { this.clear(); this.mesh.removeFromParent(); this.shells.removeFromParent(); this.geo.dispose(); this.mat.dispose(); this.shellGeo.dispose(); this.shellMat.dispose(); this.shells.dispose(); if (ATLAS) { ATLAS.dispose(); ATLAS = null; } }
}
const STARS = [[1, 0.85, 0.2], [1, 0.5, 0.25], [0.4, 0.95, 1], [1, 1, 0.9]], UP = V(0, 1, 0), _v = V(), _u = V(), _w = V(), _p = V(), _q = V(), _s = V(), _m = new THREE.Matrix4(), _r = new THREE.Quaternion(), _c = new THREE.Color();
