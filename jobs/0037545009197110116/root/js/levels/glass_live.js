// WHO'S IN THE MIRROR: you (xmas/me.js) and whoever's in the room, moving, in any mirror you're near. mirrors.js has the room in the glass already, as a picture; this draws only the living
// things, turned over across the glass and put straight into your own eyes' view, so each eye sees its own and it's as sharp as the rest of the house. The room isn't drawn again.
//  - each of them is drawn by a twin: the same shape, the same bones (worked out once, where they really are), the same skin and the same light on them as falls on the real one
//    (it's all worked out where they really stand). Only where it lands in the picture is turned over: the last few lines of its shader (TURN)
//  - it's cut to the glass's own shape in the shader, door by door, so nothing shows past an edge; and laid just on the front of the glass, near ones in front of far ones, so
//    whatever stands in front of the mirror (a tap, a frame, a door) still hides it
//  - nothing at all is done, or drawn, unless there's a mirror in sight within five metres
// Got ready (you, and the shaders) a few seconds after you're in, in the quiet: never as you walk up to one.
import * as THREE from 'three';
import { LIST as SB } from './sandybay_mirrors.js';
import { LIST as TW, SC } from './tewkes_mirrors.js';
import { D as PLAN } from './tewkes_plan.js';
import { shaders } from '../early.js'; import { whole } from '../sunview.js';
import { onLeave, picture, favour } from '../pace.js'; import { piecemeal } from '../piecemeal.js'; import { whenFree } from '../handsfull.js';
import { Me } from '../xmas/me.js';

const FAR = 5, MOST = 3, DOORS = 4, BITS = 4, TINT = '0.90, 0.93, 0.92';      // metres; how many besides you; panes in one mirror; pieces of furniture that can be in the way; the glass's own colour (mirrors.js)
const v3 = () => new THREE.Vector3(), _a = v3(), _b = v3(), _c = v3(), _p = v3(), _e = v3(), _m = new THREE.Matrix4(), BALL = new THREE.Sphere(new THREE.Vector3(), 1e3);
// (the old house's rooms, corner to corner, as tewkes_mirrors.js has them: whose reflection could be in which)
const ROOMS = { hall: [(PLAN.front.a1 - 0.01) * SC, 1.23, -2.51, 0], study: [-8.38, -5.37, -7, -3.52], bath: [1.23, 4.95, -2.51, 0], ensuite: [-1.4, 0.33, -11.08, -8.09], spare: [-0.44, 4.95, -6.79, -2.51] };
const MOSTLY = 60000;      // (triangles, for everybody in the glass together: the more there are, and the further off, the lighter each one's copy)
// (the lighter copies: only a shorter list of triangles, over the very same points. Made off to one side)
const WORK = (url) => `const got = import(${JSON.stringify(url)}).then(async (m) => { await m.MeshoptSimplifier.ready; return m.MeshoptSimplifier; }); onmessage = async (e) => { const [P, I, L] = e.data; try { const M = await got; postMessage(L.map(k => M.simplify(I, P, 3, Math.max(3, Math.round(I.length / 3 * k) * 3), 0.05)[0])); } catch (x) { postMessage(null); } };`;
const BARE = (g) => { for (const k in g.attributes) delete g.attributes[k]; g.dispose(); };      // (only what's its own goes: the points are somebody else's)
let NOW = null; onLeave(() => { if (NOW) NOW.dispose(); NOW = null; });

const VERT = `
  { mat4 mgP = projectionMatrix; vec4 q = gl_Position; vec3 m = vec3( ( q.x + mgP[2][0] * q.w ) / mgP[0][0], ( q.y + mgP[2][1] * q.w ) / mgP[1][1], - q.w );      // (where it is, as the eye sees it)
    vec3 n = ( viewMatrix * vec4( mgN, 0.0 ) ).xyz, c = ( viewMatrix * vec4( mgC, 1.0 ) ).xyz, a = ( viewMatrix * vec4( mgA, 0.0 ) ).xyz, u = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
    float d = dot( n, c ); m -= 2.0 * ( dot( n, m ) - d ) * n; float N = dot( n, m ); vMg = vec3( dot( m, a ), dot( m, u ), N ); fMg = vec3( dot( c, a ), dot( c, u ), d ); vMw = transpose( mat3( viewMatrix ) ) * ( m - viewMatrix[ 3 ].xyz ); mgEye = 2.0 * d * n;
    gl_Position = mgP * vec4( m, 1.0 ); gl_Position.z = mgP[2][2] * m.z + mgP[3][2] * ( N / d + 0.04 ); }      // (as deep as the glass is there, and a hair nearer; the nearer it is the more)
`;
// (and three things that go by which way you're looking at them. What's tucked away behind something else (a leg up inside a dress) is pushed along your line of sight: that's the one by way of the glass. So's the way
// a shine's seen. And the fine surface of skin and cloth is worked out from which way it runs across the picture, which is the other way about in a mirror: left as it was, every bump was a dent, and hands and shins came out dark)
const RAY = `vec3 mgRay( vec3 p ) { vec3 n = ( viewMatrix * vec4( mgN, 0.0 ) ).xyz, c = ( viewMatrix * vec4( mgC, 1.0 ) ).xyz, m = normalize( p - 2.0 * dot( n, p - c ) * n ); return m - 2.0 * dot( n, m ) * n; }
`;
const seen = (F) => { const C = THREE.ShaderChunk; return F.replace('#include <normalmap_pars_fragment>', () => C.normalmap_pars_fragment.replace('vec3 N = surf_norm;', 'q0 = - q0; q1 = - q1; vec3 N = surf_norm;')).replace('#include <lights_fragment_begin>', () => C.lights_fragment_begin).replaceAll('normalize( vViewPosition )', 'normalize( vViewPosition + mgEye )'); };
const FRAG = `
  { if ( vMg.z * fMg.z <= fMg.z * fMg.z ) discard; bool mgIn = false;      // (it's got to be behind the glass...)
    for ( int i = 0; i < ${DOORS}; i ++ ) { vec2 g = abs( vMg.xy * ( ( fMg.z - mgO[ i ] ) / vMg.z ) - fMg.xy - mgR[ i ].xy ); if ( g.x < mgR[ i ].z && g.y < mgR[ i ].w ) mgIn = true; } if ( ! mgIn ) discard;      // (...and seen through one of its panes)
    vec3 e = cameraPosition, r = vMw - e; for ( int i = 0; i < mgB; i ++ ) { vec3 p = ( mgLo[ i ].xyz - e ) / r, q = ( mgHi[ i ] - e ) / r, lo = min( p, q ), hi = max( p, q ); float t = max( lo.x, max( lo.y, lo.z ) ); if ( t > 0.0 && t < 0.985 && t < min( hi.x, min( hi.y, hi.z ) ) ) discard; } }      // (...and not behind the bed, or whatever's between: where that is in the glass)
`;

