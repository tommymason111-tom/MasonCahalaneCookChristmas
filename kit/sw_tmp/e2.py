p='js/xmas/hero/tinsel_look.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
r("function cordMat(uniforms, body) {","function cordMat(name, uniforms, body) {"); r("'cord ' + body.length","'cord ' + name")
r("ropeMat = () => cordMat({","ropeMat = () => cordMat('rope', {"); r("coilMat = () => cordMat({","coilMat = () => cordMat('coil', {")
r("// ---------------------------------------------------------------- the grab hook","""// short lengths of it strung from one place to another, many at once (one drawing): round a room, or a car. Each has its own two ends (iA, iB: iA.w how much of it's out, iB.w how far it droops)
export const strungGeo = (room = 160) => { const b = cordGeo(9, 1, true), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); for (const k of ['iA', 'iB']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(room * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; };
export const strungMat = () => cordMat('strung', {}, /* glsl */`attribute vec4 iA, iB; vec3 at( float u ) { return mix( iA.xyz, iB.xyz, u ) - vec3( 0.0, iB.w * 4.0 * u * ( 1.0 - u ), 0.0 ); }
  void place() { float u = min( position.z, iA.w ); vec3 T = normalize( at( u + 0.02 ) - at( u - 0.02 ) + 1e-5 ); skin( at( u ), T, abs( T.y ) > 0.94 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ), u * distance( iA.xyz, iB.xyz ), iA.w > 0.0 ? 0.0115 : 0.0 ); if ( iA.w <= 0.0 ) cP = iA.xyz; }`);

// ---------------------------------------------------------------- the grab hook""")
r("//   hookGeo(), ringGeo(), knotGeo()","//   strungGeo(), strungMat()            many short lengths of it at once, strung between two points each\n//   hookGeo(), ringGeo(), knotGeo()")
r("gluGeo() a splat","glueGeo() a splat")
a=s.index("// a splat of glue: thick in the middle"); b=s.index("  for (let j = 1; j <= M; j++) { const q = Math.pow")
s=s[:a]+"""// a splat of glue: thick in the middle, fat round-ended fingers, and a few drops of its own
export function glueGeo() {
  // (how far out it comes each way: the middle, and each finger's a round-ended bar from there, run together)
  const FING = [[0.35, 0.41, 0.075], [1.25, 0.33, 0.06], [1.95, 0.45, 0.055], [2.75, 0.35, 0.085], [3.6, 0.47, 0.06], [4.35, 0.36, 0.07], [5.05, 0.44, 0.05], [5.75, 0.34, 0.075]], bar = (d, l, w) => { d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); const o = l * Math.sin(d); if (d > 1.5) return 0; return o < w ? l * Math.cos(d) + Math.sqrt(w * w - o * o) : w / Math.sin(d); }, edge = (a) => { let p = Math.pow(0.27 + 0.02 * Math.sin(a * 3 + 1), 9); for (const [at, l, w] of FING) p += Math.pow(bar(a - at, l, w), 9); return Math.pow(p, 1 / 9); };
  const N = 144, M = 12, P = [0, 0.045, 0], I = [], high = (q, a) => (0.045 - 0.017 * q * q + 0.012 * Math.sin(a * 3 + 2) * q * (1 - q)) * Math.sqrt(Math.max(0, 1 - Math.pow(q, 6)));
"""+s[b:]
r("[[0.5, 0.52, 0.035], [1.75, 0.45, 0.022], [2.9, 0.56, 0.028], [4.1, 0.49, 0.04], [5.3, 0.55, 0.02], [5.9, 0.44, 0.026]]","[[0.42, 0.58, 0.035], [1.6, 0.46, 0.022], [2.02, 0.60, 0.028], [3.15, 0.50, 0.034], [4.0, 0.52, 0.02], [5.4, 0.50, 0.026]]")
open(p,'w').write(s)
