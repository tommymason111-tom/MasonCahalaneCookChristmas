// Virtual hands instead of controllers.
//  • Holding Quest controllers: a hand model is wrapped around each controller
//    and its fingers curl with the trigger (index finger) and grip (other
//    fingers); the thumb lowers when it touches a button or the stick.
//  • Hand tracking: three.js's XRHandModelFactory drives the same hand model
//    from your real finger joints.
// The hand models (assets/hands/*.glb) are the WebXR Input Profiles "generic
// hand" (MIT licence). Their bones use the WebXR joint layout:
// -Z points toward the fingertips, +Y out of the back of the hand.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const FINGERS = {
  thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
  index: ['index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip'],
  middle: ['middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip'],
  ring: ['ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip'],
  pinky: ['pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip'],
};
// [joint index to bend at, radians at full curl]
export const BENDS = {
  thumb: [[0, 0.35], [1, 0.6], [2, 0.7]],
  index: [[1, 1.45], [2, 1.65], [3, 1.0]],
  middle: [[1, 1.5], [2, 1.7], [3, 1.0]],
  ring: [[1, 1.55], [2, 1.7], [3, 1.0]],
  pinky: [[1, 1.6], [2, 1.6], [3, 1.0]],
};

// Where the wrist sits relative to the controller's grip space (see README for
// the convention). Tuned by rendering the hand around the Quest controller model.
export const MOUNT = {
  right: { pos: [0.03, 0.07, 0.035], euler: [0, 0, 0] },
  left: { pos: [-0.03, 0.07, 0.035], euler: [0, 0, 0] },
};