// (his scan was taken with his hands in the shade, a shade browner than his face: in the glass, where you see them side by side, they're brought up to it. How much, from the picture itself: the middle colour of each)
const HANDS = { jimmy: '1.40, 1.41, 1.17' };
const FEET = ['lLegL', 'lLegR'], _q = new THREE.Quaternion();
const count = (g) => Math.min(g.drawRange.count, g.index ? g.index.count : g.attributes.position.count) / 3;

export class GlassLive {
  constructor(g) {
    this.g = g; this.dead = false; this.root = new THREE.Group(); this.root.name = 'in the mirror'; this.root.userData.live = true; this.root.visible = false; this.root.matrixAutoUpdate = false; g.scene.add(this.root);
    this.U = { mgN: { value: v3() }, mgC: { value: v3() }, mgA: { value: v3() }, mgR: { value: Array.from({ length: DOORS }, () => new THREE.Vector4(0, 0, -1, -1)) }, mgO: { value: new THREE.Vector4() }, mgLo: { value: Array.from({ length: BITS }, () => new THREE.Vector4()) }, mgHi: { value: Array.from({ length: BITS }, () => v3()) }, mgB: { value: 0 } };
    this.mats = new Map(); this.twins = new Map(); this.panes = null; this.on = null; this.me = null; this.t = 0; this.lookT = 0; this.who = []; this.spent = 0; this.tris = 0; this.wait = 1.5; NOW = this;
    this.ahead().catch(e => console.warn('mirror', e));
  }

  // GOT READY: where the glass is, then you, dressed and skinned, and what everybody's drawn with
  async ahead() {
    await picture(); this.find(); if (!this.panes.length) return; await picture(); if (this.dead) return;
    const me = new Me(this.g, this.g.me); await me.load(this.g.renderer, picture); if (this.dead) { me.dispose(); return; } me.watch(0.016); me.update(0.016); this.me = me; await picture(); await this.lighter([me, ...this.g.cast]); if (this.dead) return;
    for (const c of this.g.cast) { this.twin(c.rag.mesh); if (this.dead) return; } this.gather(me, me.hold); const W = new THREE.Group(); W.name = 'in the mirror: ahead'; for (const t of this.twins.values()) W.add(t); this.soft(); if (this.dark) W.add(this.dark);
    await shaders(W, () => !this.dead); if (this.dead) return;
    // (and its shape's sent to the chip: its lists first, half a megabyte to a picture (three of them all told, and they went in the one), and then it's drawn for one picture, with no glass for any of it to be seen in)
    for (const t of W.children) if (t.userData.of === me && !await this.sendOff(t)) return;
    for (const t of [...W.children]) { t.visible = false; t.userData.ok = true; this.root.add(t); } if (this.dark) this.dark.visible = true; for (const t of this.root.children.slice()) { if (t.userData.of !== me) continue; t.visible = this.root.visible = this.sending = true; await picture(); await picture(); if (this.dead) return; t.visible = false; } this.sending = false; this.root.visible = false; this.ready = true;
    // (and everybody else's, one at a time in the quiet, or the first look with somebody stood behind you was all of theirs at once)
    for (const t of this.root.children.slice()) { if (t.userData.of === me || !t.isSkinnedMesh) continue; for (let i = 0; this.on && i < 9000; i++) await picture(); if (this.dead) return; const D = t.userData, G = t.geometry, L = [G]; if (D.rag && D.src === D.rag.mesh && D.rag.qlod && D.rag.qlod.glass) L.push(...D.rag.qlod.glass); for (const g of L) { if (this.on || t.userData.src !== D.src) break; t.geometry = g; for (const r of this.U.mgR.value) r.set(0, 0, -1, -1); this.sending = t.visible = this.root.visible = true; await picture(); this.sending = false; if (this.dead) return; if (!this.on) { t.visible = this.root.visible = false; t.geometry = G; } } await picture(); if (this.dead) return; } this.sent = true;
  }

