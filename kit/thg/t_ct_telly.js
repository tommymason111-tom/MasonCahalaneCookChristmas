// the televisions, tapped
module.exports = async (o) => { const { run, errors } = await require('./ct_kit.js')(o, { vr: o.dev === 'quest' && o.args && o.args[0] === 'vr', tag: 'tv' });
  await run(async () => { const T = CT.by.telly, S = CT.say; if (!T) { S('no telly'); return; } S('sets', T.sets.map(s => [s.at.toArray().map(v => +v.toFixed(2)), s.out.toArray().map(v => +v.toFixed(2)), +s.w.toFixed(2), +s.h.toFixed(2)]));
    const vr = CT.C.xr, P = async (n) => { for (let i = 0; i < n; i++) { await CT.fr(12); } };
    await CT.to(5.76, -6.5, [5.76, 1.9, -9.74]); if (!vr) { S('word', CT.C.word); } else { await CT.H.right.aim(5.76, 1.92, -9.74); await CT.fr(6); S('lit', CT.C.over.map(s => s && s.key)); }
    const press = async (s, k = 'trigger') => { const a = s.at; if (vr) { await CT.H.right.aim(a.x, a.y, a.z); await CT.fr(4); await CT.H.right.tap(k); } else CT.tap(a.x, a.y, a.z); };
    await press(T.sets[0]); S('on', T.sets.map(s => s.on), 'ch', T.sets[0].ch, vr ? '' : CT.C.word); await P(8); await CT.see({ name: '1match', fov: 60 }); await P(24); await CT.see({ name: '2goal', from: [5.76, 1.9, -8.2], at: [5.76, 1.92, -9.74], fov: 60 });
    await press(T.sets[0]); await P(8); S('ch', T.sets[0].ch); await CT.see({ name: '3log', from: [5.76, 1.9, -8.2], at: [5.76, 1.92, -9.74], fov: 60 }); for (let i = 0; i < 3; i++) { await press(T.sets[0]); await P(5); } S('ch', T.sets[0].ch, T.sets[0].show.name); await CT.see({ name: '4fam', from: [5.76, 1.9, -8.2], at: [5.76, 1.92, -9.74], fov: 60 });
    // the two over the bar
    await CT.to(8.2, -5.2, [4.5, 1.9, -5.2]); await press(T.sets[2]); await press(T.sets[3]); await P(8); S('bar', T.sets.map(s => s.on && s.ch)); await CT.see({ name: '5bar', fov: 75 });
    let n = 0; const paint = T.paint.bind(T); T.paint = (s) => { n++; return paint(s); }; await CT.fr(vr ? 144 : 120); S('painted in 2 s, three on', n); await CT.to(8.2, -5.2, [12, 1.6, -5.2]); n = 0; await CT.fr(vr ? 144 : 120); S('looking away', n);
    await CT.to(5.76, -6.5, [5.76, 1.9, -9.74]); if (vr) { await press(T.sets[0], 'squeeze'); } else { await CT.fr(20); S('word', CT.C.word); CT.C.sit(); } S('off', T.sets.map(s => s.on)); await press(T.sets[0]); S('on again, same one', T.sets[0].ch); await CT.to(6.5, 9, [6.5, 1.8, 13.3]); await press(T.sets[1]); await P(8); await CT.see({ name: '6pool', fov: 60 }); XM.mode && 0; CT.C.reset(); await CT.fr(3); S('reset', T.sets.map(s => s.on)); await CT.see({ name: '7off', fov: 60 }); });
  o.log('errors', errors()); };
