s=open('p.mjs').read()
i=s.index("await pump(); T.dispose();")
s=s[:i]+'''
const XM = await import('./js/xmas/bar_more.js'); let l3 = performance.now(), st3 = []; const X = new XM.More(T); bar.more = X; await X.build(async () => { const n = performance.now(); if (n - l3 > 3) st3.push((n - l3).toFixed(1)); await null; l3 = performance.now(); }); say('more built', st3.join(' '), 'arms', X.A.map(a => a.tri.length).join());
T.speak = (s) => say('   says', s); const dt = 1 / 60; const tick = (n) => { for (let i = 0; i < n; i++) { T.update(dt); X.update(dt); kit.update(dt); for (const d of g.room.doors) d.update(dt); } };
const goto = (z, dir) => { player.head.copy(loc(4.85, 1.62, z)); player.fwd.copy(loc(dir, 0, 0).sub(loc(0, 0, 0))); tick(40); };
const go = async (z, n = 260) => { goto(z, -1); say('AT', z.toFixed(2), 'button', X.word()); let mx = 0; if (!X.press()) { say('nothing'); return; } for (let i = 0; i < n; i++) { const a = performance.now(); T.update(dt); X.update(dt); mx = Math.max(mx, performance.now() - a); kit.update(dt); for (const d of g.room.doors) d.update(dt); } const D = bar.done[bar.done.length - 1]; say('  ->', D ? [D.R.name, D.R.booze, D.P.v.beer.toFixed(2), D.P.v.foam.toFixed(2), D.P.v.al.toFixed(2), D.P.v.col.getHexString(), JSON.stringify(D.P.v.parts), 'live ' + T.live.length, 'done ' + bar.done.length].join(' ') : 'none', 'max', mx.toFixed(1)); };
goto(-1.85, -1); T.racks.forEach(r => say(r.kind, !!r.P)); 
await go(-1.835); await go(-1.835); await go(-1.3); await go(TOWER_Z(1), 500); bar.done.length = 0; player.flatHolder.held = null; T.live.length = 0;
await go(TOWER_Z(0), 500); bar.done.length = 0; player.flatHolder.held = null; T.live.length = 0; await go(-7.72, 400); await go(-7.72, 400); await go(-4.745, 100); await go(-4.745, 200); await go(-5.0, 100); await go(-5.0, 700); say(JSON.stringify([X.wash, X.tillD.t, X.washD.t])); player.head.copy(loc(6.9, 1.6, -3.6)); player.fwd.copy(loc(-1, 0, 0).sub(loc(0, 0, 0))); tick(40); say(X.word()); X.press(); tick(30);
for (const [z, L] of [[0, [['lager', .4], ['lemonade', .4]]], [0, [['stout', .5], ['cider', .4]]], [0, [['whisky', .17], ['coffee', .5]]], [0, [['gin', .34], ['tonic', .5]]], [0, [['vodka', .17], ['gin', .17], ['cola', .4]]], [0, [['cola', .3], ['orange', .4]]], [0, [['coffee', .5], ['milk', .4]]], [0, [['lager', .3], ['vodka', .3]]], [0, [['whisky', .5]]]]) { const v = new PT.Pint('tumbler'); for (const [n, k] of L) v.parts[n] = k, v.beer += k; say(L.map(q => q[0]).join('+'), JSON.stringify(PT.called(v))); }
T.dispose(); say('sounds', Object.keys(sounds).join(' ')); for (const n in sounds) if (!new RegExp('^  ' + n + '\\\\(', 'm').test(au)) say('no sound', n); process.exit(0);
'''
s=s.replace("await pump(); T.dispose();","").replace("const loc = (x, y, z)","const TOWER_Z = (i) => -0.76 - 4.62 + 0.129 - i * 0.086; const loc = (x, y, z)")
open('m.mjs','w').write(s)
