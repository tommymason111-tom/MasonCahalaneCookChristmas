// LITTLE DETAILS: WHAT HANGS IN THE AIR, over both houses. Everything here goes in the house's one draw of halos and pools of light (js/air.js) and is moved by the graphics chip, so none of it has a draw of its own:
//  A1 pale shafts of sun from the windows it really gets in at (SHAFTS: worked out beforehand, thg/air_probe.js)   M54 dust motes drifting in them
//  M55 the sun's warm patch on the floor, moving round with the day (Archie's spot)   M56 the telly's light on the floor and the wall behind it   M86 frost ferns in the corners of the windows (outside)
//  A2 a low mist out past the gardens, over the grass, the road and the water   A3 the fires' and the candles' glow wavering   A4 grit kicked up by a car's back wheels   A5 a bit of dirt along the kerbs
import * as THREE from 'three';
import { Air, setting, rest } from '../air.js';
import { rng, clamp } from './details_core.js';
import { worldPos } from './details_find.js';
import { floorY, toast } from './details_25.js';

// each window the sun gets in at: the middle of its glass, how far along x and z and how tall it is, how far the light goes before it lands, how strong it is
const SHAFTS = {
  sandybay: [[2.425, 3.42, -3.35, 0.9, 0.5, 0.45, 3.6, 0.12], [-6.64, 2.125, -4.87, 1.95, 0, 1.1, 3.6, 0.11], [2.3, 2.05, -4.87, 1.1, 0, 0.7, 2.3, 0.06], [7.1, 2.08, -4.87, 0.95, 0, 0.8, 3.6, 0.07], [8.35, 1.71, -4.87, 0.75, 0, 2.0, 3.0, 0.07]],      // (the kitchen's roof window (its patch is where Archie's spot is), the red bedroom, the kitchen's other window, the lounge's back window and its glass door)
  tewkes: [[2.805, 1.525, -10.95, 1.7, 0, 1.12, 3.4, 0.13], [-3.674, 1.58, -10.95, 0.72, 0, 0.96, 2.6, 0.08], [-6.39, 2.37, -15.78, 1.3, 0.75, 0.05, 2.5, 0.12]],      // (Nan's bedroom, the kitchen, the garden room's roof light)
};
const DUSTY = 8;      // (motes to a shaft)

