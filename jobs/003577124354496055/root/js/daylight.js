// WHAT TIME OF DAY IT IS. One clock for everything out of doors: every visit starts on a bright afternoon, and about twenty minutes takes it all the way round: golden light, sunset, dusk, the night, dawn and
// morning again. It's only ever a few numbers, worked out four times a second, and it goes so slowly you never see it move. (evening.js puts them on the sky, the sun and the lamps; anybody else can read them)
//   DAY.t        0 to 1, right round from one afternoon to the next
//   DAY.night    0 to 1: how much night it is            DAY.gold    0 to 1: how golden the light is (evening, and a bit in the morning)
//   DAY.lamps    0 to 1: how many of the lights outside have come on (each has its own moment: on(i))
//   DAY.sun, DAY.sky     what the sun's light, and the sky's, are multiplied by: [1, 1, 1] in the daytime. At night it's the moon's: that comes from where the day's sun does, so every shadow stays where it is
//   DAY.up       how high the sun is, in degrees          DAY.moon   0 to 1
//   tick(dt)     main.js, a picture at a time while you're playing: it stops when the game does (paused), and goes on through a change of game or of house
//   set(x)       'day' 'gold' 'sunset' 'dusk' 'night' 'dawn' 'morning', or 0 to 1: how much night. From the console: XM.day.set(0.8)       hold(true)   stop the clock there; hold(false) lets it go on
//   ?time=night (or any of those words) in the address: it stays there, for looking at
export const DAY = { t: 0, night: 0, gold: 0, lamps: 0, up: 23.5, moon: 0, sun: [1, 1, 1], sky: [1, 1, 1], held: false, dream: 0, n: 0 };
const ROUND = 1200;      // (seconds, all the way round)
// the times everything else is written down against (the sky's colours: evening.js): from one to the next it goes evenly
export const TIMES = { day: 0, late: 0.20, gold: 0.265, sunset: 0.325, after: 0.36, dusk: 0.395, night: 0.44, small: 0.735, first: 0.78, dawn: 0.82, morning: 0.87, up: 0.93, round: 1 }; const AT = Object.values(TIMES), N = AT.length;
//              night gold lamps  up  moon   the sun's light      the sky's
const ROWS = [
  /* day     */ [0,    0,    0,   23.5, 0,   1.00, 1.00, 1.00,   1.00, 1.00, 1.00],
  /* late    */ [0,    0,    0,   23.5, 0,   1.00, 1.00, 1.00,   1.00, 1.00, 1.00],
  /* gold    */ [0,    0.85, 0,   10,   0,   1.02, 0.76, 0.47,   0.94, 0.86, 0.82],
  /* sunset  */ [0.12, 1,    0.1, 1.6,  0,   0.78, 0.38, 0.17,   0.80, 0.62, 0.66],
  /* after   */ [0.36, 0.6,  0.5, -4,   0,   0.12, 0.06, 0.05,   0.56, 0.44, 0.56],
  /* dusk    */ [0.70, 0.15, 0.9, -9,   0.3, 0.05, 0.07, 0.12,   0.33, 0.31, 0.42],
  /* night   */ [1,    0,    1,   -20,  1,   0.045, 0.07, 0.125,  0.27, 0.29, 0.40],
  /* small   */ [1,    0,    1,   -20,  1,   0.045, 0.07, 0.125,  0.27, 0.29, 0.40],
  /* first   */ [0.70, 0.05, 0.9, -8,   0.4, 0.05, 0.07, 0.11,   0.33, 0.33, 0.42],
  /* dawn    */ [0.22, 0.6,  0.3, 1.5,  0,   0.52, 0.31, 0.22,   0.70, 0.60, 0.68],
  /* morning */ [0,    0.6,  0,   11,   0,   0.98, 0.80, 0.60,   0.93, 0.90, 0.92],
  /* up      */ [0,    0,    0,   23.5, 0,   1.00, 1.00, 1.00,   1.00, 1.00, 1.00],
  /* round   */ [0,    0,    0,   23.5, 0,   1.00, 1.00, 1.00,   1.00, 1.00, 1.00]].map(r => Float32Array.from(r)), now = new Float32Array(ROWS[0].length);
// any table with a row for each of those times, as it is this minute. (While the dream's on it's all drawn back to daytime, by as much as it's on: xmas/dream/show_dusk.js)
export function mixed(rows, out) { let i = N - 2; while (i > 0 && AT[i] > DAY.t) i--; const k = (DAY.t - AT[i]) / (AT[i + 1] - AT[i]), a = rows[i], b = rows[i + 1], d = DAY.dream; for (let j = 0; j < out.length; j++) { const v = a[j] + (b[j] - a[j]) * k; out[j] = v + (rows[0][j] - v) * d; } return out; }
function work() { const r = mixed(ROWS, now); DAY.night = r[0]; DAY.gold = r[1]; DAY.lamps = r[2]; DAY.up = r[3]; DAY.moon = r[4]; for (let i = 0; i < 3; i++) { DAY.sun[i] = r[5 + i]; DAY.sky[i] = r[8 + i]; } DAY.n++; }
// (DAY.n goes up each time the numbers have moved: whoever uses them needn't look till it has)
let part = 0, saved = 0; const KEEP = 'xm_day';
export function tick(dt) { if (!DAY.held && !DAY.dream) { DAY.t = (DAY.t + dt / ROUND) % 1; if ((saved += dt) > 5) { saved = 0; try { sessionStorage.setItem(KEEP, DAY.t.toFixed(4) + ' ' + Date.now()); } catch (e) {} } } if ((part += dt) < 0.25) return false; part = 0; work(); return true; }
export function set(x) { if (typeof x === 'string') x = x.trim().toLowerCase(); if (x in TIMES) DAY.t = x === 'night' ? 0.55 : TIMES[x]; else { const v = Math.min(1, Math.max(0, +x || 0)); let i = 1; while (i < 6 && ROWS[i + 1][0] < v) i++; const a = ROWS[i][0], b = ROWS[i + 1][0]; DAY.t = v <= 0 ? 0 : v >= 1 ? 0.55 : AT[i] + (AT[i + 1] - AT[i]) * (v - a) / (b - a); } work(); return DAY; }
export function hold(on = true) { DAY.held = !!on; return DAY; }
export function dream(k) { if (k === DAY.dream) return; DAY.dream = k; work(); }
// has light number `own` (0 to 1: when in the evening it comes on) come on yet? 0 to 1: it takes a second or three to warm up
export const on = (own, k = DAY.lamps) => { const v = (k * 1.04 - own) * 25; return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); };
{ let q = null; try { q = new URLSearchParams(location.search).get('time'); } catch (e) {}
  // (the page loaded again by itself, or by a change that needs it to: the time carries on. After a few minutes away it's a fresh visit)
  if (q !== null) { set(q); hold(true); } else { try { const [t, when] = (sessionStorage.getItem(KEEP) || '').split(' ').map(Number); if (t > 0 && t < 1 && Date.now() - when < 150000) DAY.t = t; } catch (e) {} work(); } }
