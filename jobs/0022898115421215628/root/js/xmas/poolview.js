// YOUR SHOT ON A SCREEN (phone, tablet, computer): the view goes down over the white and the table's yours. (poolshot.js has the line, the cue and the sums.)
//   drag anywhere        turns the aim: a slow drag is a fine one. Tap a ball, or anywhere on the table: it aims at that
//   the bar on the right pull it back and let go: the further, the harder. Not far enough to matter: it doesn't play
//   the little white     where the tip hits it: tap it, and put the red dot where you like
//   ABOVE, BACK          look down on the table; stand up again
//   WHACK                (somebody by the table) hit them with the cue, and back to your shot: cuewhack.js. F on a computer
// On a computer as well: the arrow keys turn it (Shift: finely), hold Space to draw back and let go, V is ABOVE, Escape is BACK.
//   v = new PoolView(shot); v.show(on); v.update(dt); v.button(on): PLAY POOL; v.on; v.dispose()
import * as THREE from 'three';
import { POOL, CLUB } from '../levels/clubspec.js';
import { WHITE, HA, HB, HEAD } from '../levels/clubballs.js';
import { speed } from './poolshot.js';
import { KEYS, mine } from './hud.js';
import { Button } from './cuewhack.js';

// (all of it's under the game's own words, its pause button and its menus: #hud is 20)
const V = () => new THREE.Vector3(), _p = V(), _l = V(), _u = V(), _a = V(), _d = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), BED = POOL.bed, clamp = THREE.MathUtils.clamp;
const CSS = `#pool-ui{position:fixed;inset:0;z-index:19;touch-action:none;font-family:var(--fb,sans-serif);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:grab}#pool-ui[hidden],#pool-ui [hidden],#pool-go[hidden]{display:none!important}
body.ui-pool #touch>*:not(#hint){visibility:hidden!important;pointer-events:none!important}body.ui-pool #hud-obj{display:none}
#pool-ui button,#pool-go{font:900 14px/1 var(--fh,sans-serif);letter-spacing:.03em;color:#fff7e6;background:linear-gradient(#1c6b42,#0f4429);border:2px solid #e8c475;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.4);padding:0 18px;height:46px;cursor:pointer;touch-action:manipulation}
#pool-ui button:active,#pool-go:active{transform:scale(.96)}#pool-ui #pool-whack{position:absolute;left:max(14px,env(safe-area-inset-left));top:50%;margin-top:-28px;height:56px;border-radius:20px;padding:0 14px;background:linear-gradient(#c8372c,#8c1a14)}#pool-whack small{display:block;margin-top:4px;font:800 11px/1 var(--fb,sans-serif);letter-spacing:0;color:#ffe9c4}
#pool-go{position:fixed;left:50%;transform:translateX(-50%);bottom:max(268px,calc(env(safe-area-inset-bottom) + 258px));z-index:19;height:52px;font-size:17px;padding:0 26px}#pool-go:active{transform:translateX(-50%) scale(.96)}body.keys #pool-go{bottom:96px!important}
#pool-back{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(14px,calc(env(safe-area-inset-top) + 8px))}#pool-top{position:absolute;left:max(14px,env(safe-area-inset-left));bottom:max(32px,calc(env(safe-area-inset-bottom) + 24px))}@media (orientation:landscape){#pool-top{bottom:auto;top:max(70px,calc(env(safe-area-inset-top) + 64px))}#pool-go{bottom:max(76px,calc(env(safe-area-inset-bottom) + 66px))}}
#pool-pow{position:absolute;right:max(16px,calc(env(safe-area-inset-right) + 10px));top:50%;transform:translateY(-46%);width:58px;height:min(46vh,340px);border-radius:29px;border:2px solid #e8c475;background:linear-gradient(rgba(16,22,30,.72),rgba(16,22,30,.86));box-shadow:0 4px 16px rgba(0,0,0,.4);touch-action:none;cursor:grab}
#pool-pow i{position:absolute;left:7px;right:7px;top:7px;height:calc((100% - 14px)*var(--k,0));border-radius:22px;background:linear-gradient(#43d36b,#ffd400 55%,#ff3b30);background-size:100% calc(var(--h,300px));min-height:0}
#pool-pow b{position:absolute;left:50%;top:calc(7px + (100% - 62px)*var(--k,0));transform:translateX(-50%);width:44px;height:48px;border-radius:22px;background:linear-gradient(#f3dfb4,#c9973a);box-shadow:0 2px 8px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.6);display:grid;place-items:center;color:#5a3a10;font:900 20px/1 sans-serif}
#pool-pow span{position:absolute;left:50%;bottom:-24px;transform:translateX(-50%);font:900 12px/1 var(--fh,sans-serif);color:#fff;text-shadow:0 1px 4px #000;white-space:nowrap}
#pool-spin{position:absolute;right:max(16px,calc(env(safe-area-inset-right) + 10px));bottom:max(26px,calc(env(safe-area-inset-bottom) + 18px));width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fffef6,#e9e2cd 62%,#b9b09a);box-shadow:0 4px 14px rgba(0,0,0,.45);border:2px solid #e8c475;cursor:pointer}
#pool-spin u,#pool-big u{position:absolute;left:50%;top:50%;width:22%;height:22%;margin:-11%;border-radius:50%;background:#d4142a;box-shadow:0 0 0 2px rgba(255,255,255,.65);transform:translate(calc(var(--x,0)*var(--r)),calc(var(--y,0)*var(--r)));--r:14px}
#pool-shade{position:absolute;inset:0;background:rgba(5,10,14,.45);display:grid;place-items:center;cursor:default}#pool-big{position:relative;width:min(62vw,44vh,260px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fffef6,#ece5d0 62%,#b9b09a);box-shadow:0 12px 40px rgba(0,0,0,.6);touch-action:none;cursor:crosshair}#pool-big::before{content:'';position:absolute;inset:22%;border-radius:50%;border:2px dashed rgba(60,50,30,.35)}#pool-big u{width:14%;height:14%;margin:-7%;--r:calc(min(62vw,44vh,260px)*.25)}
#pool-big em{position:absolute;font:900 11px/1 var(--fh,sans-serif);font-style:normal;color:rgba(70,52,24,.75);left:50%;transform:translateX(-50%);white-space:nowrap;pointer-events:none}#pool-shade small{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(50% - min(31vw,22vh,130px) - 42px);font:800 14px/1.2 var(--fb,sans-serif);color:#fff;white-space:nowrap}
#pool-say{position:absolute;left:50%;transform:translateX(-50%);bottom:max(30px,calc(env(safe-area-inset-bottom) + 22px));max-width:min(62vw,420px);text-align:center;font:800 14px/1.3 var(--fb,sans-serif);color:#fff;background:rgba(10,16,22,.62);border-radius:14px;padding:8px 14px;pointer-events:none;transition:opacity .4s}#pool-say.off{opacity:0}@media (orientation:portrait){#pool-say{bottom:max(100px,calc(env(safe-area-inset-bottom) + 92px))}}`;
let styled = false;
const RECT = { x0: CLUB.room.x0 + 0.35, x1: CLUB.room.x1 - 0.35, z0: CLUB.room.z0 + 0.35, z1: CLUB.room.z1 - 0.35 };

