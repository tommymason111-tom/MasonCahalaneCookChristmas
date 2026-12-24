module.exports = async (o) => { const { run, errors } = await require('./ct_kit.js')(o, { vr: true, tag: 'gd' });
  await run(async () => { const A = CT.by.bingo, S = CT.say, C = CT.C, H = CT.H.right; await CT.to(9.25, 7.8, [7.95, 1.5, 7.915]); await CT.fr(30); const p0 = C.press.bind(C), a0 = A.press.bind(A); let log = [];
    C.press = (h, k) => { const r = p0(h, k); log.push(['C.press', k, r, C.over.map(s => s && s.key).join()]); return r; }; A.press = (p, k) => { log.push(['A.press', k, p.x.toFixed(3), p.y.toFixed(3), p.z.toFixed(3), A.state]); return a0(p, k); };
    const cell = (i) => { const u = 26 + (i % 3 + 0.5) * 460 / 3, v = 326 + (Math.floor(i / 3) + 0.5) * 110; return [7.96, 1.5 + (0.5 - v / 733) * 0.63, 7.915 + (0.5 - u / 512) * 0.44]; };
    for (const p of [[7.95, 1.6, 7.915], cell(0), cell(4), cell(8)]) { log = []; await H.aim(...p); await CT.fr(4); await H.tap(); await CT.fr(6); S(p.map(v => v.toFixed(3)).join(), JSON.stringify(log), A.state, 'bad', A.bad, 'held', !!H.h.held, 'extra', H.h.extra || null, 'door', !!H.h.door, 'remote', !!H.h.remoteGrab, 'n', H.n); } }, true);
  o.log('errors', errors()); };
