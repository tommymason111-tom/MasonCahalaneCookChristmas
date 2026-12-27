// THE HEM'S SPRINGS AGAIN (rig.js, STAGE 2: what they do is told there), the very same sums in small pieces, put in place of rig.js's own. (On its own, and rig.js as it was: everybody's ready-made shape (assets/ready) goes by that file,
// and one letter of it different has the lot of them made again on the headset)
import './ragdoll.js'; import * as THREE from 'three'; import { Rig } from './rig.js'; import { seatCloth, seatSwing } from './seating.js'; import { onFloor } from './skirt.js';
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _qI = new THREE.Quaternion(), RINGMAX = 1.3, SITOFF = 0.015;
Rig.prototype.hemStep = function (dt, seen) {
  const H = this.spec.hem, K = H.K, J1 = H.J + 1, N = K * J1, kH = this.spec.kH;
  let C = this.cloth;
  if (!C) { C = this.cloth = { x: new Float32Array(N * 3), pv: new Float32Array(N * 3), t: new Float32Array(N * 3), q: Array.from({ length: N }, () => new THREE.Quaternion()), live: false, cap: H.caps.map(() => [new THREE.Vector3(), new THREE.Vector3()]), rest: [] };
    C.ring = new Float32Array(N); C.lj = new Float32Array(N); C.pt = new Float32Array(N * 3);
    for (let m = 0; m < N; m++) { const q = ((Math.floor(m / J1) + 1) % K) * J1 + m % J1; C.ring[m] = Math.hypot(H.p[m * 3] - H.p[q * 3], H.p[m * 3 + 1] - H.p[q * 3 + 1], H.p[m * 3 + 2] - H.p[q * 3 + 2]); }
    for (let m = 0; m < N; m++) { const j = m % J1; C.rest[m] = j ? Math.hypot(H.p[m * 3] - H.p[m * 3 - 3], H.p[m * 3 + 1] - H.p[m * 3 - 2], H.p[m * 3 + 2] - H.p[m * 3 - 1]) : 0; } }
  const X = C.x, PV = C.pv, T = C.t;
  // (where the skinning carries each point: each bone that carries any of them as a matrix, once a frame, then blended)
  if (!C.ub) { C.ub = [...new Set(H.w.concat(H.w2 || []).flatMap(w => w.filter((_, q) => q % 2 === 0)))]; C.M = new Float64Array(C.ub.length * 12); C.slot = new Map(C.ub.map((b, i) => [b, i * 12])); C.wm = H.w.map(w => w.map((v, q) => q % 2 === 0 ? C.slot.get(v) : v)); C.wm2 = H.w2 ? H.w2.map(w => w.map((v, q) => q % 2 === 0 ? C.slot.get(v) : v)) : null;
    if (this.r.skirtStiff != null && H.segs) { const nc = H.segs.length; C.d0 = new Float32Array(N * nc); C.sd = new Float32Array(N); C.seg = H.segs.map(() => [new THREE.Vector3(), new THREE.Vector3()]);
      for (let m = 0; m < N; m++) { const x = H.p[m * 3], y = H.p[m * 3 + 1], z = H.p[m * 3 + 2]; C.sd[m] = Math.min(1, Math.max(0, (Math.abs(x) / Math.abs(this.r.defs[H.legs[0]].a.x) - 0.4) / 0.4));
        H.segs.forEach((c, ci) => { const ax = c.b[0] - c.a[0], ay = c.b[1] - c.a[1], az = c.b[2] - c.a[2], t = Math.min(1, Math.max(0, ((x - c.a[0]) * ax + (y - c.a[1]) * ay + (z - c.a[2]) * az) / (ax * ax + ay * ay + az * az || 1)));
          C.d0[m * nc + ci] = Math.hypot(x - c.a[0] - ax * t, y - c.a[1] - ay * t, z - c.a[2] - az * t); }); } }
    C.sit = new Float32Array(2); C.hx = Math.abs(this.r.defs[H.legs ? H.legs[0] : 0].a.x) || 0.1; C.ld = H.legs ? H.legs.map(i => { const d = this.r.defs[i]; return d.b.clone().sub(d.a).normalize(); }) : null; }
  // (how far each thigh is lifted from the hips: sitting, the dress goes with the legs instead (w2); walking, as it hangs)
  if (C.wm2) for (let s = 0; s < 2; s++) { _v.copy(C.ld[s]).applyQuaternion(this.Q[H.legs[s]]); _v2.set(0, -1, 0).applyQuaternion(this.Q[this.spec.pelvis]); const a = Math.acos(Math.max(-1, Math.min(1, _v.dot(_v2)))), t = Math.min(1, Math.max(0, (a - 0.8) / 0.5)); C.sit[s] = t * t * (3 - 2 * t); }
  if (!C.f) C.f = new Float64Array(6); C.f[0] = kH; const M = C.M, Q = this.Q, S = this.S, P = this.P, R = this.spec.rest;
  ends(this, H.caps, C.cap);
  if (C.seg) ends(this, H.segs, C.seg);
  for (let u = 0; u < C.ub.length; u++) { const b = C.ub[u], q = Q[b], sc = S[b], o = u * 12, x = q.x, y = q.y, z = q.z, w = q.w;
    const r00 = 1 - 2 * (y * y + z * z), r01 = 2 * (x * y - z * w), r02 = 2 * (x * z + y * w), r10 = 2 * (x * y + z * w), r11 = 1 - 2 * (x * x + z * z), r12 = 2 * (y * z - x * w), r20 = 2 * (x * z - y * w), r21 = 2 * (y * z + x * w), r22 = 1 - 2 * (x * x + y * y);
    M[o] = r00 * sc.x; M[o + 1] = r01 * sc.y; M[o + 2] = r02 * sc.z; M[o + 4] = r10 * sc.x; M[o + 5] = r11 * sc.y; M[o + 6] = r12 * sc.z; M[o + 8] = r20 * sc.x; M[o + 9] = r21 * sc.y; M[o + 10] = r22 * sc.z;
    const rb = R[b]; M[o + 3] = P[b].x - (M[o] * rb.x + M[o + 1] * rb.y + M[o + 2] * rb.z); M[o + 7] = P[b].y - (M[o + 4] * rb.x + M[o + 5] * rb.y + M[o + 6] * rb.z); M[o + 11] = P[b].z - (M[o + 8] * rb.x + M[o + 9] * rb.y + M[o + 10] * rb.z); }
  for (let m = 0; m < N; m++) hangs(C, H, m, J1);
  // (THE LEGS UNDER THE CLOTH, for a model whose clothes and legs are separate pieces (legs.js): at each ring's height, where each
  //  leg is and how thick; the cloth is never inside that, measured straight out from the dress's middle, so a thigh coming
  //  forward carries the front of the dress with it instead of coming through between two chains)
  if (H.env && H.segs) { const K2 = Math.PI / K, ry = _q.copy(this.Q[H.db]); _v.set(0, 0, 1).applyQuaternion(ry); const yaw = Math.atan2(_v.x, _v.z);
    const PU = C.pu || (C.pu = new Float32Array(N)), PP = C.pp || (C.pp = new Float32Array(N)), PT2 = C.pt2 || (C.pt2 = new Float32Array(K));
    if (!C.own) C.own = H.segs.map(g => { const c = H.caps.find(q => q.i === g.i); return (c ? c.own || c.r : 0.06 * kH) + 0.006 * kH; });
    if (!C.seg) C.seg = H.segs.map(() => [new THREE.Vector3(), new THREE.Vector3()]);
    ends(this, H.segs, C.seg);
    for (let j = 1; j < J1; j++) { let ox = 0, oy = 0, oz = 0; for (let k = 0; k < K; k++) { const o = (k * J1 + j) * 3; ox += T[o]; oy += T[o + 1]; oz += T[o + 2]; } ox /= K; oy /= K; oz /= K;
      for (let k = 0; k < K; k++) { const o = (k * J1 + j) * 3, th = 2 * Math.PI * k / K + yaw, ux = Math.sin(th), uz = Math.cos(th), y = T[o + 1], now = (T[o] - ox) * ux + (T[o + 2] - oz) * uz, hc = Math.max(0.02 * kH, now * K2); let far = now;
        for (let ci = 0; ci < H.segs.length; ci++) { const s = C.sit[ci >> 1]; if (s >= 1) continue; const A = C.seg[ci][0], B = C.seg[ci][1], hx = B.x - A.x, hz = B.z - A.z, r = C.own[ci] * (1 + Math.min(0.9, (Math.sqrt(hx * hx + hz * hz) / (Math.abs(B.y - A.y) + 1e-3)) * 0.7) * Math.abs(hx * ux + hz * uz) / (Math.sqrt(hx * hx + hz * hz) + 1e-6)), t = (y - A.y) / ((B.y - A.y) || 1e-6); if (t < -0.05 || t > 1.04) continue; const tt = Math.min(1, Math.max(0, t));
          const cx = A.x + (B.x - A.x) * tt - ox, cz = A.z + (B.z - A.z) * tt - oz, al = cx * ux + cz * uz, pe = Math.abs(cx * uz - cz * ux), w = r + hc; if (al < 0 || pe >= w) continue;
          far = Math.max(far, now + (1 - s) * (al + r * Math.sqrt(1 - (pe / w) * (pe / w)) - now)); }
        PU[k * J1 + j] = far - now; }
      // (and it hangs from there as cloth does: what a knee carries forward carries what hangs under it, and its neighbours each
      //  side part of the way, instead of one chain poking out by itself with a fold either side)
      for (let k = 0; k < K; k++) PU[k * J1 + j] = Math.max(PU[k * J1 + j], 0.9 * (j > 1 ? PU[k * J1 + j - 1] : 0));
      for (let it = 0; it < 2; it++) { for (let k = 0; k < K; k++) PT2[k] = Math.max(PU[k * J1 + j], 0.5 * PU[k * J1 + j] + 0.27 * (PU[((k + 1) % K) * J1 + j] + PU[((k + K - 1) % K) * J1 + j])); for (let k = 0; k < K; k++) PU[k * J1 + j] = PT2[k]; }
      for (let k = 0; k < K; k++) { const o = (k * J1 + j) * 3, th = 2 * Math.PI * k / K + yaw, m = k * J1 + j; let q = PU[m]; if (C.sitK) { const was = PP[m], l = 1.5 * Math.min(dt, 1 / 20); q = Math.min(was + l, Math.max(was - l, q)); } PP[m] = q; if (q > 0) { T[o] += Math.sin(th) * q; T[o + 2] += Math.cos(th) * q; } } } }      // (getting up out of a seat, let out no faster than cloth falls: the thighs going from level to upright flicked it right out and back)
  seatCloth(this.r, C, T, N, J1, seen ? Math.min(dt, 1 / 20) : 1);      // (and sat down, on the seat and over its front edge, not down through it)
  onFloor(T, N, P[0].x, P[0].z, 0.008);      // (where it should hang, where that's down through the floor: lying on it)
  const h = Math.min(dt, 1 / 20);
  let snap = !seen || !C.live || !(h > 0);
  if (!snap) for (let m = 0; m < N; m += J1) if (Math.abs(T[m * 3] - X[m * 3]) + Math.abs(T[m * 3 + 2] - X[m * 3 + 2]) > 0.4) { snap = true; break; }      // (a jump: a teleport, sat down from across the room)
  if (snap) { X.set(T); PV.set(T); C.pt.set(T); C.live = seen; }
  else {
    const F = C.f, PT = C.pt; F[1] = h; F[2] = Math.exp(-2.5 * h); F[3] = 0.07 * kH; F[4] = 1.2 * h;
    for (let m = 0; m < N; m++) swings(C, H, m, J1);
    // (round the hem: neighbouring chains never spread more than 1.3 times as far apart as they hang at rest, so the cloth
    //  between them can't fan out into a stretched panel; then back within reach of where each should hang. Close round the
    //  legs that reach is nearly nothing, so there it stretches only as the skinning itself does, never more)
    for (let it = 0; it < 3; it++) for (let m = 0; m < N; m++) holds(C, m, J1, K);
    for (let m = 0; m < N; m++) within(C, m, J1);
    PT.set(T); if (C.sitK) seatSwing(this.r, C, X, T, N, J1); onFloor(X, N, P[0].x, P[0].z, 0.008);
  }
  // each point's turn: the dress's, swung so its rest line down the chain lies along where the chain should hang (the top
  // ring half of the way, so the waist above it turns smoothly into the cloth). The spring's own lag and swing only shift the
  // cloth, never turn it: turned about its chain on the outside, the dress's inside between the legs swung out through it)
  // (Folded right back on itself, as Karen's jumper is over her lap, that could turn over in a single frame as she got up: it goes round quickly instead, never at once)
  const Qd = this.Q[H.db], SW = C.sw || (C.sw = Array.from({ length: N }, () => new THREE.Quaternion())), most = 20 * h;
  C.f[5] = most; for (let m = 0; m < N; m++) turns(C, H, m, J1, Qd, snap);
};
// (what's done to each point of a hem, a little piece of its own for each: all in one long piece it was so big, and asked for so seldom, that the browser was minutes making it quick, and every sum in it
//  left a number behind till then. C.f: the numbers they share: how tall they are, the time gone by, how much of its swing it keeps, how far and how fast it can go, how far round)
function ends(rig, L, to) { for (let i = 0; i < L.length; i++) { const c = L[i], a = c.a, b = c.b; rig.D(c.i, _v3.set(a[0], a[1], a[2]), to[i][0]); rig.D(c.i, _v3.set(b[0], b[1], b[2]), to[i][1]); } }
function hangs(C, H, m, J1) { const M = C.M, T = C.t, kH = C.f[0];
    const w = C.wm[m], px = H.p[m * 3], py = H.p[m * 3 + 1], pz = H.p[m * 3 + 2]; let tx = 0, ty = 0, tz = 0;
    for (let q = 0; q < w.length; q += 2) { const o = w[q], k = w[q + 1]; tx += k * (M[o] * px + M[o + 1] * py + M[o + 2] * pz + M[o + 3]); ty += k * (M[o + 4] * px + M[o + 5] * py + M[o + 6] * pz + M[o + 7]); tz += k * (M[o + 8] * px + M[o + 9] * py + M[o + 10] * pz + M[o + 11]); }
    if (C.wm2 && m % J1 && (C.sit[0] > 0 || C.sit[1] > 0)) { const sL = Math.min(1, Math.max(0, (px / C.hx + 1.3) / 2.6)), f = sL * C.sit[0] + (1 - sL) * C.sit[1];
      if (f > 0) { const w2 = C.wm2[m]; let ux = 0, uy = 0, uz = 0; for (let q = 0; q < w2.length; q += 2) { const o = w2[q], k = w2[q + 1]; ux += k * (M[o] * px + M[o + 1] * py + M[o + 2] * pz + M[o + 3]); uy += k * (M[o + 4] * px + M[o + 5] * py + M[o + 6] * pz + M[o + 7]); uz += k * (M[o + 8] * px + M[o + 9] * py + M[o + 10] * pz + M[o + 11]); }
        tx += (ux - tx) * f; ty += (uy - ty) * f; tz += (uz - tz) * f; } }
    // (a tight dress (skirtStiff), sitting: never nearer a leg than it hangs off it standing, and a little more, so a knee or a
    //  calf bent up under it can't come through between the chains. Walking it hangs as before. Only the dress round each leg's own side: between the
    //  legs and behind them it was pushed both ways at once; and a full skirt stands off the legs anyway)
    if (C.d0 && m % J1) { const sd = C.sd[m], fs = C.wm2 ? Math.min(1, 2 * ((Math.min(1, Math.max(0, (px / C.hx + 1.3) / 2.6))) * C.sit[0] + (1 - Math.min(1, Math.max(0, (px / C.hx + 1.3) / 2.6))) * C.sit[1])) : 0;
      if (sd * fs > 0) for (let ci = 0; ci < H.segs.length; ci++) { if ((H.segs[ci].a[0] > 0) !== (px > 0)) continue; const A = C.seg[ci][0], B = C.seg[ci][1], r = (C.d0[m * H.segs.length + ci] + SITOFF * kH) * sd * fs;
        const ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, t = Math.min(1, Math.max(0, ((tx - A.x) * ax + (ty - A.y) * ay + (tz - A.z) * az) / (ax * ax + ay * ay + az * az || 1)));
        const dx = tx - (A.x + ax * t), dy = ty - (A.y + ay * t), dz = tz - (A.z + az * t), d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < r && d > 1e-6) { const k = r / d; tx = A.x + ax * t + dx * k; ty = A.y + ay * t + dy * k; tz = A.z + az * t + dz * k; } } }
    T[m * 3] = tx; T[m * 3 + 1] = ty; T[m * 3 + 2] = tz; }