export function buildAir(D, run) {
  const { room, scene } = D, A = room.air || (room.air = (() => { const a = new Air([], [], { room: 240 }); a.build(scene); return a; })()); D.air = A;
  const sun = room.sun ? worldPos(room.sun, new THREE.Vector3()).sub(room.sun.target ? worldPos(room.sun.target, new THREE.Vector3()) : new THREE.Vector3()).normalize() : new THREE.Vector3(-0.5, 0.6, 0.6).normalize(), L = SHAFTS[D.place] || [];
  setting({ mist: scene.fog && scene.fog.color, sun: new THREE.Vector2(sun.x, sun.z).normalize() });
  D.jobs.push(rest);      // (the rest of the picture they're all looked up in, a few rows at a time)
  run('A1', 'shafts of sun from the windows', () => { if (!L.length) return 'no window the sun gets in at'; for (const [x, y, z, wx, wz, h, far, k] of L) if (A.add('shaft', { x, y, z, to: [-sun.x * far, -sun.y * far, -sun.z * far], w: [wx, wz], h, col: 0xffe9c8, k }) < 0) return 'full'; return true; });
  run('M54', 'dust motes drifting in the sun', () => { if (!L.length) return 'no window the sun gets in at'; const R = rng(77);
    for (const [x, y, z, wx, wz, h, far, k] of L) for (let i = 0; i < DUSTY; i++) { const t = (0.12 + 0.6 * R()) * far, u = R() - 0.5; A.add('mote', { x: x - sun.x * t + wx * u, y: y - sun.y * t + h * (R() - 0.5) * 0.9, z: z - sun.z * t + wz * u, roam: [0.13, 0.1, 0.13], size: 0.0045 + R() * 0.0035, col: 0xfff0cc, k: 0.75 * Math.min(1, k * 12) }); } return true; });
  run('M55', "the sun's warm patch on the floor (Archie's spot)", () => { if (!L.length) return 'no window the sun gets in at'; const [x, y, z, wx, wz, , far] = L[0], fy = floorY(D, x - sun.x * 1.4, z - sun.z * 1.4), w = Math.max(wx, wz), P = new THREE.Vector3(x, y, z); let told = false, t = 0, px = x, pz = z;
    const i = A.add('pool', { x, y: fy, z, size: Math.min(1.7, w * 1.3), col: new THREE.Color(0xffd8a0).multiplyScalar(0.8), sun: true });
    D.tick((dt) => { if ((t -= dt) <= 0) { t = 1.5; const sw = (clamp(D.hour(), 8, 16) - 12) / 4, reach = Math.min(far, (y - fy) / Math.max(0.2, sun.y)) * 0.92, X = x - sun.x * reach + (wx ? sw * wx * 0.5 : 0), Z = z - sun.z * reach + (wz ? sw * wz * 0.5 : 0), c = D.map.idx(X, Z); if (c >= 0) { px = X; pz = Z; A.move(i, X, D.map.top[c] + 0.006, Z); } }
      const me = D.player.head; if (!told && Math.hypot(me.x - px, me.z - pz) < 0.5) { told = true; toast(D, '☀️ A warm patch of sun. Archie would have followed it round the room all afternoon.', 4); } }, P, 12); return true; });
  run('M56', "the TV's light flickering on the room", () => { const tv = room.quiz && room.quiz.tv; if (!tv) return 'no TV'; const ry = tv.ry || 0, nx = Math.sin(ry), nz = Math.cos(ry), fy = floorY(D, tv.x + nx, tv.z + nz), at = new THREE.Vector3(tv.x + nx * 1.4, fy + 0.01, tv.z + nz * 1.4);
    const i = A.add('pool', { x: at.x, y: at.y, z: at.z, size: 2.6, col: 0 }), C = [0x88aaff, 0xffc890, 0xa0ffb0, 0xffffff, 0xff9090].map(h => new THREE.Color(h)), c = C[0].clone(); let to = C[0], t = 0, up = 0, was = -1;
    D.tick((dt) => { const on = D.tvOn !== false ? 1 : 0; if ((t -= dt) < 0) { t = 0.4 + Math.random() * 1.6; to = C[Math.random() * C.length | 0]; } c.lerp(to, Math.min(1, dt * 4)); if ((up -= dt) > 0 || (!on && !was)) return; up = 0.05; was = on; const k = on * (0.34 + Math.random() * 0.06); A.lit(i, c.r * k, c.g * k, c.b * k); }, at, 9); return true; });
  run('M86', 'frost ferns in the window corners (outside)', () => { const panes = (D.panes || []).filter(p => p.c.y < 3); if (!panes.length) return 'no windows'; const R = rng(53);
    for (const p of panes) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { if (sy > 0 && R() < 0.55) continue; const s = Math.min(0.38, p.w * 0.38, p.h * 0.38), o = p.w / 2 - s / 2; if (A.add('pane', { x: p.c.x + p.u.x * sx * o - p.n.x * 0.012, y: p.c.y + sy * (p.h / 2 - s / 2), z: p.c.z + p.u.z * sx * o - p.n.z * 0.012, along: [p.u.x * s, 0, p.u.z * s], size: s, corner: [-sx, -sy], col: 0xf2f8ff, k: 0.8, two: R() < 0.5 }) < 0) return true; } return true; });
  run('A2', 'a low mist out past the gardens', () => { const R = rng(19), sb = D.place === 'sandybay', N = sb ? 14 : 9, reach = sb ? 95 : 48; for (let i = 0; i < N; i++) { const a = (i + R() * 0.7) / N; A.add('mist', { x: ((i * 0.618) % 1) * 2 * reach, y: sb ? -0.35 : -0.15, z: a * 2 * reach, size: (sb ? 26 : 15) * (0.8 + R() * 0.5), h: (sb ? 2.6 : 1.5) * (0.8 + R() * 0.5), drift: [0.22 + R() * 0.12, 0.05], k: sb ? 0.42 : 0.3, reach, two: i % 2 === 1 }); } return true; });
  run('A3', "the fires and the candles' glow wavering", () => { const h = room.kitLights && room.kitLights.halos; if (!h || h.mesh !== A.mesh) return 'none'; const warm = [[0xff8030, 0.3], [0xffb850, 0.16], [0xffc070, 0.14]].map(([c, k]) => [new THREE.Color(c), k]); let n = 0;
    h.list.forEach((l, i) => { const w = warm.find(([c]) => Math.abs(c.r - l[4]) + Math.abs(c.g - l[5]) + Math.abs(c.b - l[6]) < 0.01); if (!w || (l[3] < 0.1)) return; A.iMore.setXYZW(i, w[1], l[0] * 7 + l[2] * 3, 0, 0); n++; }); if (n) A.iMore.needsUpdate = true; return n ? true : 'none'; });
  run('A5', 'a bit of dirt washed up along the kerbs', () => { if (D.place !== 'tewkes') return 'the park has its own'; const R = rng(31), LEN = 9, S = room.scale || 1; for (const [z, s, gap] of [[8 * S, 1, [-52, -45.5]], [14 * S, -1, [51, 58]]]) for (let x = -56; x < 60; x += LEN) { const m = x + LEN / 2; if (m + LEN / 2 > gap[0] && m - LEN / 2 < gap[1]) continue; if (A.add('strip', { x: m, y: 0.0065 + R() * 0.001, z, along: [-s * LEN * 1.12, 0, 0], size: 0.34 + R() * 0.16, col: 0x26221c, k: 0.42 }) < 0) return 'full'; } return true; });
  run('A4', "grit kicked up by a car's back wheels", () => { let acc = 0, was = 0; const G = { vx: 0, vy: 0, vz: 0, rise: -0.12, drag: 1.9, life: 1, s0: 0.1, s1: 0.5, a: 0.1, color: 0, fadeIn: 0.1, wind: 0.3 };      // (the same note every time: nothing to tidy up after)
    D.tick((dt) => { const V = globalThis.XM && XM.driving, c = V && V.driving && V.now; if (!c || !c.v || c.ride) { was = 0; return; } const v = Math.abs(c.v), soft = V.soft, hard = Math.abs(c.v - was) / Math.max(dt, 1e-3) > 5; was = c.v; if (v < 2) return;
      acc += dt * Math.min(26, (soft ? 1.6 : 0.9) * v + (hard ? 10 : 0)); const sn = Math.sin(c.ry), cs = Math.cos(c.ry), k = Math.min(1, v / 9); G.color = soft ? 0x8f8468 : 0xd2cfc6; G.a = (soft ? 0.24 : 0.19) * (0.5 + 0.5 * k); G.s1 = 0.45 + 0.5 * k;
      while (acc > 1) { acc--; const s = Math.random() < 0.5 ? -0.72 : 0.72, b = -1.35 * Math.sign(c.v) - Math.random() * 0.3, x = c.x + sn * b + cs * s, z = c.z + cs * b - sn * s; G.vx = sn * c.v * 0.18 + (Math.random() - 0.5) * 0.5; G.vz = cs * c.v * 0.18 + (Math.random() - 0.5) * 0.5; G.vy = 0.25 + Math.random() * 0.4 * k; G.life = 0.7 + Math.random() * 0.8;
        D.puffs.emit(x, ((room.floorAt && room.floorAt(x, z)) || 0) + 0.06, z, G); } }); return true; });
}
