// a tub on a screen, by the EAT button alone: OPEN, TAKE ONE, eat it, the tub's back. t_food_tub.js LABEL place
const kit = require('../floorw/kit2.js');
module.exports = async (o) => { const { log, args } = o, pg = await kit.open({ ...o, place: args[0] || 'sandybay' }); if (process.env.DEV !== 'iphone') { await pg.setViewportSize({ width: 1720, height: 720 }); await pg.evaluate(() => { dispatchEvent(new Event('resize')); return new Promise(r => setTimeout(r, 1200)); }); }
  for (const t of ['selectbox', 'nantub', 'celebtub']) log(t, await pg.evaluate(async (t) => { const P = XM.player, f = P.flatHolder, B = XM.game.tubs, out = []; const E = document.getElementById('btn-eat'), sim = (n) => { for (let i = 0; i < n; i++) XM.sim(1 / 30); };
    XM.items.__nhNoGuard = true; const q = XM.items.spawn(t, P.head.clone()); XM.items.__nhNoGuard = false; if (!q) return 'none'; P.flatGrab(q); sim(10); let ate = 0;
    for (let i = 0; i < 7 && ate < 2; i++) { const h = f.held, w = h ? h.type : 'nothing', L = E ? E.textContent : ''; if (!B.act()) P.flatEat(); let n = 0; for (; n < 90; n++) { sim(1); if (h && h.dead) break; } if (h && h.dead) ate++; out.push(`[${L}] ${w}${h && h.dead ? ' EATEN in ' + n : ''} -> ${f.held ? f.held.type : 'nothing'}${B.on(q) ? ' (' + B.on(q).n + ' left)' : ' (shut)'}`); }
    P.flatDrop(); if (!q.dead) XM.items.remove(q); return JSON.stringify(out); }, t)); };
