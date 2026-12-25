// NAN'S OLD HOUSE, WHAT IT'S ALL MADE OF: which of its colours are painted wood, which are bare wood, metal, cloth or something shiny (js/finish.js lays each on),
// and its mouldings: the skirting boards (a torus top), the coving (a plaster cove) and the architraves round the doorways (an ogee, mitred at the corners)
import * as THREE from 'three';
import { part, LOOK } from '../geo.js';
import { looks, moulding, of } from '../finish.js';
import { CEIL, W, E, ZPN, ZF } from './tewkes_plan.js';

const COLOURS = {};
const all = (kind, ...cs) => { for (const c of cs) COLOURS[c] = kind; };
// (the joinery, the kitchen and the utility's cupboards, wardrobes and drawers, the window frames)
all('paint', 0xf6f5f0, 0xf8f6f0, 0xf8f8f6, 0xeeeeea, 0xeee8d2, 0xf2efe6, 0xf2ead4, 0xf8f8f4, 0xf4f2ec, 0xf4ecd8, 0xe4dcc2, 0xd8d0b6, 0xe6dec4, 0xeceae2, 0xf6f4ee, 0xf2f0ea, 0xf4f2ee, 0xf6f6f2, 0xeceeee, 0xf0ece0,
  0x3a3d42, 0x5a5e64, 0x62666c, 0xfafaf8, 0xe5e5e1, 0xe8e8e4, 0xeeeeec, 0xf6f2f0, 0xdcdcd4);
all('wood', 0xc8a878, 0xd8b888, 0xb88a52, 0xbc9a6a, 0xc89a62, 0xd0b080, 0x5a2a1c, 0x3a1a14, 0x2a120c, 0x7a5232, 0x6a4628, 0x6a4a2a, 0x8a6a42, 0x5a3a1a, 0xb08a5a, 0xc8a676, 0x7a4a26, 0x5a3418, 0x2a1a10, 0x4a3226, 0x7a4020, 0x4a3020, 0x8a5a2b);
all('metal', 0x8a8c90, 0xc8ccd0, 0xd4d8dc, 0xd0d4d8, 0xb8bcc0, 0xc8c8cc, 0xc0c0c8, 0x9a9ea2, 0xd4af37, 0xc9a24a, 0x7c7e84, 0x838589, 0x6a6c72, 0xd8d8dc);
all('gloss', 0xfafafa, 0xf6f8fa, 0x121214, 0x141416, 0x1c1c1e, 0x222224, 0x0c0c0e, 0x1a1a1a, 0x1a1c20, 0x26282e, 0x1e2024, 0x2a2a2c, 0x101012, 0x3a3a3a);
all('cloth', 0xf8f8fa, 0xf8f4f0, 0xe8d8e8, 0xd8e4f0, 0xf4e8d8);
export const start = () => looks({ colours: COLOURS, inside: ([x, y, z]) => x > W - 0.3 && x < E + 0.3 && z > ZPN - 0.3 && z < ZF + 0.6 && y < CEIL + 0.2 });

