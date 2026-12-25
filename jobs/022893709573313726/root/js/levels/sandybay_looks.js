// NAN'S HOUSE AT SANDY BAY, WHAT IT'S ALL MADE OF: which of its colours are painted wood, plastic, bare wood, metal or cloth (js/finish.js lays each on), and its
// mouldings: the skirting boards, the coving and the beads where the walls meet the sloping ceilings
import { looks } from '../finish.js';
import { run, SKIRTING, COVE, ARCHI } from './joinery.js';

const COLOURS = {};
const all = (kind, ...cs) => { for (const c of cs) COLOURS[c] = kind; };
// (painted wood and white or anthracite plastic; the wardrobes' and cupboards' boards)
all('paint', 0xf5f5f3, 0xf6f6f4, 0xf7f7f5, 0xf4f4f2, 0xf0f0ee, 0xf2f0ec, 0xe9e9e6, 0xe8e6e2, 0xe4e6e8, 0xe6e4df, 0xd6d4cf, 0x2b2d30, 0x29292b, 0x8a8c8e, 0x969899, 0x9a9c9e, 0x7a7c7e, 0x74787c, 0x9ea3a7, 0x7e858a);
all('wood', 0xb98a4e, 0x9a7040, 0xc08a48, 0xb88648, 0xd9b98a, 0xb8946a);
all('metal', 0xb4b6b4, 0x5a5c5e, 0x4a4c4e, 0xc8ccd0, 0xd2d6da, 0xbcc0c3, 0xb8bcc0, 0x9a9ea2, 0xb0b4b8, 0xd4af37, 0xc9a24a);
all('gloss', 0xf9f9f8, 0xfdfdfc, 0xfafaf8, 0xf8f8f6, 0x141516, 0x1c1d1f, 0x26282a, 0x0e0f10, 0x111213, 0x151516, 0x0d0e0f, 0x1a1b1d, 0x2a2c2e, 0x2a2b2d);
all('cloth', 0x5a5c60, 0x8f8c87, 0xf2eeea, 0xe8d8c0, 0xf4f2ec, 0x2f6d73, 0xb3142a, 0x8e9297, 0xf3e2a6, 0xfbf3d6, 0xd9c79a, 0xf8f0d3, 0xfff8e0, 0xfdf6de, 0xf5eed1, 0xe6d5a2, 0xefe0b0);
export const start = (box) => looks({ colours: COLOURS, only: true, inside: ([x, y, z]) => x > box.x0 && x < box.x1 && z > box.z0 && z < box.z1 && y < box.y1 });

const SKIRT = SKIRTING.map(([z, y]) => [z * 0.95, y * 0.857]), COVING = COVE.map(([z, y]) => [z * 0.76, y * 0.76]), BEAD = [[0, 0], [0.018, 0], [0.0166, 0.0069], [0.0127, 0.0127], [0.0069, 0.0166], [0, 0.018]];
export const ARCH = ARCHI.map(([z, y]) => [z * 0.8, y]);
const flat = (axis, d) => axis === 'x' ? [[1, 0, 0], [0, 0, d]] : [[0, 0, 1], [d, 0, 0]], at = (axis, c, a, y) => axis === 'x' ? [a, y, c] : [c, y, a];
// (axis 'x': along a wall at z = c, facing d, from a0 to a1)
export function skirting(k, axis, c, a0, a1, d, col = 0xf6f6f4) { const [A, N] = flat(axis, d); run(k, SKIRT, a1 - a0, 0, 0, at(axis, c, (a0 + a1) / 2, 0), A, [0, 1, 0], N, col); }
export function cove(k, axis, c, a0, a1, y, d, o0 = 0, o1 = 0, col = 0xf7f7f5) { const [A, N] = flat(axis, d); run(k, COVING, a1 - a0, 0, 0, at(axis, c, (a0 + a1) / 2, y), A, [0, 1, 0], N, col, o0, o1); }      // (o0, o1: 1 at an end that turns an outside corner)
// the bead along the top of a wall that a ceiling slopes down (or up) to: from p to q, the wall facing N
export function bead(k, p, q, N, col = 0xf4f4f2) { const D = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...D), A = D.map(v => v / L), U = [A[1] * N[2] - A[2] * N[1], A[2] * N[0] - A[0] * N[2], A[0] * N[1] - A[1] * N[0]], s = U[1] > 0 ? -1 : 1; run(k, BEAD, L, 0, 0, p.map((v, i) => (v + q[i]) / 2), A, U.map(v => v * s), N, col); }
