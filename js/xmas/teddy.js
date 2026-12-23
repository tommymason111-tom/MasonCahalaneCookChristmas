// TEDDY: the Cahalanes' toy poodle (Lisa's baby). In both houses, in every mode.
//
// THE DOG: made here, no assets. A white curly coat of clustered lumpy balls (each one pushed in and out by a little
// 3D noise, and darker in its dips, so it reads as curls), a pom-pom topknot, long fluffy ears, fluffy legs with pom-pom
// "bracelets" at the paws, a pom-pom tail, a smooth clipped muzzle, dark eyes and nose, and a red Christmas collar with
// a green bow and a little gold bell. ~38 cm at the shoulder. ONE skinned mesh (one draw call, ~6k triangles), each
// ball fixed to one of 16 bones: body, neck, head, ears, tongue, tail and two bones a leg.
//
// HOW HE MOVES: a 4-leg gait on one phase: a lateral walk (left hind, left fore, right hind, right fore, a quarter of a
// stride apart) blending into a trot (diagonal pairs together) as he speeds up; each paw's stride matched to how fast he
// really goes, lifted in the swing; the legs solved with two-bone IK (front "elbows" back, hind knees forward). Stood
// about he sniffs, wags, sits and lies down; he sits up and begs, stands up on his back legs for a kiss, and wiggles
// when you make a fuss of him.
//
// WHAT HE DOES (think()): follows Lisa about (just behind her, to one side); now and then wanders off round the house
// or out into the garden to sniff about (Lisa: "Where's Teddy? TEDDY!", and she goes looking; finding him she gives him
// a kiss); goes for food on the floor and eats it (never chocolate or anything with raisins in: Lisa shouts); begs at
// the dinner table or the kitchen (Lisa gives him some of hers); begs at you if you're holding food; comes to Lisa for
// a kiss (she bends down, he stands up, a heart pops); fetches Michael's stick if it's landed a long way from him.
// He follows the level's nav grid round the furniture and is pushed out of it (room.blockers); he never blocks you:
// he steps out of your way. You can't hit him or throw him: a tap on him (or a VR hand on him) is a pet.
import * as THREE from 'three';
import { ver, takeGeo, keepGeo } from '../piccache.js';
import { later } from '../pace.js';      // (a timer that's forgotten if you leave this house first)
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { FLOOR } from '../ragdoll.js';
import { nearBlockers } from '../perf.js';
import { FOODS } from '../config.js';
import { blobTex } from '../textures.js';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const floorAt = (x, z) => (FLOOR.at ? FLOOR.at(x, z) : 0);
const rnd = (a, b) => a + Math.random() * (b - a);
// what a dog mustn't have (chocolate, and anything with raisins in), and what isn't food at all
const NOT_FOR_DOGS = new Set(['qstreet', 'celebration', 'choc', 'selectbox', 'mincepie', 'pudding']);

// ---------------------------------------------------------------------------
// The model
// ---------------------------------------------------------------------------
// bones: where each joint is (metres, Teddy facing +z, paws on y = 0), and its parent
const J = {
  body: [0, 0.30, 0, null], neck: [0, 0.35, 0.12, 'body'], head: [0, 0.45, 0.17, 'neck'],
  earL: [0.052, 0.478, 0.16, 'head'], earR: [-0.052, 0.478, 0.16, 'head'], tongue: [0, 0.428, 0.27, 'head'],
  tail: [0, 0.335, -0.155, 'body'],
  uFL: [0.05, 0.27, 0.115, 'body'], lFL: [0.05, 0.15, 0.115, 'uFL'], uFR: [-0.05, 0.27, 0.115, 'body'], lFR: [-0.05, 0.15, 0.115, 'uFR'],
  uHL: [0.052, 0.27, -0.115, 'body'], lHL: [0.052, 0.15, -0.115, 'uHL'], uHR: [-0.052, 0.27, -0.115, 'body'], lHR: [-0.052, 0.15, -0.115, 'uHR'],
};
const BONE_NAMES = Object.keys(J);
const L1 = 0.12, L2 = 0.125;        // thigh / shin (hip 0.27 -> knee 0.15 -> paw 0.025)
const LEGS = [      // name, front?, side (+1 left), phase offset walking / trotting
  { u: 'uFL', l: 'lFL', front: true, side: 1, w: 0.25, t: 0.5 }, { u: 'uFR', l: 'lFR', front: true, side: -1, w: 0.75, t: 1.0 },
  { u: 'uHL', l: 'lHL', front: false, side: 1, w: 0.0, t: 0.0 }, { u: 'uHR', l: 'lHR', front: false, side: -1, w: 0.5, t: 0.5 },
];

// a little smooth 3D noise (for the curls)
function hash3(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (i, j, k) => hash3(xi + i, yi + j, zi + k);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w);
}