export class PoolView {
  constructor(shot) {
    this.S = shot; this.T = shot.T; this.p = shot.p; this.cam = shot.p.camera; this.on = false; this.above = false; this.k = 0; this.watch = 0; this.pow = 0; this.fire = -1; this.space = false; this.at = V(); this.to = V(); this.up = V().set(0, 1, 0); this.near0 = 0; this.ptr = null; this.sayT = 0; this.wx = this.wz = this.sx = this.sz = 0;
    if (!styled) { styled = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    const go = this.go = document.createElement('button'); go.id = 'pool-go'; go.hidden = true; go.textContent = '🎱 PLAY POOL'; document.body.appendChild(go); go.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.S.start(); });
    const u = this.ui = document.createElement('div'); u.id = 'pool-ui'; u.hidden = true; u.innerHTML = `<button id="pool-back">⬅ BACK</button><button id="pool-top">👁 ABOVE</button><div id="pool-pow"><i></i><b>⇣</b><span>PULL</span></div><div id="pool-spin" aria-label="Spin"><u></u></div><div id="pool-say" class="off"></div><div id="pool-shade" hidden><div id="pool-big"><em style="top:9%">FOLLOW ON</em><em style="bottom:9%">SCREW BACK</em><u></u></div><small>Drag the red dot, then tap outside</small></div>`; document.body.appendChild(u); this.R = RECT; this.W = new Button(this); u.insertBefore(this.W.el, u.querySelector('#pool-say'));
    const $ = (k) => u.querySelector(k), press = (el, f) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); f(e); }); this.E = { pow: $('#pool-pow'), spin: $('#pool-spin'), say: $('#pool-say'), shade: $('#pool-shade'), big: $('#pool-big'), top: $('#pool-top') };
    press($('#pool-back'), () => this.S.back_()); press(this.E.top, () => this.look(!this.above)); press(this.E.spin, () => { if (this.can) this.E.shade.hidden = false; }); press(this.E.shade, () => { this.E.shade.hidden = true; });
    // the spin, on the big white
    const dot = (e) => { const r = this.E.big.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; x *= 2; y *= 2; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < 0.12) x = y = 0; this.setSpin(x, -y); }; let bid = null;
    press(this.E.big, (e) => { bid = e.pointerId; try { this.E.big.setPointerCapture(bid); } catch (q) {} dot(e); }); this.E.big.addEventListener('pointermove', (e) => { if (e.pointerId === bid) dot(e); }); for (const k of ['pointerup', 'pointercancel']) this.E.big.addEventListener(k, () => { bid = null; });
    // the power
    let pid = null, y0 = 0; const P = this.E.pow; press(P, (e) => { if (!this.can || this.fire >= 0) return; pid = e.pointerId; y0 = e.clientY; try { P.setPointerCapture(pid); } catch (q) {} }); P.addEventListener('pointermove', (e) => { if (e.pointerId === pid) this.setPow(clamp((e.clientY - y0 - 4) / (P.clientHeight - 70), 0, 1)); });
    P.addEventListener('pointerup', (e) => { if (e.pointerId !== pid) return; pid = null; this.loose(); }); P.addEventListener('pointercancel', () => { pid = null; this.setPow(0); });
    // the aim: a drag, or a tap
    u.addEventListener('pointerdown', (e) => { e.preventDefault(); if (this.ptr) return; try { u.setPointerCapture(e.pointerId); } catch (q) {} const w = this.T.inHand && this.can && this.over(e, WHITE, 46); this.ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), last: performance.now(), far: 0, v: 0, white: w }; });
    u.addEventListener('pointermove', (e) => { const q = this.ptr; if (!q || e.pointerId !== q.id) return; const dx = e.clientX - q.x, dy = e.clientY - q.y, now = performance.now(), dt = Math.max(4, now - q.last); q.x = e.clientX; q.y = e.clientY; q.last = now; q.far += Math.abs(dx) + Math.abs(dy); if (!this.can) return; if (q.white) { if (q.far > 5 && this.ground(e, _a)) this.T.place(_a.x, Math.min(_a.z, HEAD)); return; } if (q.far < 5) return; this.turn(dx, dy, dt, q); });
    const up = (e, tap) => { const q = this.ptr; if (!q || e.pointerId !== q.id) return; this.ptr = null; if (tap && this.can && !q.white && q.far < 9 && performance.now() - q.t < 450) this.tapped(e); if (q.white && q.far > 5) this.S.g.sfx && this.T.say('clack', 0.3, this.T.x[WHITE], this.T.z[WHITE]); }; u.addEventListener('pointerup', (e) => up(e, true)); u.addEventListener('pointercancel', (e) => up(e, false));
    this.held = new Set(); this.kd = (e) => this.key(e, true); this.ku = (e) => this.key(e, false); window.addEventListener('keydown', this.kd, true); window.addEventListener('keyup', this.ku, true); this.setSpin(0, 0);
  }
  dispose() { this.show(false); this.button(false); window.removeEventListener('keydown', this.kd, true); window.removeEventListener('keyup', this.ku, true); this.go.remove(); this.ui.remove(); }
  button(on) { if (this.go.hidden === on) this.go.hidden = !on; }
  get can() { return this.S.mine && this.fire < 0 && !!this.on && !this.W.on; }
  say(t, secs = 4) { const e = this.E.say; e.textContent = mine(t); e.classList.remove('off'); this.sayT = secs; }

  show(on) {
    on = !!on; if (on === this.on) return; this.W.stop(); const c = this.T.cue; this.on = on; this.ui.hidden = !on; document.body.classList.toggle('ui-pool', on); this.E.shade.hidden = true; this.ptr = null; this.held.clear(); this.space = false; this.setPow(0); this.fire = -1;
    if (on) { this.button(false); if (c.mode === 'shot') c.t = 9; c.mode = 'hand'; c.hand = null; c.t = 0; this.fresh = this.first = true; this.watch = 0; this.above = false; this.E.top.textContent = '👁 ABOVE'; this.p.flatMove.x = this.p.flatMove.z = 0; if (this.p.flatGrip) this.p.flatGrip.visible = false; this.near0 = this.cam.near; if (this.S.g.loose && this.S.g.loose.held) this.S.g.loose.drop(); this.p.flatDrop(); if (!this.told) { this.told = true; this.say('Drag to aim. Pull the bar down, and let go to hit', 7); } this.T.onCue && this.T.onCue(); }
    else { this.S.marks.off(); this.S.aiming = false; if (c.mode === 'hand') this.T.restCue(); if (this.p.flatGrip) this.p.flatGrip.visible = true; this.cam.up.set(0, 1, 0); this.setNear(this.near0); this.p.camera.position.set(0, this.p.eyeH ?? 1.6, 0); }
  }
  look(above) { this.above = above; this.E.top.textContent = above ? '⬇ BEHIND' : '👁 ABOVE'; }
  setNear(n) { if (n && Math.abs(this.cam.near - n) > 1e-4) { this.cam.near = n; this.cam.updateProjectionMatrix(); } }
  setPow(k) { this.pow = k; const e = this.E.pow; e.style.setProperty('--k', k.toFixed(3)); e.style.setProperty('--h', (e.clientHeight - 14) + 'px'); }
  setSpin(x, y) { this.S.spin.side = x; this.S.spin.top = y; for (const e of [this.E.spin, this.E.big]) { e.style.setProperty('--x', x.toFixed(3)); e.style.setProperty('--y', (-y).toFixed(3)); } }
  loose() { const k = this.pow; if (k < 0.05 || !this.can) { this.setPow(0); return; } this.v = speed(k); this.from = k; this.fire = 0; this.E.say.classList.add('off'); this.sayT = 0; }

  // ---- fingers, mouse and keys
  ground(e, out) { const c = this.cam; c.updateMatrixWorld(true); _d.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, 0.5).unproject(c); c.getWorldPosition(_p); this.T.group.worldToLocal(_d); this.T.group.worldToLocal(_p); _d.sub(_p); const k = (BED + POOL.ball - _p.y) / _d.y; if (!(k > 0)) return null; out.copy(_p).addScaledVector(_d, k); out.x -= POOL.x; out.z -= POOL.z; return out; }
  spot(x, z, out) { out.set(POOL.x + x, BED + POOL.ball, POOL.z + z); this.T.group.localToWorld(out); out.project(this.cam); out.set((out.x + 1) / 2 * innerWidth, (1 - out.y) / 2 * innerHeight, out.z); return out; }
  over(e, i, r) { this.cam.updateMatrixWorld(true); this.spot(this.T.x[i], this.T.z[i], _u); return Math.hypot(_u.x - e.clientX, _u.y - e.clientY) < r; }
  turn(dx, dy, dt, q) {
    const S = this.S, v = Math.hypot(dx, dy) / dt; q.v += (v - q.v) * 0.35; const fine = clamp((q.v - 0.03) / 0.5, 0, 1); let a;      // (slowly: an eighth of the turn)
    if (this.above) { this.spot(this.T.x[WHITE], this.T.z[WHITE], _u); const rx = q.x - _u.x, ry = q.y - _u.y, l = Math.max(60, Math.hypot(rx, ry)); a = (rx * dy - ry * dx) / (l * l) * (0.18 + 0.82 * fine) * this.hand; } else a = -dx * (0.00035 + 0.0033 * fine);
    this.raw = (this.raw ?? S.yaw) + a; this.aimT = 0; }
  tapped(e) { const S = this.S, T = this.T; if (!this.ground(e, _a)) return; let best = -1, bd = 0.06; for (let i = 0; i < WHITE; i++) if (T.up[i] === 2) { const d = Math.hypot(T.x[i] - _a.x, T.z[i] - _a.z); if (d < bd) { bd = d; best = i; } } const x = best >= 0 ? T.x[best] : _a.x, z = best >= 0 ? T.z[best] : _a.z, dx = x - T.x[WHITE], dz = z - T.z[WHITE]; if (Math.hypot(dx, dz) > 0.05 && Math.abs(_a.x) < HA + 0.3 && Math.abs(_a.z) < HB + 0.3) { this.raw = Math.atan2(dx, dz); this.aimT = 0; } }
  key(e, down) {
    if (!this.on) { if (down && !this.go.hidden && e.code === 'KeyP' && !e.repeat) { this.S.start(); e.stopImmediatePropagation(); } return; } if (document.body.classList.contains('paused')) return; const k = e.code; if (!/^(Arrow|Space|Escape|KeyF|KeyV|KeyA|KeyD|KeyW|KeyS|Shift|Enter)/.test(k)) return; e.preventDefault(); e.stopImmediatePropagation(); if (down) this.held.add(k); else this.held.delete(k);
    if (k === 'Escape' && down) { if (!this.E.shade.hidden) this.E.shade.hidden = true; else this.S.back_(); } if (k === 'KeyV' && down && !e.repeat) this.look(!this.above); if (k === 'KeyF' && down && !e.repeat) this.W.go(); if (k === 'Space' && !e.repeat) { if (down) { if (this.can) { this.space = true; this.setPow(0); } } else if (this.space) { this.space = false; this.loose(); } } }

  // ---- every picture
  update(dt) {
    const T = this.T, S = this.S, p = this.p, on = this.on; if (!on) { this.button(T.d < 0.95 && !p.menuLock && !p.drive && !p.seat && T.balls.visible && T.cue.mode !== 'shot' && (!S.g.bar || !S.g.bar.M) && !document.body.classList.contains('ui-drive')); return; }
    S.local(p.rig.position, _a); if (T.d > 3 || Math.abs(_a.x) > HA + 4 || Math.abs(_a.z) > HB + 4 || p.drive || p.stunned) { this.show(false); return; } p.flatMove.x = p.flatMove.z = 0; if (p.flatGrip && p.flatGrip.visible) p.flatGrip.visible = false; if (this.sayT > 0 && (this.sayT -= dt) <= 0) this.E.say.classList.add('off');
    const my = S.mine, c = T.cue, pull = innerHeight > innerWidth ? 0.3 : 0.2; if (this.E.pow.hidden === my) { this.E.pow.hidden = this.E.spin.hidden = !my; if (!my) this.E.shade.hidden = true; }
    this.W.look(dt); if (this.W.on) { S.aiming = false; S.marks.off(); this.W.step(dt); this.camera(dt); return; }      // (gone over to somebody with the cue)
    if (my && this.fresh) { this.fresh = false; S.suggest(); this.raw = S.yaw; this.setSpin(0, 0); this.setPow(0); if (T.inHand && !this.toldW) { this.toldW = true; this.say('The white\'s yours to put down: drag it, behind the line', 6); } }
    if (my) {
      const K = this.held, l = (K.has('ArrowRight') || K.has('KeyD') ? 1 : 0) - (K.has('ArrowLeft') || K.has('KeyA') ? 1 : 0); if (l) { this.keyT = Math.min(1, (this.keyT || 0) + dt); this.raw -= l * dt * (K.has('ShiftLeft') || K.has('ShiftRight') ? 0.02 : 0.05 + this.keyT * 0.7); this.aimT = 0; } else this.keyT = 0;
      if (this.space) this.setPow(Math.min(1, this.pow + dt / 1.7)); this.aimT = (this.aimT || 0) + dt; S.aim(this.raw + (this.ptr || l ? 0 : S.help(this.raw, 2.2, 0.008)) * Math.min(1, this.aimT * 5));
      if (this.fire >= 0) { this.fire += dt; const f = Math.min(1, this.fire / 0.075); S.lay((0.035 + this.from * pull) * (1 - f * f)); if (f >= 1) { this.fire = -1; this.setPow(0); this.fresh = true; this.hitT = 0; S.play(this.v); } }
      else { S.aiming = true; S.lay(0.035 + this.pow * pull, c.t < 0.4 ? 1 - Math.exp(-dt * 12) : 1); } c.t += dt; S.lines({ v: this.pow > 0.04 ? speed(this.pow) : 2.2, w: this.above ? 1.5 : 1.75 }); this.watch = Math.max(0, this.watch - dt * 1.6);
    } else { S.aiming = false; S.marks.off(); this.fresh = true; this.hitT = (this.hitT || 0) + dt; this.watch = Math.min(1, this.watch + dt * (T.mayI('me') ? this.hitT > 0.35 ? 1.1 : 0 : 1.6)); if (c.mode === 'hand') { if (this.hitT > 0.4) { T.home(); const k = 1 - Math.exp(-dt * 5); c.at.lerp(c.to, k); c.dir.lerp(c.tod, k).normalize(); if (this.hitT < 0.9) c.at.y += dt * 0.6; T.setCue(); } } }
    this.camera(dt);
  }
  // where to watch from: behind the shot just played, or, if it's somebody else's go, whichever end or side they aren't stood at (and it stays there unless they come round to it)
  side(tall) {
    const T = this.T, S = this.S, at = !T.mayI('me') && T.who ? T.who() : null; if (!at) { if (S.nx !== this.sx || S.nz !== this.sz || !this.wx && !this.wz) { this.wx = -S.nx; this.wz = -S.nz; this.sx = S.nx; this.sz = S.nz; } return; }
    const l = Math.hypot(at[0], at[1]) || 1, near = (x, z) => (x * at[0] + z * at[1]) / l; if (near(this.wx, this.wz) < 0.2) return; let best = -9, bx = 0, bz = 1; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.sin(a), z = Math.cos(a), s = -near(x, z) + (tall ? 0.45 : 0.1) * Math.abs(z) + 0.25 * (x * this.wx + z * this.wz); if (s > best) { best = s; bx = x; bz = z; } } this.wx = bx; this.wz = bz; }
  camera(dt) {
    const T = this.T, S = this.S, cam = this.cam, tall = innerHeight > innerWidth, hf = Math.tan(cam.fov * Math.PI / 360), wf = hf * cam.aspect, w = this.watch * this.watch * (3 - 2 * this.watch);
    if (this.W.on) { this.W.see(_p, _l); _u.set(0, 1, 0); this.setNear(this.near0); }
    else if (this.above) {      // (from above, the lamps left out: what's nearer than the table by more than a bit isn't drawn)
      const W = innerWidth, Q = innerHeight, L = tall ? 8 : 132, R = W - 86, A = tall ? 104 : T.game ? 92 : 10, B = Q - (tall ? 88 : 12), px = Math.min((R - L) / ((tall ? HA : HB) * 2 + 0.36), (B - A) / ((tall ? HB : HA) * 2 + 0.36)), h = Q / 2 / (hf * px), sx = ((L + R) / 2 - W / 2) / px, sy = ((A + B) / 2 - Q / 2) / px;      // (the whole table, in what the buttons leave)
      if (tall) { _p.set(sx, BED + h, sy); _u.set(0, 0, 1); } else { _p.set(sy, BED + h, -sx); _u.set(1, 0, 0); } _l.copy(_p).setY(BED); this.hand = -1; this.setNear(Math.max(0.05, h - 0.55)); }
    else { const D = clamp(0.36 / wf, 0.72, 1.35), x = T.x[WHITE], z = T.z[WHITE]; if (w < 1) this.hold = this.hold || V(); if (S.mine || !this.hold) { this.hold = this.hold || V(); this.hold.set(x, 0, z); } const hx = this.hold.x, hz = this.hold.z;
      _p.set(hx - S.nx * D, BED + 0.34 + D * 0.32, hz - S.nz * D); _l.set(hx + S.nx * 0.4, BED - 0.05, hz + S.nz * 0.4); const far = 1.25 + 0.5 / wf * 0.4; if (w > 0) this.side(tall); _a.set(this.wx * far, BED + 0.86, this.wz * far); _p.lerp(_a, w); _a.set(0, BED - 0.1, 0); _l.lerp(_a, w); _u.set(0, 1, 0); this.setNear(this.near0); }
    _p.x = clamp(_p.x + POOL.x, RECT.x0, RECT.x1); _p.z = clamp(_p.z + POOL.z, RECT.z0, RECT.z1); _l.x += POOL.x; _l.z += POOL.z; const k = this.first ? 1 : 1 - Math.exp(-dt * 9); if (this.first || this.wasAbove !== this.above) { this.at.copy(_p); this.to.copy(_l); this.up.copy(_u); this.wasAbove = this.above; this.first = false; } else { this.at.lerp(_p, k); this.to.lerp(_l, k); this.up.lerp(_u, k).normalize(); }
    const g = T.group; _p.copy(this.at); g.localToWorld(_p); _l.copy(this.to); g.localToWorld(_l); _u.copy(this.up).transformDirection(g.matrixWorld); _m.lookAt(_p, _l, _u); _q.setFromRotationMatrix(_m); const r = cam.parent; r.updateWorldMatrix(true, false); r.worldToLocal(_p); r.getWorldQuaternion(_q2).invert(); cam.position.copy(_p); cam.quaternion.copy(_q2.multiply(_q)); cam.updateMatrixWorld(true);
  }
}
