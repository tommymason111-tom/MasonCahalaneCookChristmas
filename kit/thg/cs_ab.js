// cs_ab.js place parts [cap ms] [ids] [order]   cs_a.js more than once on the one computer: with the shelves (S) and as if there weren't any (N). order: SNS
const A = require('./cs_a.js');
module.exports = async (o) => { const [place = 'sandybay', parts = 'cold,quiet,first,off', cap = '120000', ids = 'mighty.tinsel.snow.sunny', order = 'NSN'] = o.args;
  await o.ctx.addInitScript(() => { const D = window.__door = [], no = /[?&]noshelf/.test(location.search), f = window.fetch; window.__got = []; try { localStorage.setItem('xm_hero_last', 'mighty'); } catch (e) { /* none */ }
    window.fetch = function (u, h) { const n = String((u && u.url) || u); if (/\/suits\//.test(n)) window.__got.push(n.split('/').pop().split('?')[0] + ' ' + (performance.now() / 1000).toFixed(1)); return no && /\.shelf/.test(n) ? Promise.resolve(new Response('', { status: 404 })) : f.apply(this, arguments); };
    const see = () => { if (document.body && document.body.classList.contains('ready')) { D.push('ready ' + (performance.now() / 1000).toFixed(2) + ' s, asked for by then: ' + window.__got.join(' ')); return; } setTimeout(see, 20); }; see(); });
  let i = 0; for (const k of order) { i++; const say = (...a) => o.log(i + (k === 'S' ? ' SHELF' : ' none '), ...a); await A({ ...o, log: say, args: [place, parts, cap, ids], extra: k === 'S' ? '' : '&noshelf=1' }); } };
