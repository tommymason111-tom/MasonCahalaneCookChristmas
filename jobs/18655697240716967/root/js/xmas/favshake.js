// NAN'S HANGRY: MICHAEL'S SECRET HANDSHAKE (favours.js runs it: his first one). High five, fist bump, then the one he and Paul really do: grab hands, turn
// them over till both palms are face down with the thumbs still linked, and off it goes like a bird, wings tilting left and right, up to the sky, letting
// go near the top (birdshake.js is the same thing for the two of them; the hands here are put the same way).
// It's his LEFT hand, his stick's in the other, so it's your left as well (the right does if that's the one you give him). In a headset it's all your own hand:
// tilt it and the bird tilts, lift it and up it goes, and he follows you. It can't be got wrong: anything like a flap's a flap, it climbs a little by itself
// once it's going, and it lets go for you if you don't. On a screen each tap's a beat of the wings.
import * as THREE from 'three';
import { HABITS } from './habits.js';
import { POSES } from './grips.js';
import { aimMix, floorY } from './feednan.js';
import { TheirHands, target, yours, thumbOf, drawAt, drawOwn } from './favhands.js';
import { easy, on, done, waiting, stepIn, follow, sign, fingers } from './favours2.js';

const V3 = THREE.Vector3, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, pick = (a) => a[Math.floor(Math.random() * a.length)];
const _a = new V3(), _b = new V3(), _U = new V3(), _W = new V3(), _D = new V3(), _R = new V3(), _qy = new THREE.Quaternion(), Y = new V3(0, 1, 0);
const FEATHER = ['#ffffff', '#f3e3c8', '#d9b48a', '#ffd400'];

// how he stands for it: his left hand up, or a fist, or in it with you (the arm's put there exactly: favhands.js); looking up after the bird as it goes
HABITS.fv_shake = { dur: 60, keep: true, hand: true, pose(c, r, u, e, t, h) {
  // (from one to the next, straight across: started again each time, his arm dropped to his side and whipped back up in between)
  const n = h.n || 0, x = h.nT == null ? 1 : clamp((t - h.nT) / 0.42, 0, 1), k = x * x * (3 - 2 * x); if (k < 1) { shape(r, h.n0, h, e, t); shape(r, n, h, e * k, t); } else shape(r, n, h, e, t);
  if (n < 2) fingers(r, 'lArmL', n ? 1 : 0.04); aimMix(r, 'uArmR', -0.3, -0.95, -0.06, e * 0.7); aimMix(r, 'lArmR', -0.12, -0.8, 0.5, e * 0.7);
  const up = h.f && h.f.k ? h.f.k : 0; c.headExtra = { yaw: 0, pitch: n < 2 ? 0 : -0.16 * up * e, roll: 0.05 * Math.sin(t * 4) * e }; } };
function shape(r, n, h, e, t) { const b = Math.sin(t * 5) * 0.03, S = h.f, up = S && S.k ? S.k : 0;
  if (n === 0) { aimMix(r, 'uArmL', 0.3, h.uy ?? -0.4, 0.72, e); aimMix(r, 'lArmL', -0.02, 1 + b, 0.42, e); } else if (n === 1) { aimMix(r, 'uArmL', 0.12, -0.6, 0.66, e); aimMix(r, 'lArmL', -0.3, 0.42 + b, 1, e); } else { aimMix(r, 'uArmL', 0.2, -0.5 + up * 0.5, 0.8, e); aimMix(r, 'lArmL', 0.02, 0.2 + up * 0.9, 1, e); r.pose.chest.premultiply(_qy.setFromAxisAngle(Y, -0.2 * e)); } }
const stand = (f, o) => { const h = f.c.habit; if (h && h.kind === 'fv_shake' && !h.gone) { f.poseO = o; h.n0 = h.n || 0; h.nT = f.c.t - h.t0; Object.assign(h, o); } else f.hold('fv_shake', o); };

