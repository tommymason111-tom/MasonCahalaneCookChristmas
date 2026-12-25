// THE PLANTS AT NAN'S NEW HOUSE (js/greens.js grows them): her laurel hedge along the back and down the side and the clipped one by the drive, the shrubs round the home, the palms and the
// little tree, the bay trees, the trough of winter flowers and the standard rose, the fern in the lounge and the garland over its doors. Each stands exactly where it always did and is as big
//   TAKES     which of the things stood about are grown here instead, and which of their own triangles are kept (a pot, a trunk): (x, y, z) -> stays?
//   grow()    makes them. S: always there; N: only close to; I: indoors
import * as THREE from 'three';
import { V, U, rnd, reseed, shade, hedge, bush, trunk, SUNLIT } from './greens.js';
import { SUN, SUNNY, shade as LONG } from './levels/outsun.js';
import AT from './greenpage.js';

// (which bits of a thing are joined together: how many triangles in the bit each is part of. The garland's berries and lights are kept, its paper leaves aren't)
const LUMPS = new WeakMap(); function lumps(g) { if (LUMPS.has(g)) return LUMPS.get(g); const p = g.attributes.position, I = g.index.array, by = new Map(), up = [], top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, id = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(); if (!by.has(k)) { by.set(k, up.length); up.push(up.length); } id.push(by.get(k)); } for (let t = 0; t < I.length; t += 3) for (const j of [1, 2]) up[top(id[I[t + j]])] = top(id[I[t]]);
  const n = {}, L = []; for (let t = 0; t < I.length; t += 3) { const k = top(id[I[t]]); L.push(k); n[k] = (n[k] || 0) + 1; } const r = L.map(k => n[k]); LUMPS.set(g, r); return r; }
const none = () => false, low = (h) => (x, y) => y < h;
export const TAKES = { 'op-baytree': low(0.83), 'op-palm-1': none, 'op-palm-2': none, 'op-rose': low(0.93), 'op-planter': low(0.375), 'xd-holly': none, 'xd-garland': (x, y, z, t, g) => lumps(g)[t] > 3, 'op-shrub-1': none, 'op-shrub-2': none, 'op-shrub-3': none, 'op-tree-2': (x, y, z) => y < 2.6 && Math.hypot(x, z) < 0.2 + y * 0.15 };
const BARK = [0.75, 0.72, 0.70], GREEN = [0.80, 1.2, 0.58], BOX = [0.70, 1.05, 0.48];
const LAUREL = { tint: [0.76, 1.16, 0.56], wall: 'laW', size: 0.6, tufts: ['la0', 'la1', 'la2'], side: 'la2', k: 0.92, gap: 0.25, edge: 0.19 }, PRIVET = { lift: 1.15, tint: [0.66, 0.98, 0.45], of: { pr1: 0.7 }, wall: 'prW', size: 0.4, tufts: ['pr2', 'pr2', 'pr1'], side: 'pr2', k: 0.90, gap: 0.17, edge: 0.13 };
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();

