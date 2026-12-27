// the real lines of piccache.js's queue, with a pretend clock and store
import fs from 'fs'; const s = fs.readFileSync(process.argv[2] + '/js/piccache.js', 'utf8').split('\n');
const a = s.findIndex(l => l.startsWith('let good = null')), src = s.slice(a, a + 3).join('\n').replace(/export /g, '');
let T = 0; const timers = []; const run = (ok, script) => { T = 0; timers.length = 0; const got = []; let asked = 0;
  const f = new Function('setTimeout', 'putAway', 'putNow', src + '\nreturn { quietNow, put };')((fn, ms) => { timers.push([T + ms, fn]); return timers.length; }, (k) => got.push([T, k]), (k) => got.push([T, k + '!']));
  script(f, (at, fn) => timers.push([at, fn]), (g) => { asked++; return ok(T, g); });
  for (let i = 0; i < 200000 && timers.length; i++) { timers.sort((x, y) => x[0] - y[0]); const [t, fn] = timers.shift(); if (t > 200000) break; T = t; fn(); } return { got, asked }; };
const names = ['lit rooms', 'lit', 'handles'], skins = Array.from({ length: 12 }, (_, i) => 'skin' + i);
const go = (label, ok) => { const r = run(ok, (f, at, g) => { f.quietNow(() => g()); at(1000, () => skins.slice(0, 6).forEach(k => f.put(k, k, {}))); at(3000, () => { f.put('lit rooms', 'x', {}, true); f.put('lit', 'x', {}, true); }); at(4000, () => skins.slice(6).forEach(k => f.put(k, k, {}))); at(6000, () => f.put('handles', 'x', {}, true)); });
  console.log(label, '| asked', r.asked, '| kept', r.got.length, '|', r.got.map(([t, k]) => k + '@' + (t / 1000).toFixed(1)).join(' ')); };
go('fifteen seconds, then always', (t) => t > 15000); let n = 0; go('one ask in nine is all right', (t) => t > 15000 && ++n % 9 === 0); go('headset off at 8 s', (t) => t > 8000 ? 'all' : false); go('never', () => false);
{ const got = []; const f = new Function('setTimeout', 'putAway', 'putNow', src + '\nreturn { quietNow, put };')(() => { throw new Error('timer'); }, (...q) => got.push(q), () => {}); f.put('a', 'g', 1); f.put('b', 'g', 2, true); console.log('nobody said: straight away', JSON.stringify(got)); }
