// THE BLACK BOX: if the game ever closes by itself (a phone shuts a page that uses too much memory, with no message and no
// error to catch), the next time it's opened it knows, and where it had got to. Kept on this device only (localStorage).
//   step(name)    where loading has got to (main.js); playing: how long for
//   last()        the last time it closed by itself, in words, or null (shown under the settings cog, with a COPY button)
//   lately()      it's happened in the last day, whatever version it was
//   careful()     it's happened twice on this version lately: the family's biggest pictures are left out (famtex.js), so it runs
const T = /\/quest\//.test(location.pathname) ? '_test' : '';      // (the Quest test page keeps its own: a crash there is never the real game's)
const RUN = 'xm_run' + T, LOG = 'xm_closed' + T, DAY = 864e5;
const rd = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, wr = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const BUILD = () => window.GAME_BUILD || '?';
let run = null;
// (what the last page left behind: it was open, in front, and never said goodbye)
{ const r = rd(RUN); if (r && !r.away && Date.now() - r.t < 7 * DAY) { const l = rd(LOG) || []; l.unshift({ v: r.v, step: r.step, s: Math.round((r.t - r.t0) / 1000), what: r.what, t: r.t }); wr(LOG, l.slice(0, 8)); } wr(RUN, null); }
export function begin(what) { run = { v: BUILD(), what, step: 'start', t0: Date.now(), t: Date.now(), away: document.hidden }; wr(RUN, run); }
export function step(name) { if (!run) return; run.step = name; run.t = Date.now(); wr(RUN, run); }
addEventListener('pagehide', () => { if (run) wr(RUN, null); });
addEventListener('pageshow', (e) => { if (run && e.persisted) wr(RUN, run); });
document.addEventListener('visibilitychange', () => { if (!run) return; run.away = document.hidden; run.t = Date.now(); wr(RUN, run); });      // (in the background, a phone may close it whenever it likes: that's not a crash)
setInterval(() => { if (run && !document.hidden) { run.t = Date.now(); wr(RUN, run); } }, 5000);
export const careful = () => (rd(LOG) || []).filter(x => x.v === BUILD() && Date.now() - x.t < DAY).length >= 2;
export const lately = () => (rd(LOG) || []).some(x => Date.now() - x.t < DAY);
export function last() { const l = rd(LOG) || []; if (!l.length) return null; const x = l[0];
  return { when: x.t, text: l.map(x => `v${x.v} closed by itself at "${x.step}" after ${x.s}s (${x.what}) ${new Date(x.t).toLocaleString('en-GB')}`).join('\n') + `\n${navigator.userAgent}\nscreen ${screen.width}x${screen.height} @${devicePixelRatio}` }; }
