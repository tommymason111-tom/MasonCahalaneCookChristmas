// NAN'S OLD HOUSE, WHAT IT'S ALL MADE OF: which of its colours are painted wood, which are bare wood, metal, cloth or something shiny (js/finish.js lays each on),
// and its mouldings: the skirting boards (a torus top), the coving (a plaster cove) and the architraves round the doorways (an ogee, mitred at the corners)
import * as THREE from 'three';
import { part, LOOK } from '../geo.js';
import { looks, moulding } from '../finish.js';
import { run, SKIRTING, COVE, archway, cabFront as front } from './joinery.js';
export { slats } from './joinery.js';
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
export const cabFront = (add, w, h, t, at, fz, col, panel, o = {}) => front(add, w, h, t, at, fz, col, panel, { ...o, kind: COLOURS[col] || 'paint' });
export const start = () => looks({ colours: COLOURS, inside: ([x, y, z]) => x > W - 0.3 && x < E + 0.3 && z > ZPN - 0.3 && z < ZF + 0.6 && y < CEIL + 0.2 });

const M = new THREE.Matrix4(), V = (v) => new THREE.Vector3(...v);
// (the wall cupboards': the pelmet hung under them, a fascia rolling back underneath; the cornice along the top)
export const PELMET = [[0, -0.050], [0.007, -0.050], [0.0115, -0.0485], [0.0150, -0.0450], [0.0170, -0.0400], [0.0175, -0.0345], [0.0175, -0.0310], [0.0215, -0.0300], [0.0245, -0.0270], [0.0250, -0.0235], [0.0250, -0.0010], [0.0240, 0], [0, 0]];
export const CORNICE = [[0, 0], [0.0070, 0], [0.0085, 0.0015], [0.0085, 0.0050], [0.0105, 0.0070], [0.0120, 0.0110], [0.0150, 0.0165], [0.0200, 0.0205], [0.0255, 0.0225], [0.0275, 0.0245], [0.0275, 0.0280], [0.0300, 0.0290], [0.0300, 0.0340], [0.0290, 0.0350], [0, 0.0350]];
// a length of moulding: its middle at c, running along A, its height (or width) up U, facing N
export { run as lay };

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
  const arch = (axis, c, s0, s1, h = 2.05, t = 0.12, col = 0xf8f6f0) => archway(k, axis, c, s0, s1, h, t, col);
  return { trim, arch }; }

// THE CONSERVATORY'S ROOF: twin-wall polycarbonate, its ribs 16 mm apart running down the slope, milky, with the daylight coming through it (u: across the ribs, `tile` metres to 1)
export function polycarb(tile) { const m = new THREE.MeshLambertMaterial({ color: 0xe2e8ea, transparent: true, opacity: 0.80, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false }); m.defines = { ...(m.defines || {}), USE_UV: '' }; m.name = 'polycarbonate';
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float pcU = vUv.x * ${(tile / 0.016).toFixed(3)}, pcF = fwidth( pcU ), pcR = mix( saturate( ( abs( fract( pcU ) - 0.5 ) - 0.40 ) / max( pcF, 0.04 ) + 0.5 ), 0.2, smoothstep( 0.35, 0.9, pcF ) ), pcH = fract( sin( floor( pcU ) * 12.9898 ) * 43758.5453 ) - 0.5;
      vec2 pcQ = vUv * ${tile.toFixed(2)}; float pcD = 0.5 + 0.5 * sin( pcQ.x * 2.3 + 1.7 * sin( pcQ.y * 0.9 + 0.6 ) ) * sin( pcQ.y * 1.7 + 1.3 * sin( pcQ.x * 0.8 ) );
      diffuseColor.rgb *= 1.0 - 0.20 * pcR + 0.05 * pcH * saturate( 1.0 - pcF ) - 0.07 * pcD; diffuseColor.a = min( 1.0, diffuseColor.a + 0.14 * pcR + 0.05 * pcD );`)
    .replace('#include <opaque_fragment>', `if ( ! gl_FrontFacing ) outgoingLight += diffuseColor.rgb * vec3( 0.40, 0.44, 0.47 ) * ( 1.0 - 0.25 * pcD );      // (from underneath: the sky, through it)
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'polycarb' + tile; return m; }

// THE GARDEN ROOM'S ROOF LIGHT: a winter sky a long way over it (so it stays put behind the frame as you walk under), and the pane's own pale edges
export function skylight() { const m = new THREE.MeshBasicMaterial({ color: 0xffffff }); m.name = 'roof light'; m.defines = { USE_UV: '' }; m.userData.eyeOwn = true;
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n  varying vec3 vSk;').replace('#include <project_vertex>', '#include <project_vertex>\n  vSk = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz - cameraPosition;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n  varying vec3 vSk;').replace('#include <map_fragment>', `
      { vec2 q = vSk.xz / max( vSk.y, 0.05 ) * 1.6 + vec2( 1.7, 0.4 ); float n = 0.0, a = 0.5; for ( int i = 0; i < 4; i ++ ) { n += a * sin( q.x + 1.3 * sin( q.y * 1.1 + float( i ) ) ) * sin( q.y * 1.2 + 1.7 * sin( q.x * 0.7 + 2.0 * float( i ) ) ); q = mat2( 1.6, 1.2, - 1.2, 1.6 ) * q; a *= 0.5; }
        vec2 e = smoothstep( vec2( 0.0 ), vec2( 0.03, 0.05 ), min( vUv, 1.0 - vUv ) ); diffuseColor.rgb = mix( vec3( 0.60, 0.76, 0.95 ), vec3( 0.98, 0.98, 0.97 ), smoothstep( - 0.15, 0.45, n ) ) * mix( 0.72, 1.0, e.x * e.y ); }`); };
  m.customProgramCacheKey = () => 'tewkes-skylight'; return m; }