const SKIRTING = [[0.019, 0], [0.019, 0.100], [0.0183, 0.1035], [0.0150, 0.1075], [0.0150, 0.1105], [0.0170, 0.1135], [0.0180, 0.1195], [0.0170, 0.1265], [0.0135, 0.1330], [0.0080, 0.1380], [0, 0.1400]];
const COVE = [[0, -0.098], [0.007, -0.098], [0.007, -0.089], [0.0115, -0.088], ...[15, 30, 45, 60, 75].map(a => [0.088 - 0.0765 * Math.cos(a * Math.PI / 180), -0.088 + 0.0765 * Math.sin(a * Math.PI / 180)]), [0.088, -0.0115], [0.089, -0.007], [0.098, -0.007], [0.098, 0]];
const ARCHI = [[0, 0], [0.0105, 0], [0.0125, 0.0020], [0.0125, 0.0095], [0.0140, 0.0115], [0.0145, 0.0155], [0.0170, 0.0205], [0.0195, 0.0275], [0.0208, 0.0360], [0.0212, 0.0460], [0.0212, 0.0640], [0.0200, 0.0680], [0.0170, 0.0700], [0, 0.0700]];
const M = new THREE.Matrix4(), V = (v) => new THREE.Vector3(...v);
// (the wall cupboards': the pelmet hung under them, a fascia rolling back underneath; the cornice along the top)
export const PELMET = [[0, -0.050], [0.007, -0.050], [0.0115, -0.0485], [0.0150, -0.0450], [0.0170, -0.0400], [0.0175, -0.0345], [0.0175, -0.0310], [0.0215, -0.0300], [0.0245, -0.0270], [0.0250, -0.0235], [0.0250, -0.0010], [0.0240, 0], [0, 0]];
export const CORNICE = [[0, 0], [0.0070, 0], [0.0085, 0.0015], [0.0085, 0.0050], [0.0105, 0.0070], [0.0120, 0.0110], [0.0150, 0.0165], [0.0200, 0.0205], [0.0255, 0.0225], [0.0275, 0.0245], [0.0275, 0.0280], [0.0300, 0.0290], [0.0300, 0.0340], [0.0290, 0.0350], [0, 0.0350]];
// a length of moulding: its middle at c, running along A, its height (or width) up U, facing N
export { run as lay };
function run(k, P, len, m0, m1, c, A, U, N, col) { let a = V(A), u = V(U), n = V(N); if (new THREE.Vector3().crossVectors(a, u).dot(n) < 0) { a.negate(); [m0, m1] = [m1, m0]; } const g = moulding(P, len, m0, m1); g.applyMatrix4(M.makeBasis(a, u, n).setPosition(...c)); k.parts.push(part(g, col)); }