const GRIP_TILT = 1.3;          // radians
// the fist those fingers make, in the hand's own space as it's drawn (measured from its bones, tilt and all): the line down the middle of it, from the thumb's
// side to the little finger's, and the way the knuckles face. (The right hand's: the left's is its mirror. hold.js puts things along it)
export const FISTLINE = [-0.10497, -0.84778, 0.51986], KNUCKLES = [0.00001, -0.52275, -0.85248];
const loader = new GLTFLoader();
const NOUGHT = new THREE.Vector3(), STILL = new THREE.Quaternion(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _ax = new THREE.Vector3();

// The scanned hand stops in a ragged cut just past the wrist, and you look at your own hands from behind, straight into
// it. So trim the hand to a clean ring and carry on with a short forearm, coloured from the skin at the ring, that fades
// out along its length. The hand itself stays solid; only the forearm is see-through.
const TRIM = 0.007, ARM = 0.10, ROUND = 40, RINGS = 14;
function forearm(mesh, rest, knuckle) {
  const geo = mesh.geometry, P = geo.attributes.position, UV = geo.attributes.uv, N = geo.attributes.normal, img = mesh.material.map?.image; if (!img || !UV) return null;
  const wrist = rest.p, d = wrist.clone().sub(knuckle).normalize(), u = new THREE.Vector3(1, 0, 0).addScaledVector(d, -d.x).normalize(), w = new THREE.Vector3().crossVectors(d, u), v = new THREE.Vector3();
  const t = new Float32Array(P.count); for (let i = 0; i < P.count; i++) t[i] = v.fromBufferAttribute(P, i).sub(wrist).dot(d);
  const old = geo.index.array, keep = [], near = [];
  for (let i = 0; i < old.length; i += 3) { const f = [old[i], old[i + 1], old[i + 2]], lo = Math.min(t[f[0]], t[f[1]], t[f[2]]); if (lo >= TRIM) continue; keep.push(...f); if (lo > TRIM - 0.03) near.push(f); }
  for (const i of new Set(keep)) if (t[i] > TRIM) { v.fromBufferAttribute(P, i).addScaledVector(d, TRIM - t[i]); P.setXYZ(i, v.x, v.y, v.z); }
  geo.setIndex(keep); P.needsUpdate = true;
  // the ring: where a line from the middle of the arm meets the skin, all the way round
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 256, 256); const px = g.getImageData(0, 0, 256, 256).data;
  const mid = new THREE.Vector3(); let n = 0; for (const f of near) for (const i of f) if (t[i] > -0.004) { mid.add(v.fromBufferAttribute(P, i)); n++; } mid.divideScalar(n || 1); mid.addScaledVector(d, TRIM - 0.0006 - mid.clone().sub(wrist).dot(d));
  const ray = new THREE.Ray(mid), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), hit = new THREE.Vector3(), bc = new THREE.Vector3(), ring = [];
  for (let k = 0; k < ROUND; k++) {
    const q = k / ROUND * Math.PI * 2, dir = u.clone().multiplyScalar(Math.cos(q)).addScaledVector(w, Math.sin(q)); ray.direction.copy(dir); let best = null;
    for (const f of near) { A.fromBufferAttribute(P, f[0]); B.fromBufferAttribute(P, f[1]); C.fromBufferAttribute(P, f[2]); if (!ray.intersectTriangle(A, B, C, false, hit)) continue; const r = hit.distanceTo(mid); if (best && r <= best.r) continue;
      THREE.Triangle.getBarycoord(hit, A, B, C, bc); const mix = (at, z) => [0, 1, 2].slice(0, z).map(c => at.getComponent(f[0], c) * bc.x + at.getComponent(f[1], c) * bc.y + at.getComponent(f[2], c) * bc.z), [x, y] = mix(UV, 2), o = (Math.min(255, Math.max(0, Math.floor(y * 256))) * 256 + Math.min(255, Math.max(0, Math.floor(x * 256)))) * 4;
      best = { r, n: new THREE.Vector3(...mix(N, 3)).normalize(), c: new THREE.Color().setRGB(px[o] / 255, px[o + 1] / 255, px[o + 2] / 255, THREE.SRGBColorSpace) }; }
    ring.push(best && { ...best, dir });
  }
  if (ring.some(r => !r)) return null;
  const avg = new THREE.Color(0, 0, 0); let R = 0; for (const r of ring) { avg.r += r.c.r / ROUND; avg.g += r.c.g / ROUND; avg.b += r.c.b / ROUND; R += r.r / ROUND; }
  const pos = [], nor = [], col = [], ix = [], S = THREE.MathUtils.smoothstep;
  for (let j = 0; j < RINGS; j++) { const e = j / (RINGS - 1), far = S(e, 0, 0.8), alpha = 1 - S(e, 0.08, 0.96), wide = 1 + 0.2 * S(e, 0.05, 1);
    for (const r of ring) { const c = r.c.clone().lerp(avg, S(e, 0, 0.45)), m = r.n.clone().lerp(r.dir, far).normalize(); v.copy(mid).addScaledVector(d, e * ARM - 0.0004).addScaledVector(r.dir, (r.r * (1 - far * 0.5) + R * far * 0.5) * wide); pos.push(v.x, v.y, v.z); nor.push(m.x, m.y, m.z); col.push(c.r, c.g, c.b, alpha); } }
  for (let j = 0; j < RINGS - 1; j++) for (let k = 0; k < ROUND; k++) { const a = j * ROUND + k, b = j * ROUND + (k + 1) % ROUND; ix.push(a, b, a + ROUND, b, b + ROUND, a + ROUND); }
  const G = new THREE.BufferGeometry(); G.setIndex(ix); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: SKIN.color, vertexColors: true, transparent: true, roughness: 0.7, metalness: 0, envMapIntensity: 0.6 })); m.frustumCulled = false;
  const arm = new THREE.Group(); arm.name = 'forearm'; arm.add(m); arm.matrixAutoUpdate = false; arm.matrix.compose(rest.p, rest.q, new THREE.Vector3(1, 1, 1)).invert(); return arm;
}

