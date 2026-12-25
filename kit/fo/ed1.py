import re,sys
bad=0; W=[]
def ed(p,R):
    global bad
    s=open(p).read()
    for r in R:
        a,b=r[0],r[1]; n=r[2] if len(r)>2 else 1
        if s.count(a)!=n: print(p,s.count(a),a[:110]); bad+=1; continue
        s=s.replace(a,b)
    W.append((p,s))
H='js/xmas/hero/'
ed(H+'foe_mesh.js',[
 ("//   B.show(lists)                  once a picture","//   B.link(i, j)                   what slot i hangs off is slot j (-1: nothing). With `soft` on its shape's corners, that much of each goes with j, so an elbow bends without a gap\n//   o.flesh                        somebody, not something: a plain dark red end to a cut, and nothing in it glows\n//   B.show(lists)                  once a picture"),
 ("ivec2( j % ${ROW}, j / ${ROW} ), 0 ); }\n`;","ivec2( j % ${ROW}, j / ${ROW} ), 0 ); }\n${'#'}ifdef FOE_SOFT\nattribute vec4 soft;\n${'#'}endif\n`;\n// (a soft joint: this much of it turns with what it hangs off, about the joint)\nconst SOFT = `\n#ifdef FOE_SOFT\nmat3 fRel = mat3( 1.0 ); float fW = 0.0; if ( batchingMatrix[ 2 ].w > 0.5 ) { fRel = transpose( mat3( batchingMatrix ) ) * mat3( getBatchingMatrix( batchingMatrix[ 2 ].w - 1.0 ) ); fW = soft.x; }\n#endif\n`, BEND = `\n#ifdef FOE_SOFT\ntransformed = mix( transformed, fRel * transformed, fW );\n#endif\n`, BENDN = `#include <beginnormal_vertex>\n#ifdef FOE_SOFT\nobjectNormal = normalize( mix( objectNormal, fRel * objectNormal, fW ) );\n#endif\n`;"),
 ("const PLACE = `#include <batching_vertex>\n","const PLACE = `#include <batching_vertex>\n${SOFT}"),
 ("const FILL = `#include <begin_vertex>\nvL = position;","const FILL = `#include <begin_vertex>\n${BEND}vL = transformed;"),
 ("vec2 a = abs( fP.xz - vGlow.z * 0.0 ); float e = 0.0;","float e = 0.0;"),
 ("fAO = 0.75; totalEmissiveRadiance = vec3( 0.0 );\n","fAO = 0.75; totalEmissiveRadiance = vec3( 0.0 );\n#ifdef FOE_FLESH\n  { float v = fHash( floor( fP.xz * 150.0 + fP.y * 70.0 ) ), w = 0.5 + 0.5 * sin( fP.x * 90.0 + sin( fP.z * 70.0 + fP.y * 40.0 ) * 2.0 ); diffuseColor.rgb = mix( vec3( 0.085, 0.004, 0.004 ), vec3( 0.17, 0.011, 0.009 ), w * 0.7 + v * 0.3 ) * ( e > 0.84 ? 0.35 : 1.0 ); metalnessFactor = 0.0; roughnessFactor = 0.3 + 0.2 * v; }\n#endif\n"),
 ("float hot = 0.74 * exp( - fAge * 1.7 ) + 0.27 * exp( - fAge * 0.62 ), n","float hot = FOE_HOT * ( 0.74 * exp( - fAge * 1.7 ) + 0.27 * exp( - fAge * 0.62 ) ), n"),
 ("totalEmissiveRadiance += fHeat( hot * w * 1.05 )","totalEmissiveRadiance += fHeat( FOE_HOT * hot * w * 1.05 )"),
 ("step( fEdgeAge, 90.0 ); diffuseColor.rgb *= 1.0 - 0.82 * burnt;","step( fEdgeAge, 90.0 ); diffuseColor.rgb = mix( diffuseColor.rgb, FOE_STAIN, 0.82 * burnt );"),
 ("function dress(m, U, cut) {\n  m.defines = { ...(m.defines || {}), ...(cut ? { FOE_CUT: 1 } : {}) }; m.customProgramCacheKey = () => 'clatterjack' + cut;","function dress(m, U, cut, o) {\n  m.defines = { ...(m.defines || {}), ...(cut ? { FOE_CUT: 1 } : {}), ...(o.flesh ? { FOE_FLESH: 1, FOE_HOT: '0.0', FOE_STAIN: 'vec3( 0.07, 0.004, 0.004 )' } : { FOE_HOT: '1.0', FOE_STAIN: 'vec3( 0.0 )' }), ...(o.soft ? { FOE_SOFT: 1 } : {}) }; m.customProgramCacheKey = () => 'clatterjack' + cut + !!o.flesh + !!o.soft;"),
 (".replace('#include <begin_vertex>', FILL);",".replace('#include <beginnormal_vertex>', BENDN).replace('#include <begin_vertex>', FILL);"),
 ("function shadowMat(U) {","function shadowMat(U, soft) {"),
 ("m.customProgramCacheKey = () => 'clatterjack shade';","m.customProgramCacheKey = () => 'clatterjack shade' + !!soft; if (soft) m.defines = { ...(m.defines || {}), FOE_SOFT: 1 };"),
 ("j / ' + ROW + ' ), 0 ); }')","j / ' + ROW + ' ), 0 ); }\\n#ifdef FOE_SOFT\\nattribute vec4 soft;\\n#endif\\n')"),
 ("'#include <batching_vertex>\\nint fI =","'#include <batching_vertex>\\n' + SOFT + 'int fI ="),
 ("transformed += normal * 0.018; vL = position; vP0","transformed += normal * 0.018;' + BEND + 'vL = transformed - normal * 0.018; vP0"),
 ("constructor(shape, most = 320) {","constructor(shape, most = 320, o = {}) {"),
 ("const mk = (o, cut) => { const m = dress(new THREE.MeshStandardMaterial({ ...base, ...o }), U, cut);","const as = { flesh: !!o.flesh, soft: !!shape.soft }, mk = (o, cut) => { const m = dress(new THREE.MeshStandardMaterial({ ...base, ...o }), U, cut, as);"),
 ("a.name = 'clatterjacks'; b.name = 'clatterjacks: cut'; this.shade = shadowMat(U);","a.name = o.name || 'clatterjacks'; b.name = a.name + ': cut'; this.shade = shadowMat(U, as.soft);"),
 ("  plane(i, nx, ny, nz, w, t) {","  link(i, j) { this.M[i * 16 + 11] = j + 1; this.moved = true; }\n  plane(i, nx, ny, nz, w, t) {"),
])
ed(H+'foe_shape.js',[
 ("// L: { kind: [part: [lod: { P, N, U, C, I }]] }","// L: { kind: [part: [lod: { P, N, U, C, I, S }]] }      S (if there is one): 0 to 255 for each corner, how much of it goes with what it hangs off (a soft elbow: 255 above the joint, 0 below it)"),
 ("let nv = 0, ni = 0;","let nv = 0, ni = 0, soft = null;"),
 ("nv += g.P.length / 3; ni += g.I.length; });","nv += g.P.length / 3; ni += g.I.length; if (g.S) soft = 1; }); if (soft) soft = new Uint8Array(nv * 4);"),
 ("C.set(g.C, v * 4);","C.set(g.C, v * 4); if (g.S) for (let q = 0; q < n; q++) soft[(v + q) * 4] = g.S[q];"),
 ("geo.setIndex(","if (soft) geo.setAttribute('soft', new THREE.BufferAttribute(soft, 4, true)); geo.setIndex("),
 ("return { geo, bytes:","return { geo, soft: !!soft, bytes:"),
 ("// (plain boxes, one to a part: if","// one drop of something, one across, all of it from one spot of the picture (u, v: 0 to 1, from the top left), that colour (three numbers, 0 to 255). For a set that's people: L.bits = [[drop(...)]]\nexport function drop(u, v, rgb) { const g = new THREE.LatheGeometry([[0, -0.48], [0.34, -0.36], [0.5, -0.06], [0.34, 0.22], [0, 0.42]].map(p => new THREE.Vector2(...p)), 8), n = g.attributes.position.count, C = new Uint8Array(n * 4), U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { C.set([...rgb, 255], i * 4); U[i * 2] = u; U[i * 2 + 1] = v; } return { P: g.attributes.position.array, N: g.attributes.normal.array, U, C, I: g.index.array }; }\n// (plain boxes, one to a part: if"),
 ("return { P, N, U: g.U, C: g.C, I }; }))","return { P, N, U: g.U, C: g.C, I, S: g.S }; }))"),
 ("C = cut(Uint8Array, v * 4), I = cut","C = cut(Uint8Array, v * 4), S = H.soft ? cut(Uint8Array, v) : null, I = cut"),
 ("return { P, N, U, C, I }; }))","return { P, N, U, C, I, S }; }))"),
 ("const get = async (f) =>","export const get = async (f, FILES_ = FILES) =>"),
 ("(FILES[f] || 1)","(FILES_[f] || 1)"),
 ("async function open(blob) {","export async function open(blob) {"),
 ("async function pic(f, colour) { const b = await createImageBitmap(await get(f),","export async function pic(f, colour, files = FILES) { const b = await createImageBitmap(await get(f, files),"),
 ("//   s = await shape() ","// For a set of your own: get(file, { file: its fingerprint }), open(blob), pic(file, is it colour, fingerprints), join(L)\n//   s = await shape() "),
])
ed(H+'foe_loose.js',[
 ("const B = this.B = F.B, take","const B = this.B = F.B, red = this.red = !!F.set.flesh, take"),
 ("this.cords = take(CORDS, ROPE);","this.cords = red ? [] : take(CORDS, ROPE);"),
 ("this.stubs = take(TORN, STUB)","this.stubs = (red ? [] : take(TORN, STUB))"),
 ("this.drops = take(DROPS, DROP)","this.drops = take(DROPS, red ? 0 : DROP)"),
 ("this.mine = CORDS + TORN + DROPS;","this.mine = this.cords.length + this.stubs.length + DROPS;"),
 ("torn(host, at, dir, size = 1) { if (host < 0) return;","torn(host, at, dir, size = 1) { if (host < 0 || this.red) return;"),
 ("o.hot = R(0.72, 0.95); } }","o.hot = this.red ? 0 : R(0.72, 0.95); } }"),
 ("  joint(f, i, dt) {\n","  joint(f, i, dt) {\n    if (this.red) return;\n"),
 ("const long = o.hot ? 1.1 : 6;","const long = o.hot ? 1.1 : this.red ? 9 : 6;"),
 ("(2 + (o.hot ? 0.7 : 1.9) * w)","(2 + (o.hot ? 0.7 : this.red ? 3.4 : 1.9) * w)"),
])
ed(H+'foe_move.js',[
 ("const POSES = {","export const POSES = {"),
 ("let k = (POSES[pose] || POSES.stand).call(","let k = ((K.poses && K.poses[pose]) || POSES[pose] || POSES.stand).call("),
 ("const aims = pose === 'aim' || pose === 'fire';","const aims = pose === 'aim' || pose === 'fire' || (K.aims && K.aims.includes(pose));"),
 ("  // the legs, or the jets\n","  if (K.grip) grip(f, dt, F, pose, sy, cy);\n  // the legs, or the jets\n"),
 ("const _FQ = Q(), _HP","""// TWO HANDS ON A GUN (a kind's `grip`: { fore: [x, y, z] where the left hand goes, in the right hand's own space, the barrel being its -y; carry: [x, y, z] where the right hand is, off the chest, when it's only being carried; out: how far from the shoulder when it's
// aimed; off: [poses with no hands on it] }). Aiming (`aims` on the kind: which poses are), it points at f.target; otherwise it's across the chest, muzzle down. Firing, it kicks (the elbow's number does it)
const _G = V(), _GD = V(), _GT = V(), _GL = V(), _GK = V(), _g1 = Q(), _g2 = Q(), NONE = ['jeer', 'stagger', 'held', 'flung', 'down', 'up', 'blunder', 'crawl', 'hop'];
function grip(f, dt, F, pose, sy, cy) {
  const K = f.K, at = K.at, P = f.P, Qs = f.Q, G = K.grip, u = at.uarmR, e = at.farmR, h = at.handR; if (!(f.slot[u] >= 0 && f.slot[e] >= 0 && f.slot[h] >= 0)) return; const on = !(G.off || NONE).includes(pose) && !f.tip && !f.air; f.gripW = (f.gripW || 0) + ((on ? 1 : 0) - (f.gripW || 0)) * Math.min(1, dt * 10); const w = f.gripW, a = f.aimW; if (w < 0.02) return;
  _G.fromArray(G.carry || [-0.13, 0.1, 0.24]).applyQuaternion(Qs[at.torso]).add(P[at.torso]); _GD.set(sy * 0.62 + cy * 0.68, -0.62, cy * 0.62 - sy * 0.68).normalize();
  if (a > 0.01) { const L = f.target || F.H.eye; _GT.subVectors(L, P[u]); if (!f.target) _GT.y -= 0.25; _GT.normalize(); const kick = clamp((f.c[J.R + ELB] - 0.12) * 0.09, 0, 0.08); _GK.copy(P[u]).addScaledVector(_GT, (G.out || 0.26) - kick); _GK.y -= 0.045; _GK.x += cy * 0.07; _GK.z -= sy * 0.07; _G.lerp(_GK, a); _GD.lerp(_GT, a).normalize(); }
  _GL.set(-cy * 0.75, -0.7, sy * 0.75); bones(P[u], _G, K.upper, K.fore, _GL, _g1, _g2); Qs[u].slerp(_g1, w); place(f, e, P[e]); Qs[e].slerp(_g2, w); place(f, h, P[h]); limb(_G.set(0, 0, 0), _GT.copy(_GD), _GL.set(0, 1, 0), _g1); Qs[h].slerp(_g1, w);
  const u2 = at.uarmL, e2 = at.farmL, h2 = at.handL; if (!(f.slot[u2] >= 0 && f.slot[e2] >= 0 && f.slot[h2] >= 0)) return; _G.fromArray(G.fore).applyQuaternion(Qs[h]).add(P[h]); _GL.set(cy * 0.6, -0.8, -sy * 0.6); bones(P[u2], _G, K.upper, K.fore, _GL, _g1, _g2); Qs[u2].slerp(_g1, w); place(f, e2, P[e2]); Qs[e2].slerp(_g2, w); place(f, h2, P[h2]); hang(f, h2, _q.setFromAxisAngle(X, -0.25)); }
const _FQ = Q(), _HP"""),
])
# ---- foe.js: a set of kinds of its own
p=H+'foe.js'; s=open(p).read()
def r(a,b,n=1):
    global s,bad
    if s.count(a)!=n: print(p,s.count(a),a[:110]); bad+=1; return
    s=s.replace(a,b)