const GROW = {
  // (indoors: the garland along the top of the French doors, a piece at a time: fir every way out of it, and a few holly leaves)
  'xd-garland': (S, N, { to, dir }, I) => { for (let i = 0; i < 12; i++) { const x = -0.165 + 0.345 * (i + 0.5) / 12, a = i * 2.39996 + U(-0.3, 0.3), d = dir(U(0.35, 0.8) * (i % 2 ? 1 : -1), Math.cos(a), Math.sin(a)).normalize(); I.sprig('fi0', to(x, 0, 0).addScaledVector(d, -0.012), d, dir(0, -Math.sin(a), Math.cos(a)), U(0.36, 0.48), { back: true, rows: 2, droop: 0.05, tint: [0.8, 1.05, 0.7], open: U(0.75, 1), sway: [0.1, 0.4, 0.3] }); }
    for (const x of [-0.11, 0.0, 0.12]) { const a = U(0, 6.28); I.tuft('ho0', to(x, Math.cos(a) * 0.035, Math.sin(a) * 0.035), dir(U(-0.3, 0.3), Math.cos(a), Math.sin(a)).normalize(), U(0, 6.28), 0.42, { back: true, puff: 0.02, tint: shade([0.8, 1.05, 0.65]), sway: [0.1, 0.3, 0.3] }); } },
  'xd-holly': (S, N, { to, dir, k }, I) => { for (const x of [-0.045, 0.045]) I.tuft('ho0', to(x, 0.014, 0), dir(x * 3, 1, U(-0.2, 0.2)).normalize(), U(0, 6.28), 0.62 * k, { back: true, puff: 0.02, tint: shade([0.8, 1.05, 0.65]), sway: [0, 0.2, 0.2] }); },
  'op-shrub-1': (S, N, { at, k }) => bush(S, at.x, at.y, at.z, 0.47 * k, 0.98 * k, { wall: 'laW', half: true, tint: GREEN, tufts: ['sh0'], side: 'sh1', k: 1.05, core: 0.80, low: -0.92, up: 0.45 }, 46, 44),
  'op-shrub-2': (S, N, { at, k }) => bush(S, at.x, at.y, at.z, 0.42 * k, 0.71 * k, { wall: 'prW', half: true, tint: BOX, tufts: ['pr1', 'pr0'], side: 'pr2', k: 0.62, core: 0.95, low: -0.95, up: 0.47, clip: 0.9, stick: 0.85 }, 60, 40),
  'op-shrub-3': (S, N, { at, k }) => bush(S, at.x, at.y, at.z, 0.50 * k, 0.60 * k, { wall: 'prW', half: true, tint: [1.5, 1.55, 1.05], tufts: ['va0'], k: 0.75, core: 0.84, low: -0.92, up: 0.44 }, 74),
  'op-baytree': (S, N, { at, k }) => bush(S, at.x, at.y + 0.84 * k, at.z, 0.315 * k, 0.63 * k, { wall: 'laW', half: true, tint: GREEN, tufts: ['sh0'], side: 'sh1', k: 0.66, core: 0.90, low: -0.98, clip: 0.7, stick: 0.8 }, 50, 46),
  'op-palm-1': (S, N, { at, k, to }) => { trunk(S, to(0, -0.02, 0), to(0.02, 1.66, 0), 0.105 * k, 0.075 * k, BARK, { round: 8 }); crown(S, to(0.02, 1.64, 0), k, 58, 0.66); },
  'op-palm-2': (S, N, { at, k, to }) => { trunk(S, to(0, -0.02, 0), to(0.02, 1.16, 0), 0.12 * k, 0.095 * k, BARK, { round: 8 }); trunk(S, to(0.04, 1.06, -0.01), to(0.25, 2.02, -0.06), 0.07 * k, 0.055 * k, BARK, { round: 6 }); trunk(S, to(0, 1.06, 0.01), to(-0.21, 1.77, 0.08), 0.068 * k, 0.055 * k, BARK, { round: 6 }); crown(S, to(0.25, 2.0, -0.06), k, 40, 0.64); crown(S, to(-0.21, 1.75, 0.08), k, 34, 0.60); crown(S, to(0.14, 0.03, 0.12), k, 9, 0.42, true); },
  'op-tree-2': (S, N, { at, k, to }) => { for (const [x, y, z, r, h, n] of [[0.35, 2.52, -0.2, 0.95, 1.85, 46], [-0.45, 2.10, -0.25, 0.85, 1.55, 38], [0, 1.86, 0.45, 0.85, 1.42, 38]]) { const p = to(x, y, z); bush(S, p.x, p.y, p.z, r * k, h * k, { wall: 'laW', tint: GREEN, tufts: ['sh0'], side: 'sh1', k: 1.75, core: 0.74, low: -0.95 }, n, n * 1.2 | 0); } },
  'op-rose': (S, N, { at, k, to }) => { const p = to(0, 0.98, 0); bush(S, p.x, p.y, p.z, 0.22 * k, 0.42 * k, { wall: 'laW', half: true, tint: GREEN, tufts: ['sh0'], side: 'sh1', k: 0.70, core: 0.76, low: -0.95 }, 24, 30);
    for (let i = 0; i < 13; i++) { const b = Math.asin(-0.5 + 1.45 * (i + 0.5) / 13), a = i * 2.39996 + 0.5, w = V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)), m = to(0, 1.19, 0).add(V(w.x * 0.235 * k, w.y * 0.23 * k, w.z * 0.235 * k)); S.tuft('ro0', m, w.clone().add(V(0, 0.25, 0)).normalize(), U(0, 6.28), U(0.85, 1.15), { out: w, tint: shade([1, 1, 1], 0.05, 0.02), open: 0.95, puff: 0.018, sway: [0.3, 0.3, 0.8] }); } },
  // (a trough: heathers at the back, pansies along the front in three colours, a cyclamen, ivy over the edge)
  'op-planter': (S, N, { at, to, dir }) => { const f = dir(0, 0, 1), r = dir(1, 0, 0), stand = (n, x, z, y, k, how = {}) => { const a = U(-0.5, 0.5), g = f.clone().multiplyScalar(Math.cos(a)).addScaledVector(r, Math.sin(a)); S.sprig(n, to(x, y, z), V(U(-0.12, 0.12), 1, U(-0.12, 0.12)).normalize(), g, k, { back: true, droop: 0.02, foot: 0.45, sway: [0.15, 0.35, 0.7], out: V(g.x * 0.5, 0.8, g.z * 0.5).normalize(), ...how }); };
    for (let i = 0; i < 8; i++) stand('gr2', -0.42 + i * 0.12, U(-0.08, 0.08), 0.36, 0.9);
    for (const [x, n] of [[-0.36, 'he0'], [-0.24, 'he0'], [-0.05, 'he1'], [0.06, 'he1'], [0.24, 'he0'], [0.36, 'he1']]) for (const z of [-0.06, 0.0]) stand(n, x + U(-0.03, 0.03), z + U(-0.02, 0.02), 0.365, 0.95);
    for (const x of [-0.14, 0.15]) stand('cy0', x, 0.055, 0.37, 0.85, { back: true });
    for (let i = 0; i < 17; i++) { const x = -0.45 + 0.9 * (i + 0.5) / 17, p = to(x + U(-0.015, 0.015), 0.395 + U(0, 0.05), 0.11 + U(-0.035, 0.05)), w = f.clone().add(V(U(-0.35, 0.35), U(0.35, 0.8), 0)).normalize(); S.tuft(['pa0', 'pa1', 'pa2'][i * 7 % 3], p, w, U(-0.25, 0.25), U(0.82, 1.05), { flat: true, back: true, out: V(f.x * 0.6, 0.7, f.z * 0.6).normalize(), sway: [0.15, 0.6, 0.7] }); }
    for (let i = 0; i < 9; i++) S.tuft('pr0', to(-0.42 + i * 0.105, 0.385, 0.115 + U(-0.02, 0.02)), f.clone().multiplyScalar(0.6).add(V(U(-0.2, 0.2), 1, 0)).normalize(), U(0, 6.28), 0.42, { open: 0.7, back: true, sway: [0.05, 0.2, 0.3] });
    for (const x of [-0.40, -0.27, -0.08, 0.08, 0.22, 0.41]) S.sprig(rnd() < 0.5 ? 'iv0' : 'iv1', to(x, 0.385, 0.205), V(U(-0.12, 0.12), -1, 0).normalize(), f.clone(), U(0.6, 0.9), { droop: -0.04, open: 0.95, sway: [0.1, 0.5, 0.5] }); } };