// the skirting and the coving along a wall's face (as tewkes.js trim(), which rect() came from: holes cut the skirting where a doorway comes down to the floor)
export function mouldings(C) { const { k } = C, solid = (x, z) => k.blockers.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && (b.y1 ?? 0) > 1.5);
  const gaps = (a0, a1, holes) => { let L = [[a0, a1]]; for (const [h0, h1] of holes) L = L.flatMap(([u, v]) => h1 <= u || h0 >= v ? [[u, v]] : [[u, Math.max(u, h0)], [Math.min(v, h1), v]]); return L.filter(([u, v]) => v - u > 0.004); };
  function trim(axis, f, a0, a1, dir, holes = [], { ceil = CEIL, cove = true, col = 0xf8f6f0 } = {}) { const N = axis === 'x' ? [0, 0, dir] : [dir, 0, 0], A = axis === 'x' ? [1, 0, 0] : [0, 0, 1], at = (a, y) => axis === 'x' ? [a, y, f] : [f, y, a];
    // (where the wall itself ends, not at a doorway: the mouldings go on round the corner, so each is carried on by its own depth. Where another wall meets it they run into one another, which is a mitre)
    const open = (a, s) => { const p = at(a + s * 0.04, 0), o = [p[0] - N[0] * 0.04, p[2] - N[2] * 0.04]; return !solid(...o); }, o0 = open(a0, -1), o1 = open(a1, 1);
    const lay = (P, y, L, c) => { for (const [s0, s1] of L) run(k, P, s1 - s0, 0, 0, at((s0 + s1) / 2, y), A, [0, 1, 0], N, c); for (const [on, a, s] of [[o0, a0, -1], [o1, a1, 1]]) if (on && L.some(r => Math.abs((s < 0 ? r[0] : r[1]) - a) < 1e-6)) { const d = Math.max(...P.map(p => p[0])), g = corner(P, d, s, axis, dir); g.translate(...at(a, y)); k.parts.push(part(g, c)); } };
    lay(SKIRTING, 0, gaps(a0, a1, holes.filter(h => h[2] < 0.14 && h[3] > 0)), col);
    if (cove) { LOOK.wall = true; lay(COVE, ceil, gaps(a0, a1, holes.filter(h => h[3] > ceil - 0.01)), col); LOOK.wall = false; } }
  // the bit of a moulding past the end of the wall, cut on the slant to meet the one coming round the corner
  function corner(P, d, s, axis, dir) { const g = moulding(P, 1), p = g.attributes.position, n = g.attributes.normal, keep = [], kn = []; for (let i = 0; i < p.count; i += 3) { if (Math.abs(n.getX(i)) > 0.9) continue; for (let j = i; j < i + 3; j++) { const z = p.getZ(j), far = p.getX(j) > 0; keep.push(s > 0 ? (far ? z : 0) : (far ? 0 : -z), p.getY(j), z); kn.push(n.getX(j), n.getY(j), n.getZ(j)); } }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(new Float32Array(keep), 3)); o.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(kn), 3));
    if (axis === 'x') { if (dir < 0) { flip(o, 'z'); } } else { o.applyMatrix4(M.makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)).setPosition(0, 0, 0)); if (dir > 0) flip(o, 'x'); } return o; }
  function flip(g, a) { for (const q of [g.attributes.position, g.attributes.normal]) for (let i = 0; i < q.count; i++) a === 'z' ? q.setZ(i, -q.getZ(i)) : q.setX(i, -q.getX(i)); for (const q of [g.attributes.position, g.attributes.normal]) { const r = q.array; for (let i = 0; i < r.length; i += 9) for (let j = 0; j < 3; j++) { const t = r[i + 3 + j]; r[i + 3 + j] = r[i + 6 + j]; r[i + 6 + j] = t; } } }
  function arch(axis, c, s0, s1, h = 2.05, t = 0.12, col = 0xf8f6f0) { const w = s1 - s0, mid = (s0 + s1) / 2, x = axis === 'x', at = (a, y, o) => x ? [a, y, c + o] : [c + o, y, a], along = x ? [1, 0, 0] : [0, 0, 1], back = x ? [-1, 0, 0] : [0, 0, -1];
    for (const d of [-1, 1]) { const N = x ? [0, 0, d] : [d, 0, 0], o = d * t / 2;
      run(k, ARCHI, h, 0, -1, at(s0, h / 2, o), [0, 1, 0], back, N, col); run(k, ARCHI, h, 0, -1, at(s1, h / 2, o), [0, 1, 0], along, N, col); run(k, ARCHI, w, -1, -1, at(mid, h, o), along, [0, 1, 0], N, col); }
    x ? k.box(w, 0.02, t + 0.01, mid, h + 0.008, c, col) : k.box(t + 0.01, 0.02, w, c, h + 0.008, mid, col);      // (2 mm proud of the wall's own faces: no flicker between them)
    for (const a of [s0 + 0.008, s1 - 0.008]) x ? k.box(0.02, h, t + 0.01, a, h / 2, c, col) : k.box(t + 0.01, h, 0.02, c, h / 2, a, col); }
  return { trim, arch }; }