export class ControllerHand {
  constructor(side) {
    this.side = side;
    this.root = new THREE.Group();
    this.root.visible = false;
    this.curl = { thumb: 0.2, index: 0.2, middle: 0.3, ring: 0.3, pinky: 0.3 };
    this.opp = [0, 0]; this.oppTo = null; this.oppK = 0.35;
    this.seat = new THREE.Group(); this.root.add(this.seat); this.seated = false; this.seatTo = null;      // (the whole hand turned to suit what's in it: palm up under a tray)
    this.ready = false;
  }

  async load(baseUrl = './assets/hands/') {
    const gltf = await loader.loadAsync(`${baseUrl}${this.side}.glb`);
    const model = gltf.scene;
    model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.material = skinMaterial(o.material); } });
    this.bones = {};
    for (const chain of Object.values(FINGERS)) for (const n of chain) this.bones[n] = model.getObjectByName(n);
    this.bones.wrist = model.getObjectByName('wrist');
    this.rest = {};
    for (const [n, b] of Object.entries(this.bones)) this.rest[n] = { p: b.position.clone(), q: b.quaternion.clone() };
    this.model = model;
    this.seat.add(model);
    model.traverse(o => { if (o.isSkinnedMesh) this.arm = forearm(o, this.rest.wrist, this.rest['middle-finger-phalanx-proximal'].p); });
    if (this.arm) this.bones.wrist.add(this.arm);
    this.applyMount();
    { const m = this.side === 'left' ? -1 : 1, w = this.bones.wrist.parent; this.root.updateMatrixWorld(true); _m.copy(w.matrixWorld).invert().multiply(this.root.matrixWorld); this.thumbA = new THREE.Vector3(...FISTLINE).setX(FISTLINE[0] * m).transformDirection(_m); this.thumbF = new THREE.Vector3(...KNUCKLES).transformDirection(_m); }
    this.ready = true;
    this.update();
  }

  // Place the model so its wrist joint lands on the mount pose.
  applyMount() {
    const w = this.rest.wrist, m = MOUNT[this.side];
    // basis of the wrist in grip space. The controller handle runs along the grip's
    // Z axis, so the fingers wrap around Z: back of hand faces outward (+X right
    // hand, -X left), knuckles point down (-Y), forearm goes up the grip's +Y.
    const s = this.side === 'right' ? 1 : -1;
    const Y = new THREE.Vector3(s, 0, 0), Z = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3().crossVectors(Y, Z);
    _m.makeBasis(X, Y, Z);
    _q.setFromRotationMatrix(_m).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...m.euler)));
    _m.compose(new THREE.Vector3(...m.pos), _q, new THREE.Vector3(1, 1, 1));
    _m2.compose(w.p, w.q, new THREE.Vector3(1, 1, 1)).invert();
    _m.multiply(_m2);
    // tipped forward round the grip's X axis: held up, the hand points ahead along the controller, not at the floor
    _m.premultiply(_m2.makeRotationX(GRIP_TILT));
    this.model.matrixAutoUpdate = false;
    this.model.matrix.copy(_m);
  }

  // what this way of holding asks of the thumb and the hand itself (hold.js, grips.js). Asked afresh each picture: not asked, they go back to how they were
  ask(pose) { this.oppTo = (pose && pose.opp) || null; this.seatTo = (pose && pose.seat && pose.seat[this.side]) || null; }

  // Simple forward kinematics: bend each finger at its knuckles.
  update() {
    if (!this.bones) return;
    const T = this.seatTo; this.seatTo = null; if (T || this.seated) { const P = this.seat.position, R = this.seat.quaternion; if (T) { P.lerp(T.p, this.oppK); R.slerp(T.q, this.oppK); this.seated = true; } else { P.lerp(NOUGHT, this.oppK); R.slerp(STILL, this.oppK); if (P.lengthSq() < 1e-8 && Math.abs(R.w) > 0.99999) { P.set(0, 0, 0); R.identity(); this.seated = false; } } }
    // the thumb, swung across to the far side of whatever's in the hand (oppTo: how far round the fist's line, and how far down towards the fingers, in
    // radians: grips.js. Asked for afresh each picture, so it goes back by itself). Curling alone leaves it lying along the top of the fist
    const O = this.oppTo, o = this.opp; for (let i = 0; i < 2; i++) o[i] += ((O ? O[i] : 0) - o[i]) * this.oppK; this.oppTo = null;
    for (const [finger, chain] of Object.entries(FINGERS)) {
      const c = THREE.MathUtils.clamp(this.curl[finger], 0, 1);
      const P = chain.map(n => this.rest[n].p.clone()), Q = chain.map(n => this.rest[n].q.clone());
      if (finger === 'thumb' && (Math.abs(o[0]) > 0.001 || Math.abs(o[1]) > 0.001)) { const s = this.side === 'left' ? -1 : 1; _q.setFromAxisAngle(this.thumbA, o[0] * s).multiply(_q2.setFromAxisAngle(this.thumbF, o[1] * s)); for (let k = 1; k < 4; k++) P[k].sub(P[0]).applyQuaternion(_q).add(P[0]); for (let k = 0; k < 4; k++) Q[k].premultiply(_q); }
      for (const [j, full] of BENDS[finger]) {
        _ax.set(1, 0, 0).applyQuaternion(Q[j]);
        _q.setFromAxisAngle(_ax, -full * c);
        for (let k = j + 1; k < chain.length; k++) P[k].sub(P[j]).applyQuaternion(_q).add(P[j]);
        for (let k = j; k < chain.length; k++) Q[k].premultiply(_q);
      }
      chain.forEach((n, i) => { this.bones[n].position.copy(P[i]); this.bones[n].quaternion.copy(Q[i]); });
    }
  }

  // Drive the fingers from the controller's buttons.
  fromGamepad(gp, holding) {
    if (!gp) return;
    const b = gp.buttons, val = (i) => (b[i] ? b[i].value : 0), touch = (i) => !!(b[i] && (b[i].touched || b[i].pressed));
    const trig = val(0), grip = val(1);
    const k = 0.35;   // smoothing
    if (holding && typeof holding === 'object') { this.ask(holding); for (const f in this.curl) this.curl[f] += ((holding[f] ?? 0.6) - this.curl[f]) * k; this.update(); return; }      // (a pose per grip: grips.js POSES)
    const tgt = {
      // holding: fingers close exactly round the item (holding = that curl), no further
      index: holding ? holding : 0.28 + 0.72 * trig,
      middle: holding ? holding : 0.38 + 0.62 * grip,
      ring: holding ? holding : 0.42 + 0.58 * grip,
      pinky: holding ? holding : 0.45 + 0.55 * grip,
      thumb: (touch(3) || touch(4) || touch(5) || holding) ? 0.75 : 0.32,
    };
    for (const f in tgt) this.curl[f] += (tgt[f] - this.curl[f]) * k;
    this.update();
  }
}

// The hands' own painted skin (tools/makehands.py), tinted to whoever you're playing as.
export const SKIN = { color: new THREE.Color(1, 1, 1) };
function skinMaterial(old) {
  if (!old?.map) return new THREE.MeshLambertMaterial({ color: 0xe0ac8a });
  for (const t of [old.map, old.normalMap, old.roughnessMap]) if (t) t.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ color: SKIN.color, map: old.map, normalMap: old.normalMap, normalScale: new THREE.Vector2(0.9, 0.9), roughnessMap: old.roughnessMap, roughness: 1, metalness: 0, envMapIntensity: 0.6 });
}

// Same material for tracked hands (XRHandModelFactory), applied once its mesh loads.
export function skinTrackedHand(handModel) {
  const fix = () => handModel.traverse(o => { if (o.isMesh && !o.userData.skinned) { o.material = skinMaterial(o.material); o.userData.skinned = true; } });
  const iv = setInterval(() => { fix(); if (handModel.children.length) { fix(); clearInterval(iv); } }, 250);
}