// (a cabbage palm's head: long narrow leaves every way out of one spot, the new ones straight up in the middle, the old ones hanging, brown at the bottom)
function crown(S, at, k, n, L, young = false) { reseed(at.x * 97 + at.z * 53); const A = AT.co0, W = (A.m[1] - A.m[0]) * 1.12; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, a = i * 2.39996 + U(-0.2, 0.2), up = young ? U(0.7, 1.35) : 1.45 - q * 2.15 + U(-0.12, 0.12), d = V(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)), old = !young && q > 0.90; S.strap(old ? 'co1' : 'co0', at.clone().addScaledVector(d, 0.02).add(V(0, -q * 0.05 * k, 0)), d, L * k * U(0.85, 1.12), W * U(0.85, 1.1), young ? 0.5 : 0.35 + 0.75 * Math.sin(Math.min(1.57, q * 2)) , q < 0.3 ? 3 : 4, { tint: shade(old ? [0.9, 0.9, 0.9] : [0.55, 0.82, 0.42], 0.16, 0.05), open: 1 - 0.35 * q, sway: [0.55, 0.3, 0.9] }); } }

const LIGHT = SUNLIT + `
uniform sampler2D osField; uniform vec4 osAt; uniform vec2 osHigh;
void lit( vec3 p, vec3 n, vec3 v, vec3 tint, float open, out vec3 c, out vec3 s ) { vec3 q = p + uTo * 1.0; float far = 1.0 - smoothstep( - 0.12, 0.3, textureLod( osField, ( q.xz - osAt.xy ) * osAt.zw, 0.0 ).r * osHigh.y + osHigh.x - q.y ); float sun = min( far, inSun( p + uTo * 0.16 + n * 0.05 ) ), l = dot( n, uTo ), thru = max( 0.0, - dot( v, uTo ) ); vec3 S = uSun * sun * ( 0.3 + 0.7 * open );
  c = tint * ( mix( uLo, uHi, 0.5 + 0.5 * n.y ) * open * open + S * ( max( 0.0, 0.10 + 0.90 * l ) + ( 0.18 + thru * thru ) * max( 0.0, - l ) * vec3( 0.62, 0.72, 0.14 ) ) );
  float h = max( 0.0, dot( normalize( uTo + v ), n ) ); h *= h; s = uHi * 0.12 * open + S * 0.20 * h * h * h; }`;

