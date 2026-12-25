// the weapon wheel in the pretend headset: B, and whatever keeps it up lost in every way there is. Each time it has to be gone, 3D and all, and to open again after
const O = require('../whl/open.js');
module.exports = async (o) => { const { log, bad } = o, pg = await O.open(o, 'sandybay');
  const r = await pg.evaluate(async () => { const X = XM, P = X.player, out = []; K.hands(); let n = 0, wake = null; X.renderer.setAnimationLoop(() => { if (wake) { X.sim(1 / 72); if (--n <= 0) { const w = wake; wake = null; w(); } } }); const fr = (k = 1) => new Promise(r => { n = k; wake = r; }), wait = (ms) => new Promise(r => setTimeout(r, ms)); window.__nofade = true;
    for (let i = 0; i < 300 && !X.dream; i++) await wait(50); const d = X.dream, D = X.driving; d.hurt = () => {}; const c = await REALCAR(); D.getIn(c); await fr(10); d.stolen(c); await d.loading; await fr(10); const G = d.guns, W = G.wheel, R = xrd.controllers.right, b = (v) => R.updateButtonValue('b-button', v), L = xrd.controllers.left;
    const ok = (n, v, x = '') => { out.push((v ? 'ok    ' : 'WRONG ') + n + (x ? '  ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); return v; }, gone = () => !W.open && !(W.g && W.g.visible) && !(W.g && W.g.parent) && !P.noTurn, st = () => ({ open: W.open, seen: !!(W.g && W.g.visible), noTurn: P.noTurn, phase: d.phase });
    const press = async (hold = 3) => { b(1); await fr(hold); b(0); await fr(3); }, open = async () => { b(0); await fr(4); await press(); await fr(12); return W.open && W.g.visible; }; const tidy = async () => { b(0); R.updateButtonValue('trigger', 0); await fr(20); if (!gone()) { out.push('  (tidied up by the test) ' + JSON.stringify(st())); W.shut(true); await fr(4); } };
    // the glove box's pistol, before you've driven off, and put away on the wheel
    G.give('pistol', P.hands.find(h => h.handedness === 'right')); await fr(40); { const o1 = await open(), ph = d.phase; W.hot = 6; W.x = Math.cos(-Math.PI / 2) * 0.9; const go = W.pad; W.hot = 6; W.take(P.hands.find(h => h.handedness === 'right')); await fr(30); ok('PUT AWAY, sat in it before you\'ve driven off', o1 && ph === 'stolen' && gone(), [ph, G.holding, st()]); await tidy(); }
    d.start(); d.cops.update = () => {}; d.heavy.update = () => {}; D.now.v = 0; D.getOut(); for (let i = 0; i < 60 && D.now; i++) await fr(3); for (const id of ['pistol', 'shotgun', 'ak', 'minigun', 'raygun', 'rpg']) G.give(id); await fr(60);
    ok('B: it opens', await open()); await press(); await fr(20); ok('B again: shut', gone(), st()); await tidy();
    { b(0); await fr(3); b(1); await fr(60); const o1 = W.open; b(0); await fr(20); ok('held down, nothing chosen, let go: shut', o1 && gone(), st()); await tidy(); }
    ok('left up', await open()); await fr(72 * 7); const a = W.open; await fr(72 * 2); ok('  and forgotten: 8 seconds, and gone', a && gone(), st()); await tidy();
    const lose = async (n, f, k = 20) => { if (!(await open())) { ok(n + ': did not open', false, st()); await tidy(); return; } await f(); await fr(k); ok(n, gone(), st()); await tidy(); };
    await lose('the controller goes to sleep', async () => { R.connected = false; await fr(20); }); R.connected = true; await wait(200); await fr(60); if (!G.holding) { G.pick('pistol'); await fr(50); }
    await lose('B held as the controller goes', async () => { b(1); await fr(4); R.connected = false; await fr(20); R.connected = true; await wait(100); await fr(10); b(0); await fr(4); }, 30); await wait(200); await fr(60);
    await lose('paused (Y)', async () => { d.o.app.world.setPaused(true); ok('  gone as it pauses', gone(), st()); await fr(10); d.o.app.world.setPaused(false); await fr(4); });
    await lose('a menu', async () => { P.menuLock = true; await fr(20); P.menuLock = false; }); await lose('knocked down', async () => { P.stunned = 0.6; await fr(3); P.stunned = 0; });
    { const o1 = await open(); D.getIn(c); for (let i = 0; i < 60 && !D.now; i++) await fr(3); await fr(20); ok('getting in a car', o1 && !!D.now && gone(), st()); await tidy(); const o2 = await open(); D.now.v = 0; D.getOut(); for (let i = 0; i < 60 && D.now; i++) await fr(3); await fr(20); ok('getting out of it', o2 && !D.now && gone(), st()); await tidy(); }
    ok('and it still opens after all that', await open()); await tidy.call; W.shut(); await fr(20);
    { const o1 = await open(); d.end(); await fr(20); ok('caught: the end of it', o1 && gone(), st()); d.free(); await fr(10); ok('  after the card', gone(), st()); await tidy(); }
    { d.stop(); await fr(5); ok('  and out of it altogether', gone(), st()); }
    return out; });
  log('\n' + r.join('\n')); const w = r.filter(q => q.startsWith('WRONG') || q.includes('tidied')); if (w.length) bad.push(w.length + ' wrong'); };
