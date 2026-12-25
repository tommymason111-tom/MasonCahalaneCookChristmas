(() => { const J = (o) => JSON.stringify(o), out = [];
 const slab = (h, t, e) => (p) => Math.max(h - p[1], e - p[0], p[1] - h - t);
 for (const t of [0.004, 0.01, 0.018, 0.028, 0.04, 0.055]) { const s = slab(0, t, 0.006); out.push('under ' + t + ' ' + J(fit(s, { goal: [0.02, t + 0.008, -0.004], max: 0.4 }))); }
 out.push('palm ' + J(fit((p) => 0.0145 - p[1], { goal: [null, 0.004, -0.06], max: 0.4 })));
 const ball = (c, R) => (p) => Math.hypot(p[0]-c[0], p[1]-c[1], p[2]-c[2]) - R;
 for (const R of [0.015, 0.02, 0.028, 0.036, 0.045, 0.055, 0.065]) { let b = null; const D = HAND(); for (let x = -0.005; x <= 0.056; x += 0.005) for (const z of [0.018, 0.026, 0.034]) { let y = -0.03; for (; y < 0.1; y += 0.001) { let m = 1; for (const p of D.palm) m = Math.min(m, ball([x, y, z], R)(p)); if (m >= -0.0015) break; } const r = fit(ball([x, y, z], R), { nothumb: true }); if (Math.min(r.index, r.middle, r.ring) < 0.12) continue; const sc = r.sc - (r.pinky < 0.1 ? 0.2 : 0); if (!b || sc > b.sc) b = { sc, c: [x, y, z] }; } if (!b) { out.push('ball ' + R + ' none'); continue; } const c = b.c, r = fit(ball(c, R), { goal: [c[0] - R * 0.6, c[1] + R * 0.6, null], pull: 4 }); out.push('ball ' + R + ' c ' + J(c.map(q => +q.toFixed(3))) + ' ' + J(r)); }
 return out.join('\n'); })()
