T='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/'
def ed(p,L):
    s=open(T+p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:160]); s=s.replace(a,b)
    open(T+p,'w',encoding='utf8').write(s)
p=T+'xmas/hero/suit.js'; s=open(p,encoding='utf8').read()
i=s.index("// A sleeve stopped at the elbow, and its open end showed"); j=s.index("// (plain: with a dot for each picture")
s=s[:i]+s[j:]
i=s.index("async function make(id, plain = false) {"); j=s.index("// ---------------------------------------------------------------- on a whole Jimmy")
s=s[:i]+"""// (the sums are done off to the side: suit_work.js)
async function make(id, plain = false) {
  const [F, [map, nrm]] = await Promise.all([get(id + '.geo').then(zip => sum('open', { zip })), plain ? [dot(255), dot(128)] : pictures(id)]), { J, P, nm, uv, ex, ix, si, sw, arms } = F; await picture();
  const v = (a) => ({ value: new V3(...(a || [0, 0, 0])) }), uni = { uGlow: { value: 0 }, uHot: { value: new THREE.Color(1, 0.62, 0.22) }, uT: { value: 0 }, uFlap: { value: 0 /* how hard the wind's shaking the sleeves: flight.js */ }, uRight: { value: new V3(1, 0, 0) }, uChain: { value: Array.from({ length: CH * PTS }, () => new V3()) }, uReel: { value: new THREE.Vector2() }, uReelP: v(J.reel && J.reel.p), uReelD: v(J.reel ? J.reel.d : [1, 0, 0]), uHandP: v(J.reel && J.reel.hp), uHandD: v(J.reel ? J.reel.hd : [1, 0, 0]), uElb: v(), uUp: { value: 0.28 }, uShL: v(), uShR: v() }, S = { id, J, map, nrm, uni, hands: new Map(), skins: new Map(), mats: {} }; for (const k of ['body', 'hand', 'arm']) S.mats[k] = material(S, k);
  const g = S.body = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nm, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setAttribute('aCloth', new THREE.BufferAttribute(ex, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2.5);
  // (your own sleeves)
  if (arms) [S.armL, S.armR] = arms.map(A => { const a = new THREE.BufferGeometry(); a.setAttribute('position', new THREE.BufferAttribute(A.p, 3)); a.setAttribute('normal', new THREE.BufferAttribute(A.N, 4, true)); a.setAttribute('uv', new THREE.BufferAttribute(A.T, 2, true)); a.setAttribute('aReel', new THREE.BufferAttribute(A.R, 1)); a.setAttribute('aUp', new THREE.BufferAttribute(A.U, 1)); a.setIndex(new THREE.BufferAttribute(A.I, 1)); if (A.elb) { uni.uElb.value.set(...A.elb); uni.uUp.value = A.up; } return a; }); return S; }

"""+s[j:]
i=s.index("// (no gloves, but stronger: his own hand and his own skin"); j=s.index("// (bare hands of another colour")
s=s[:i]+"""// (no gloves, but stronger: his own hand and his own skin, thicker, and a second shape of it for a fist: suit_work.js. strongGeo: this moment. strongMade: off to the side)
const plainly = (a) => { if (!a.isInterleavedBufferAttribute && !a.normalized && a.itemSize === 3 && a.array instanceof Float32Array) return a.array.slice(0, a.count * 3); const o = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { o[i * 3] = a.getX(i); o[i * 3 + 1] = a.getY(i); o[i * 3 + 2] = a.getZ(i); } return o; };
const joints = (side, m) => { const G = m.geometry, B = m.skeleton.bones, e = new V3(), f = new THREE.Matrix4(), at = (n) => e.setFromMatrixPosition(f.copy(m.skeleton.boneInverses[B.findIndex(b => b.name === n)]).invert()).toArray(); return { P: plainly(G.attributes.position), N: plainly(G.attributes.normal), I: G.index.array.slice(), wr: at('wrist'), K: KN.flatMap(k => at(k + '-finger-phalanx-proximal')), J: KN.flatMap(k => at(k + '-finger-phalanx-intermediate')), out: side === 'left' ? -1 : 1 }; };
const strongAs = (S, side, m, { a, na, b, nb }) => { const was = S.hands.get(side); if (was) return was; const g = new THREE.BufferGeometry(), G = m.geometry; for (const k of ['uv', 'skinIndex', 'skinWeight']) g.setAttribute(k, G.attributes[k]); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('normal', new THREE.BufferAttribute(na, 3)); g.setIndex(G.index); g.morphTargetsRelative = true; g.morphAttributes.position = [new THREE.BufferAttribute(b, 3)]; g.morphAttributes.normal = [new THREE.BufferAttribute(nb, 3)]; S.hands.set(side, g); return g; };
const strongGeo = (S, side, m) => S.hands.get(side) || strongAs(S, side, m, sumNow('strong', joints(side, m))), strongMade = async (S, side, m) => S.hands.get(side) || strongAs(S, side, m, await sum('strong', joints(side, m)));
"""+s[j:]
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:160]); s=s.replace(a,b)
r("const gloveGeo = (S, side, G) => now(gloveMade(S, side, G)), strongGeo = (S, side, m) => now(strongMade(S, side, m));","const gloveGeo = (S, side, G) => now(gloveMade(S, side, G));")
r("await soon(strongMade(S, s, own))","await strongMade(S, s, own)")
r("import { WHO, ORDER } from './who.js';","import { sum, sumNow } from './suit_work.js'; import { WHO, ORDER } from './who.js';")
assert 'rest(s, p' not in s
open(p,'w',encoding='utf8').write(s)