let coat = null;      // (his shape, made once: he's the same dog in the next house)
function teddyShape() {
  const parts = [], col = new THREE.Color(), base = new THREE.Color();
  const tag = (g, bone, colorFn) => {
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const n = g.attributes.position.count, ci = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), bi = BONE_NAMES.indexOf(bone);
    for (let i = 0; i < n; i++) { colorFn(i, col); ci[i * 3] = col.r; ci[i * 3 + 1] = col.g; ci[i * 3 + 2] = col.b; si[i * 4] = bi; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(ci, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    parts.push(g);
  };
  const FUR = 0xf3efe7;
  // a curl: a lumpy ball, pushed in and out by the noise, darker in the dips
  // (`out`: which way is outward from whatever it's part of: its inner side is in the shade of the rest of the coat)
  const lump = (x, y, z, r, bone, hex = FUR, out = null) => {
    let g = new THREE.IcosahedronGeometry(r, 1); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
    const p = g.attributes.position, nz = new Float32Array(p.count), tint = 0.92 + Math.random() * 0.16, warm = (Math.random() - 0.5) * 0.06;
    for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), wx = px + x, wy = py + y, wz = pz + z;
      const n1 = vnoise(wx * 90, wy * 90, wz * 90), n2 = vnoise(wx * 210 + 7, wy * 210 + 3, wz * 210 + 11), n = 0.6 * n1 + 0.4 * n2;
      const k = 1 + 0.22 * (n - 0.5); p.setXYZ(i, px * k + x, py * k + y, pz * k + z);
      const ao = out ? clamp(0.55 + 0.55 * (px * out.x + py * out.y + pz * out.z) / r, 0.35, 1) : 1;
      nz[i] = (0.7 + 0.45 * n) * (0.55 + 0.45 * ao); }
    g.computeVertexNormals();
    base.setHex(hex);
    tag(g, bone, (i, c) => { const s = nz[i] * tint; c.setRGB(Math.min(1, base.r * s * (1 + warm)), Math.min(1, base.g * s), Math.min(1, base.b * s * (1 - warm))); });
  };
  const OUT = new THREE.Vector3();
  const ball = (x, y, z, r, bone, hex, sx = 1, sy = 1, sz = 1, seg = 10) => {
    const g = new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.7 | 0)); g.scale(sx, sy, sz); g.translate(x, y, z);
    base.setHex(hex); tag(g, bone, (i, c) => c.copy(base));
  };
  // a cluster: n curls over a ball of radius R round (x, y, z), on one bone, plus a core so there are no gaps
  const cluster = (x, y, z, R, n, r, bone, hex = FUR, keep = null) => {
    ball(x, y, z, R * 0.95, bone, new THREE.Color(hex).multiplyScalar(0.72).getHex(), 1, 1, 1, 8);
    for (let i = 0; i < n; i++) { const yy = 1 - 2 * (i + 0.5) / n, rr = Math.sqrt(1 - yy * yy), a = i * 2.39996 + 0.5;
      const px = x + Math.cos(a) * rr * R, py = y + yy * R, pz = z + Math.sin(a) * rr * R;
      if (keep && !keep(px, py, pz)) continue;
      lump(px, py, pz, r * rnd(0.85, 1.15), bone, hex, OUT.set(px - x, py - y, pz - z).normalize()); }
  };
  // ---- body: a fluffy barrel ----
  ball(0, 0.30, 0, 1, 'body', 0xd9d3c7, 0.072, 0.072, 0.15, 12);
  for (let i = 0; i < 64; i++) { const yy = 1 - 2 * (i + 0.5) / 64, rr = Math.sqrt(1 - yy * yy), a = i * 2.39996;
    const px = Math.cos(a) * rr * 0.07, py = 0.30 + Math.sin(a) * rr * 0.072, pz = yy * 0.155;
    lump(px, py, pz, rnd(0.03, 0.036), 'body', FUR, OUT.set(px / 0.07, (py - 0.30) / 0.072, pz / 0.155).normalize()); }
  // ---- neck, and the collar on it ----
  for (let i = 0; i < 5; i++) { const t = i / 4; lump(Math.sin(i * 2.1) * 0.012, 0.345 + t * 0.085, 0.115 + t * 0.05, 0.036, 'neck'); }
  { const c = new THREE.Vector3(0, 0.385, 0.14), n = new THREE.Vector3(0, 0.085, 0.05).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    const ring = new THREE.TorusGeometry(0.047, 0.0085, 6, 22); ring.applyQuaternion(q); ring.translate(c.x, c.y, c.z); base.setHex(0xc4121f); tag(ring, 'neck', (i, cc) => cc.copy(base));
    const fd = new THREE.Vector3(0, -n.z, n.y).multiplyScalar(-1);      // (forward and down off the collar: where the bell hangs)
    if (fd.z < 0) fd.multiplyScalar(-1);
    const fp = c.clone().addScaledVector(fd, 0.052);
    ball(fp.x, fp.y - 0.012, fp.z + 0.004, 0.0115, 'neck', 0xf2c14e, 1, 1, 1, 10);                 // the bell
    ball(fp.x, fp.y - 0.02, fp.z + 0.012, 0.003, 'neck', 0x3a2a10, 1, 1, 1, 6);                    // (its slot)
    ball(fp.x + 0.015, fp.y + 0.004, fp.z + 0.003, 0.012, 'neck', 0x1d7a3a, 1, 0.65, 0.45, 8);     // the bow
    ball(fp.x - 0.015, fp.y + 0.004, fp.z + 0.003, 0.012, 'neck', 0x1d7a3a, 1, 0.65, 0.45, 8);
    ball(fp.x, fp.y + 0.004, fp.z + 0.006, 0.0055, 'neck', 0x15602c, 1, 1, 1, 6); }
  // ---- head: the skull (curls round the back and sides, the face clipped), topknot, muzzle, eyes, nose ----
  const face = (x, y, z) => !(z > 0.205 && y < 0.478);
  cluster(0, 0.458, 0.178, 0.04, 16, 0.028, 'head', FUR, face);
  ball(0, 0.456, 0.19, 0.046, 'head', 0xf1ece3, 1, 0.95, 1, 12);                                   // (the clipped face)
  cluster(0, 0.515, 0.172, 0.042, 14, 0.03, 'head', 0xf6f3ed);                                     // the topknot pom-pom
  ball(0, 0.438, 0.25, 0.025, 'head', 0xf4f0e9, 1, 0.9, 1.65, 12);                                 // the muzzle
  ball(0, 0.442, 0.289, 0.0125, 'head', 0x14100e, 1.15, 0.9, 1, 10);                               // the nose
  ball(0, 0.426, 0.26, 0.012, 'head', 0x5a2e2a, 1.3, 0.35, 1.4, 8);                               // (the mouth line)
  for (const s of [1, -1]) {
    ball(s * 0.023, 0.462, 0.232, 0.0095, 'head', 0x0c0806, 1, 1, 0.8, 10);                        // the eyes
    ball(s * 0.0205, 0.4655, 0.2395, 0.0026, 'head', 0xffffff, 1, 1, 1, 6);                         // (a glint)
    ball(s * 0.024, 0.471, 0.228, 0.008, 'head', 0xd6cfc2, 1.6, 0.5, 0.8, 8);                       // (a brow)
  }
  ball(0, 0.428, 0.28, 0.011, 'tongue', 0xe86a7d, 1.1, 0.35, 1.9, 8);                              // the tongue (out when he's happy)
  // ---- ears: long and fluffy, hanging from the sides of the head ----
  for (const [s, bone] of [[1, 'earL'], [-1, 'earR']]) for (let i = 0; i < 8; i++) { const t = i / 7;
    lump(s * (0.06 + 0.012 * Math.sin(t * 3) + (i % 2) * 0.008), 0.47 - t * 0.11, 0.16 - t * 0.012 + ((i % 3) - 1) * 0.008, 0.026 - t * 0.003, bone, 0xe8e2d7); }
  // ---- legs: fluffy thighs, slimmer shins, a pom-pom round each paw ----
  for (const L of LEGS) { const [x, , z] = J[L.u];
    for (let i = 0; i < 4; i++) lump(x + (i % 2 ? 0.006 : -0.004) * Math.sign(x), 0.258 - i * 0.033, z + (i % 2 ? 0.006 : -0.005), 0.028, L.u);
    for (let i = 0; i < 2; i++) lump(x, 0.13 - i * 0.035, z, 0.021, L.l);
    cluster(x, 0.042, z + 0.008, 0.021, 8, 0.019, L.l, 0xf2eee6);
    ball(x, 0.012, z + 0.018, 0.016, L.l, 0x2c211c, 1, 0.5, 1.2, 8); }      // (the paw pads, under the pom-pom)
  // ---- tail: a short stalk and a pom-pom ----
  { const g = new THREE.CylinderGeometry(0.009, 0.012, 0.075, 6); g.rotateX(-0.45); g.translate(0, 0.37, -0.172); base.setHex(0xe6e0d4); tag(g, 'tail', (i, c) => c.copy(base)); }
  cluster(0, 0.425, -0.195, 0.026, 10, 0.025, 'tail', 0xf6f3ed);

  const geo = mergeGeometries(parts, false);
  for (const g of parts) g.dispose();
  return geo;
}
function buildTeddy() {
  const key = 'geo|teddy|' + ver('js/xmas/teddy.js'), geo = coat || (coat = takeGeo(key, THREE)) || (coat = teddyShape()); if (!coat.kept) { coat.kept = true; keepGeo(key, 'geo|teddy', coat); }      // (kept on the device: piccache.js)
  // the skeleton, in the bind pose
  const bones = {}, list = [];
  for (const n of BONE_NAMES) { const b = new THREE.Bone(); b.name = n; const [x, y, z, p] = J[n]; if (p) { const [px, py, pz] = J[p]; b.position.set(x - px, y - py, z - pz); bones[p].add(b); } else b.position.set(x, y, z); bones[n] = b; list.push(b); }
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.add(bones.body); mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(list));
  mesh.frustumCulled = false;      // (small, always near Lisa; its bounds would need the skinned pose)
  mesh.castShadow = true;
  return { mesh, bones };
}