// VERTICAL BLINDS: slats of cream cloth 89 mm wide, each a touch bowed and hung a little differently, turned part open, weighted at the foot with the chain that
// links them. along: 'x' or 'z'; c: where they hang; a0 to a1; y0 their foot, y1 the rail
export function slats(k, along, c, a0, a1, y0, y1, { turn = 0.62, pitch = 0.078 } = {}) { const n = Math.max(2, Math.round((a1 - a0) / pitch)), step = (a1 - a0) / n, W2 = 0.0445, SEG = 3, T = [[], [], []], H = [], x = along === 'x';
  let s = Math.abs(Math.sin(a0 * 37.7 + c * 91.3)) * 1000; const rnd = () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 4; i++) rnd();
  for (let i = 0; i < n; i++) { const m = a0 + (i + 0.5) * step + (rnd() - 0.5) * 0.004, th = turn + (rnd() - 0.5) * 0.12, L = T[Math.floor(rnd() * 3)], cs = Math.cos(th), sn = Math.sin(th), foot = y0 + (rnd() - 0.5) * 0.003;
    const P = []; for (let j = 0; j <= SEG; j++) { const u = j / SEG * 2 - 1, b = 0.0065 * (1 - u * u), g = 0.0130 / W2 * u; const a = u * W2 * cs - b * sn, o = u * W2 * sn + b * cs; let na = g * cs - sn, no = g * sn + cs; const l = Math.hypot(na, no); P.push([m + a, c + o, na / l, no / l]); }
    for (const [lo, hi, A] of [[foot + 0.030, y1, L], [foot, foot + 0.030, H]]) for (let j = 0; j < SEG; j++) { const p = P[j], q = P[j + 1]; for (const f of [1, -1]) { const Q = [[p, lo], [q, lo], [q, hi], [p, lo], [q, hi], [p, hi]]; if ((f > 0) !== x) Q.reverse(); for (const [r, y] of Q) A.push(...(x ? [r[0], y, r[1] + f * 0.0004, r[2] * f, 0, r[3] * f] : [r[1] + f * 0.0004, y, r[0], r[3] * f, 0, r[2] * f])); } } }
  of('cloth', () => { [[T[0], 0xeee6d2], [T[1], 0xf1ead8], [T[2], 0xebe2cd], [H, 0xe0d7c1]].forEach(([A, col]) => { if (!A.length) return; const v = A.length / 6, pos = new Float32Array(v * 3), nor = new Float32Array(v * 3); for (let i = 0; i < v; i++) for (let j = 0; j < 3; j++) { pos[i * 3 + j] = A[i * 6 + j]; nor[i * 3 + j] = A[i * 6 + 3 + j]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); k.parts.push(part(g, col)); }); });
  of('', () => { const w = a1 - a0 - 0.05, m = (a0 + a1) / 2; for (const o of [-0.030, 0.030]) x ? k.box(w, 0.0025, 0.0025, m, y0 + 0.010, c + o * Math.sin(turn), 0xf4f4f0) : k.box(0.0025, 0.0025, w, c + o * Math.sin(turn), y0 + 0.010, m, 0xf4f4f0); }); }

// THE CONSERVATORY'S ROOF: twin-wall polycarbonate, its ribs 16 mm apart running down the slope, milky, with the daylight coming through it (u: across the ribs, `tile` metres to 1)
export function polycarb(tile) { const m = new THREE.MeshLambertMaterial({ color: 0xe2e8ea, transparent: true, opacity: 0.80, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false }); m.defines = { ...(m.defines || {}), USE_UV: '' }; m.name = 'polycarbonate';
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float pcU = vUv.x * ${(tile / 0.016).toFixed(3)}, pcF = fwidth( pcU ), pcR = mix( saturate( ( abs( fract( pcU ) - 0.5 ) - 0.40 ) / max( pcF, 0.04 ) + 0.5 ), 0.2, smoothstep( 0.35, 0.9, pcF ) ), pcH = fract( sin( floor( pcU ) * 12.9898 ) * 43758.5453 ) - 0.5;
      vec2 pcQ = vUv * ${tile.toFixed(2)}; float pcD = 0.5 + 0.5 * sin( pcQ.x * 2.3 + 1.7 * sin( pcQ.y * 0.9 + 0.6 ) ) * sin( pcQ.y * 1.7 + 1.3 * sin( pcQ.x * 0.8 ) );
      diffuseColor.rgb *= 1.0 - 0.20 * pcR + 0.05 * pcH * saturate( 1.0 - pcF ) - 0.07 * pcD; diffuseColor.a = min( 1.0, diffuseColor.a + 0.14 * pcR + 0.05 * pcD );`)
    .replace('#include <opaque_fragment>', `if ( ! gl_FrontFacing ) outgoingLight += diffuseColor.rgb * vec3( 0.40, 0.44, 0.47 ) * ( 1.0 - 0.25 * pcD );      // (from underneath: the sky, through it)
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'polycarb' + tile; return m; }