  async lighter(who) {
    let W = null; const L = who.filter(c => c.rag && c.rag.qlod && c.rag.qlod.base.index && !c.rag.qlod.glass); if (!L.length) return;
    try { const u = URL.createObjectURL(new Blob([WORK(import.meta.resolve('meshoptimizer/simplifier'))], { type: 'text/javascript' })); W = this.worker = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 10000);
      for (const c of L) { const q = c.rag.qlod, g = q.base, A = g.attributes.position, n = A.count, P = new Float32Array(n * 3), I = new Uint32Array(g.index.array); if (A.isInterleavedBufferAttribute || A.normalized || A.itemSize !== 3) for (let i = 0; i < n; i++) { P[i * 3] = A.getX(i); P[i * 3 + 1] = A.getY(i); P[i * 3 + 2] = A.getZ(i); } else P.set(A.array.subarray(0, n * 3));
        const ks = c === this.me ? [0.5, 0.3] : [0.33, 0.15], out = await new Promise((ok) => { W.onmessage = (e) => ok(e.data); W.onerror = () => ok(null); W.postMessage([P, I, ks], [P.buffer, I.buffer]); }); if (this.dead) return; if (!out) continue;
        q.glass = out.map(ix => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); for (const k in g.morphAttributes) o.morphAttributes[k] = g.morphAttributes[k]; o.morphTargetsRelative = g.morphTargetsRelative; o.setIndex(new THREE.BufferAttribute(n > 65535 ? ix : new Uint16Array(ix), 1)); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; o.userData.keep = o.userData.shared = true; return o; }); (this.light = this.light || []).push([q, q.glass]); await picture(); if (this.dead) return; }
    } catch (e) { console.warn('mirror: lighter copies', e); } finally { if (W) W.terminate(); this.worker = null; } }

  // (with a suit on there's the suit, and his head and his hands, which are most of him: over 70,000 triangles between them. Lighter copies of those too. Worked out once for each suit)
  async cut(D) {
    this.cutting = D; const id = D.S.id, C = this.cuts = this.cuts || new Map(), geo = (g, ix) => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); for (const k in g.morphAttributes) o.morphAttributes[k] = g.morphAttributes[k]; o.morphTargetsRelative = g.morphTargetsRelative; o.setIndex(new THREE.BufferAttribute(ix, 1)); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; o.userData.keep = o.userData.shared = true; return o; };
    let c = C.get(id); if (!c) { const W = await this.simpler([[D.k.geometry, [0.85, 0.55, 0.3]], [D.head, [0.75, 0.5, 0.25]]]); if (!W || this.dead) return; C.set(id, c = W); } if (this.me.rag.suited !== D) return;
    if (this.worn) { this.worn.forEach(BARE); this.light = (this.light || []).filter(l => l[1] !== this.worn); } D.glass = { k: c[0].map(ix => geo(D.k.geometry, ix)), h: c[1].map(ix => geo(D.head, ix)) }; this.worn = [...D.glass.k, ...D.glass.h]; (this.light = this.light || []).push([{}, this.worn]); this.stale = true; }
  async simpler(L) {
    let W = null; const all = []; try { const u = URL.createObjectURL(new Blob([WORK(import.meta.resolve('meshoptimizer/simplifier'))], { type: 'text/javascript' })); W = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 10000);
      for (const [g, ks] of L) { await picture(); if (this.dead) return null; const A = g.attributes.position, n = A.count, P = new Float32Array(n * 3), I = new Uint32Array(g.index.array); if (A.array instanceof Float32Array && !A.isInterleavedBufferAttribute && A.itemSize === 3) P.set(A.array.subarray(0, n * 3)); else for (let i = 0; i < n; i++) { P[i * 3] = A.getX(i); P[i * 3 + 1] = A.getY(i); P[i * 3 + 2] = A.getZ(i); }
        const out = await new Promise((ok) => { W.onmessage = (e) => ok(e.data); W.onerror = () => ok(null); W.postMessage([P, I, ks], [P.buffer, I.buffer]); }); if (!out || this.dead) return null; all.push(out.map(ix => (n > 65535 ? ix : new Uint16Array(ix)))); await picture(); }
    } catch (e) { console.warn('mirror: a lighter suit', e); return null; } finally { if (W) W.terminate(); } return all; }

  // ---------------- the glass ----------------
  // every pane there is: its middle, how far it goes each way, which way it faces; and whose it is, if it's on a door that moves
  find() {
    const L = this.panes = [], at = (name) => { const k = name.slice(8), old = this.g.room.placeId === 'tewkes', A = (old ? TW : SB).find(o => o.name === k); if (A && old && !A.lo) { const r = ROOMS[k]; return r ? { ...A, lo: v3().set(r[0], 0, r[2]), hi: v3().set(r[1], 2.4, r[3]) } : null; } return A; };
    this.g.scene.traverse(o => { const m = o.material; if (!o.isMesh || !m || Array.isArray(m) || !/^mirror: /.test(m.name)) return; const A = at(m.name); if (!A || !m.onBeforeCompile || m.color.r < 0.5) return; o.updateWorldMatrix(true, false);
      if (o.isBatchedMesh) { const I = o._instanceInfo || [], R = o._geometryInfo || o._drawRanges || []; for (let i = 0; i < I.length; i++) if (I[i].active !== false) { const r = R[I[i].geometryIndex]; if (r) this.quads(L, o, i, o.geometry, r.start ?? r.indexStart ?? 0, r.count ?? r.indexCount ?? 0, A); } }
      else this.quads(L, o, -1, o.geometry, 0, Infinity, A); });
    return L;
  }
  // (a pane: the pieces of one flat face that touch each other)
  quads(L, o, inst, g, from, count, A) {
    const P = g.attributes.position, UV = g.attributes.uv, ix = g.index, n = Math.min(count, (ix ? ix.count : P.count) - from), id = (i) => (ix ? ix.getX(i) : i), M = new THREE.Matrix4(), key = (v) => `${Math.round(v.x * 500)},${Math.round(v.y * 500)},${Math.round(v.z * 500)}`, sets = new Map(), up = new Map(), top = (k) => { while (up.get(k) !== k) k = up.get(k); return k; };
    if (inst >= 0) { o.getMatrixAt(inst, M); M.premultiply(o.matrixWorld); } else M.copy(o.matrixWorld);
    const tri = []; for (let i = from; i < from + n; i += 3) { const a = id(i), b = id(i + 1), c = id(i + 2); if (UV && UV.getX(a) >= 100) continue; const v = [a, b, c].map(j => v3().fromBufferAttribute(P, j).applyMatrix4(M)), N = v3().subVectors(v[1], v[0]).cross(_a.subVectors(v[2], v[0])); if (N.lengthSq() < 1e-12) continue; N.normalize(); if (N.dot(_b.set(A.n.x, A.n.y, A.n.z)) < 0.95) continue; const ks = v.map(key); for (const k of ks) if (!up.has(k)) up.set(k, k); for (const k of ks) up.set(top(k), top(ks[0])); tri.push([v, ks[0]]); }
    const N = v3().set(A.n.x, A.n.y, A.n.z), ax = v3().set(N.z, 0, -N.x); for (const [v, k] of tri) { const t = top(k); let S = sets.get(t); if (!S) sets.set(t, S = { a0: 1e9, a1: -1e9, y0: 1e9, y1: -1e9, d: -1e9 }); for (const p of v) { const a = p.dot(ax); S.a0 = Math.min(S.a0, a); S.a1 = Math.max(S.a1, a); S.y0 = Math.min(S.y0, p.y); S.y1 = Math.max(S.y1, p.y); S.d = Math.max(S.d, p.dot(N)); } }
    for (const S of sets.values()) { const w = S.a1 - S.a0, h = S.y1 - S.y0; if (w < 0.16 || h < 0.16) continue; const c = v3().copy(ax).multiplyScalar((S.a0 + S.a1) / 2).addScaledVector(N, S.d); c.y = (S.y0 + S.y1) / 2; L.push({ A, name: A.name, o, inst, N, ax, hw: w / 2, hh: h / 2, c, home: c.clone().applyMatrix4(M.clone().invert()) }); }
  }
  // (a pane on a door goes with the door)
  place(p) { const o = p.o; if (p.inst >= 0) { o.getMatrixAt(p.inst, _m); _m.premultiply(o.matrixWorld); } else { if (!o.matrixAutoUpdate && !o.parent.matrixAutoUpdate) return; _m.copy(o.matrixWorld); } p.c.copy(p.home).applyMatrix4(_m); }

  // which one you're in front of: the biggest in your eyes. (The one it is already keeps it till another's a good bit better)
  choose(E) {
    let best = null, bs = 0; const c = this.g.camera, wide = this.me.xr ? 1.05 : Math.atan(Math.tan(c.fov * Math.PI / 360) * Math.hypot(1, c.aspect)), F = _e.set(0, 0, -1).applyQuaternion(this.me.look);      // (how far out to the side you can see)
    for (const p of this.panes) { if (p.o.visible === false) continue; const d0 = _a.subVectors(E, p.c).dot(p.N); if (d0 < 0.03 || d0 > FAR) continue; const dd = _a.lengthSq(), R = Math.max(p.hw, p.hh) * 1.42; if (dd > (FAR + R) * (FAR + R)) continue;
      const A = p.A, lo = A.lo, hi = A.hi, e = 1.3; if (lo && (E.x < lo.x - e || E.x > hi.x + e || E.z < lo.z - e || E.z > hi.z + e || E.y < lo.y - 0.3 || E.y > hi.y + 1.5)) continue;
      { const d = Math.sqrt(dd); if (d > R && Math.acos(Math.max(-1, Math.min(1, -_a.dot(F) / d))) - Math.asin(R / d) > wide) continue; } const q = p.hw * p.hh * (d0 + 0.2) / Math.pow(dd + 0.05, 1.5) * (this.on === p.name ? 1.6 : 1); if (q > bs) { bs = q; best = p; } }
    return best; }

  // a suit's gone on (or come off), and there's no mirror about: a moment later, whoever you are in the glass gets changed too, and it's sent to the chip, so it's all done by the time you go and look
  dressed(dt) { const me = this.me, H = this.g.hero, S = H && H.on && H.suit && H.suit.S ? H.suit : null, id = S ? S.id : null; if (me.wearing === id || this.changing) { this.wait = 1.5; return; } if (me.wearing == null && id == null) return; if ((this.wait -= dt) > 0) return; this.changing = true; this.change().catch(() => {}).then(() => { this.changing = false; }); }
  // (and never while you've got hold of somebody, or in the same picture as anything else that's being got ready)
  async change() { const me = this.me; await picture(); if (this.dead) return; me.suit(); await picture(); if (this.dead) return; const D = me.rag.suited, t = D && this.twin(D.k, me); if (!t) return; if (!D.glass) await this.cut(D); if (t.userData.ok || this.dead || me.rag.suited !== D) return; if (!t.userData.asked) this.ok(t); for (let i = 0; i < 600 && !t.userData.ok && !this.dead; i++) await picture(); if (this.dead || this.on || !t.userData.ok || t.userData.src !== D.k) return;
    for (const r of this.U.mgR.value) r.set(0, 0, -1, -1); this.sending = t.visible = this.root.visible = true; await picture(); await picture(); this.sending = false; if (this.dead) return; if (!this.on) { t.visible = false; this.root.visible = false; } }

  // ---------------- the people ----------------
  // what somebody's drawn with, turned over: their own skin (whatever's been done to it), and TURN on the end
  skin(src) {
    if (Array.isArray(src)) { let L = this.mats.get(src); if (!L) this.mats.set(src, L = src.map(m => this.skin(m))); return L; }
    let m = this.mats.get(src); if (m) { if (src.color && m.color) m.color.copy(src.color); m.opacity = src.opacity; if (src.emissive) { m.emissive.copy(src.emissive); m.emissiveIntensity = src.emissiveIntensity; } return m; }
    const ud = src.userData; src.userData = {}; try { m = src.clone(); } finally { src.userData = ud; } m.userData = { eyeOwn: true }; m.name = 'in the mirror: ' + (src.name || src.type); if (src.defines) m.defines = { ...src.defines }; const U = this.U, hands = this.me && this.me.rag.mesh && src === this.me.rag.mesh.material ? HANDS[this.me.id] : null;
    m.onBeforeCompile = (sh, r) => { src.onBeforeCompile(sh, r); Object.assign(sh.uniforms, U); const V = sh.vertexShader, e = V.lastIndexOf('}');
      sh.vertexShader = 'uniform vec3 mgN, mgC, mgA; varying vec3 vMg, vMw; flat varying vec3 fMg, mgEye;\n' + RAY + V.slice(0, e).replaceAll('normalize(mvPosition.xyz)', 'mgRay(mvPosition.xyz)') + VERT + V.slice(e);
      sh.fragmentShader = `uniform vec4 mgR[ ${DOORS} ], mgO, mgLo[ ${BITS} ]; uniform vec3 mgHi[ ${BITS} ]; uniform int mgB; varying vec3 vMg, vMw; flat varying vec3 fMg, mgEye;\n` + seen(sh.fragmentShader).replace(/void\s+main\s*\(\s*\)\s*\{/, (x) => x + FRAG).replace('#include <map_fragment>', (x) => (hands ? x + '\n  diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( ' + hands + ' ), smoothstep( 0.70, 0.77, abs( vBindP.x ) ) );' : x)).replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.rgb *= vec3( ' + TINT + ' );'); };
    m.customProgramCacheKey = () => src.customProgramCacheKey() + '|in the mirror' + (hands ? ' hands' : ''); this.mats.set(src, m); return m; }
  // (how the bones, the shape and the place are shared: they're the very same numbers, not a copy. But turned over, so its front's its back: `determinant` is how three.js asks)
  twin(src, me = null) {
    let t = this.twins.get(src); if (t) return t; const m = this.skin(src.material); t = src.isSkinnedMesh ? new THREE.SkinnedMesh(src.geometry, m) : new THREE.Mesh(src.geometry, m); t.name = 'in the mirror';
    if (src.isSkinnedMesh) { t.bindMode = src.bindMode; t.skeleton = src.skeleton; t.bindMatrix = src.bindMatrix; t.bindMatrixInverse = src.bindMatrixInverse; t.boundingSphere = BALL; } if (src.morphTargetInfluences) { t.morphTargetInfluences = src.morphTargetInfluences; t.morphTargetDictionary = src.morphTargetDictionary; }
    t.matrixAutoUpdate = t.matrixWorldAutoUpdate = false; t.matrixWorld = Object.create(src.matrixWorld, { determinant: { value: () => (src.matrixWorld.determinant() < 0 ? 1 : -1) } }); t.frustumCulled = false; t.castShadow = false; t.receiveShadow = src.receiveShadow; t.renderOrder = src.renderOrder; t.raycast = () => {}; t.visible = false; t.userData = { live: true, src, of: me, ok: false, seen: 0 };
    this.twins.set(src, t); return t; }
  // everything somebody's made of, or holding
  gather(of, top, shift = null) { if (!top) return; top.traverse(o => { if (!o.isMesh || o.isBatchedMesh || o.isInstancedMesh || !o.material || !o.geometry || !o.geometry.attributes.position) return; const t = this.twin(o, of); t.userData.top = top; t.userData.shift = shift; t.userData.rag = of.rag || null; t.userData.seen = this.seen; this.now.push(t); }); }
  now = []; seen = 0;
  // (one that's new: its shader's made first, and it's there a moment later)
  ok(t) { const D = t.userData; if (D.ok || D.asked) return D.ok; D.asked = true; const W = new THREE.Group(); W.add(t); shaders(W, () => !this.dead).then(() => this.dead || D.of !== this.me || (D.top && D.top !== this.me.hold) || this.sendOff(t)).then(() => { if (this.dead) return; this.root.add(t); D.ok = true; }).catch(() => {}); return false; }

  // (what you're wearing's only ever drawn in here (what's in your hand's drawn there too), so its numbers haven't gone: half a megabyte of them to a picture, and till the last of them's there the glass shows what it showed before. Stood at a mirror, it's being waited for: it goes in front)
  async sendOff(t) { await piecemeal(this.g.renderer, this.g.scene, t.geometry, () => !this.dead, () => (this.on ? favour() : whenFree(picture))); return !this.dead; }

  // (anything wrong in here, and the mirrors go back to being just the room: never the game stopped for them)
  update(dt) { if (!this.me || this.sending || this.dead) return; try { this.turn(dt); } catch (e) { console.warn('mirror: off', e); this.dispose(); } }
  turn(dt) {
    const t0 = performance.now(), me = this.me, g = this.g; this.t += dt; me.watch(dt);
    const p = this.ready ? this.choose(me.eye) : null; if (!p) { if (this.on) { this.on = null; this.root.visible = false; for (const t of this.now) t.visible = false; } this.spent = 0; if (this.ready) this.dressed(dt); return; }
    if (this.on !== p.name) { if (!this.on) me.reset(); this.on = p.name; this.lookT = 0; }
    // the glass: its panes, all in the one go
    const U = this.U, N = p.N, C = U.mgC.value; U.mgN.value.copy(N); U.mgA.value.copy(p.ax); let front = -1e9, n = 0; const L = this.panes; for (const q of L) if (q.name === p.name) { this.place(q); q.d = q.c.dot(N); if (Math.abs(q.d - p.c.dot(N)) < 0.12) front = Math.max(front, q.d); }
    C.copy(p.c).addScaledVector(N, front - p.c.dot(N)); for (const q of L) { if (q.name !== p.name || n >= DOORS || front - q.d > 0.12) continue; U.mgR.value[n].set(_a.subVectors(q.c, C).dot(p.ax), _a.y, q.hw, q.hh); U.mgO.value.setComponent(n, front - q.d); n++; } for (; n < DOORS; n++) U.mgR.value[n].set(0, 0, -1, -1);
    // you
    me.update(Math.min(dt, 0.06)); me.drawnAt.copy(me.rag.root).multiplyScalar(me.s); this.away = 2 * _a.subVectors(me.eye, C).dot(N); me.drawnAt.addScaledVector(N, -this.away);      // (how far off you look)
    // who else: whoever's in the room with it, and would show
    if ((this.lookT -= dt) <= 0 || !this.list) { this.lookT = 0.2; this.list = this.others(p, C, N, me.eye); this.stale = true; this.between(p, C, N, me); }
    if (this.stale || this.held !== this.holding() || this.suit !== me.rag.suited) { this.suit = me.rag.suited; this.stale = false; this.held = this.holding(); this.seen++; for (const t of this.now) t.visible = false; this.now.length = 0; this.gather(me, me.hold); this.hands(me); for (const c of this.list) this.person(c); this.tidy(); this.share(); }
    { const D = me.rag.suited; if (D && !D.glass && this.cutting !== D) this.cut(D).catch(() => {}); }
    let tris = 0; for (const t of this.now) { const D = t.userData, s = D.src; { const G = this.shape(D, s); if (t.geometry !== G) t.geometry = G; } t.material = this.skin(s.material); if (!this.ok(t)) continue; let v = true; for (let o = s; o; o = o.parent) { if (!o.visible) { v = false; break; } if (o === D.top) break; } t.visible = v; if (!v) continue;
      if (D.shift) { s.updateWorldMatrix(true, false); const M = D.own || (D.own = new THREE.Matrix4()); if (t.matrixWorld !== M) { M.determinant = () => (s.matrixWorld.determinant() < 0 ? 1 : -1); t.matrixWorld = M; } M.copy(s.matrixWorld); M.elements[12] += D.shift.x; M.elements[13] += D.shift.y; M.elements[14] += D.shift.z; }
      tris += count(t.geometry); }
    if (this.dark) this.shade(me); this.tris = tris; this.root.visible = true; whole();      // (whoever's behind you is in the glass, and the sun's shadow with them: all of it, not only what's in front of you)
    this.spent += (performance.now() - t0 - this.spent) * 0.1; }
  // (the shape they're drawn with: yours as it is while you're close to, a lighter one from further off; everybody else's a step lighter, and lighter still when there's a crowd in there)
  // (and with a suit just gone on, his own clothes till the suit's ready to be drawn in there: under it there's only his head and his hands)
  shape(D, s) { const g = s.geometry, r = D.rag, q = r && r.qlod; if (D.dog) return D.dog; if (r && r.suited && s === r.mesh) { const t = this.twins.get(r.suited.k); if (!t || !t.userData.ok) return r.suited.was || g; } if (r && r.suited && r.suited.glass && D.of === this.me) { const L = r.suited.glass, i = this.mine ?? -1; if (s === r.suited.k) return L.k[i + 1] || g; if (s === r.mesh) return L.h[i + 1] || g; } if (!q || s !== r.mesh || r.suited || !q.glass) return g; return D.pick < 0 ? q.base : q.glass[D.pick] || g; }
  share() { let left = MOSTLY, n = 0; const me = this.me; this.mine = this.away < 1.8 ? (this.list && this.list.length ? 0 : -1) : this.away < 4.5 ? 0 : 1; for (const t of this.now) { const D = t.userData, s = D.src, r = D.rag; if (r && s === r.mesh && !r.suited && r.qlod && r.qlod.glass) { if (D.of === me) { D.pick = this.away < 1.8 ? -1 : this.away < 4.5 ? 0 : 1; left -= count(this.shape(D, s)); } else n++; } else left -= count(this.shape(D, s)); }
    if (n) for (const t of this.now) { const D = t.userData, r = D.rag; if (r && D.of !== me && D.src === r.mesh && r.qlod && r.qlod.glass) D.pick = count(r.qlod.glass[0]) <= left / n ? 0 : 1; } }
  // THE SOFT DARK UNDER THEM (lightfeet.js has it for the real ones, in one draw): the same again for whoever's in the glass, or they'd look laid on top of it. A small one under each shoe, that goes as it's lifted, and a wide faint one. (A touch stronger than the real ones: the floor in there's a picture, with no light of its own to set them off)
  soft() { const S = this.g.scene.getObjectByName('under people'); if (!S || !S.isInstancedMesh) return; const d = this.dark = new THREE.InstancedMesh(S.geometry, this.skin(S.material), (MOST + 1) * 3 + 1); d.name = 'in the mirror: under them'; d.instanceMatrix.setUsage(THREE.DynamicDrawUsage); d.matrixAutoUpdate = d.matrixWorldAutoUpdate = false; d.matrixWorld.determinant = () => -1; d.frustumCulled = false; d.renderOrder = -1; d.raycast = () => {}; d.count = 1; d.setMatrixAt(0, _m.makeScale(0, 0, 0)); d.userData = { live: true, ok: true }; d.boundingSphere = BALL; }
  spot(x, y, z, w, l, dark, fx = 0, fz = 1, cw = 0, cl = 0) { const d = this.dark; _m.set(fz * w, cw, fx * l, x, 0, dark, 0, y, -fx * w, cl, fz * l, z, 0, 0, 0, 1); d.setMatrixAt(d.count++, _m); }
  shade(me) { const d = this.dark, F = this.g.room.floorTop || this.g.room.floorAt; d.count = 0; this.under(me.rag, me.s, me.up, F); for (const c of this.list) { if (c.rag) { this.under(c.rag, 1, 0, F); continue; } const b = c.shade; if (!b || !b.on || !c.root.visible) continue; const w = c.root.matrixWorld.elements, n = Math.hypot(w[8], w[10]) || 1, fx = w[8] / n, fz = w[10] / n, y = F ? F.call(this.g.room, w[12], w[14]) || 0 : 0, up = Math.max(0, w[13] - y), k = 1 - up / 0.8; if (k > 0) this.spot(w[12] + fx * b.z, y + 0.0045, w[14] + fz * b.z, 0.34 * (1 + up), 0.56 * b.long * (1 + up), 0.55 * k * k, fx, fz, 0.1, 0.3); }
    d.visible = d.count > 0; d.instanceMatrix.needsUpdate = true; }
  under(r, s, lift, F) { const k = r.height / 1.7 * s, b = r.parts.pelvis.body.position, bx = b.x * s, bz = b.z * s, fy = F ? F.call(this.g.room, bx, bz) || 0 : 0; for (const n of FEET) { const p = r.parts[n]; if (!p) continue; const o = p.body.position; r.partQuat(n, _q); _a.copy(p.def.b).sub(p.def.center).applyQuaternion(_q).multiplyScalar(s); _b.set(0, 0, 1).applyQuaternion(_q); const up = o.y * s + lift + _a.y - 0.075 * k - fy; if (up > 0.4 || up < -0.3) continue; const h = Math.hypot(_b.x, _b.z), fx = h < 0.05 ? 0 : _b.x / h, fz = h < 0.05 ? 1 : _b.z / h, t = Math.max(0, up), g = 1 + t * 2.4, dark = 0.78 * Math.max(0, 1 - t / 0.4) ** 2; if (dark > 0.02) this.spot(o.x * s + _a.x + fx * 0.055 * k, fy + 0.0045 + 0.0004 * (this.dark.count % 5), o.z * s + _a.z + fz * 0.055 * k, 0.36 * g * k, 0.58 * g * k, dark, fx, fz); }
    const t = Math.max(0, b.y * s + lift - fy); if (t < 1.6 * k) this.spot(bx, fy + 0.003, bz, 1.15 * k, 1.15 * k, 0.5 * Math.min(1, 1.25 - t / (1.6 * k))); }
  holding() { const p = this.g.player, f = p.flatHolder, l = p.flatMode && this.g.loose ? this.g.loose.held : null, id = (h) => (h ? (h.held && h.held.obj ? h.held.obj.id : 0) * 7919 + (h.extra && h.extra.mesh ? h.extra.mesh.id : 0) * 31 : 0); return p.flatMode ? id(f) + (l && l.mesh ? l.mesh.id * 101 : 0) : id(p.hands[0]) + id(p.hands[1]) * 1009; }
  // what's in your hands
  hands(me) { const p = this.g.player; if (p.flatMode) { const f = p.flatHolder, l = this.g.loose && this.g.loose.held; if (f && f.held) this.gather(me, f.held.obj, me.arm.R.moved); else if (l && l.mesh) this.gather(me, l.mesh, me.arm.R.moved); return; }
    for (const h of p.hands) { const A = me.arm[h.handedness === 'left' ? 'L' : 'R']; if (h.held && h.held.obj) this.gather(me, h.held.obj, A.moved); if (h.extra && h.extra.mesh) this.gather(me, h.extra.mesh, A.moved); } }
  // the furniture between them and the glass, turned over as well: there's only a picture of it in there, so what's behind it has to be left out. (Not what they're sat on, or leant over)
  between(p, C, N, me) { const A = p.A, U = this.U, B = this.g.room.blockers || [], y0 = A.lo ? A.lo.y : 0; let n = 0; const L = []; for (const b of B) { const y1 = b.y1 ?? 0.5; if (b.car || y1 < y0 + 0.25 || y1 > y0 + 1.7 || b.gone || (A.lo && (b.x1 < A.lo.x || b.x0 > A.hi.x || b.z1 < A.lo.z || b.z0 > A.hi.z))) continue; const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, hx = (b.x1 - b.x0) / 2, hz = (b.z1 - b.z0) / 2, d = (cx - C.x) * N.x + (cz - C.z) * N.z, r = Math.abs(N.x) * hx + Math.abs(N.z) * hz; if (d - r < -0.12 || hx * hz < 0.02) continue;
      const on = (x, z) => x > b.x0 - 0.12 && x < b.x1 + 0.12 && z > b.z0 - 0.12 && z < b.z1 + 0.12; if (on(me.rag.root.x * me.s, me.rag.root.z * me.s) || this.list.some(c => (c.rag ? on(c.rag.root.x, c.rag.root.z) : on(c.x, c.z)))) continue; L.push([Math.hypot(cx - me.eye.x, cz - me.eye.z), b, y1]); }
    L.sort((a, b) => a[0] - b[0]); for (const [, b, y1] of L.slice(0, BITS)) { const lo = U.mgLo.value[n], hi = U.mgHi.value[n++]; lo.set(b.x0, y0 - 0.5, b.z0, 0); hi.set(b.x1, y1, b.z1); const k = 2 * ((b.x0 - C.x) * N.x + (b.z0 - C.z) * N.z), j = 2 * ((b.x1 - C.x) * N.x + (b.z1 - C.z) * N.z), ax = lo.x - k * N.x, bx = hi.x - j * N.x, az = lo.z - k * N.z, bz = hi.z - j * N.z; lo.x = Math.min(ax, bx); hi.x = Math.max(ax, bx); lo.z = Math.min(az, bz); hi.z = Math.max(az, bz); }
    U.mgB.value = n; this.bits = n; }
  // in the room with it, or in its doorway: not just the other side of the wall
  inside({ lo, hi }, p) { const qx = Math.min(hi.x - 0.2, Math.max(lo.x + 0.2, p.x)), qz = Math.min(hi.z - 0.2, Math.max(lo.z + 0.2, p.z)), out = Math.max(lo.x - p.x, p.x - hi.x, lo.z - p.z, p.z - hi.z); if (out < 0.02) return true; if (out > 0.9) return false;
    const y = lo.y + 1.2, dx = qx - p.x, dz = qz - p.z; for (const c of this.g.room.colliders || []) { const a = c.min, b = c.max; if (!a || a.y > y || b.y < y) continue; let t0 = 0, t1 = 1; if (Math.abs(dx) < 1e-6) { if (p.x < a.x || p.x > b.x) continue; } else { const u = (a.x - p.x) / dx, v = (b.x - p.x) / dx; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (Math.abs(dz) < 1e-6) { if (p.z < a.z || p.z > b.z) continue; } else { const u = (a.z - p.z) / dz, v = (b.z - p.z) / dz; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t0 <= t1) return false; } return true; }
  others(p, C, N, E) {
    const A = p.A, L = [], all = this.g.teddy ? [...this.g.cast, this.g.teddy] : this.g.cast; for (const c of all) { const r = c.rag, pos = r ? r.parts.pelvis.body.position : _e.set(c.x, (c.at.y || 0) + 0.25, c.z); if (!(r ? r.mesh : c.root)) continue; if (A.lo && !this.inside(A, pos)) continue;
      _p.set(pos.x, pos.y, pos.z); const s = _a.subVectors(_p, C).dot(N), e = _b.subVectors(E, C).dot(N); if (s < 0.05) continue; _p.addScaledVector(N, -2 * s); const k = e / (e + s); _c.copy(_p).sub(E).multiplyScalar(k).add(E); const R = (r ? 1.05 : 0.45) * k + 0.08; let in_ = false;
      for (const q of this.panes) if (q.name === p.name && Math.abs(_a.subVectors(_c, q.c).dot(p.ax)) < q.hw + R && Math.abs(_a.y) < q.hh + R) in_ = true; if (in_) L.push([_p.distanceToSquared(E), c]); }
    return L.sort((a, b) => a[0] - b[0]).slice(0, MOST).map(x => x[1]); }
  person(c) { if (!c.rag) { this.gather(c, c.root); const m = c.body && c.body.mesh, K = c.body && c.body.kit, t = m && K && K.far && this.twins.get(m); if (t && !t.userData.dog) { const g = m.geometry, o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); o.setDrawRange(...K.far); o.boundingSphere = g.boundingSphere; o.userData.keep = o.userData.shared = true; t.userData.dog = o; } return; }      // (Teddy: his lighter shape's in the same list as his full one)
    this.gather(c, c.rag.group); if (c.prop && c.prop.parent) this.gather(c, c.prop); if (c.stick && c.stick.mesh && c.stick.mesh.parent) this.gather(c, c.stick.mesh); if (c.heldItem && c.heldItem.isObject3D) this.gather(c, c.heldItem); const h = c.habit && c.habit.prop; if (h && h.isObject3D && h.parent) this.gather(c, h); }
  // (things put down and people gone: their twins go after a while. The shapes and skins are the real one's, so there's nothing to clear away but the odd shader)
  tidy() { if (this.twins.size < 60) return; for (const [s, t] of this.twins) if (this.seen - t.userData.seen > 40) { t.removeFromParent(); this.twins.delete(s); } }

  dispose() { if (this.dead) return; this.dead = true; if (this.worker) this.worker.terminate();
    const off = BARE; for (const [q, L] of this.light || []) { if (q.glass === L) q.glass = null; L.forEach(off); } for (const t of this.twins.values()) if (t.userData.dog) { t.userData.dog.setIndex(null); off(t.userData.dog); }      // (only what's theirs: the points are the real one's)
    this.root.removeFromParent(); this.root.clear(); for (const m of this.mats.values()) if (!Array.isArray(m)) m.dispose(); this.mats.clear(); this.twins.clear(); if (this.me) this.me.dispose(); this.me = null; if (NOW === this) NOW = null; }
}