function swings(C, H, m, J1) { const X = C.x, PV = C.pv, T = C.t, PT = C.pt, F = C.f, kH = F[0], h = F[1], drag = F[2], lim = F[3], vmax = F[4];
    const j = m % J1, o = m * 3;
      if (!j) { X[o] = T[o]; X[o + 1] = T[o + 1]; X[o + 2] = T[o + 2]; PV[o] = T[o]; PV[o + 1] = T[o + 1]; PV[o + 2] = T[o + 2]; return; }
      const f = 1 - Math.exp(-(26 - 3 * j) * h);      // (the pull to where it should hang: firmer high up, looser at the hem)
      for (let c = 0; c < 3; c++) { const x = X[o + c], v = (x - PV[o + c]) * drag; PV[o + c] = x; X[o + c] = x + v + (T[o + c] - x - v) * f; }
      // (and never faster than 1.2 m/s against where it should hang: a sudden turn can't fling it out)
      { const ex = X[o] - PV[o] - (T[o] - PT[o]), ey = X[o + 1] - PV[o + 1] - (T[o + 1] - PT[o + 1]), ez = X[o + 2] - PV[o + 2] - (T[o + 2] - PT[o + 2]), ev = Math.sqrt(ex * ex + ey * ey + ez * ez);
        if (ev > vmax) { const k = 1 - vmax / ev; X[o] -= ex * k; X[o + 1] -= ey * k; X[o + 2] -= ez * k; } }
      // (its length from the point above)
      const u = o - 3; let dx = X[o] - X[u], dy = X[o + 1] - X[u + 1], dz = X[o + 2] - X[u + 2]; const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, R = C.rest[m];
      if (L > 1.03 * R || L < 0.85 * R) { const k = Math.min(1.03 * R, Math.max(0.85 * R, L)) / L; X[o] = X[u] + dx * k; X[o + 1] = X[u + 1] + dy * k; X[o + 2] = X[u + 2] + dz * k; }
      // (off the legs)
      let room = Infinity;
      for (let ci = 0; ci < H.caps.length; ci++) { const A = C.cap[ci][0], B = C.cap[ci][1], rc = H.caps[ci].r;
        const ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, t = Math.min(1, Math.max(0, ((X[o] - A.x) * ax + (X[o + 1] - A.y) * ay + (X[o + 2] - A.z) * az) / (ax * ax + ay * ay + az * az || 1)));
        // (and never nearer the leg than where it should hang is, up to the leg's own thickness: a dress hanging close to the leg
        //  isn't left behind for the knee or calf to come through it)
        const tt = Math.min(1, Math.max(0, ((T[o] - A.x) * ax + (T[o + 1] - A.y) * ay + (T[o + 2] - A.z) * az) / (ax * ax + ay * ay + az * az || 1)));
        const e0 = T[o] - (A.x + ax * tt), e1 = T[o + 1] - (A.y + ay * tt), e2 = T[o + 2] - (A.z + az * tt), dT = Math.sqrt(e0 * e0 + e1 * e1 + e2 * e2), r = Math.max(rc, Math.min(0.98 * dT, H.caps[ci].own || 0));
        room = Math.min(room, dT - (H.caps[ci].own || rc));
        dx = X[o] - (A.x + ax * t); dy = X[o + 1] - (A.y + ay * t); dz = X[o + 2] - (A.z + az * t); const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < r && d > 1e-6) { const k = r / d; X[o] = A.x + ax * t + dx * k; X[o + 1] = A.y + ay * t + dy * k; X[o + 2] = A.z + az * t + dz * k; } }
      // (never far from where it should hang)
      // (as far as it hangs off the nearest leg's skin: a dress close round the calf or the back of the knee can't be left behind
      //  for the leg to come through it between the chains)
      dx = X[o] - T[o]; dy = X[o + 1] - T[o + 1]; dz = X[o + 2] - T[o + 2]; const e = Math.sqrt(dx * dx + dy * dy + dz * dz), lj = lim * j / H.J * Math.min(1, Math.max(0, room / (0.06 * kH)));
      if (e > lj) { const k = lj / e; X[o] = T[o] + dx * k; X[o + 1] = T[o + 1] + dy * k; X[o + 2] = T[o + 2] + dz * k; }
      C.lj[m] = lj;
    }