// A CUPBOARD'S OR DRAWER'S FRONT: a real frame (its edges eased, a bevel down to the panel all round) and the panel set back in it, its boards V-jointed
// (n of them; 0: a flat panel). Middle of the leaf at (cx, cy), its back at z0, w x h x t, facing fz. No more triangles than the flat strips it had
export function cabFront(add, w, h, t, [cx, cy, cz], fz, col, panel, { ins = 0.065, insY = ins, n = 0 } = {}) { const F = [], B = [], V = [], X = w / 2, Y = h / 2, T = t / 2, e = Math.min(0.0025, t * 0.2), x1 = X - ins, y1 = Y - insY, dp = 0.0075, bv = 0.0055, x2 = x1 - bv, y2 = y1 - bv, D = T - dp;
  const quad = (L, a, b, c, d) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...N) || 1; for (const p of [a, b, c, a, c, d]) L.push(...p, N[0] / l, N[1] / l, N[2] / l); };
  const ring = (L, a, b, za, c, d, zc) => { quad(L, [-a, -b, za], [a, -b, za], [c, -d, zc], [-c, -d, zc]); quad(L, [a, -b, za], [a, b, za], [c, d, zc], [c, -d, zc]); quad(L, [a, b, za], [-a, b, za], [-c, d, zc], [c, d, zc]); quad(L, [-a, b, za], [-a, -b, za], [-c, -d, zc], [-c, d, zc]); };
  ring(F, X, Y, -T, X, Y, T - e); ring(F, X, Y, T - e, X - e, Y - e, T); ring(F, X - e, Y - e, T, x1, y1, T); ring(F, x1, y1, T, x2, y2, D); quad(F, [X, -Y, -T], [-X, -Y, -T], [-X, Y, -T], [X, Y, -T]);
  const g = 0.0032, dg = 0.0042; for (let i = 0; i < Math.max(1, n); i++) { const m = Math.max(1, n), a = -x2 + 2 * x2 * i / m + (i ? g : 0), b = -x2 + 2 * x2 * (i + 1) / m - (i < m - 1 ? g : 0); quad(B, [a, -y2, D], [b, -y2, D], [b, y2, D], [a, y2, D]); if (i < m - 1) { const c = b + g, d = b + 2 * g; quad(V, [b, -y2, D], [c, -y2, D - dg], [c, y2, D - dg], [b, y2, D]); quad(V, [c, -y2, D - dg], [d, -y2, D], [d, y2, D], [c, y2, D - dg]); } }
  for (const [L, c] of [[F, col], [B, panel], [V, panel]]) { if (!L.length) continue; const q = L.length / 6, pos = new Float32Array(q * 3), nor = new Float32Array(q * 3); for (let i = 0; i < q; i++) for (let j = 0; j < 3; j++) { pos[i * 3 + j] = L[i * 6 + j]; nor[i * 3 + j] = L[i * 6 + 3 + j]; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); of(COLOURS[col] || 'paint', () => add(G, L === V ? dark(c) : c, [cx, cy, cz], [0, fz > 0 ? 0 : Math.PI, 0])); } }
const dark = (c) => new THREE.Color(c).multiplyScalar(0.80);      // (down in the joints, where the light doesn't get)

// THE GARDEN ROOM'S ROOF LIGHT: a winter sky a long way over it (so it stays put behind the frame as you walk under), and the pane's own pale edges
export function skylight() { const m = new THREE.MeshBasicMaterial({ color: 0xffffff }); m.name = 'roof light'; m.defines = { USE_UV: '' }; m.userData.eyeOwn = true;
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n  varying vec3 vSk;').replace('#include <project_vertex>', '#include <project_vertex>\n  vSk = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz - cameraPosition;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n  varying vec3 vSk;').replace('#include <map_fragment>', `
      { vec2 q = vSk.xz / max( vSk.y, 0.05 ) * 1.6 + vec2( 1.7, 0.4 ); float n = 0.0, a = 0.5; for ( int i = 0; i < 4; i ++ ) { n += a * sin( q.x + 1.3 * sin( q.y * 1.1 + float( i ) ) ) * sin( q.y * 1.2 + 1.7 * sin( q.x * 0.7 + 2.0 * float( i ) ) ); q = mat2( 1.6, 1.2, - 1.2, 1.6 ) * q; a *= 0.5; }
        vec2 e = smoothstep( vec2( 0.0 ), vec2( 0.03, 0.05 ), min( vUv, 1.0 - vUv ) ); diffuseColor.rgb = mix( vec3( 0.60, 0.76, 0.95 ), vec3( 0.98, 0.98, 0.97 ), smoothstep( - 0.15, 0.45, n ) ) * mix( 0.72, 1.0, e.x * e.y ); }`); };
  m.customProgramCacheKey = () => 'tewkes-skylight'; return m; }
