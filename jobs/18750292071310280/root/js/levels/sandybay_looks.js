// NAN'S HOUSE AT SANDY BAY, WHAT IT'S ALL MADE OF: which of its colours are painted wood, plastic, bare wood, metal or cloth (js/finish.js lays each on), and its
// mouldings: the skirting boards, the coving and the beads where the walls meet the sloping ceilings
import { looks } from '../finish.js';
import { run, SKIRTING, COVE, ARCHI } from './joinery.js';

const COLOURS = {};
const all = (kind, ...cs) => { for (const c of cs) COLOURS[c] = kind; };
export const start = (box) => looks({ colours: COLOURS, only: true, inside: ([x, y, z]) => x > box.x0 && x < box.x1 && z > box.z0 && z < box.z1 && y < box.y1 });

const SKIRT = SKIRTING.map(([z, y]) => [z * 0.95, y * 0.857]), COVING = COVE.map(([z, y]) => [z * 0.76, y * 0.76]), BEAD = [[0, 0], [0.018, 0], [0.0166, 0.0069], [0.0127, 0.0127], [0.0069, 0.0166], [0, 0.018]];
export const ARCH = ARCHI.map(([z, y]) => [z * 0.8, y]);
const flat = (axis, d) => axis === 'x' ? [[1, 0, 0], [0, 0, d]] : [[0, 0, 1], [d, 0, 0]], at = (axis, c, a, y) => axis === 'x' ? [a, y, c] : [c, y, a];
// (axis 'x': along a wall at z = c, facing d, from a0 to a1)
export function skirting(k, axis, c, a0, a1, d, col = 0xf6f6f4) { const [A, N] = flat(axis, d); run(k, SKIRT, a1 - a0, 0, 0, at(axis, c, (a0 + a1) / 2, 0), A, [0, 1, 0], N, col); }
export function cove(k, axis, c, a0, a1, y, d, col = 0xf7f7f5) { const [A, N] = flat(axis, d); run(k, COVING, a1 - a0, 0, 0, at(axis, c, (a0 + a1) / 2, y), A, [0, 1, 0], N, col); }
// the bead along the top of a wall that a ceiling slopes down (or up) to: from p to q, the wall facing N
export function bead(k, p, q, N, col = 0xf4f4f2) { const D = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...D), A = D.map(v => v / L), U = [A[1] * N[2] - A[2] * N[1], A[2] * N[0] - A[0] * N[2], A[0] * N[1] - A[1] * N[0]], s = U[1] > 0 ? -1 : 1; run(k, BEAD, L, 0, 0, p.map((v, i) => (v + q[i]) / 2), A, U.map(v => v * s), N, col); }
