p='js/xmas/vrcards.js'; t=open(p).read()
def r(a,b,n=1):
    global t; assert t.count(a)==n,(t.count(a),a[:90]); t=t.replace(a,b)
i=t.index("// ---- what they hang from: satin ribbon"); j=t.index("  // A PEG: two bits of beech")
t=t[:i]+r'''// ---- what they hang from: satin ribbon, and wooden pegs with a steel spring. All of a screen's in one piece, and one shader.
// THE SATIN: the room's light on it is worked out once for each corner as it's made (glow3: the lamp, the ceiling's bounce, the tree and the fairy lights), its back duller than its front. What moves
// as your head does is its sheen, and that's worked out at the corners too: light runs off thread in a band across the way it's woven (way: which way that is), so it slides along the ribbon as you
// look about, and there's nothing fine in it to shimmer. way.w: how light its back is next to its front; nought for the pegs and anything that isn't ribbon
const LAMP3 = [1.40, 1.30, -1.02], TREE3 = [-1.17, 1.35, -1.36], TOP3 = [0, 2.36, 0.1];      // (where the hall's lights are, x, y, z: the table lamp, the tree and the ceiling)
const ROPE = {
  vertexShader: `attribute vec2 gloss; attribute vec4 way; uniform vec2 shift; varying vec2 vU, vG; varying vec3 vN, vV, vC, vS; varying float vB;
float band(vec3 t, vec3 h, float n) { float d = dot(t, h); return pow(max(1.0 - d * d, 0.0), n); }
void main() { vec4 p = modelMatrix * vec4(position, 1.0); vU = uv; vG = gloss; vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - p.xyz; float cloth = step(0.01, way.w); vB = mix(1.0, way.w, cloth);
  float l = 0.30 + 0.42 * (0.5 + 0.5 * dot(vN, vec3(0.30, 0.84, 0.45))) + 0.24 * max(vN.z, 0.0); vC = color * mix(l * vec3(1.0, 0.90, 0.76), vec3(1.0), cloth); vS = vec3(0.0);
  if (cloth > 0.5) { vec3 v = normalize(vV), t = normalize(mat3(modelMatrix) * way.xyz), q = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, n = vN * sign(dot(vN, v)), a = vec3(${LAMP3}) + q - p.xyz, b = vec3(${TREE3}) + q - p.xyz, c = vec3(${TOP3}) + q - p.xyz; float la = length(a), lb = length(b); a /= la; b /= lb; c = normalize(c + vec3(shift * 3.0, 0.0));
    vS = vec3(1.0, 0.66, 0.38) * band(t, normalize(a + v), 26.0) * max(dot(n, a) + 0.25, 0.0) / (0.35 + la * la) * 0.95 + vec3(1.0, 0.56, 0.26) * band(t, normalize(b + v), 40.0) * max(dot(n, b) + 0.25, 0.0) / (0.35 + lb * lb) * 0.60 + vec3(1.0, 0.84, 0.66) * band(t, normalize(c + v), 9.0) * max(dot(n, c) + 0.35, 0.0) * 0.26; vS *= vG.x; }
  gl_Position = projectionMatrix * viewMatrix * p; }`,
  fragmentShader: `uniform sampler2D map, env; uniform vec2 shift; varying vec2 vU, vG; varying vec3 vN, vV, vC, vS; varying float vB; ${SEEN}
void main() { float f = gl_FrontFacing ? 1.0 : -1.0, back = gl_FrontFacing ? 1.0 : vB; vec3 n = normalize(vN * f), v = normalize(vV), e = seen(reflect(-v, n), vG.y); vec3 c = vC * back * mix(vec3(1.0), texture2D(map, vU).rgb, step(0.0001, vU.x));
  float cloth = step(0.001, 1.0 - vB); gl_FragColor = vec4(c + vS * (vec3(0.30, 0.030, 0.026) + 0.05) * back * back + mix(e * vG.x * (c * 1.6 + 0.025), e * e * vG.x * (c * 0.9 + 0.006), cloth), 1.0);
  #include <colorspace_fragment>
}` };
let RM = null; export const ropeMat = () => { hallway(); return RM || (RM = Object.assign(new THREE.ShaderMaterial({ ...ROPE, uniforms: { map: WOOD, env: ENV, shift: SHIFT }, vertexColors: true, side: THREE.DoubleSide, toneMapped: false }), { name: 'ribbon and pegs', shared: true })); };
// the hall's light on a bit of cloth: where it is, and which way it faces
const glow3 = (p, n) => { let R_ = 0, G_ = 0, B_ = 0; const lamp = ([x, y, z], k, [r, g, b], wrap, soft) => { const a = x - p.x, c = y - p.y, d = z - p.z, l = Math.hypot(a, c, d), s = k * Math.max(0, (n.x * a + n.y * c + n.z * d) / l + wrap) / (1 + wrap) / (soft + l * l); R_ += s * r; G_ += s * g; B_ += s * b; }; lamp(LAMP3, 0.62, [1, 0.72, 0.42], 0.35, 0.45); lamp(TREE3, 0.34, [1, 0.62, 0.30], 0.5, 0.5); lamp(TOP3, 0.42, [1, 0.86, 0.70], 0.6, 0.5); lamp([0, 1.5, 1.6], 1.3, [1, 0.88, 0.76], 0.4, 1.5); return [R_ + 0.14, G_ + 0.12, B_ + 0.10]; };
const DYE = [0.300, 0.0085, 0.0140], ACROSS = [-1, -0.955, -0.88, -0.80, -0.42, 0, 0.42, 0.80, 0.88, 0.955, 1];      // (deep Christmas red; and where its corners are across it: close together at each edge, for the woven selvedge)
export class Rope {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.G = []; this.W = []; this.I = []; }
  add(p, n, c, gloss = 0, soft = 4, u = 0, v = 0, w = null, back = 0) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.C.push(c[0], c[1], c[2]); this.G.push(gloss, soft); this.U.push(u, v); if (w) this.W.push(w.x, w.y, w.z, back); else this.W.push(0, 0, 0, 0); return this.P.length / 3 - 1; }
  // any plain shape, put somewhere, all one colour
  put(geo, m, c, gloss, soft) { const p = geo.attributes.position, n = geo.attributes.normal, st = this.P.length / 3, a = new THREE.Vector3(), b = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < p.count; i++) this.add(a.fromBufferAttribute(p, i).applyMatrix4(m), b.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(), c, gloss, soft); const I = geo.index; if (I) for (let i = 0; i < I.count; i++) this.I.push(st + I.getX(i)); else for (let i = 0; i < p.count; i++) this.I.push(st + i); }
  // SATIN RIBBON along some points, w wide (a number, or w(k) along it), n steps. up(k, t): which way across it goes. o: { roll(p, k): how far it's turned over; pinch(p, k): 0 to 1, gathered into little folds; dim(p, k): how much light gets to it; notch: its end cut to a swallowtail }
  satin(pts, w, n, up, { roll = () => 0, pinch = () => 0, dim = () => 1, notch = 0, seed = 1, lie = 0.06, bend = 0.5 } = {}) {
    const cv = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', bend), K = ACROSS.length, st = this.P.length / 3, S = [], Q = []; cv.arcLengthDivisions = n * 4;
    for (let i = 0; i <= n; i++) { const k = i / n, p = cv.getPointAt(k), t = cv.getTangentAt(k), u = up(k, t).clone(); u.addScaledVector(t, -t.dot(u)).normalize(); u.applyAxisAngle(t, roll(p, k)); const out = new THREE.Vector3().crossVectors(t, u).normalize(), g = pinch(p, k), wide = (typeof w === 'number' ? w : w(k)) * (1 - 0.16 * g) / 2, row = [];
      for (const s of ACROSS) { const e = Math.max(0, Math.abs(s) - 0.86) / 0.14, z = lie * wide * (1 - s * s) + g * wide * 0.17 * Math.sin(s * 6.5 + seed + k * 9) * (1 - 0.4 * s * s) + 0.0006 * Math.sin(k * 47 + seed * 3 + s) + 0.00035 * (e > 0 ? Math.sin(Math.min(1, e) * Math.PI) : 0); row.push(p.clone().addScaledVector(u, s * wide).addScaledVector(out, z).addScaledVector(t, i === n ? -notch * (1 - Math.abs(s)) : 0)); } Q.push(row); S.push([p, t, dim(p, k)]); }
    const a = new THREE.Vector3(), b = new THREE.Vector3(), nn = new THREE.Vector3(), back = new THREE.Vector3();
    for (let i = 0; i <= n; i++) for (let j = 0; j < K; j++) { a.subVectors(Q[Math.min(n, i + 1)][j], Q[Math.max(0, i - 1)][j]); b.subVectors(Q[i][Math.min(K - 1, j + 1)], Q[i][Math.max(0, j - 1)]); nn.crossVectors(a, b).normalize(); const L = glow3(S[i][0], nn), M = glow3(S[i][0], back.copy(nn).negate()), e = Math.abs(ACROSS[j]), k = (e > 0.99 ? 0.80 : e > 0.90 ? 1.04 : e > 0.84 ? 0.70 : 1) * S[i][2]; this.add(Q[i][j], nn, DYE.map((c, q) => c * L[q] * k), (e > 0.84 ? 0.35 : 1) * S[i][2], 3.2, 0, 0, S[i][1], Math.min(0.98, Math.max(0.05, 0.50 * M[0] / L[0]))); }
    for (let i = 0; i < n; i++) for (let j = 0; j < K - 1; j++) { const q = st + i * K + j, d = q + K; this.I.push(q, d, q + 1, q + 1, d, d + 1); }
  }
  // A TIED BOW, at the end of a ribbon. m: where, facing +z: two loops, the knot, and two loose tails cut to a swallowtail
  bow(m, seed = 1) {
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(m), D3 = (x, y, z) => new THREE.Vector3(x, y, z).transformDirection(m), wid = 0.026, near = (k) => 0.55 + 0.45 * Math.min(1, k * 5), ends = (k) => near(Math.min(k, 1 - k));
    for (const s of [-1, 1]) { const P = [], tilt = 0.10 + 0.10 * Math.sin(seed * 3 + s), sz = 0.066 + 0.006 * Math.sin(seed * 5 + s * 2); for (let i = 0; i <= 14; i++) { const u = i / 14 * Math.PI * 2, d = (1 - Math.cos(u)) / 2, q = sz * d, a = tilt + Math.sin(u) * 0.40 * Math.sqrt(d); P.push(V3(s * q * Math.cos(a), q * Math.sin(a) + 0.004 * d, 0.010 + 0.016 * d + 0.005 * Math.sin(u))); } this.satin(P, (k) => wid * (0.40 + 0.60 * Math.min(1, Math.sin(k * Math.PI) * 1.7)), 26, () => D3(0, 0.16, 1), { pinch: (p, k) => 1 - Math.min(1, Math.min(k, 1 - k) * 5), dim: (p, k) => ends(k), seed: seed + s }); }
    [[-1, 0.150, 0.034], [1, 0.128, 0.046]].forEach(([s, l, x], q) => { const P = []; for (let i = 0; i <= 7; i++) { const k = i / 7; P.push(V3(s * (0.003 + x * k + 0.007 * Math.sin(k * 6 + seed + q)), -0.004 - l * k, 0.013 + 0.007 * Math.sin(k * 5 + seed * 2 + q) * k - 0.003 * k)); } this.satin(P, (k) => wid * (0.42 + 0.58 * Math.min(1, k * 3)), 15, () => D3(1, 0, 0.22 * s), { pinch: (p, k) => 1 - Math.min(1, k * 4), dim: near, notch: wid * 0.42, seed: seed + q, roll: (p, k) => -0.35 * s * k }); });
    const K3 = []; for (let i = 0; i <= 8; i++) { const a = -1.35 + i / 8 * 2.7; K3.push(V3(0.0012 * Math.sin(a * 2), Math.sin(a) * 0.0145, 0.006 + Math.cos(a) * 0.0165)); } this.satin(K3, 0.021, 9, () => D3(-1, 0.1, 0), { lie: 0.35, dim: () => 0.92, seed, pinch: () => 0.4 });
  }
'''+t[j:]
# the stud, no longer wanted
i=t.index("  // a brass stud, holding an end"); j=t.index("  mesh() { const g = new THREE.BufferGeometry(); for (const [k, L, n] of [['position', this.P, 3]"); t=t[:i]+t[j:]
r("['gloss', this.G, 2]]","['gloss', this.G, 2], ['way', this.W, 4]]")
# shadows: each as soft as it's asked to be
r("list.forEach(([m, w, h], q) => { const X","list.forEach(([m, w, h, e = soft, out = back], q) => { const c = e * 1.73, X"); r("export function shadows(list, back = 0.02, e = 0.046) {","export function shadows(list, back = 0.02, soft = 0.046) {"); r("v = new THREE.Vector3(), c = e * 1.73, K = [0","v = new THREE.Vector3(), K = [0"); r("v.set(X[i & 3] + 0.010, Y[i >> 2] - 0.018, -back)","v.set(X[i & 3] + out * 0.5, Y[i >> 2] - out * 0.9, -out)")
r("list: [[where it is (a Matrix4), w, h]]: all in one draw","list: [[where it is (a Matrix4), w, h, how soft, how far behind it]]: all in one draw")
open(p,'w').write(t)