// THE FERN in the lounge's front corner: it's a mesh of its own, so where it stands is read off that
function fern(scene, I, gone) { let m = null; scene.traverse(o => { if (o.isMesh && o.userData.windy === 'indoor' && !o.userData.stood) m = o; }); if (!m) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.clone().applyMatrix4(m.matrixWorld), p = g.attributes.position; let y = 0, n = 0, x = 0, z = 0; for (let i = 0; i < 36; i++) { x += p.getX(i); y += p.getY(i); z += p.getZ(i); n++; } const at = V(x / n, y / n, z / n).applyMatrix4(m.matrixWorld); at.x = (b.min.x + b.max.x) / 2; at.z = (b.min.z + b.max.z) / 2; gone(m); reseed(417);
  for (let i = 0; i < 30; i++) { const q = i / 30, a = i * 2.39996 + U(-0.2, 0.2), up = 1.42 - q * 0.80 + U(-0.1, 0.1), d = V(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)); I.sprig('fe0', V(at.x + d.x * 0.05, at.y - 0.02, at.z + d.z * 0.05), d, V(-d.x, 0.9, -d.z).normalize(), (0.85 + 0.55 * Math.min(1, q * 1.8)) * U(0.9, 1.1), { back: true, droop: 0.12 + 0.42 * q, foot: 0.45, tint: shade([0.8, 1, 0.75], 0.14), open: 1 - 0.2 * q, sway: [0.35, 0.4, 0.9], out: V(d.x * 0.4, 0.9, d.z * 0.4).normalize() }); } }