export const SAY_SHAKE = { ask: ["Psst. Me and Paul have got a secret handshake. Want to learn it?", "Come here, I'll teach you the bird. Me and Paul do it every time!", "You're family, you should know the handshake. Ready? Follow me!", "Paul thinks he's the best at this handshake. Let's show him!"], ok: ["And off he flies! You're a natural.", "Lovely! Don't tell Paul, but yours was better.", "That's it! You're in the club now."] };
const SAY_PAUL = { ask: ["Paul! Come on, you know this one.", "There he is! Go on, Paul, the handshake!"], ok: ["Still got it, us two!", 'Best one yet, Paul!'] };
const SIGN = { five: ['✋'], bump: ['👊'], grab: ['🤝', 'LEFT HAND'], top: ['👐', 'LET GO!'] };
const buzz = (f, a, ms) => { if (f.link && f.link.pulse) f.link.pulse(a, ms); };
// (what he said last, out of the way: the bubble's over his head, and that's where the bird's going)
const hush = (c) => { c.speakT = 0; if (c.bubble) c.bubble.visible = false; };
const say = (f, L) => { hush(f.c); f.c.say(pick(L), 4); };
// one hand of the bird (_D from you to him, _W across it, _U its up). o: how far over it is (0 thumb up, 1 palm down) · a: spread this far out to its side ·
// b: the beat, from the roll with the fingers pointing at him, from the whole wing with them out to the side · p: held up this much · d: 1 it points at him, -1 at you · t: which side its thumb is
const _N = new V3(), wing = (T, o, a, b, p, d, t) => { const ca = Math.cos(a), sa = Math.sin(a), th = o * (Math.PI / 2) - 0.34 * b * ca, q = p - 0.32 * b * sa; _N.copy(_W).multiplyScalar(ca).addScaledVector(_D, sa); T.thumb.copy(_U).multiplyScalar(Math.cos(th)).addScaledVector(_N, t * Math.sin(th)); T.along.copy(_D).multiplyScalar(d * ca).addScaledVector(_W, -d * sa).multiplyScalar(Math.cos(q)).addScaledVector(_U, Math.sin(q)); };
const FLAPS = 5;      // (taps it takes on a screen)

