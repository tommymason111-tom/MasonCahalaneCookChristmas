// THE TEST READOUT, for trying the game out on a real headset. Off unless it's asked for: open the page with ?stats=1 (it stays on
// in that tab, ?stats=0 turns it off), or developer mode -> TOOLS -> STATS. While it's on:
//   in the headset    a small panel on the back of your left wrist: the frame rate, the slowest picture of the last few seconds,
//                     draws, triangles and memory. Touch its COPY REPORT bar with your right hand
//                     and beside it four plain buttons (point at one with your right controller and pull the trigger): play again,
//                     the other house, the next game, the next person
//   on the page       a COPY TEST REPORT button on the menus and the ready screen (not while you're playing)
// The report's plain words: how steady each house and game was, the slowest pictures and what was going on, how long the loading
// took, memory, and anything that went wrong. The last one's kept on the device every few seconds, so if the game's thrown out
// it's still there to copy when the page is opened again.
import * as THREE from 'three';
import { quality } from '../quality.js';
import { controllerOf } from '../player.js';
import { FAMILY } from './family.js';
import { last as lastClosed } from './blackbox.js';

const KEPT = 'xm_report', $ = (id) => document.getElementById(id), now = () => performance.now();
const rd = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, wr = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
export const wanted = () => { try { const q = new URLSearchParams(location.search).get('stats'); if (q != null) sessionStorage.setItem('xm_stats', q === '0' ? '0' : '1'); const v = sessionStorage.getItem('xm_stats'); return v === '1' || (v == null && /\/quest\//.test(location.pathname)); } catch (e) { return false; } };

const s1 = (ms) => (ms / 1000).toFixed(1) + ' s', mins = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? s + 's' : Math.floor(s / 60) + 'm ' + (s % 60) + 's'; };
const PLACES = { sandybay: 'Sandy Bay', tewkes: 'Tewkes Road' }, GAMES = { hangry: "Nan's Hangry", fling: 'Fling the Family', roam: 'Free Roam' };
const nameOf = (p) => (p ? `${PLACES[p.place] || p.place}, ${GAMES[p.mode] || p.mode}, as ${p.me}` : 'the page');

// how long pictures took, counted in half-thousandths of a second: the same small size however long you play
class Times {
  constructor() { this.bins = new Uint32Array(500); this.n = 0; this.sum = 0; this.most = 0; }
  add(ms) { this.bins[Math.min(499, Math.floor(ms * 2))]++; this.n++; this.sum += ms; if (ms > this.most) this.most = ms; }
  at(share) { let left = this.n * share; for (let i = 0; i < 500; i++) { left -= this.bins[i]; if (left < 0) return i === 499 ? this.most : i / 2 + 0.25; } return this.most; }
  get mean() { return this.n ? this.sum / this.n : 0; }
}

// renderer: main.js's one. app: XM.app (what's being played, the changes of house). Gives { begin, end, stop, text }: begin and end
// go round each picture in main.js's loop
export function startReadout(renderer, app) {
  const born = now(), parts = new Map(), slow = [], wrong = [], quit = [], auto = renderer.info.autoReset, tiers = []; let info = renderer.info;
  let last = 0, t0 = 0, session = null, inAt = 0, inFor = 0, eye = '', asked = 0, first = null, most = 0, part = null, partKey = '', lateFor = 0, keptAt = 0;
  info.autoReset = false;      // (a picture can be drawn in several goes, the shadows and the family photos: they're all counted, and it's put back to nothing at the start of each)
  const heap = () => (performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0);
  const memNow = () => `page ${heap() ? Math.round(heap()) + ' MB' : '(not said)'}, pictures ${info.memory.textures}, shapes ${info.memory.geometries}, shaders ${info.programs ? info.programs.length : 0}`;
  const oops = (what) => { if (wrong.length < 12) wrong.push(`${mins(now() - born)}: ${String(what).slice(0, 200)}`); };
  const onErr = (e) => oops(e.message || e), onRej = (e) => oops((e.reason && e.reason.message) || e.reason), onLost = () => oops('the graphics were taken away'); addEventListener('error', onErr); addEventListener('unhandledrejection', onRej); renderer.domElement.addEventListener('webglcontextlost', onLost);
  // what was going on: the last loading step begun, if it's lately (main.js marks each one)
  const doing = (t) => { const m = performance.getEntriesByType('mark'); for (let i = m.length - 1; i >= 0; i--) if (m[i].name.startsWith('xm:') && m[i].startTime <= t) return t - m[i].startTime < 5000 ? m[i].name.slice(3) : 'playing'; return ''; };
  const skip = () => { last = 0; };
  function into(s) {      // (a new go in the headset)
    session = s; inAt = now(); last = 0; asked = Math.round(s.frameRate || 0); if (!first) first = memNow();
    s.addEventListener('visibilitychange', skip);      // (the headset's off, or its own menu's up: that's not a slow picture)
    s.addEventListener('end', () => { inFor += now() - inAt; quit.push(`${mins(now() - born)}: left the headset after ${mins(now() - inAt)} (${doing(now())})`); session = null; keep(); });
    try { const l = renderer.xr.getBaseLayer(); eye = l ? `${l.textureWidth || l.framebufferWidth} x ${l.textureHeight || l.framebufferHeight}${l.textureArrayLength > 1 || l.textureWidth ? ' each eye' : ' both eyes'}` : ''; } catch (e) { eye = ''; }
  }
  function begin() {
    const t = t0 = now(); info = renderer.info; info.reset();      // (a new one if the graphics have been away and back)
    const s = renderer.xr.isPresenting ? renderer.xr.getSession() : null; if (s !== session && s) into(s); if (!s) { last = 0; return; } if (s.frameRate) asked = Math.round(s.frameRate);
    const hall = app.waiting, p = app.pick, key = hall ? 'hall' : p.me + p.place + p.mode; if (key !== partKey) { partKey = key; part = parts.get(key); if (!part) parts.set(key, part = { name: hall ? "the hallway (waiting)" : nameOf(p), t: new Times(), work: new Times(), late: 0, stops: 0, draws: 0, drawsMost: 0, tris: 0 }); }
    if (tiers[tiers.length - 1] !== quality.tier) tiers.push(quality.tier);
    if (last) { const ms = t - last, due = 1000 / (asked || 72); part.t.add(ms); lateFor = ms > due * 1.5 ? lateFor + 1 : 0; if (ms > due * 1.5) part.late++; if (ms > 100) part.stops++;
      recent(t, ms); if (slow.length < 12 || ms > slow[slow.length - 1].ms) if (ms > due * 1.5) { slow.push({ ms, at: t - born, where: part.name, doing: doing(last + 1), work: lastWork, draws: lastDraws }); slow.sort((a, b) => b.ms - a.ms); if (slow.length > 12) slow.pop(); } }
    last = t;
  }
  let lastWork = 0, lastDraws = 0;
  function end() {
    if (!session || !part) return; const w = lastWork = now() - t0, r = info.render; lastDraws = r.calls; part.work.add(w); part.draws += r.calls; part.drawsMost = Math.max(part.drawsMost, r.calls); part.tris = Math.max(part.tris, r.triangles);
    if (t0 - shownAt > 500) show(t0); if (t0 - keptAt > 10000) { keptAt = t0; most = Math.max(most, heap()); keep(); }
    touch(t0); point();
  }

  // ---------------- on your wrist ----------------
  const near = []; const recent = (t, ms) => { near.push([t, ms]); while (near.length && t - near[0][0] > 4000) near.shift(); };
  const W = 384, H = 264, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), plate = new THREE.Mesh(new THREE.PlaneGeometry(0.128, 0.088), mat); plate.position.set(0, 0.045, 0.1); plate.rotation.set(-Math.PI / 2 + 0.55, 0, 0); plate.name = 'test-readout'; plate.userData.live = true; plate.castShadow = plate.receiveShadow = false;
  const BAR = new THREE.Vector3(0, -0.032, 0); let shownAt = 0, said = '', saidTill = 0, was = '', pressed = false;
  function show(t) { shownAt = t; const L = controllerOf('left'); const to = L && !L.data.hand ? L.grip : null; if (plate.parent !== to) { plate.removeFromParent(); if (to) to.add(plate); } if (!to) return;
    let n = 0, sum = 0, worst = 0; for (const [at, ms] of near) if (t - at < 1000) { n++; sum += ms; } for (const [, ms] of near) worst = Math.max(worst, ms);
    const fps = sum ? Math.round(1000 * n / sum) : 0, r = info.render, bar = t < saidTill ? said : 'TOUCH: COPY REPORT', key = [fps, Math.round(worst), Math.round(r.calls / 10), Math.round(r.triangles / 5e4), Math.round(heap()), quality.tier, bar].join(); if (key === was) return; was = key;
    const due = asked || 72, col = fps >= due - 2 ? '#2f8f55' : fps >= due * 0.85 ? '#c98a12' : '#c23a30';
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = col; g.font = '700 84px Arial, sans-serif'; g.fillText(String(fps), 18, 52); g.fillStyle = '#4a4036'; g.font = '700 24px Arial, sans-serif'; g.fillText('a second', 132, 36); g.fillText('of ' + due, 132, 66);
    g.font = '600 24px Arial, sans-serif'; g.fillText(`slowest just now  ${Math.round(worst)} ms`, 18, 112); g.fillText(`draws ${r.calls}   triangles ${(r.triangles / 1e6).toFixed(2)} M`, 18, 144); g.fillText(`${heap() ? Math.round(heap()) + ' MB   ' : ''}${(quality.tier || '').toUpperCase()}`, 18, 176);
    g.fillStyle = '#1f6a4a'; g.fillRect(0, 200, W, 64); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 27px Arial, sans-serif'; g.fillText(bar, W / 2, 233); tex.needsUpdate = true; }
  // the bar's touched: your right hand (its fingertips, or the controller itself) at it. Once a touch
  const _b = new THREE.Vector3(), _h = new THREE.Vector3(), _q = new THREE.Vector3();
  function touch(t) { const R = plate.parent && controllerOf('right'); if (!R || !R.grip.visible) return; _b.copy(BAR).applyMatrix4(plate.matrixWorld); let d = 9;
    for (const z of [0, -0.05, -0.1]) d = Math.min(d, _h.copy(_q.set(0, 0, z)).applyMatrix4(R.grip.matrixWorld).distanceTo(_b));
    if (d > 0.1) pressed = false; else if (d < 0.055 && !pressed) { pressed = true; try { const a = R.data.gamepad.hapticActuators[0]; a && a.pulse(0.7, 60); } catch (e) {} copy().then(ok => { said = ok ? 'COPIED' : 'KEPT: COPY IT ON THE PAGE'; saidTill = now() + 4000; }); } }

  // the four buttons beside it, for trying a change of house, game or player without taking the headset off
  const PADS = [['PLAY AGAIN', () => app.again()], ['OTHER HOUSE', () => app.switchTo({ place: app.pick.place === 'tewkes' ? 'sandybay' : 'tewkes' })],
    ['NEXT GAME', () => { const M = app.pick.me === 'joan' ? ['fling', 'roam'] : ['hangry', 'fling', 'roam']; app.switchTo({ mode: M[(M.indexOf(app.pick.mode) + 1) % M.length] }); }],
    ['NEXT PERSON', () => { const P = Object.keys(FAMILY); app.switchTo({ me: P[(P.indexOf(app.pick.me) + 1) % P.length] }); }]];
  const PW = 0.15, PH = 0.066, pc = document.createElement('canvas'); pc.width = 450; pc.height = 198; const pg = pc.getContext('2d'), ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace; ptex.generateMipmaps = false; ptex.minFilter = THREE.LinearFilter;
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: ptex, toneMapped: false })); pad.position.set(0.064 + 0.005 + PW / 2, 0.011, 0);      // (beside it, clear of your arm)
  pad.name = 'test-buttons'; pad.userData.live = true; pad.castShadow = pad.receiveShadow = false; plate.add(pad);
  let over = -1, pulled = true, drawn = null; const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _m = new THREE.Matrix4();
  function point() { const R = plate.parent && controllerOf('right'), can = !!R && !app.busy && !app.waiting; pad.visible = can; let at = -1; if (can) { _m.copy(pad.matrixWorld).invert(); _o.setFromMatrixPosition(R.ctrl.matrixWorld).applyMatrix4(_m); _d.set(0, 0, -1).transformDirection(R.ctrl.matrixWorld).transformDirection(_m); const k = -_o.z / _d.z, x = _o.x + _d.x * k, y = _o.y + _d.y * k; if (k > 0 && k < 0.8 && Math.abs(x) < PW / 2 && Math.abs(y) < PH / 2) at = (y > 0 ? 0 : 2) + (x > 0 ? 1 : 0); }
    if (at !== drawn) { drawn = at; pg.fillStyle = '#fbf6ea'; pg.fillRect(0, 0, 450, 198); pg.textAlign = 'center'; pg.textBaseline = 'middle'; pg.font = '700 27px Arial, sans-serif'; PADS.forEach(([t], i) => { const x = (i & 1) * 225, y = (i >> 1) * 99; pg.fillStyle = i === at ? '#ffd27a' : '#1f3f6a'; pg.fillRect(x + 5, y + 5, 215, 89); pg.fillStyle = i === at ? '#1a1a1a' : '#fff'; pg.fillText(t, x + 112, y + 51); }); ptex.needsUpdate = true; }
    const gp = can && R.data.gamepad, down = !!(gp && gp.buttons[0] && gp.buttons[0].pressed); if (down && !pulled && at >= 0) { try { const a = gp.hapticActuators[0]; a && a.pulse(0.7, 60); } catch (e) {} PADS[at][1](); } pulled = down || !can; }

  // ---------------- the report ----------------
  function loads() { const m = performance.getEntriesByType('mark').filter(e => e.name.startsWith('xm:')).map(e => [e.name.slice(3), e.startTime]), at = (n, from = 0) => { const e = m.find(x => x[0] === n && x[1] >= from); return e ? e[1] : null; };
    const out = [], go = at('go') ?? at('menu-done'), ready = go == null ? null : at('ready', go), click = at('vr-click'), inn = click == null ? null : at('vr-frame', click);
    const page = performance.getEntriesByType('navigation')[0]; if (page) out.push(`page opened to menu ready: ${s1(page.domContentLoadedEventEnd)}`);
    if (ready != null) out.push(`LET'S GO to the ready screen: ${s1(ready - go)}`); if (inn != null) out.push(`PLAY IN VR to stood in the house with everyone: ${s1(inn - click)}`);
    app.times().forEach((T, i) => out.push(`change ${i + 1}, to ${nameOf(T)}: ${s1(T.all)} (old one put away ${s1((T.out || 0) + (T.clear || 0))}, house ${s1(T.house || 0)}, people ${s1(T.people || 0)})`));
    if (window.__restartMs) out.push(`last restart: ${s1(window.__restartMs)}`);
    // (where the first one's time went)
    const upto = inn ?? ready ?? Infinity, sum = []; m.forEach(([n, t], i) => { if (t < upto && m[i + 1]) sum.push([n, Math.round(m[i + 1][1] - t)]); }); const big = sum.filter(x => x[1] >= 100); if (big.length) out.push('steps of the first (thousandths of a second): ' + big.map(x => x.join(' ')).join(', '));
    return out; }
  function text() {
    const L = [], line = (s = '') => L.push(s), kb = (n) => n.toFixed(1); most = Math.max(most, heap());
    line("CHRISTMAS DAY AT NAN'S: TEST REPORT"); line(`version ${window.GAME_BUILD || '?'}, ${new Date().toLocaleString('en-GB')}`);
    line(`in the headset ${mins(inFor + (session ? now() - inAt : 0))}, page open ${mins(now() - born)}`);
    line(`asked for ${asked || '(not said)'} pictures a second, drawn at ${eye || '(not said)'}, quality ${tiers.map(t => String(t).toUpperCase()).join(' then ') || quality.tier} (set to ${quality.choice})`);
    try { if (sessionStorage.getItem('xm_dev') === '1') line('developer mode was on (loading is slower with it on)'); } catch (e) {}
    line(); line('HOW STEADY (thousandths of a second)');
    for (const p of parts.values()) if (p.t.n > 10) { line(`${p.name}: ${mins(p.t.sum)}`); line(`  ${kb(1000 / p.t.mean)} a second. A picture: middle ${kb(p.t.at(0.5))}, 1 in 20 over ${kb(p.t.at(0.95))}, 1 in 100 over ${kb(p.t.at(0.99))}, slowest ${Math.round(p.t.most)}`); line(`  late ${p.late} of ${p.t.n} (${(100 * p.late / p.t.n).toFixed(1)}%), stops over a tenth of a second ${p.stops}`);
      line(`  the page's own work: middle ${kb(p.work.at(0.5))}, 1 in 20 over ${kb(p.work.at(0.95))}. Draws ${Math.round(p.draws / p.work.n)}, most ${p.drawsMost}. Triangles up to ${(p.tris / 1e6).toFixed(2)} million`); }
    if (!parts.size) line('(not been in the headset yet)');
    if (slow.length) { line(); line('SLOWEST PICTURES'); for (const s of slow) line(`  ${Math.round(s.ms)} at ${mins(s.at)}, ${s.where}, ${s.doing || 'playing'} (page's work before it ${Math.round(s.work)}, draws ${s.draws})`); }
    line(); line('LOADING'); for (const l of loads()) line('  ' + l);
    line(); line('MEMORY'); line(`  first in the headset: ${first || '(not been in)'}`); line(`  now: ${memNow()}`); if (most) line(`  most: page ${Math.round(most)} MB${performance.memory ? ', allowed ' + Math.round(performance.memory.jsHeapSizeLimit / 1e6) + ' MB' : ''}`);
    line(); line('ANYTHING WRONG'); for (const q of quit.slice(-6)) line('  ' + q); for (const w of wrong) line('  ' + w); if (!wrong.length) line('  no errors'); const c = lastClosed(); if (c) line('  ' + c.text.split('\n').join('\n  ')); else line('  ' + navigator.userAgent);
    return L.join('\n');
  }
  let had = rd(KEPT), copied = false; const keep = () => { if (parts.size) wr(KEPT, text()); };      // (had: the last one from before this page was opened, in case the game was thrown out)
  const full = () => (parts.size || !had ? text() : '(from before the page was opened again)\n' + had + '\n\n' + text());
  async function copy() { const t = full(); wr(KEPT, parts.size ? t : had || t); try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } }

  // ---------------- on the page ----------------
  const st = document.createElement('style'); st.textContent = `#test-report { position: fixed; left: 12px; bottom: max(12px, env(safe-area-inset-bottom)); z-index: 73; font: 700 15px Arial, sans-serif; color: #1c2a1f; background: #fbf6ea; border: 0; border-radius: 10px; padding: 12px 16px; cursor: pointer; }
    body.playing #test-report { display: none; } #test-text { position: fixed; inset: 12px; z-index: 74; font: 13px/1.4 monospace; color: #1c1c1c; background: #fff; border: 0; border-radius: 10px; padding: 14px; } #test-text[hidden] { display: none; }`;
  const btn = document.createElement('button'); btn.id = 'test-report'; btn.textContent = 'Copy test report'; const box = document.createElement('textarea'); box.id = 'test-text'; box.readOnly = true; box.hidden = true; document.head.append(st); document.body.append(btn, box);
  let backT = 0; btn.addEventListener('click', async () => { const ok = await copy(); btn.textContent = ok ? 'Copied: paste it in a message' : 'Copy test report'; clearTimeout(backT); backT = setTimeout(() => { btn.textContent = 'Copy test report'; }, 4000); if (!ok) { box.value = full(); box.hidden = false; box.focus(); box.select(); } });
  box.addEventListener('blur', () => { box.hidden = true; });
  const bye = () => keep(); addEventListener('pagehide', bye);
  function stop() { keep(); renderer.info.autoReset = auto; removeEventListener('error', onErr); removeEventListener('unhandledrejection', onRej); removeEventListener('pagehide', bye); renderer.domElement.removeEventListener('webglcontextlost', onLost); if (session) session.removeEventListener('visibilitychange', skip);
    plate.removeFromParent(); plate.geometry.dispose(); mat.dispose(); tex.dispose(); pad.geometry.dispose(); pad.material.dispose(); ptex.dispose(); for (const e of [st, btn, box]) e.remove(); }
  return { begin, end, stop, text, copy, plate };
}
