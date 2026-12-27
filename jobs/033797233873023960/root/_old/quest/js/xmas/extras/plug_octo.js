// WHO LIVES UNDER THE POOL (plug.js): an octopus in a Christmas hat. One skin over seventy-odd bones, so it's one draw (tools/things/plug.py made its head, an eye, a lid and an
// arm stood straight up). Nothing here's played back: every arm's told where to put its tip and bends itself into the curve that gets there, sliding up out of the hole as far as
// that takes, so it can wave, take your hand, or pick its plug up from wherever it was left.
//
//   new Octo(things)     .mesh, stood at the hole (nought's the middle of it, on the pool's floor; facing +z)
//   arm(i, d, h, a, k)   arm i: its tip d out from the middle, h up, a round from the front; k how far out of the hole it's come, 0 to 1
//   pose(dt)             every picture, once they've all been told: head, eyes, lids, arms
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const EYE = [0.127, 0.486, 0.196], N = 9, LONG = 1.45, SEG = LONG / N, REACH = 1.30, BASE = 0.150, FIRST = 6;      // (metres. REACH: the last bit beyond it only curls. FIRST: the arms' bones come after the head's own)
export const ARMS = [0.62, -0.62, 1.42, -1.42, 2.2, -2.2, Math.PI];
const clamp = THREE.MathUtils.clamp, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Octo {
  constructor(things) { if (things) for (const _ of this.build(things)); }
  // (the same a piece at a time, with a breather between: await Octo.slowly(things, step))
  static async slowly(things, step) { const o = new Octo(null); for (const _ of o.build(things)) await step(); return o; }
  *build(things) {
    const part = (id) => things.parts(id)[0], mat = part('pl-octo')[1], bones = [], L = [], bone = (p, x = 0, y = 0, z = 0) => { const b = new THREE.Bone(); b.position.set(x, y, z); if (p) p.add(b); bones.push(b); return b; };
    const root = this.root = bone(null), head = this.head = bone(root); this.eyes = [-1, 1].map(s => bone(head, s * EYE[0], EYE[1], EYE[2])); this.lids = [-1, 1].map(s => { const b = bone(head, s * EYE[0], EYE[1], EYE[2]); b.rotation.y = s * 0.16; return b; });
    this.arms = ARMS.map((a, i) => { const base = new THREE.Group(); base.rotation.y = a; base.position.set(Math.sin(a) * BASE, 0, Math.cos(a) * BASE); root.add(base); const B = []; let p = base; for (let j = 0; j < N; j++) { p = bone(p, 0, j ? SEG : 0, 0); B.push(p); } return { a, base, B, ph: i * 1.7, d: 0.6, h: 0.3, t: a, k: 0, wave: 0, curl: 0.5 }; });
    root.updateMatrixWorld(true); yield;
    // (each piece wears its own bone; an arm's shared out along its length between the two nearest)
    const put = (id, to, by) => { const g = part(id)[0].clone(), n = g.attributes.position.count, P = g.attributes.position, I = new Uint8Array(n * 4), W = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const [a, b, w] = by(P.getY(i)); I[i * 4] = a; I[i * 4 + 1] = b; W[i * 4] = 1 - w; W[i * 4 + 1] = w; } g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.applyMatrix4(to.matrixWorld); L.push(g); };
    put('pl-octo', head, () => [1, 0, 0]); yield; this.eyes.forEach((b, i) => put('pl-eye', b, () => [2 + i, 0, 0])); this.lids.forEach((b, i) => put('pl-lid', b, () => [4 + i, 0, 0]));
    for (const [i, A] of this.arms.entries()) { put('pl-arm', A.base, (y) => { const f = clamp(y / SEG - 0.5, 0, N - 1), j = Math.min(N - 2, Math.floor(f)), b = FIRST + i * N + j; return [b, b + 1, f - j]; }); yield; }
    const g = this.geo = mergeGeometries(L, false); for (const q of L) q.dispose(); const m = this.mesh = new THREE.SkinnedMesh(g, mat); m.name = 'somebody down there'; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.live = true; m.add(root); this.skel = new THREE.Skeleton(bones); m.bind(this.skel, new THREE.Matrix4());
    this.t = 0; this.up = 0; this.yaw = this.pitch = 0; this.look = { yaw: 0, pitch: 0 }; this.blink = 1.5; this.shut = 0; this.happy = 0; this.tip = new THREE.Vector3();
  }
  arm(i, d, h, a = ARMS[i], k = 1) { const A = this.arms[i]; A.wd = d; A.wh = h; A.wa = a; A.wk = k; }
  snap() { for (const A of this.arms) { A.d = A.wd; A.h = A.wh; A.t = A.wa; A.k = A.wk; } }
  // up: how far out its head is (0: gone). look: which way it's looking, from straight ahead
  pose(dt) {
    this.t += dt; const t = this.t, H = this.head, u = this.up; H.position.y = -1.22 * (1 - u) + (u > 0.9 ? Math.sin(t * 1.9) * 0.012 : 0); const tight = clamp(1 - Math.abs(u - 0.55) * 2.4, 0, 1), beat = Math.sin(t * 1.9) * 0.012 + this.happy * Math.sin(t * 11) * 0.03; H.scale.set(1 - 0.10 * tight + beat, 1 + 0.12 * tight - beat, 1 - 0.10 * tight + beat);      // (squeezed thin as it comes through)
    this.yaw = damp(this.yaw, clamp(this.look.yaw, -0.9, 0.9), 4, dt); this.pitch = damp(this.pitch, clamp(this.look.pitch, -0.35, 0.5), 4, dt); H.rotation.set(-this.pitch * 0.45, this.yaw, Math.sin(t * 1.1) * 0.05 + this.happy * Math.sin(t * 9) * 0.06);
    if ((this.blink -= dt) < 0) { this.blink = 1.8 + ((t * 7.3) % 1) * 2.6; this.shut = 0.17; } if (this.shut > 0) this.shut -= dt; const lid = this.shut > 0 ? 1.12 : -0.82 + 0.25 * this.happy; for (const b of this.lids) b.rotation.x = damp(b.rotation.x, lid, 34, dt); for (const b of this.eyes) b.rotation.set(-clamp(this.look.pitch - this.pitch * 0.45, -0.3, 0.42), clamp(this.look.yaw - this.yaw, -0.4, 0.4), 0);
    for (let i = 0; i < this.arms.length; i++) { const A = this.arms[i]; A.d = damp(A.d, A.wd, 5, dt); A.h = damp(A.h, A.wh, 5, dt); A.k = damp(A.k, A.wk, 4, dt); A.t += turnTo(A.wa - A.t) * (1 - Math.exp(-5 * dt)); this.bend(A, t); }
  }
  // the one even curve that starts straight up at the hole and ends at (d, h): how much it turns altogether is twice the angle it's off straight up, and that gives how long it is
  bend(A, t) {
    const d = Math.max(0.03, A.d - BASE), th = 2 * Math.atan2(d, A.h), full = Math.min(REACH, th * d / Math.max(1e-4, 1 - Math.cos(th))), long = full * clamp(A.k, 0, 1), under = REACH - long, turn = th / full; A.base.rotation.y = A.t; A.base.position.set(Math.sin(A.t) * BASE, -under - 0.02, Math.cos(A.t) * BASE);
    for (let j = 0; j < N; j++) { const s0 = j * SEG, s1 = s0 + SEG, on = Math.max(0, Math.min(s1, REACH) - Math.max(s0, under)), free = clamp((s1 - under) / 0.5, 0, 1) * j / N, b = A.B[j]; b.rotation.set(turn * on + Math.sin(t * 1.5 + j * 0.8 + A.ph) * 0.05 * free - (j >= N - 2 ? A.curl * clamp(A.k * 1.5, 0, 1) : 0), 0, Math.sin(t * 1.2 + j * 0.7 + A.ph * 2) * 0.10 * free + A.wave * Math.sin(t * 6.5 - j * 0.55) * 0.30 * free); }
  }
  // where arm i's tip has got to (the world)
  tipOf(i, out = this.tip) { const b = this.arms[i].B[N - 1]; b.updateWorldMatrix(true, false); return out.set(0, SEG * 0.6, 0).applyMatrix4(b.matrixWorld); }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.skel.dispose(); }
}