p='js/xmas/vrmenu.js'; t=open(p).read()
i=t.index("    for (const [i, [y, list]] of rows.entries())"); j=t.index("    root.add(rope.mesh(), V.shadows(dark.map(")
t=t[:i]+r'''    const V3 = (x, y, z) => new THREE.Vector3(x, y, z), WX = 1.734, WZ = -0.62, wall = [], ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }; yield;
    for (const [i, [y, list]] of rows.entries()) {
      const wy = y + 0.13, P = [V3(-WX, wy, WZ)], flat = [], n = list.length, end = (s) => { const [o, w, h] = list[s < 0 ? 0 : n - 1]; return at(o, s * (w / 2 + 0.004), (h ? h / 2 : 0) - 0.019, BEHIND); }, A = end(-1), B = end(1), sag = (a, b, d, k) => a.clone().lerp(b, k).add(V3(0, -d * 4 * k * (1 - k), 0));
      for (const k of [0.25, 0.5, 0.75]) P.push(sag(P[0], A, 0.045, k)); list.forEach(([o, w, h], j) => { const Y = (h ? h / 2 : 0) - 0.019; flat.push([at(o, -w / 2, 0, 0), at(o, w / 2, 0, 0)]); for (const k of w > 0.6 ? [-1, -0.5, 0, 0.5, 1] : [-1, 0, 1]) P.push(at(o, k * (w / 2 + 0.004), Y, BEHIND)); if (j < n - 1) { const [o2, w2, h2] = list[j + 1]; P.push(at(o, w / 2 + 0.004, Y, BEHIND).lerp(at(o2, -w2 / 2 - 0.004, (h2 ? h2 / 2 : 0) - 0.019, BEHIND), 0.5).add(V3(0, -0.004, -0.001))); } });
      const E = V3(WX, wy, WZ); for (const k of [0.25, 0.5, 0.75]) P.push(sag(B, E, 0.045, k)); P.push(E);
      // (how far past the nearest card it is; and on each long bit to the wall, how far along: it turns right over and back once, not in the same place on both, and rolls about a little)
      const past = (p) => { let d = 1; for (const [a, b] of flat) d = Math.min(d, Math.max(a.x - p.x, p.x - b.x, 0)); return d; }, out = (p) => (p.x < A.x ? [-1, (A.x - p.x) / (A.x + WX)] : p.x > B.x ? [1, (p.x - B.x) / (WX - B.x)] : [0, 0]), sd = i * 1.9 + this.id.length;
      rope.satin(P, 0.026, 210, () => V3(0, 1, 0), { seed: i + 1, roll: (p) => { const [s, k] = out(p), a = (s < 0) === (i % 2 === 0) ? 0.30 : 0.44, b = a + 0.24; return s ? s * (Math.PI * (ease((k - a) / 0.17) + ease((k - b) / 0.17)) + 0.30 * Math.sin(k * 7 + sd) * Math.sin(k * Math.PI)) : 0; },
        pinch: (p) => { const d = past(p), [, k] = out(p); return Math.max(d > 0 ? 0.75 * Math.exp(-d * 13) : 0.3, k > 0.93 ? (k - 0.93) / 0.07 : 0); }, dim: (p) => 0.40 + 0.60 * Math.min(1, past(p) * 26) });
      for (const s of [-1, 1]) { rope.bow(m.makeRotationY(-s * Math.PI / 2 + s * 0.25).setPosition(s * (WX - 0.002), wy, WZ), 1 + i * 2 + s); const q = (x, yy, w, h) => wall.push([new THREE.Matrix4().makeRotationY(-s * Math.PI / 2).setPosition(s * 1.7485, wy + yy, WZ + x), w, h, 0.028, 0]); q(0, 0, 0.125, 0.040); q(0, -0.075, 0.055, 0.115); }
      yield;
    }
    // (a little of a peg's shadow on the card it's on)
    for (const [c, x, y] of peg) wall.push([new THREE.Matrix4().makeTranslation(x + 0.004, y - 0.014, 0.0058).premultiply(c.matrixWorld).premultiply(inv), 0.010, 0.030, 0.0085, 0]);
'''+t[j:]
r("root.add(rope.mesh(), V.shadows(dark.map(([c, w, h]) => [new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld), w, h])));","root.add(rope.mesh(), V.shadows([...dark.map(([c, w, h]) => [new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld), w, h]), ...wall]));")
r("and a brass stud","and a bow","") if False else None
open(p,'w').write(t)