// a heart that pops up (a petting, a kiss)
let heartTex = null;
function makeHeartTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.translate(64, 70); g.scale(1, 1);
  const path = () => { g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-58, -2, -36, -56, 0, -26); g.bezierCurveTo(36, -56, 58, -2, 0, 38); g.closePath(); };
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 8; path(); g.fillStyle = '#ff2d55'; g.fill(); g.shadowBlur = 0;
  g.lineWidth = 6; g.strokeStyle = '#ffffff'; path(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(-18, -18, 10, 6, -0.6, 0, TAU); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------------------
// Teddy
// ---------------------------------------------------------------------------
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
const _X = new THREE.Vector3(1, 0, 0), _Y = new THREE.Vector3(0, 1, 0), _Z = new THREE.Vector3(0, 0, 1);
// the pose, as numbers eased toward their targets each frame
const PN = ['bodyY', 'bodyZ', 'pitch', 'roll', 'neck', 'headP', 'headY', 'headR', 'tailUp', 'wag', 'tongue', 'ear'];
const LEGN = 8;      // (two angles a leg)

export class Teddy {
  constructor(g) {
    this.g = g; const { scene, room } = g; this.room = room; this.scene = scene;
    const { mesh, bones } = buildTeddy(); this.mesh = mesh; this.bones = bones;
    this.root = new THREE.Group(); this.root.add(mesh); scene.add(this.root);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.75 }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.006; blob.scale.set(0.8, 1.15, 1); this.root.add(blob);
    // hearts
    heartTex = heartTex || makeHeartTex();
    this.hearts = []; for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 13; s.visible = false; s.userData.t = 9; scene.add(s); this.hearts.push(s); }
    // where he is, which way he's facing, how fast he's going
    this.x = 0; this.z = 0; this.yaw = 0; this.vx = 0; this.vz = 0; this.speed = 0; this.ph = 0; this.t = Math.random() * 10;
    this.P = new Float32Array(PN.length); this.T = new Float32Array(PN.length); this.LA = new Float32Array(LEGN); this.LT = new Float32Array(LEGN);
    this.mode = 'follow'; this.modeT = 0; this.idle = 'stand'; this.idleT = 3; this.stillT = 0;
    this.goal = null; this.goalV = new THREE.Vector2(); this.path = null; this.pathGoal = new THREE.Vector2(1e9, 1e9); this.repathT = 0; this.wantSpeed = 0; this.arriveR = 0.3;
    this.face = null; this.faceV = new THREE.Vector2();
    this.kissT = rnd(25, 45); this.wanderT = rnd(55, 90); this.begT = rnd(70, 110); this.foodT = 0; this.petCool = 0; this.lineCool = 0; this.wagK = 0.5; this.happyT = 0; this.petT = 0;
    this.probe = { t: 0, x: 0, z: 0 };
    this.ignored = [null, null, null, null, null, null, null, null]; this.ignoreI = 0;
    // places to wander off to: spread-out spots round the house and garden
    this.spots = room.nav ? room.nav.sampleSpots(70, 1.6) : (room.tommySpots || []).slice();
    const lisa = this.lisa(); const p0 = lisa ? this.ownerPos(_v) : _v.set(room.start.x, 0, room.start.z);
    this.place(p0.x + 0.6, p0.z + 0.4);
    this.pose(0, true);
  }
  // Lisa (or you, if you're Lisa)
  lisa() { return this.g.who('lisa'); }
  get meLisa() { return this.g.me === 'lisa'; }
  ownerPos(out) { const l = this.lisa(); if (l) { const r = l.rag; if (r.mode === 'ragdoll') return l.rag.pos('pelvis', out).setY(0); return out.set(r.root.x, 0, r.root.z); } const h = this.g.player.head; return out.set(h.x, 0, h.z); }
  ownerYaw() { const l = this.lisa(); if (l) return l.rag.yaw; const f = this.g.player.fwd; return Math.atan2(f.x, f.z); }
  place(x, z) {
    const nav = this.room.nav; if (nav) { const k = nav.nearestFree(x, z); if (k >= 0) { const c = nav.center(k); if (Math.hypot(c.x - x, c.y - z) > 0.2) { x = c.x; z = c.y; } } }
    this.x = x; this.z = z; this.path = null;
  }
  get pos() { return _u.set(this.x, floorAt(this.x, this.z), this.z); }
  // his head (world), for hearts, petting, eating
  headPos(out) { this.bones.head.updateWorldMatrix(true, false); return out.set(0, 0.02, 0.05).applyMatrix4(this.bones.head.matrixWorld); }
  mouthPos(out) { this.bones.head.updateWorldMatrix(true, false); return out.set(0, -0.022, 0.12).applyMatrix4(this.bones.head.matrixWorld); }

  // ---------------- what he's up to ----------------
  setMode(m) { this.mode = m; this.modeT = 0; this.goal = null; this.face = null; this.path = null; this.pathGoal.set(1e9, 1e9); }
  goTo(x, z, speed, arrive = 0.3) { if (!this.goal) this.goal = this.goalV; this.goal.set(x, z); this.wantSpeed = speed; this.arriveR = arrive; }
  stop() { this.goal = null; this.wantSpeed = 0; }
  distTo(x, z) { return Math.hypot(x - this.x, z - this.z); }
  lisaSay(bank, pri = 3) {
    if (this.meLisa) return false; const l = this.lisa(); if (!l || l.down || this.lineCool > 0) return false;
    if (l.headPos(_w).distanceTo(this.g.player.head) > 13) return false;
    const ok = l.say(bank, pri); if (ok) this.lineCool = 6; return ok;
  }
  // can he use Lisa for a kiss / a search? (stood about, not sat, not in someone else's game: Fling has everyone queued)
  lisaFree(l) { return l && !this.meLisa && this.g.modeId !== 'fling' && l.active && l.state === 'idle' && !l.seated && !l.down && l.rag.mode === 'anim'; }
  claimLisa(l) { if (this.claimed) return; this.claimed = { c: l, active: l.active }; l.active = false; }
  freeLisa() { const cl = this.claimed; if (!cl) return; const l = cl.c; l.active = cl.active; l.faceYaw = null; l.stoopK = 0; l.lookOverride = null; l.nextMove = rnd(2, 5); this.claimed = null; }

  think(dt) {
    const g = this.g, l = this.lisa(), O = this.ownerPos(_v), oyaw = this.ownerYaw(), dO = this.distTo(O.x, O.z);
    this.modeT += dt; this.lineCool -= dt; this.petCool -= dt;
    if (this.claimed && (this.claimed.c.down || this.claimed.c.seated)) { this.freeLisa(); if (this.mode === 'kiss' || this.mode === 'found') this.setMode('follow'); }
    // a stick on the floor a long way from Michael: he fetches it
    const mi = g.who('michael'), st = mi && mi.stick;
    if (st && st.mode === 'waitFetch' && this.mode !== 'fetch' && this.mode !== 'kiss' && st.waitT > 0.8) { this.setMode('fetch'); this.fetchState = 'go'; this.fetchLimit = 10 + this.distTo(st.mesh.position.x, st.mesh.position.z) / 1.3; }
    // food on the floor nearby (every half a second, a look round)
    if ((this.foodT -= dt) <= 0 && (this.mode === 'follow' || this.mode === 'wander' || this.mode === 'beg')) { this.foodT = 0.5; const it = this.floorFood(); if (it) { this.setMode('food'); this.food = it; this.sniffedNo = null; } }
    switch (this.mode) {
      case 'follow': {
        // a spot just behind her, to one side
        const s = Math.sin(oyaw), c = Math.cos(oyaw), side = this.sideK ?? (this.sideK = Math.random() < 0.5 ? 1 : -1);
        const fx = O.x - s * 0.55 + c * 0.45 * side, fz = O.z - c * 0.55 - s * 0.45 * side;
        const df = this.distTo(fx, fz);
        if (this.goal) { if (df < 0.25 || (dO < 0.9 && df < 0.7)) this.stop(); else this.goTo(fx, fz, df > 3 ? 1.7 : df > 1.4 ? 1.05 : 0.6, 0.22); }
        else if (df > 1.0 && dO > 1.1) this.goTo(fx, fz, df > 3 ? 1.7 : 1.0, 0.22);
        if (!this.goal) { this.face = this.faceV.set(O.x, O.z); this.idleTick(dt); }
        // now and then: off for a sniff about, to beg, to Lisa for a kiss, to you if you've got food
        const held = this.heldFood();
        const ph = g.player.head;
        if (held && !held.dead && FOODS[held.type] && !held.def.prop && Math.hypot(ph.x - this.x, ph.z - this.z) < 2.6) { this.setMode('begYou'); break; }
        this.kissT -= dt; this.wanderT -= dt; this.begT -= dt;
        if (this.kissT <= 0 && dO < 3) { if (this.meLisa || this.lisaFree(l)) { this.kissT = rnd(45, 80); this.setMode('kiss'); this.kissState = 'go'; break; } this.kissT = rnd(4, 8); }
        if (this.wanderT <= 0) { this.wanderT = rnd(60, 110); const sp = this.pickWander(O); if (sp) { this.setMode('wander'); this.wspot = sp; this.atSpot = false; this.sniffT = 0; this.lostT = 0; this.wleft = Math.random() < 0.5 ? 2 : 1; break; } }
        if (this.begT <= 0) { this.begT = rnd(70, 120); const b = this.begSpot(); if (b) { this.setMode('beg'); this.bspot = b; break; } }
        break; }
      case 'wander': {
        const sp = this.wspot;
        if (this.atSpot) { this.stop(); this.idle = 'sniff'; this.sniffT = (this.sniffT || 0) + dt;
          if (this.sniffT > this.sniffFor) { this.atSpot = false; this.sniffT = 0; if (--this.wleft > 0) { const n = this.pickWander(O); if (n) this.wspot = n; } else this.setMode('follow'); } }
        else { this.goTo(sp.x, sp.y, 0.75, 0.35); if (this.distTo(sp.x, sp.y) < 0.45 || this.modeT > 40) { this.atSpot = true; this.sniffFor = rnd(4, 9); } }
        // Lisa notices he's gone (a long way off, or in the garden while she's in the house)
        this.lostT = (this.lostT || 0) + ((dO > 7 || (this.room.indoors && !!this.room.indoors(O.x, O.z) !== !!this.room.indoors(this.x, this.z) && dO > 3)) ? dt : 0);
        if (this.lostT > 3 && !this.searching && l && !this.meLisa) { this.lostT = -999; if (this.lisaFree(l)) { this.claimLisa(l); this.searching = { t: 0, walkT: 0 }; } this.lisaSay('teddyLost', 4); }
        break; }
      case 'food': {
        const it = this.food;
        if (!it || it.dead || it.heldBy || !it.resting) { this.food = null; this.setMode('follow'); break; }
        const no = NOT_FOR_DOGS.has(it.type), d = this.distTo(it.pos.x, it.pos.z);
        if (this.eatT == null) {
          if (d > 0.36 && !(this.modeT > 5 && d < 0.6)) { this.goTo(it.pos.x - Math.sin(this.yaw) * 0.24, it.pos.z - Math.cos(this.yaw) * 0.24, d > 2 ? 1.5 : 0.8, 0.08); if (this.modeT > 10) { this.skip(it); this.setMode('follow'); } }
          else { this.stop(); this.face = this.faceV.set(it.pos.x, it.pos.z); this.eatT = 0; if (no) { this.lisaSay('teddyNo', 4); } }
        } else {
          this.eatT += dt; this.idle = no ? 'sniff' : 'eat';
          if (no) { if (this.eatT > 1.6) { this.skip(it); this.eatT = null; this.setMode('follow'); } break; }
          if (this.eatT > 0.3 && ((this.eatT * 3.2) | 0) !== this.chompN) { this.chompN = (this.eatT * 3.2) | 0; g.sfx('munch', it.pos, 0.45); this.mouthPos(_w); g.crumbs && g.crumbs.burst(_w.clone(), ['#d9a05b', '#8a5a2a', '#f2d8a0'], 5, 0.5); }
          if (this.eatT > 2.2) { this.foodT = rnd(20, 35); g.items.remove(it); g.items.queueRespawn(it.type); g.sfx('gulp', it.pos, 0.5); this.happyT = 2; this.eatT = null; this.food = null;
            if (l && l.pos.distanceTo(_w.set(this.x, 0.8, this.z)) < 9) this.lisaSay('teddyAte', 3);
            this.setMode('follow'); }
        }
        break; }
      case 'beg': {     // at the dinner table or the kitchen: sat up, eyes on the food
        const b = this.bspot;
        if (this.distTo(b.x, b.z) > 0.4 && this.modeT < 15) { this.goTo(b.x, b.z, 1.0, 0.3); break; }
        this.stop(); this.idle = 'beg'; this.face = this.faceV.set(b.fx, b.fz);
        if (l && !this.fedHere && l.pos.distanceTo(_w.set(this.x, l.pos.y, this.z)) < 3.5 && this.modeT > 2) { this.fedHere = true; this.lisaSay('teddyFed', 3); this.feedT = 1.2; }
        if (this.feedT != null && (this.feedT -= dt) <= 0) { this.feedT = null; this.happyT = 2.5; g.sfx('munch', this.pos, 0.5); this.mouthPos(_w); g.crumbs && g.crumbs.burst(_w.clone(), ['#c88a4a', '#f2d8a0', '#7a4a22'], 8, 0.6); }
        if (this.modeT > 12) { this.fedHere = false; this.setMode('follow'); }
        break; }
      case 'begYou': {   // you've got food: sat at your feet, looking up at you
        const ph = g.player.head, held = this.heldFood(), d = this.distTo(ph.x, ph.z);
        if (!held || held.dead || d > 4 || this.modeT > 20) { this.setMode('follow'); break; }
        if (d > 0.75) this.goTo(ph.x, ph.z, 1.0, 0.7); else { this.stop(); this.idle = 'beg'; this.face = this.faceV.set(ph.x, ph.z); }
        break; }
      case 'kiss': {
        if (!this.meLisa && (!l || l.down)) { this.freeLisa(); this.setMode('follow'); break; }
        if (!this.meLisa && !this.claimed) { if (this.lisaFree(l)) this.claimLisa(l); else { this.setMode('follow'); break; } }
        const s = Math.sin(oyaw), c = Math.cos(oyaw), kx = O.x + s * 0.36, kz = O.z + c * 0.36;
        if (this.kissState === 'go') {
          if (!this.meLisa) l.faceYaw = Math.atan2(this.x - O.x, this.z - O.z);
          if (this.distTo(kx, kz) > 0.12 && this.modeT < 7) this.goTo(kx, kz, 1.0, 0.08);
          else { this.stop(); this.kissState = 'kiss'; this.kissK = 0; this.kissed = false; }
        } else {
          this.kissK += dt; this.face = this.faceV.set(O.x, O.z); this.idle = 'up';
          if (!this.meLisa) { l.faceYaw = Math.atan2(this.x - O.x, this.z - O.z); l.lookOverride = 0;
            const want = this.kissK < 1.9 ? 1 : 0; l.stoopK = (l.stoopK || 0) + (want - (l.stoopK || 0)) * Math.min(1, dt * 4); }
          if (!this.kissed && this.kissK > 0.85) { this.kissed = true; this.headPos(_w); _w.y += 0.12; this.heart(_w); g.sfx('kiss', _w, 0.8); this.happyT = 3;
            if (this.searchFound) { this.searchFound = false; this.lisaSay('teddyFound', 4); later(() => this.lisaSay('teddyKiss', 4), 2600); } else this.lisaSay('teddyKiss', 4); this.lineCool = 0; }
          if (this.kissK > 1.9) this.idle = 'wiggle';
          if (this.kissK > 2.8) { this.freeLisa(); this.setMode('follow'); }
        }
        break; }
      case 'fetch': {
        if (!mi || !st) { this.setMode('follow'); break; }
        if (this.fetchState === 'go') {
          if (st.mode !== 'waitFetch') { this.setMode('follow'); break; }
          const sp = st.mesh.position;
          // the nearest bit of the stick (the middle, either end)
          let bd = 1e9; for (const k of STICK_BITS) { _s.set(0, -st.shaftL * k, -0.04).applyQuaternion(st.mesh.quaternion).add(sp); const dd = this.distTo(_s.x, _s.z); if (dd < bd) { bd = dd; _w.copy(_s); } }
          if (this.distTo(_w.x, _w.z) > 0.42 && this.modeT < this.fetchLimit) this.goTo(_w.x, _w.z, 1.6, 0.3);
          else if (this.modeT >= this.fetchLimit) { this.setMode('follow'); }
          else { this.stop(); st.mode = 'teddy'; this.fetchState = 'bring'; this.modeT = 0; { const mp = mi.rag.root; this.bringLimit = 12 + this.distTo(mp.x, mp.z); } g.sfx('bell', this.pos, 0.25); }
        } else {
          const mp = mi.rag.mode === 'ragdoll' ? mi.pos : mi.rag.root, d = this.distTo(mp.x, mp.z);
          if (d > 0.7 && this.modeT < this.bringLimit) this.goTo(mp.x, mp.z, 1.3, 0.6);
          else if (!mi.down && mi.state !== 'walk') { this.stop(); this.face = this.faceV.set(mp.x, mp.z); this.happyT = 2; st.fromTeddy();
            if (mi.banks && mi.banks.stickFetch && mi.headPos(_w).distanceTo(g.player.head) < 13) mi.say('stickFetch', 4); this.setMode('follow'); }
          else if (this.modeT >= this.bringLimit) { st.mode = 'fall'; st.vel.set(0, 0, 0); st.spin.set(0, 0, 0); st.t = 0; st.landed = null; this.setMode('follow'); }
        }
        break; }
      case 'pet': break;
    }
    // Lisa looking for him
    if (this.searching) { const s = this.searching; s.t += dt; s.walkT -= dt;
      if (!this.claimed || l.down) { this.searching = null; }
      else if (this.distTo(O.x, O.z) < 1.7) { this.searching = null; this.searchFound = true; this.lostT = 0; this.setMode('kiss'); this.kissState = 'go'; }
      else if (s.t > 35) { this.searching = null; this.freeLisa(); }
      else if (s.walkT <= 0 && l.state === 'idle') { s.walkT = 1.5; l.goTo(this.x, this.z, 1.2); } }
    // back by himself after a wander: she spots him
    if (this.mode === 'follow' && this.lostT < 0 && dO < 2.5) { this.lostT = 0; if (!this.searchFound) this.lisaSay('teddyFound', 3); }
  }
  // what you've got in your hand (phone/computer: the one you're holding; VR: either hand)
  heldFood() { const p = this.g.player; if (p.flatMode && p.flatHolder) return p.flatHolder.held; for (const h of p.hands) if (h.held) return h.held; return null; }
  skip(it) { this.ignored[this.ignoreI++ % this.ignored.length] = it; }      // (food he's given up on: chocolate, out of reach)
  idleTick(dt) {
    this.idleT -= dt; this.stillT += dt;
    if (this.idleT <= 0) { const r = Math.random();
      this.idle = this.stillT > 25 && r < 0.45 ? 'lie' : r < 0.3 ? 'sniff' : r < 0.62 ? 'sit' : 'stand';
      this.idleT = this.idle === 'lie' ? rnd(10, 20) : rnd(3.5, 8); }
  }
  pickWander(O) {
    const sp = this.spots; if (!sp.length) return null;
    const ind = this.room.indoors, garden = ind && Math.random() < 0.45;
    let best = null, bs = -1e9;
    for (let i = 0; i < 14; i++) { const s = sp[(Math.random() * sp.length) | 0], d = Math.hypot(s.x - O.x, s.y - O.z);
      let sc = Math.min(d, 12) + Math.random() * 3; if (d < 4.5) sc -= 20; if (ind && !!ind(s.x, s.y) === !garden) sc += 6;
      if (sc > bs) { bs = sc; best = s; } }
    return best;
  }
  begSpot() {
    const r = this.room, opts = [];
    const tb = r.dinner && r.dinner.table; if (tb) { const w = (tb.w || 1.4) / 2, d = (tb.d || 0.9) / 2; for (const [ox, oz] of [[w + 0.35, 0], [-w - 0.35, 0], [0, d + 0.35], [0, -d - 0.35]]) opts.push({ x: tb.x + ox, z: tb.z + oz, fx: tb.x, fz: tb.z }); }
    const k = r.kitchen && (r.kitchen.counter || r.kitchen.island); if (k) opts.push({ x: k.x, z: k.z, fx: k.x, fz: k.z, snap: true });
    if (!opts.length) return null;
    const o = opts[(Math.random() * opts.length) | 0];
    if (r.nav) { const n = r.nav.nearestFree(o.x, o.z); if (n < 0) return null; const c = r.nav.center(n); o.x = c.x; o.z = c.y; }
    return o;
  }
  floorFood() {
    const its = this.g.items.items; let best = null, bd = 7;
    for (const it of its) { if (it.dead || it.heldBy || !it.resting || this.ignored.includes(it) || !it.def || it.def.prop || it.def.drink || it.def.cracker) continue;
      const p = it.pos; if (p.y - floorAt(p.x, p.z) > 0.12) continue;
      const d = this.distTo(p.x, p.z); if (d < bd) { bd = d; best = it; } }
    return best;
  }

  // ---------------- moving: along the nav grid, out of the furniture, out of your way ----------------
  move(dt) {
    const nav = this.room.nav; let tx = 0, tz = 0, want = 0;
    if (this.goal && this.petT <= 0) {
      const G = this.goal, dG = this.distTo(G.x, G.y);
      if (dG <= this.arriveR) this.stop();
      else {
        this.repathT -= dt;
        if (nav && (!this.path || (this.repathT <= 0 && Math.hypot(G.x - this.pathGoal.x, G.y - this.pathGoal.y) > 0.6)) && !nav.busy) {
          this.repathT = 0.7; this.pathGoal.copy(G);
          this.path = nav.clear(_v2a.set(this.x, this.z), G) ? null : nav.path(this.x, this.z, G.x, G.y); this.pathI = 0;
          if (!this.path) this.path = [G.clone()];
        }
        let wp = G;
        if (this.path && this.path.length) { while (this.pathI < this.path.length - 1 && Math.hypot(this.path[this.pathI].x - this.x, this.path[this.pathI].y - this.z) < 0.22) this.pathI++; wp = this.path[Math.min(this.pathI, this.path.length - 1)]; if (this.pathI >= this.path.length - 1) wp = G; }
        tx = wp.x - this.x; tz = wp.y - this.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        want = Math.min(this.wantSpeed, Math.max(0.35, dG * 1.6));
        // (turning a long way: slow, turn, then go)
        const dy = Math.abs(wrap(Math.atan2(tx, tz) - this.yaw)); if (dy > 1.3) want *= 0.35;
        // stuck? a nudge and a fresh route
        this.probe.t += dt; if (this.probe.t > 1.4) { if (Math.hypot(this.x - this.probe.x, this.z - this.probe.z) < 0.12) { this.path = null; this.x += rnd(-0.06, 0.06); this.z += rnd(-0.06, 0.06); this.stuckN = (this.stuckN || 0) + 1; if (this.stuckN > 4) { this.stuckN = 0; this.stop(); if (this.mode !== 'follow') this.setMode('follow'); } } else this.stuckN = 0; this.probe.t = 0; this.probe.x = this.x; this.probe.z = this.z; }
      }
    }
    // speed eased (a dog gets going quickly and stops quickly)
    const k = 1 - Math.exp(-dt * (want > this.speed ? 5 : 7));
    this.speed += (want - this.speed) * k;
    if (want > 0) { const ty = Math.atan2(tx, tz); this.yaw += wrap(ty - this.yaw) * Math.min(1, dt * 7); }
    else if (this.face) { const ty = Math.atan2(this.face.x - this.x, this.face.y - this.z), dy = wrap(ty - this.yaw); if (Math.abs(dy) > 0.15) this.yaw += dy * Math.min(1, dt * 3.5); }
    let sp = this.speed; if (sp < 0.01) sp = 0;
    this.vx = Math.sin(this.yaw) * sp; this.vz = Math.cos(this.yaw) * sp;
    this.x += this.vx * dt; this.z += this.vz * dt;
    if (want > 0 || this.speed > 0.05) this.stillT = 0;
    // out of your way, and out of everyone else's (he steps aside; you never bump into him)
    const ph = this.g.player.head; this.shove(ph.x, ph.z, 0.42, dt);
    for (const c of this.g.cast) { if (c.rag.mode === 'ragdoll') continue; const rt = c.rag.root; this.shove(rt.x, rt.z, c === this.claimed?.c ? 0.3 : 0.34, dt); }
    this.constrain();
  }
  shove(x, z, r, dt) { const dx = this.x - x, dz = this.z - z, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { const p = Math.min(r - d, dt * 2.5 + (r - d) * 0.3); this.x += dx / d * p; this.z += dz / d * p; } }
  constrain() {
    const b = this.room.bounds; if (b) { this.x = clamp(this.x, b.x0 + 0.2, b.x1 - 0.2); this.z = clamp(this.z, b.z0 + 0.2, b.z1 - 0.2); }
    const pad = 0.13;
    for (const k of nearBlockers(this.room, this.x, this.z)) {
      if (this.x > k.x0 - pad && this.x < k.x1 + pad && this.z > k.z0 - pad && this.z < k.z1 + pad) {
        const dl = this.x - (k.x0 - pad), dr = (k.x1 + pad) - this.x, dn = this.z - (k.z0 - pad), df = (k.z1 + pad) - this.z, mn = Math.min(dl, dr, dn, df);
        if (mn > 0.4) continue;      // (deep inside something: a flat blocker he walks over, or a bad spot: let the nav grid sort it)
        if (mn === dl) this.x = k.x0 - pad; else if (mn === dr) this.x = k.x1 + pad; else if (mn === dn) this.z = k.z0 - pad; else this.z = k.z1 + pad;
      }
    }
  }

  // ---------------- the pose ----------------
  // targets for this frame (T, LT), then everything eased toward them (P, LA), then onto the bones
  pose(dt, snap = false) {
    const T = this.T, sp = this.speed, mw = sstep(0.03, 0.18, sp), t = this.t;
    this.happyT -= dt; this.petT -= dt;
    const happy = this.happyT > 0 || this.petT > 0;
    let idle = this.goal && sp > 0.05 ? 'move' : this.petT > 0 ? 'wiggle' : this.idle;
    if (idle === 'move' || mw > 0.5) idle = 'move';
    this.curPose = idle;
    // defaults: stood
    T[0] = 0.30; T[1] = 0; T[2] = 0; T[3] = 0; T[4] = 0; T[5] = 0; T[6] = 0; T[7] = 0; T[8] = 0.2; T[10] = happy ? 1 : 0; T[11] = 0;
    let legs = 'ik', hindSit = 0, frontUp = 0, lie = 0;
    // ---- the gait: one phase; walk (lateral sequence) blending into a trot (diagonal pairs) ----
    const trot = sstep(0.75, 1.25, sp), f = sp < 0.02 ? 0 : clamp(1.4 + 1.3 * sp, 1.4, 3.6);
    this.ph = (this.ph + f * dt) % 1;
    const duty = 0.64 - 0.16 * trot, stride = f > 0 ? sp / f : 0;
    switch (idle) {
      case 'move':
        T[0] = 0.30 + (0.005 * Math.cos(TAU * 2 * this.ph) - 0.004) * mw; T[2] = 0.025 * Math.sin(TAU * 2 * this.ph) * trot * mw;
        T[4] = -0.1 + (this.mode === 'wander' && !this.atSpot && sp < 1 ? 0.55 : 0); T[5] = 0.05 + 0.04 * Math.sin(TAU * 2 * this.ph) + (this.mode === 'wander' && sp < 1 ? 0.35 : 0);
        T[8] = 0.35; break;
      case 'sniff': T[4] = 0.65; T[5] = 0.55 + Math.sin(t * 9) * 0.06; T[6] = Math.sin(t * 1.3) * 0.35 + Math.sin(t * 7) * 0.05; T[8] = 0.25; break;
      case 'eat': T[4] = 0.7; T[5] = 0.6 + Math.abs(Math.sin(t * 10)) * 0.18; T[6] = Math.sin(t * 5) * 0.08; T[8] = 0.3; break;
      case 'sit': hindSit = 1; T[4] = -0.05; T[5] = 0.2 + Math.sin(t * 0.7) * 0.05; T[6] = Math.sin(t * 0.4) * 0.5; T[7] = Math.sin(t * 0.31) * 0.15; T[8] = -0.1; break;
      case 'beg': hindSit = 1; T[4] = -0.25; T[5] = -0.25 + Math.sin(t * 2.2) * 0.05; T[7] = Math.sin(t * 1.4) * 0.22; T[8] = 0; T[10] = 1; break;
      case 'lie': lie = 1; T[0] = 0.148; T[4] = 0.15; T[5] = -0.05; T[6] = Math.sin(t * 0.2) * 0.4; T[8] = -0.6; break;
      case 'up': frontUp = 1; T[4] = 0.55; T[5] = 0.25; T[7] = Math.sin(t * 2) * 0.1; T[10] = 1; break;
      case 'wiggle': T[3] = Math.sin(t * 14) * 0.18; T[6] = Math.sin(t * 14 + 1) * 0.25; T[4] = -0.15; T[5] = -0.1; T[10] = 1; T[8] = 0.4; break;
      default: T[5] = Math.sin(t * 0.6) * 0.12; T[6] = Math.sin(t * 0.37) * 0.45 + Math.sin(t * 2.9) * 0.05; T[4] = Math.sin(t * 0.23) * 0.1; break;
    }
    // the body: sat (hips down, chest up), lying (all of him down), stood up on his back legs (for a kiss)
    if (hindSit) { T[0] = 0.19; T[1] = -0.035; T[2] = -0.55; T[4] += 0.35; T[5] += 0.25; }
    if (frontUp) { T[0] = 0.33; T[1] = -0.03; T[2] = -1.05; }
    // the tail: up and wagging, faster when he's happy
    this.wagK += ((happy ? 1 : idle === 'lie' ? 0.15 : idle === 'move' ? 0.45 : 0.35) - this.wagK) * Math.min(1, dt * 3);
    this.wagPh = (this.wagPh || 0) + dt * (4 + this.wagK * 9);
    T[9] = Math.sin(this.wagPh * TAU * 0.5) * (0.25 + 0.6 * this.wagK);
    T[8] += 0.25 * this.wagK;
    // ease toward it (the gait's quick, the rest smooth)
    const P = this.P, kk = snap ? 1 : 1 - Math.exp(-dt * (idle === 'move' ? 10 : 5));
    for (let i = 0; i < PN.length; i++) P[i] += (T[i] - P[i]) * (i === 9 || i === 3 ? 1 : kk);
    // where he stands: halfway between what's under his front paws and what's under his back ones, tipped to match (over a kerb or up a step his
    // front end goes first, and each paw's on its own bit of floor: above). A bigger drop than he could stand across isn't a step
    const f0 = floorAt(this.x, this.z), hx = Math.sin(this.yaw) * 0.16, hz = Math.cos(this.yaw) * 0.16, near = (f) => Math.abs(f - f0) < 0.2 ? f : f0, ff = near(floorAt(this.x + hx, this.z + hz)), fb = near(floorAt(this.x - hx, this.z - hz)); let fy = (ff + fb) / 2 - Math.abs(ff - fb) * 0.2;      // (a little lower across a step, so the back ones reach)
    const lean = lie || hindSit || frontUp ? 0 : -Math.atan2(ff - fb, 0.34); if (lie || hindSit || frontUp) fy = Math.max(f0, ff, fb); this.slope = snap ? lean : (this.slope || 0) + (lean - (this.slope || 0)) * (1 - Math.exp(-dt * 12));
    const was = this.root.position; if (!snap && was.y > fy && Math.hypot(was.x - this.x, was.z - this.z) < 0.5) fy = clamp(fy, was.y - dt * 1.6, was.y + dt * 2.2);
    const standY = fy;
    // ---- the legs ----
    const B = this.bones, by = P[0], bz = P[1], pitch = P[2] + (this.slope || 0), cp = Math.cos(pitch), spn = Math.sin(pitch);
    const LT = this.LT;
    for (let i = 0; i < 4; i++) {
      const L = LEGS[i], hj = J[L.u], hy0 = hj[1], hz0 = hj[2], ly = hy0 - J.body[1], lz = hz0 - J.body[2];
      // the hip, where the body has it (pitched about the body's middle)
      const hipY = by + ly * cp - lz * spn, hipZ = bz + ly * spn + lz * cp;
      let a1, a2;
      if (L.front && frontUp) { a1 = -0.75 + Math.sin(t * 3 + i) * 0.08; a2 = 1.5; }       // (paws up, a little bend)
      else if (lie) { if (L.front) { a1 = -1.45; a2 = 0.2; } else { a1 = -1.35; a2 = 2.5; } }      // (front legs out in front, back legs tucked)
      else {
        // where the paw goes (in the dog's own frame): stood, under the hip; walking, along its stride
        let fz = hz0, fy = 0.025, lift = 0;
        if (!L.front && (hindSit || frontUp)) { fz = hz0 + (hindSit ? 0.085 : 0.03); if (frontUp) fy += 0.012; }      // (up on his toes: the pads on the floor, not in it)
        else if (L.front && hindSit) fz = hipZ + 0.008 + (idle === 'beg' && i === 0 && Math.sin(t * 1.6) > 0.55 ? 0.05 : 0), lift = idle === 'beg' && i === 0 && Math.sin(t * 1.6) > 0.55 ? 0.07 : 0;
        if (mw > 0.001 && !hindSit && !frontUp) {
          const off = L.w + (L.t - L.w) * trot, p = (this.ph + off) % 1;
          let rel, up = 0;
          if (p < duty) rel = 0.5 - p / duty; else { const w = (p - duty) / (1 - duty), e = w * w * w * (10 - 15 * w + 6 * w * w); rel = -0.5 + e; up = Math.sin(w * Math.PI) * (L.front ? 0.05 : 0.04) * (0.7 + 0.5 * trot); }
          fz += rel * stride * duty * mw; lift += up * mw;
        }
        fy += lift;
        // (on a step, or half on a rug: each paw on what's under it, not all four on one flat floor)
        { const s = Math.sin(this.yaw), c = Math.cos(this.yaw), lx = J[L.l][0], F = this.pawY || (this.pawY = [0, 0, 0, 0]), to = clamp(floorAt(this.x + lx * c + fz * s, this.z - lx * s + fz * c) - standY, -0.17, 0.17); F[i] = snap ? to : F[i] + (to - F[i]) * (1 - Math.exp(-dt * 45)); fy += F[i]; }
        // into the body's frame (unpitch), from the hip
        const dy = fy - hipY, dz = fz - hipZ, ly2 = dy * cp + dz * spn, lz2 = -dy * spn + dz * cp;
        let d = Math.hypot(ly2, lz2); d = clamp(d, 0.06, L1 + L2 - 0.002);
        const th = Math.atan2(-lz2, -ly2), cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), A = Math.acos(cosA);
        const cosB = clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1), Bk = Math.PI - Math.acos(cosB);
        if (L.front) { a1 = th + A; a2 = -Bk; } else { a1 = th - A; a2 = Bk; }
      }
      LT[i * 2] = a1; LT[i * 2 + 1] = a2;
    }
    const LA = this.LA, kl = snap ? 1 : 1 - Math.exp(-dt * (idle === 'move' ? 40 : 7));
    for (let i = 0; i < LEGN; i++) LA[i] += (LT[i] - LA[i]) * kl;
    // ---- onto the bones ----
    B.body.position.set(0, P[0], P[1]);
    B.body.quaternion.setFromEuler(_e.set(pitch, 0, P[3], 'YXZ'));
    B.neck.quaternion.setFromEuler(_e.set(P[4] * 0.5 - (this.slope || 0) * 0.8, P[6] * 0.35, 0, 'YXZ'));
    B.head.quaternion.setFromEuler(_e.set(P[4] * 0.5 + P[5], P[6] * 0.65, P[7], 'YXZ'));
    B.tail.quaternion.setFromEuler(_e.set(P[8], 0, P[9], 'XYZ'));
    const flop = clamp(-P[4] - P[5] - P[2], -0.9, 0.9) * 0.45, sw = idle === 'move' ? Math.sin(TAU * 2 * this.ph) * 0.12 * mw : 0;
    B.earL.quaternion.setFromEuler(_e.set(flop + sw, 0, 0.08 + Math.abs(P[3]) * 0.6));
    B.earR.quaternion.setFromEuler(_e.set(flop - sw, 0, -0.08 - Math.abs(P[3]) * 0.6));
    const tg = Math.max(0.001, P[10]); B.tongue.scale.set(tg, tg, tg); B.tongue.position.z = J.tongue[2] - J.head[2] + (idle === 'move' ? 0.005 * Math.sin(t * 12) : 0);
    for (let i = 0; i < 4; i++) { const L = LEGS[i]; B[L.u].quaternion.setFromAxisAngle(_X, LA[i * 2]); B[L.l].quaternion.setFromAxisAngle(_X, LA[i * 2 + 1]); }
    this.root.position.set(this.x, standY, this.z); this.root.rotation.y = this.yaw;
  }

  // ---------------- you and him ----------------
  // a tap on the screen: how far along the ray he is (Infinity if it misses him)
  rayHit(ray) {
    let best = Infinity;
    const test = (c, r) => { const along = _w.subVectors(c, ray.origin).dot(ray.direction); if (along > 0 && along < best && ray.distanceSqToPoint(c) < r * r) best = along; };
    test(_v.set(0, 0, 0).applyMatrix4(this.bones.body.matrixWorld), 0.17);
    test(this.headPos(_v), 0.11);
    return best;
  }
  // a pet: a heart, a happy wiggle, his tongue out, and Lisa's pleased
  pet(from = 'tap') {
    if (this.petCool > 0) return false;
    this.petCool = 1.4; this.petT = 1.5; this.happyT = 3; this.stillT = 0;
    this.headPos(_w); _w.y += 0.12; this.heart(_w);
    this.g.sfx('aww', _w, 0.35); later(() => this.g.sfx('bark', this.pos, 0.18), 350);
    if (!this.petLine || this.t - this.petLine > 14) { this.petLine = this.t; later(() => this.lisaSay('teddyPet', 3), 700); }
    return true;
  }
  heart(at) { const h = this.hearts.find(s => s.userData.t > 1.3) || this.hearts[0]; h.position.copy(at); h.userData.t = 0; h.userData.x = at.x; h.userData.y = at.y; h.userData.z = at.z; h.visible = true; }
  updateHearts(dt) {
    for (const h of this.hearts) { const u = h.userData; if (!h.visible) continue; u.t += dt; const k = u.t / 1.3;
      if (k >= 1) { h.visible = false; continue; }
      const s = (k < 0.15 ? k / 0.15 * 1.2 : 1.2 - 0.2 * Math.min(1, (k - 0.15) * 4)) * 0.13; h.scale.set(s, s, 1);
      h.position.set(u.x + Math.sin(u.t * 5) * 0.02, u.y + k * 0.35, u.z); h.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1; }
  }
  // a VR hand on him: a pet (a slow hand: a swipe is still a pet, never a slap)
  vrPet(hands) {
    if (this.petCool > 0) return;
    this.bones.body.updateWorldMatrix(true, false);
    const bp = _v.set(0, 0.06, 0).applyMatrix4(this.bones.body.matrixWorld), hp = this.headPos(_u);
    for (const h of hands) { if (!h.tracked || h.held) continue; if (h.pos.distanceTo(bp) < 0.16 || h.pos.distanceTo(hp) < 0.12) { if (this.pet('vr')) h.pulse && h.pulse(0.35, 40); return; } }
  }

  update(dt) {
    this.t += dt;
    // picked up for a cuddle (Lisa: js/xmas/habits.js): held against her chest, facing her, legs tucked; no thinking or walking
    if (this.carriedBy) { const l = this.carriedBy, r = l.rag;
      if (l.down || r.mode !== 'anim') { this.carriedBy = null; this.setMode('follow'); }
      else { this.carryK = Math.min(1, (this.carryK || 0) + dt / 0.5); const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
        r.pos('chest', _w); _w.y -= 0.42 * r.height / 1.68; _w.x += s * 0.2; _w.z += c * 0.2;      // (in her arms, held low against her chest: her face over him)
        const fx = r.root.x + s * 0.45, fz = r.root.z + c * 0.45, fy = floorAt(fx, fz), k = this.carryK * this.carryK * (3 - 2 * this.carryK);
        this.x = fx + (_w.x + s * 0.1 - fx) * k; this.z = fz + (_w.z + c * 0.1 - fz) * k; this.yaw = r.yaw + Math.PI;
        this.stop(); this.speed = 0; this.idle = 'sit'; this.pose(dt);
        this.root.position.set(this.x, fy + (_w.y - fy) * k, this.z); this.root.rotation.y = this.yaw;
        this.updateHearts(dt); return; } }
    this.think(dt);
    this.move(dt);
    this.pose(dt);
    if (this.mode === 'fetch' && this.fetchState === 'bring') this.carryStick();
    this.updateHearts(dt);
  }
  // Michael's stick in his mouth, sideways, held by the middle
  carryStick() {
    const mi = this.g.who('michael'), st = mi && mi.stick; if (!st || st.mode !== 'teddy') return;
    this.mouthPos(_w); const m = st.mesh, s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    _v.set(c, 0, -s);      // (his left, the stick lies across his mouth)
    // stick's own axes: -Y along the shaft (to his right), +Z up (the crook's hook up), X = Y x Z
    const y = _u.copy(_v), z = _Z2.set(0, 1, 0), x = _X2.crossVectors(y, z);
    _m.makeBasis(x, y, z); m.quaternion.setFromRotationMatrix(_m);
    m.position.copy(_w).addScaledVector(_v, st.shaftL * 0.5).addScaledVector(z, 0.035);
  }
}
const _v2a = new THREE.Vector2(), _Z2 = new THREE.Vector3(), _X2 = new THREE.Vector3();
const _s = new THREE.Vector3(), STICK_BITS = [0.5, 0.12, 0.88];