function holds(C, m, J1, K) { const X = C.x;
    const j = m % J1; if (!j) return; const q = ((Math.floor(m / J1) + 1) % K) * J1 + j, a = m * 3, b = q * 3;
      const dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), mx = RINGMAX * C.ring[m];
      if (d > mx) { const k = 0.5 * (d - mx) / d; X[a] += dx * k; X[a + 1] += dy * k; X[a + 2] += dz * k; X[b] -= dx * k; X[b + 1] -= dy * k; X[b + 2] -= dz * k; } }
function within(C, m, J1) { const X = C.x, T = C.t;
    if (!(m % J1)) return; const o = m * 3, dx = X[o] - T[o], dy = X[o + 1] - T[o + 1], dz = X[o + 2] - T[o + 2], e = Math.sqrt(dx * dx + dy * dy + dz * dz), lj = C.lj[m];
      if (e > lj) { const k = lj / e; X[o] = T[o] + dx * k; X[o + 1] = T[o + 1] + dy * k; X[o + 2] = T[o + 2] + dz * k; } }
function turns(C, H, m, J1, Qd, snap) { const T = C.t, SW = C.sw, most = C.f[5];
    const j = m % J1, a = j ? m - 1 : m, b = j ? m : m + 1;
    _v.set(H.p[b * 3] - H.p[a * 3], H.p[b * 3 + 1] - H.p[a * 3 + 1], H.p[b * 3 + 2] - H.p[a * 3 + 2]).applyQuaternion(Qd).normalize();
    _v2.set(T[b * 3] - T[a * 3], T[b * 3 + 1] - T[a * 3 + 1], T[b * 3 + 2] - T[a * 3 + 2]).normalize();
    _q.setFromUnitVectors(_v, _v2); if (!j) _q.slerp(_qI, 0.5); const a2 = snap ? 0 : SW[m].angleTo(_q); if (a2 > most) SW[m].slerp(_q, most / a2); else SW[m].copy(_q); C.q[m].copy(SW[m]).multiply(Qd); }