export const SHAKE = { self: true, near: 4.5, max: 50, side: true, trig: true, btn: '✋ HIGH FIVE!',
  start(f) { if (!f.arrive()) return false; if (f.g.me === 'paul') f.says = SAY_PAUL; f.moves = 0; f.swing = 0; f.said = ''; f.hands = new TheirHands(f.c, (dt) => SHAKE.link(f, dt)); f.C = new V3(); f.at = new V3(); f.mine = target(); SHAKE.set(f); return true; },
  // (from the top: when they've just turned up, and if they've had to come after you)
  set(f) { const st = !f.st || f.st === 'five' ? 'five' : f.st === 'bump' ? 'bump' : 'grab'; SHAKE.unlink(f); f.k = f.over = f.tilt = f.wing = f.offK = f.beat = f.en = f.n = f.auto = 0; stepIn(f, f.vr ? 0.8 : 1.05); SHAKE.go(f, st); },
  go(f, st) { f.st = st; f.sT = f.pT; f.armed = false; on(f); if (f.p.flatMode) f.p.extraPose = st === 'bump' ? POSES.fist : null; const s = SIGN[st]; if (s) sign(f.kit, s[0], f.vr || st === 'top' ? s[1] : null); f.kit.ring.visible = f.kit.sign.visible = false;
    if (st === 'five') { const e = f.eye(_a), s = floorY(f.g.room, f.c.rag.root.x, f.c.rag.root.z); stand(f, { n: 0, uy: clamp((e.y - s - 1.78) * 2.2, -0.75, 0.2) }); } else if (st === 'bump') { stand(f, { n: 1 }); if (f.said !== 'bump') { f.said = 'bump'; say(f, ["That's it! Fist bump.", 'Lovely. Now a fist bump!']); } } else if (st === 'grab') { stand(f, { n: 2, f }); f.join = 0; f.near2 = f.near1 = 0; if (f.p.flatMode) f.away = f.p.handAway = true; if (!f.toldL) { f.toldL = true; say(f, f.vr && f.c.stick && f.c.stick.mode === 'hand' ? ["This hand! My stick's in the other.", 'Left hands for this bit!'] : ['Now give us your hand!', 'Right, grab hold!']); } } else hush(f.c); },

  // ---- where the two hands are, this very frame (just before his arm's worked out: yours is where it is already)
  // the link's the web of both thumbs. D: from you to him, W: the first one's side of the bird, U: its up; it leans over to one side and the other as it's tilted
  link(f, dt) {
    const c = f.c, r = c.rag, T = f.hands.L, S = f.st, inIt = S !== 'five' && S !== 'bump', w = inIt ? 1 : 0; T.in = clamp((T.in || 0) + (w ? dt : -dt) / 0.36, 0, 1); T.w = T.in * T.in * (3 - 2 * T.in); if (T.w < 0.002) { T.w = 0; return; } const e = f.eye(_a); _D.set(r.root.x - e.x, 0, r.root.z - e.z).normalize(); _R.set(-_D.z, 0, _D.x); const fl = r.rootFloor();
    // held out for you; then wherever your hand is (a screen: up in front of you, beside his face)
    const O = _b.copy(e).addScaledVector(_D, f.vr ? Math.min(0.42, f.dist(c) * 0.5) : 0.56).addScaledVector(_R, f.vr ? -0.05 : f.p.camera.aspect < 0.8 ? 0.045 : 0.09); O.y = f.vr ? clamp(e.y - 0.4, fl + 0.75, fl + 1.32) : e.y + mix(-0.25, 0.17, f.k) + f.dip; if (f.vr && f.link) { yours(f.link, 'web', _U); _U.y = clamp(_U.y + f.lift, fl + 0.5, f.top + 0.06); O.lerp(_U, f.join * f.join * (3 - 2 * f.join)); }
    if (S === 'go') { f.C.copy(f.fly0); f.C.y += f.offK * 0.05; } else { f.C.copy(O); if (f.vr) f.C.y += f.dip; }
    const ti = f.tilt, st = Math.sin(ti), ct = Math.cos(ti), L = f.left ? -1 : 1; _U.set(0, ct, 0).addScaledVector(_R, st); _W.copy(_R).multiplyScalar(ct); _W.y -= st;
    // how far his is rolled over: 0 thumb up, a quarter turn palm down, and beating either side of that. (His left: the right hand wing, as you see it)
    const o = f.over, b = f.wing * o, sp = (0.42 + 0.46 * f.k) * o, sm = f.left ? (0.5 + 0.78 * Math.min(1, f.k * 1.4)) * o : Math.atan(0.5 * Math.tan(sp)), gap = 0.014 + 0.12 * f.offK;
    T.at.copy(f.C).addScaledVector(_W, gap).addScaledVector(_D, 0.05 * f.offK); f.at.copy(T.at); wing(T, o, sp, b, 0.24 - 0.12 * f.k, -1, -1); T.pole.set(0, mix(-1, -0.3, o), 0).addScaledVector(_R, 0.4 + 0.6 * o).addScaledVector(_D, 0.2 - 0.1 * o);
    // (the wings spread wider the higher it gets, yours the most: held up over your head, you still see them out to each side, and never up your own wrist.
    // His elbow goes out to the side with it, so you're not looking up his sleeve either)
    // and yours the other wing: your left's his the other way round; your right goes over the back of his, the same way up
    const M = f.mine; wing(M, o, sm, b, 0.24 - 0.1 * f.k, 1, f.left ? 1 : -1);
    // (his fingers: out for yours, closed round it, then opened like a wing, beating from the knuckles with the tips trailing)
    const g = S === 'grab' ? f.join : S === 'turn' ? 1 - o : 0, k = 0.07 + 0.2 * f.wing, F = (a, b) => (0.1 + a * g) * (1 - o) + k * b * o; f.hands.fingers('L', dt, F(0.36, 0.8), F(0.44, 1), F(0.48, 1.2), F(0.5, 1.4), 0.1 + 0.5 * (1 - f.offK) * f.join, 0.1 * f.join); },
  // your own hand, as it's drawn, in his (his has got as far as it can reach: yours is drawn there with it)
  yours(f) {
    const p = f.p, T = f.hands.L, M = f.mine, k = f.join; if (!(k > 0) || !M) return; const gap = f.left ? -(0.014 + 0.12 * f.offK) : 0.012; M.at.copy(f.C).add(T.at).sub(f.at); const ti = f.tilt; _W.copy(_R).multiplyScalar(Math.cos(ti)); _W.y -= Math.sin(ti); M.at.addScaledVector(_W, gap).addScaledVector(_D, -0.05 * f.offK); if (!f.left) { _U.set(0, Math.cos(ti), 0).addScaledVector(_R, Math.sin(ti)); const q = f.over; M.at.addScaledVector(_U, 0.034 * q + 0.1 * f.offK).addScaledVector(_W, 0.03 * (1 - q)); }
    const q = f.over, C = f.curl, beat = 0.07 + 0.2 * f.wing, g = (f.st === 'grab' ? k : 1 - q); C.index = (0.1 + 0.34 * g) * (1 - q) + beat * 0.8 * q; C.middle = (0.12 + 0.4 * g) * (1 - q) + beat * q; C.ring = (0.14 + 0.42 * g) * (1 - q) + beat * 1.2 * q; C.pinky = (0.16 + 0.44 * g) * (1 - q) + beat * 1.4 * q; C.thumb = 0.15 + 0.5 * (1 - f.offK) * k;
    if (p.flatMode) { const G = p.flatGripL, H = p.flatHandL; if (!G || !H || !H.ready) return; const s = 1 - ss(0, 1, f.st === 'go' ? 1 - k : k); G.visible = true; G.position.set(-0.05, -0.2, -0.3); G.rotation.set(0, 0, 0); M.at.addScaledVector(_R, -0.16 * s).addScaledVector(_D, -0.16 * s); M.at.y -= 0.34 * s; for (const n in H.curl) H.curl[n] += (C[n] - H.curl[n]) * 0.35; H.update(); drawAt(H, G, M, 1); return; }
    const h = f.link; if (!h || h.isHand || h.held || !h.grip) return; f.poses[h.handedness] = C; p.handPose = f.poses; drawAt(h.ctrlHand, h.grip, M, ss(0, 1, k)); },

  // ---- what happens
  update(f, dt) {
    const k = f.kit, J = _b, st = f.st; f.dip = 0; if (st !== 'go' && follow(f, dt, SHAKE.set)) return; f.en = Math.max(0, f.en - dt * 0.75); f.beat += dt * (4 + 10 * f.en);
    if (st === 'five' || st === 'bump') { f.c.rag.grip('lArmL', J); const rdy = f.pT - f.sT > 0.32; SHAKE.point(f, J, rdy); if (f.swing > 0) { if (f.p.gripWorld) f.p.gripWorld.copy(J); if ((f.swing -= dt) <= 0) { f.p.gripWorld = null; SHAKE.hit(f, J); } return; } if (!f.vr || !rdy) return;
      let near = 9, nh = null; for (const h of f.p.hands) if (h.tracked) { const d = Math.min(h.pos.distanceTo(J), yours(h, 'palm', _a).distanceTo(J)); if (d < near) { near = d; nh = h; } } if (near > 0.24 || f.pT - f.sT > 1.1) f.armed = true; if (f.armed && near < 0.165) SHAKE.hit(f, J, nh); return; }
    const t = f.pT - f.sT;
    if (st === 'grab') { if (f.link || f.flatIn) { f.join = Math.min(1, f.join + dt * (f.vr ? 7 : 3.2)); SHAKE.yours(f); if (f.join >= 1) SHAKE.grabbed(f); return; } SHAKE.point(f, f.C, t > 0.3); if (f.vr && t > 0.2) SHAKE.reach(f, dt); return; }
    // (you've drawn back, and his arm won't stretch that far: he comes with you)
    if (f.vr && !f.c.glide && f.at.distanceTo(f.hands.L.at) > 0.07) { if ((f.short = (f.short || 0) + dt) > 0.12) { f.short = 0; stepIn(f, Math.max(0.62, f.dist(f.c) - f.at.distanceTo(f.hands.L.at) - 0.08)); } } else f.short = 0;
    SHAKE.wings(f, dt, t);
    if (st === 'turn') { f.dip = -0.05 * Math.sin(Math.PI * clamp(t / 0.32, 0, 1)); let to = ss(0.25, 0.85, t); if (f.vr && f.link) to = Math.max(to, clamp(SHAKE.roll(f) / 1.25, 0, 1)); f.over += (to - f.over) * (1 - Math.exp(-dt * 12)); if (f.over > 0.96) { f.over = 1; SHAKE.go(f, 'fly'); f.r0 = null; f.hint(f.vr ? 'Tilt your hand, and lift it!' : 'Tap to flap!'); } }
    else if (st === 'fly') { f.over = 1; if (f.vr) SHAKE.flyOwn(f, dt, t); else { f.auto = Math.min(1, f.auto + dt * 0.045); const to = Math.min(1, f.n / FLAPS + f.auto); f.k += (to - f.k) * (1 - Math.exp(-dt * 5)); if (f.k > 0.94) SHAKE.letGo(f); } }
    else if (st === 'top') { SHAKE.point(f, f.C, true, 0.19); k.ring.visible = false; f.offK = Math.min(0.22, f.offK + dt * 0.2); const h = f.link, d = h ? yours(h, 'web', _a).distanceTo(f.C) : 0; if ((f.hadGrip && !SHAKE.grip(f)) || d > f.d0 + 0.16 || t > 1.3 || !h || !h.tracked) SHAKE.letGo(f); }
    else if (st === 'go') { f.offK = Math.min(1, f.offK + dt * 1.7); if (t > 0.5) f.join = Math.max(0, f.join - dt * 3.4); SHAKE.robin(f, dt, t); if (f.join <= 0 && f.link) SHAKE.unlink(f); SHAKE.yours(f); waiting(f, dt); return; }
    SHAKE.yours(f); },
  point(f, at, show, up = 0.21) { const k = f.kit, e = f.eye(_a); k.ring.position.copy(at); const z = clamp(e.distanceTo(at) / 0.75, 0.55, 1); k.ring.lookAt(e); k.ring.scale.setScalar(z * (1 + Math.sin(f.t * 7) * 0.09)); k.sign.position.set(at.x, at.y + up * z, at.z); k.sign.lookAt(e); k.sign.scale.setScalar(z); k.ring.visible = k.sign.visible = show; },
  hit(f, J, h) { const g = f.g, five = f.st === 'five'; g.sfx(five ? 'slap' : 'punch', J, 0.9); if (h && h.pulse) h.pulse(1, 90); g.crumbs.burst(J.clone(), ['#ffd400', '#ffffff', '#ff7a30'], 16, 1.6); const y = f.c.rag.yaw; g.words.show(five ? 'HIGH FIVE!' : 'BOOM!', f.c.headPos(new V3()).add({ x: Math.sin(y) * 0.3, y: -0.36, z: Math.cos(y) * 0.3 }), '#ffd400', 0.1, 0.7); SHAKE.go(f, five ? 'bump' : 'grab'); },
  // (in a headset: whichever hand comes to his. The left, as he's asked for; the right if it stays there, or squeezes, or the left's got something in it)
  reach(f, dt) { let L = null; for (const h of f.p.hands) if (h.tracked && h.handedness === 'left' && !h.held && !h.heldPart && !h.extra) L = h;
    for (const h of f.p.hands) { if (!h.tracked || h.held || h.heldPart || h.extra) continue; const d = yours(h, 'web', _a).distanceTo(f.C), left = h.handedness === 'left', in1 = d < 0.17 || h.pos.distanceTo(f.C) < 0.14; if (left) { f.near1 = in1 ? f.near1 + dt : 0; if (f.near1 > 0.1 || (d < 0.3 && h.fvNew)) { SHAKE.take(f, h); return; } } else { f.near2 = in1 ? f.near2 + dt : 0; if (in1 && f.near2 > 0.12 && L) f.hint('Your left hand!'); if (f.near2 > (L ? 1.2 : 0.12) || (d < 0.3 && h.fvNew && (!L || f.near2 > 0.4))) { SHAKE.take(f, h); return; } } } },
  take(f, h) { f.link = h; f.left = h ? h.handedness === 'left' : true; f.flatIn = !h; f.join = 0; f.hadGrip = false; f.lift = 0; f.top = 9; f.kit.ring.visible = f.kit.sign.visible = false; },
  grabbed(f) { const h = f.link; f.g.sfx('clap', f.C, 0.7); buzz(f, 0.9, 80); f.hadGrip = SHAKE.grip(f); f.y0 = f.C.y; f.top = 9; f.k = 0; SHAKE.go(f, 'turn'); if (f.vr) f.hint('Turn your hand over, palm down'); if (h) f.g.crumbs.burst(f.C.clone(), ['#ffd400', '#ffffff'], 6, 0.8); },
  grip(f) { const b = f.link && f.link.source && f.link.source.gamepad && f.link.source.gamepad.buttons; return !!(b && b[1] && b[1].pressed); },
  // (how far your hand's rolled over: 0 thumb up, a quarter turn palm down)
  roll(f) { const s = f.left ? 1 : -1; thumbOf(f.link, _a); return Math.atan2(s * _a.dot(_R), _a.y); },
  wings(f, dt, t) { const fly = f.st === 'fly' || f.st === 'top' || f.st === 'go'; if (!f.vr && fly) { const a = f.st === 'go' ? 0 : (f.lean || -0.5) * (0.25 + 0.75 * Math.min(1, f.en * 1.4)); f.tilt += (a - f.tilt) * (1 - Math.exp(-dt * 9)); } if ((f.st === 'go' || f.st === 'top') && f.vr) f.tilt *= Math.exp(-dt * 6); f.wing += ((fly ? Math.sin(f.beat) * (0.3 + 0.7 * f.en) : 0) - f.wing) * Math.min(1, dt * 30); if (fly && f.st !== 'top') f.dip = 0.012 * Math.sin(f.beat + 1.2) * (0.4 + f.en); },
  // it's your hand that's flying it. A flap: tilted over the other way, or waved up and down, whichever you do
  flyOwn(f, dt, t) {
    const h = f.link; if (!h) { SHAKE.go(f, 'grab'); return; } const s = f.left ? 1 : -1, ro = SHAKE.roll(f), P = yours(h, 'web', _a); if (f.r0 == null) { f.r0 = ro; f.y0 = f.C.y; const e = f.eye(_b).y; f.hands.shoulder('L', _b); f.top = Math.min(Math.max(f.y0 + 0.24, Math.min(e + 0.17, _b.y + 0.34)), f.y0 + 0.6); f.P = (f.P || new V3()).copy(P); f.sg = f.vs = 0; f.lift = 0; }
    f.r0 += clamp(ro - f.r0, -1, 1) * dt * 0.9; const vx = dt > 0 ? (P.x - f.P.x) / dt * _R.x + (P.z - f.P.z) / dt * _R.z : 0, vy = dt > 0 ? (P.y - f.P.y) / dt : 0; f.P.copy(P); f.vx = (f.vx || 0) + (clamp(vx, -2, 2) - (f.vx || 0)) * Math.min(1, dt * 14); const raw = clamp(s * (ro - f.r0) * 1.15 + f.vx * 0.32, -0.62, 0.62); f.tilt += (raw - f.tilt) * (1 - Math.exp(-dt * 22));
    if (Math.abs(f.tilt) > 0.13 && Math.sign(f.tilt) !== f.sg) { f.sg = Math.sign(f.tilt); SHAKE.flap(f); } if (Math.abs(vy) > 0.3 && vy < 3 && Math.sign(vy) !== f.vs && t > 0.2) { if (f.vs && vy < 0) SHAKE.flap(f); f.vs = Math.sign(vy); }
    // (up on its own a bit once it's going, and more if you've not thought to lift it)
    if (f.n > 1 || t > 2.5) f.lift += dt * (0.03 + 0.05 * f.en + (t > 3 ? 0.1 : 0)); f.k = clamp((f.C.y - f.y0) / (f.top - f.y0), 0, 1); const k = f.kit; k.ring.position.set(f.C.x, f.top + 0.02, f.C.z); k.ring.lookAt(f.eye(_b)); k.ring.scale.setScalar(0.95 + Math.sin(f.t * 7) * 0.07); k.ring.visible = f.k < 0.9;      // (the gold ring's where it's going)
    if (t > 1.6 && f.n < 2) f.hint('Tilt your hand left and right!'); else if (t > 2 && f.k < 0.3) f.hint('Lift it up!');
    const far = P.distanceTo(f.C) > 0.42 + f.lift; f.out = far || !h.tracked ? (f.out || 0) + dt : 0; if (f.out > 0.25) { if (f.k > 0.4) { SHAKE.letGo(f); return; } SHAKE.unlink(f); f.over = f.k = f.tilt = f.wing = 0; SHAKE.go(f, 'grab'); return; }
    if (f.k > 0.5 && f.hadGrip && !SHAKE.grip(f)) { SHAKE.letGo(f); return; } if (!f.hadGrip && SHAKE.grip(f)) f.hadGrip = true;
    if ((f.k > 0.9 && t > 0.7 && (f.n > 1 || t > 2)) || t > 11) { f.lift = Math.max(f.lift, f.C.y - P.y); f.d0 = P.distanceTo(f.C); SHAKE.go(f, 'top'); f.g.sfx('tick', f.C, 0.6); buzz(f, 0.8, 60); f.hint('Let go!'); } },
  flap(f) { f.n++; f.en = Math.min(1, f.en + 0.5); on(f); f.g.sfx('flap', f.C, 0.7); buzz(f, 0.45, 35); f.g.crumbs.burst(_a.copy(f.C), FEATHER, 3, 0.7); },
  letGo(f) { if (f.st === 'go') return; f.fly0 = f.C.clone(); SHAKE.go(f, 'go'); f.k = 1; f.g.sfx('tweet', f.C, 0.9); f.g.sfx('cheer', null, 0.45); buzz(f, 1, 120); f.g.crumbs.burst(f.C.clone(), FEATHER, 22, 1.5); f.cir = null; const y = f.c.rag.yaw; done(f, 1.75, 'OFF HE FLIES!', f.c.headPos(new V3()).add({ x: Math.sin(y) * 0.3, y: -0.72, z: Math.cos(y) * 0.3 })); },
  // and there he goes: a robin, up out of your hands, once round Michael's head, and away
  robin(f, dt, t) { const B = f.kit.robin, H = f.c.headPos(_b), T = 1.5, u = clamp(t / T, 0, 1); if (!B || u >= 1) { if (B && B.visible) { B.visible = false; f.M.puff(B.position.clone()); f.lookTo = null; } return; } const A = f.cir || (f.cir = { a: Math.atan2(f.fly0.x - H.x, f.fly0.z - H.z), r: Math.max(0.3, Math.hypot(f.fly0.x - H.x, f.fly0.z - H.z)), y: f.fly0.y, p: f.fly0.clone() }), v = ss(0, 1, u), a = A.a - v * 5.4 * (f.left === false ? -1 : 1), r = mix(A.r, 0.42, ss(0, 0.5, u)), y = Math.min(mix(A.y, H.y + 0.3, ss(0, 0.6, u)) + 0.03 * Math.sin(t * 14), f.floor() + 2.16);
    B.position.set(H.x + Math.sin(a) * r, y, H.z + Math.cos(a) * r); _a.subVectors(B.position, A.p); if (_a.lengthSq() > 1e-7) { const yw = Math.atan2(_a.x, _a.z), dy = Math.atan2(_a.y, Math.hypot(_a.x, _a.z)); B.rotation.set(-0.25 - dy * 0.6, yw, 0.35, 'YXZ'); } A.p.copy(B.position); B.scale.setScalar(1.25 * ss(0, 0.14, u) * (1 - ss(0.93, 1, u))); const w = Math.sin(t * 52) * 0.95 + 0.15; B.userData.L.rotation.z = -w; B.userData.R.rotation.z = w; B.visible = true; if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) f.g.sfx('flap', B.position, 0.35); f.lookTo = B.position; },
  unlink(f) { const h = f.link; if (h && h.ctrlHand) drawOwn(h.ctrlHand); if (f.p.handPose === f.poses) f.p.handPose = null; f.poses = f.poses || { left: null, right: null }; f.poses.left = f.poses.right = null; f.curl = f.curl || { thumb: 0.2, index: 0.2, middle: 0.2, ring: 0.2, pinky: 0.2 }; f.link = null; f.flatIn = false; f.join = 0; f.lift = 0; f.top = 9; f.dip = 0; f.left = true; f.out = 0; },
  press(f, h) {
    if (f.doneT != null) return; const t = f.pT - f.sT, st = f.st; if (f.vr && !easy(f)) return;
    if (st === 'five' || st === 'bump') { if (f.swing > 0 || t < 0.3) return; if (f.vr) { SHAKE.hit(f, f.c.rag.grip('lArmL', new V3())); f.on = f.pT - 6; return; } f.p.gripWorld = f.c.rag.grip('lArmL', new V3()); f.swing = 0.26; return; }
    if (st === 'grab') { if (f.link || f.flatIn || t < 0.25) return; if (!f.vr) { SHAKE.take(f, null); return; } const L = f.p.hands.find(x => x.tracked && x.handedness === 'left') || h; if (L) SHAKE.take(f, L); return; }
    if (st === 'fly') { if (f.vr) { f.lift += 0.09; SHAKE.flap(f); f.on = f.pT - 7.01; return; } if (f.n < FLAPS + 2) { f.lean = -(f.lean || -0.5); SHAKE.flap(f); } } },
  tap(f) { SHAKE.press(f); return true; },
  end(f) { SHAKE.unlink(f); const p = f.p; f.swing = 0; f.lookTo = null; if (p.flatMode) { p.gripWorld = null; p.extraPose = null; if (p.flatGripL) p.flatGripL.visible = false; if (p.flatHandL) drawOwn(p.flatHandL); } if (f.hands) f.hands.off(); },
  btnFor: (f) => ({ five: '✋ HIGH FIVE!', bump: '👊 FIST BUMP!', grab: f.flatIn ? null : '🤝 GRAB HANDS!', fly: '🐦 FLAP!' })[f.st] || null,
  line: (f) => ({ five: 'High five!', bump: 'Fist bump!', grab: f.vr ? 'Now grab his hand' : 'Now grab hands', turn: 'Palms down, thumbs linked', fly: 'Flap it up to the sky!', top: 'And let go!', go: 'And off he flies!' })[f.st],
  how: (f) => f.vr ? ({ five: 'Hit his hand with yours', bump: 'Your fist to his', grab: 'Put your left hand in his', turn: 'Turn your hand over', fly: 'Tilt your hand left and right, and lift it', top: 'Open your hand' })[f.st] || '' : ({ five: 'Tap his hand, or the button', bump: 'Tap his fist, or the button', grab: 'Tap his hand, or the button', fly: 'Tap, tap, tap!' })[f.st] || '' };
