// UP ON YOUR TOES (in the headset): what's hung up high, a top cupboard's handle, a blind rolled up, the bunting, is within reach of somebody five foot tall as well. Anything higher than your eyes takes
// your hand from that bit further off (more): your real arm goes as far as it goes, and there's no standing on a chair. And the little things about the house that are pressed by hand (details_core.js Taps):
//   more(p, y)          metres further than usual, for something y metres up: none at all below your eyes
//   press(p, D, hands)  main.js, before the house looks at your hands: one of the details that's up high, or behind something you can't get past (its hand: metres), pressed from there
//   onIt(L, h, gap)     your hand's right on one of them (the switch for the tree's lights, in among the presents), and gap metres off the thing you'd otherwise pick up: it's the switch you're after (reach.js)
//   aside(p, h, at)     two cupboards up there, and your hand's short of both: it's the one your arm's going to. How far off that line this one is, 0 to 0.3 (reach.js)
import * as THREE from 'three';
const _p = new THREE.Vector3();
export const more = (p, y) => { const d = y - p.head.y - 0.1; return d > 0 ? Math.min(0.46, d * 1.1) * Math.min(1, p.scale || 1) : 0; };
export function press(p, details, hands) {
  const T = details && details.D && details.D.taps; if (!T) return; if (p.reach) p.reach.small = T.list;
  for (const h of hands) { if (!(h.sq || h.sel) || h._detWas || h._door || h.held || !h.pos || (h.aim && h.aim.k)) continue; let best = null, bd = 9;
    for (const t of T.list) { const far = t.hand || 0; if (t.live && !t.live()) continue; const q = typeof t.pos === 'function' ? t.pos(_p) : _p.copy(t.pos), d = q.distanceTo(h.pos), r = Math.max(0.1, (t.r || 0.12) * 1.2); if (d < r) { best = null; break; } const m = r + far + more(p, q.y); if (d < m && d - m < bd) { bd = d - m; best = t; } }      // (right by one of them: that's the one, and the house sees to it)
    if (best) { best.onTap(); h.pulse && h.pulse(0.5, 40); h._detWas = true; } }
}
export function onIt(L, h, gap) { const m = Math.max(0.035, Math.min(0.07, gap)); for (const t of L) if ((typeof t.pos === 'function' ? t.pos(_p) : t.pos).distanceTo(h.pos) < m && (!t.live || t.live())) return true; return false; }
export function aside(p, h, at) { const y = p.head.y - 0.2, ax = h.pos.x - p.head.x, ay = h.pos.y - y, az = h.pos.z - p.head.z, bx = at.x - p.head.x, by = at.y - y, bz = at.z - p.head.z, l = Math.hypot(ax, ay, az) * Math.hypot(bx, by, bz); return l > 1e-6 ? Math.min(0.3, 4 * (1 - (ax * bx + ay * by + az * bz) / l)) : 0; }
