// t_tl_phone.js: the phone on a screen: picked up, a picture taken, the pictures looked at. Pictures of each
const L = require('./jc_lib.js'), fs = require('fs');
module.exports = async (o) => { const { log, args } = o, place = args[0] || 'sandybay', tag = args[1] || 'x', shots = args[2] !== '0'; const pg = await L.open(o, { place, mode: 'roam', me: args[3] || 'tommy' }); pg.on('console', m => { if (/extras|phone/.test(m.text())) log('CON', m.text().slice(0, 500)); });
  const save = (n, u) => fs.writeFileSync(process.env.WORK + '/../tl_' + tag + '_' + n + '.jpg', Buffer.from(u.split(',')[1], 'base64'));
  log(await pg.evaluate(async () => { for (let i = 0; i < 300 && !(XM.game.extras && XM.game.extras.by.phone && XM.game.extras.by.phone.done0); i++) { J.own(false); await J.w(200); } J.own(true); const P = window.PH = XM.game.extras && XM.game.extras.by.phone; if (!P || !P.done0) return 'NO PHONE ' + (XM.game.extras && Object.keys(XM.game.extras.by)); window.LK = () => XM.look.render(XM.scene, XM.camera);
    // (a picture of the game at a time: drawn, as it'd be)
    window.FR = async (n, on = false) => { const D = window.__draw; let most = 0; const T = []; for (let i = 0; i < n; i++) { await new Promise(r => requestAnimationFrame(r)); const was = D ? D.on : null; if (D) D.on = on; const X = PH.lens, d0 = X.draw; const t0 = performance.now(); XM.sim(1 / 60); const t = performance.now() - t0; LK(); if (D) D.on = was; T.push(+t.toFixed(1)); } return T; };
    const e = PH.held.e, m = PH.mesh.position; J.by(m.x, m.z, 1.0); await J.run(0.5); const U = [...document.querySelectorAll('.tbtn')].filter(b => getComputedStyle(b).display !== 'none').map(b => b.id); return 'in ' + JSON.stringify({ stand: m.toArray().map(v => +v.toFixed(2)), hint: U }); }));
  if (shots) save('stand', await pg.evaluate(async () => { XM.player.flatPitch = -0.5; J.look(PH.mesh.position); await J.run(0.3); return (await J.pic(innerWidth > 600 ? 900 : 500)).u; }));
  log(await pg.evaluate(async () => { XM.game.loose.grab(PH.held.e); const T = await FR(40), S = { ...PH.lens.stats }; const Z = XM.room.zones.lounge, h = XM.player.head; let who = null, bd = 99; for (const c of XM.cast) { const q = c.rag.root, d = Math.hypot(q.x - h.x, q.z - h.z); if (d > 1.3 && d < bd && !c.down) { bd = d; who = c; } } if (who) { J.look(who.headPos(new J.V())); XM.player.flatPitch -= 0.06; } const T2 = await FR(40); const U = [...document.querySelectorAll('.tbtn')].filter(b => getComputedStyle(b).display !== 'none').map(b => b.id + ':' + b.textContent);
    return JSON.stringify({ held: !!PH.held.h, word: PH.held.e.use.word, on: PH.on, stats: S, walls: !!PH.lens.walls, W: PH.lens.own && [PH.lens.own.done, PH.lens.own.walls.length], stats2: PH.lens.stats, ms: T2, who: who && who.id, U }); }));
  if (shots) save('live', await pg.evaluate(async () => { await FR(14, true); return (await J.pic(innerWidth > 600 ? 900 : 500)).u; }));
  // one press
  log(await pg.evaluate(async () => { const R = await import('./js/xmas/extras/phone_roll.js'); window.RL = R.roll; J.btn('btn-eat', 'Space'); const a = [PH.shooting, RL.length]; await FR(3, true); return JSON.stringify({ a, shooting: PH.shooting, n: RL.length, white: PH.white }); }));
  if (shots) save('flash', await pg.evaluate(async () => (await J.pic(innerWidth > 600 ? 900 : 500)).u));
  log(await pg.evaluate(async () => { let k = 0; while (PH.shooting && k++ < 30) await FR(1, true); await FR(34); return JSON.stringify({ took: k, n: RL.length, k: PH.k }); }));
  if (shots) save('shrink', await pg.evaluate(async () => { return (await J.pic(innerWidth > 600 ? 900 : 500)).u; }));
  log(await pg.evaluate(async () => { await FR(30); await FR(8, true); return JSON.stringify({ n: RL.length, k: PH.k, hint: PH.screen.shown, book: JSON.parse(localStorage.getItem('xm_book') || '{}').selfie }); }));
  if (shots) save('after', await pg.evaluate(async () => (await J.pic(innerWidth > 600 ? 900 : 500)).u));
  // the one that faces you
  log(await pg.evaluate(async () => { await FR(20); J.btn('btn-eat', 'KeyE'); await FR(20); const m0 = PH.mode; await PH.flip(); for (let i = 0; i < 40 && !PH.front; i++) { await FR(2); await J.w(50); } await FR(24, true); return JSON.stringify({ m0, front: PH.front, live: PH.on }); }));
  if (shots) save('selfie', await pg.evaluate(async () => (await J.pic(innerWidth > 600 ? 900 : 500)).u));
  await pg.close(); };