export async function grow({ room, scene, list, S, N, I, step, gone }) {
  // (her hedges are boxes on the plan: where each is, and how high, is read off them)
  const W = []; scene.traverse(o => { if (o.isMesh && (o.userData.bag === 'laurel' || o.userData.bag === 'hedge')) W.push(o); }); const boxes = [];
  for (const m of W) { const p = m.geometry.attributes.position, n = m.geometry.index ? 24 : 36; for (let i = 0; i + n <= p.count; i += n) { const b = new THREE.Box3(); for (let j = i; j < i + n; j++) b.expandByPoint(_p.fromBufferAttribute(p, j)); boxes.push([b.min.x, b.max.x, b.min.z, b.max.z, b.max.y, m.userData.bag]); } gone(m); }
  const covered = (x, z, me) => boxes.some(b => b !== me && x > b[0] && x < b[1] && z > b[2] && z < b[3]);
  for (const b of boxes) { hedge(S, N, b.slice(0, 5), b[5] === 'laurel' ? LAUREL : PRIVET, (x, z) => !covered(x, z, b)); await step(); }
  // (and the sprigs that were along the top of them)
  const old = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && o.geometry.attributes.color && !o.userData.stood && o.material.vertexColors) old.push(o); });
  for (const o of old) { const p = o.geometry.attributes.position, c = o.geometry.attributes.color, I = o.geometry.index, at = I ? (i) => I.array[i] : (i) => i; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const near = boxes.filter(b => o.geometry.boundingBox.intersectsBox(new THREE.Box3(V(b[0] - 0.1, b[4] - 0.3, b[2] - 0.1), V(b[1] + 0.1, b[4] + 0.1, b[3] + 0.1)))); if (!near.length) continue; await step();
    const drop = new Uint8Array((I ? I.count : p.count) / 3); let n = 0; for (let t = 0; t < drop.length; t++) { const i = at(t * 3); if (c.getY(i) < c.getX(i) * 1.15 || c.getY(i) < c.getZ(i) * 1.5) continue; for (const b of near) { let k = 0; for (; k < 3; k++) { const q = at(t * 3 + k), x = p.getX(q), y = p.getY(q), z = p.getZ(q); if (x < b[0] - 0.2 || x > b[1] + 0.2 || z < b[2] - 0.2 || z > b[3] + 0.2 || y > b[4] + 0.2 || y < 0.12) break; } if (k === 3) { drop[t] = 1; n++; break; } } } if (n) gone(o, 0, 0, (t) => !drop[t]); }
  for (const { s, m } of list) { await step(); m.decompose(_p, _q, _s); reseed(_p.x * 311 + _p.z * 97 + 3); const q = _q.clone(), M = m.clone(); GROW[s.id](S, N, { s, at: _p.clone(), k: _s.y, to: (x, y, z) => V(x, y, z).applyMatrix4(M), dir: (x, y, z) => V(x, y, z).applyQuaternion(q) }, I); }
  fern(scene, I, gone);
  const sun = new THREE.Color(0xffdcb0), k = 2.4 / Math.PI, h = 2.65 / Math.PI, R = room.skyRefs;
  // (the sky goes last of all the solid things and right at the back, so it's only worked out where you can see it: that pays for a good many leaves)
  if (R && R.sky) R.sky.renderOrder = 900;
  return { light: LIGHT, uniforms: { uSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uShOn: { value: 0 }, uTo: { value: SUN }, uSun: { value: V(sun.r * SUNNY[0] * k, sun.g * SUNNY[1] * k, sun.b * SUNNY[2] * k) }, uHi: { value: V(0.35 * h, 0.55 * h, 1.0 * h) }, uLo: { value: V(0.20 * h, 0.205 * h, 0.235 * h) }, ...LONG.uniforms } };
}