r("//   F.update(dt), F.clear(), F.dispose()\n","//   F.update(dt), F.clear(), F.dispose()\n//   A SET OF SOMETHING ELSE   new Foes(H, { kinds, shape, name, most (slots), tris (all of them together), bits (what's lying about), flesh })      kinds: like KINDS (each also eye, chest, muzzle [x, y, z], poses, aims, grip: foe_move.js); shape: async () => as foe_shape.js's.\n//             flesh: people. No sparks, smoke, glow or wires: F.spray(point, dir, n) is red drops. Lose anything and that's them done, at once (being held by you, when you let go)\n")
r("constructor(kind, x, z, yaw) { const K = this.K = KINDS[kind];","constructor(kind, K, x, z, yaw) { this.K = K;")
r("constructor(H) { this.H = H;","constructor(H, set = {}) { this.H = H; this.set = { kinds: KINDS, shape, tris: TRIS, bits: BITS, flesh: false, ...set };")
r("const s = await shape(); if","const s = await this.set.shape(); if")
r("new Batch(s), G","new Batch(s, this.set.most, this.set), G")
r("!KINDS[kind] ||","!this.set.kinds[kind] ||")
r("new Robot(kind, x, z, yaw)","new Robot(kind, this.set.kinds[kind], x, z, yaw)")
r("f.slot[i] = s; } begin(f, this);","f.slot[i] = s; } this.bind(f); begin(f, this);")
r("  pose(f, p) {","  // (what each bit of it hangs off, for the soft joints)\n  bind(o) { if (!this.B.shape.soft) return; const K = o.K; for (let i = 0; i < K.n; i++) if (o.slot[i] >= 0) { const u = K.parts[i].up; this.B.link(o.slot[i], u >= 0 ? o.slot[u] : -1); } }\n  pose(f, p) {")
r("const e = LID[f.kind];","const e = f.K.eye || LID[f.kind];")
r("_s.set(0, f.kind === 'big' ? 0.45 : f.kind === 'flyer' ? 0 : 0.24, 0)","f.K.chest ? _s.fromArray(f.K.chest) : _s.set(0, f.kind === 'big' ? 0.45 : f.kind === 'flyer' ? 0 : 0.24, 0)")
r("_s.set(0, f.kind === 'big' ? -0.26 : -0.17, 0)","f.K.muzzle ? _s.fromArray(f.K.muzzle) : _s.set(0, f.kind === 'big' ? -0.26 : -0.17, 0)")
r("    if (robot) { if (all) this.over(f, how); else this.lost(f, point, vel); } return out; }","    if (robot && !all) this.bind(f); for (const p of out) this.bind(p); if (robot) { if (all) this.over(f, how); else this.lost(f, point, vel); } return out; }")
r("    f.sore = this.t; if (vel","    if (this.set.flesh) { if (f.grab) f.done = true; else this.finish(f, 'cut'); return; }\n    f.sore = this.t; if (vel")
r("else if (!on && f.grab) { f.grab = false; f.pull.fill(0);","else if (!on && f.grab) { f.grab = false; f.pull.fill(0); if (f.done) { this.finish(f, 'cut'); return; }")
r("fling(f, vel, spin = null) { if (!f.alive) return; f.grab = false;","fling(f, vel, spin = null) { if (!f.alive) return; f.grab = false; if (f.done) { const v = _t.copy(vel).clone(); f.mv.copy(v); this.finish(f, 'cut'); return; }")
# sparks and smoke all by one door
s=s.replace("this.H.fx.sparks(","this.spark(").replace("this.H.fx.smoke(","this.fume(").replace("X.sparks(","this.spark(").replace("X.smoke(","this.fume(").replace("X.glow(","this.flare(")
r("  thud(f, k) {","  // (what comes out of them: one door for the lot. A set that's people has red drops instead, and nothing that burns)\n  spark(p, dir, n, hue) { const X = this.H.fx; if (this.set.flesh) this.spray(p, dir, Math.ceil(n * 0.35)); else if (X) X.sparks(p, dir, n, hue); }\n  fume(p, n, size) { const X = this.H.fx; if (X && !this.set.flesh) X.smoke(p, n, size); }\n  flare(p, size, hue, secs) { const X = this.H.fx; if (X && !this.set.flesh) X.glow(p, size, hue, secs); }\n  spray(p, dir, n) { this.loose.oil(p, dir || UP, Math.min(14, n), 0.8); }\n  thud(f, k) {")
r("scrape(p, x, y, z, vt, jn) { if (vt < 1.6 ||","scrape(p, x, y, z, vt, jn) { if (this.set.flesh || vt < 1.6 ||")
r("  breath(f, dt, P) { const","  breath(f, dt, P) { if (this.set.flesh) return; const")
r("if (p.still && p.smoke > 0.5 &&","if (p.still && !this.set.flesh && p.smoke > 0.5 &&")
r("let left = TRIS;","let left = this.set.tris;")
r("room = TRIS + BITS -","room = this.set.tris + this.set.bits -")
W.append((p,s))
ed('tools/foe/make.mjs',[])
if bad: sys.exit('nothing written')
for p,s in W: open(p,'w').write(s)
print('ok')
