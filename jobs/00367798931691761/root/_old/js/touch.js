// On-screen controls for phones and tablets (and keyboard + mouse on desktop).
//   Left thumb:  virtual joystick to walk.
//   Right thumb: drag anywhere to look around.
//   Tap:         grab food / swat broccoli / slap Tommy.
//   Buttons:     EAT (or DRINK / GIVE) and THROW, SPRINT, 🔍 ZOOM (and pinch / the mouse wheel), 🪑 SIT (by a seat).
//   JUMP is in every game. Fling the Family: just GRAB (THROW once you've got someone), JUMP and SPRINT.
import { KEYS, mine } from './xmas/hud.js';
export function setupTouch(cb) {
  const root = document.createElement('div');
  root.id = 'touch'; if (KEYS) document.body.classList.add('keys');      // (a computer: no joystick to look past, and each button shows its key: index.html)
  root.innerHTML = `
    <div id="stick"><div id="knob"></div></div>
    <button id="btn-eat" class="tbtn">EAT</button>
    <button id="btn-throw" class="tbtn">THROW</button>
    <button id="btn-sprint" class="tbtn">🏃 SPRINT</button>
    <button id="btn-zoom" class="tbtn">🔍 ZOOM</button>
    <button id="btn-sit" class="tbtn">SIT</button>
    <button id="btn-grab" class="tbtn" data-l="GRAB">GRAB</button>
    <button id="btn-jump" class="tbtn">JUMP</button>
    <button id="btn-trick" class="tbtn"></button>
    <button id="btn-emote" class="tbtn">😎 EMOTE</button>
    <div id="emote-wheel"><div class="ew-ring"></div><button class="ew-x">✕</button></div>
    <div id="hint"></div>`;
  document.body.appendChild(root);
  // (the emote button's and wheel's look lives here with them, so a page cached from before can't leave them unstyled)
  const st = document.createElement('style'); st.textContent = `#btn-emote { display: none; left: calc(max(36px, calc(env(safe-area-inset-left) + 20px)) + 102px); bottom: max(200px, calc(env(safe-area-inset-bottom) + 180px)); width: 92px; height: 44px; border-radius: 22px; background: #ff4fa3; color: #fff; font-size: 13px; }
#btn-emote.show { display: block; }
#emote-wheel { display: none; position: absolute; inset: 0; pointer-events: auto; background: radial-gradient(circle at 50% 50%, rgba(10,14,40,0.55) 0, rgba(10,14,40,0.35) 160px, rgba(0,0,0,0) 260px); }
#emote-wheel.open { display: block; animation: ewin .18s ease-out; } @keyframes ewin { from { opacity: 0; transform: scale(0.85); } }
#emote-wheel .ew-ring { position: absolute; left: 50%; top: 50%; width: 0; height: 0; }
#emote-wheel .ew-ring::before { content: ''; position: absolute; left: -150px; top: -150px; width: 300px; height: 300px; border-radius: 50%; border: 4px solid rgba(255,255,255,0.35); background: rgba(20,28,90,0.6); box-shadow: 0 0 30px rgba(255,79,163,0.5); }
#emote-wheel .ew-item { position: absolute; left: 0; top: 0; width: 104px; height: 104px; border-radius: 50%; border: 4px solid #ffd400; background: #1c2c8c; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer; box-shadow: 0 5px 0 rgba(0,0,0,0.4); }
#emote-wheel .ew-item span { font-size: 40px; line-height: 44px; } #emote-wheel .ew-item b { font: 900 11px "Arial Black", Arial, sans-serif; text-align: center; padding: 0 6px; }
#emote-wheel .ew-item:active { background: #ff4fa3; }
#emote-wheel.picking .ew-ring::before { display: none; } #emote-wheel.picking .ew-x { top: calc(50% + 120px); }
#emote-wheel .ew-choose { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); display: flex; gap: 16px; }
#emote-wheel .ew-pick { width: 150px; height: 150px; border-radius: 26px; border: 4px solid #ffd400; background: #1c2c8c; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 6px 0 rgba(0,0,0,0.35); }
#emote-wheel .ew-pick.own { background: #8a1f5a; border-color: #ff9fd0; }
#emote-wheel .ew-pick span { font-size: 54px; line-height: 56px; } #emote-wheel .ew-pick b { font: 900 14px "Arial Black", Arial, sans-serif; text-align: center; padding: 0 8px; }
#emote-wheel .ew-pick:active { transform: scale(0.95); }
#emote-wheel .ew-back { position: absolute; left: 172px; top: 0; transform: translateY(-50%); white-space: nowrap; font: 900 13px "Arial Black", Arial, sans-serif; padding: 9px 14px; border-radius: 14px; border: 3px solid #fff; background: rgba(20,28,90,0.9); color: #ffd400; }
#emote-wheel .ew-tabs { position: fixed; left: 50%; top: max(10px, env(safe-area-inset-top)); transform: translateX(-50%); z-index: 2; display: flex; gap: 8px; white-space: nowrap; }
#emote-wheel .ew-tab { font: 900 13px "Arial Black", Arial, sans-serif; padding: 9px 12px; border-radius: 14px; border: 3px solid #fff; background: rgba(20,28,90,0.85); color: #fff; }
#emote-wheel .ew-tab.on { background: #ffd400; color: #111; }
#emote-wheel .ew-x { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 64px; height: 64px; border-radius: 50%; border: 3px solid #fff; background: rgba(0,0,0,0.6); color: #fff; font: 900 26px Arial; }`; document.head.appendChild(st);
  const stick = root.querySelector('#stick'), knob = root.querySelector('#knob');
  const eat = root.querySelector('#btn-eat'), thr = root.querySelector('#btn-throw'), hint = root.querySelector('#hint'), spr = root.querySelector('#btn-sprint');
  // (the EAT button's icon follows its label: main.js changes the text to PULL / DRINK, the stylesheet picks the icon)
  const tagEat = () => { if (eat.dataset.l !== eat.textContent) eat.dataset.l = eat.textContent; }; tagEat();
  try { new MutationObserver(tagEat).observe(eat, { childList: true, characterData: true, subtree: true }); } catch (e) {}
  const showSprint = (on) => { spr.classList.toggle('on', on); spr.textContent = on ? '🏃 SPRINTING' : '🏃 SPRINT'; };

  // ---- joystick ----
  let stickId = null, sx = 0, sy = 0;
  const R = 55;
  const setKnob = (x, y) => { knob.style.transform = `translate(${x}px, ${y}px)`; cb.onMove(x / R, y / R); };
  stick.addEventListener('pointerdown', (e) => {
    e.preventDefault(); cb.onUserGesture?.();
    stickId = e.pointerId; try { stick.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    const r = stick.getBoundingClientRect(); sx = r.left + r.width / 2; sy = r.top + r.height / 2;
    moveStick(e);
  });
  const moveStick = (e) => {
    if (e.pointerId !== stickId) return;
    let x = e.clientX - sx, y = e.clientY - sy;
    const d = Math.hypot(x, y); if (d > R) { x *= R / d; y *= R / d; }
    setKnob(x, y);
  };
  stick.addEventListener('pointermove', moveStick);
  const endStick = (e) => { if (e.pointerId === stickId) { stickId = null; setKnob(0, 0); } };
  stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick); stick.addEventListener('lostpointercapture', endStick);

  // ---- buttons ----
  const press = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); cb.onUserGesture?.(); fn(); el.classList.add('down'); setTimeout(() => el.classList.remove('down'), 150); });
  press(eat, () => cb.onEat());
  press(thr, () => cb.onThrow());
  press(spr, () => showSprint(cb.onSprint()));
  const zm = root.querySelector('#btn-zoom'), showZoom = (on) => { zm.classList.toggle('on', on); zm.textContent = on ? (zm.dataset.onl || '🔍 ZOOMED') : (zm.dataset.off || '🔍 ZOOM'); };
  press(zm, () => showZoom(cb.onZoom()));
  // mouse wheel zooms too (while it's allowed): a notch at a time
  window.addEventListener('wheel', (e) => { if (!root.classList.contains('on') || !zm.classList.contains('show')) return; showZoom(cb.onZoom(e.deltaY < 0 ? 'in' : 'out')); }, { passive: true });
  const sit = root.querySelector('#btn-sit'), grab = root.querySelector('#btn-grab'), jmp = root.querySelector('#btn-jump');
  const showSit = (seated, word) => { const l = word || (seated ? 'STAND' : 'SIT'); if (sit.dataset.l !== l) { sit.dataset.l = l; sit.textContent = l; } };
  press(sit, () => cb.onSit && cb.onSit());
  press(grab, () => cb.onGrab && cb.onGrab());
  press(jmp, () => cb.onJump && cb.onJump());
  const trick = root.querySelector('#btn-trick'); press(trick, () => cb.onTrick && cb.onTrick());      // (whoever you are, their own trick: xmas/antics.js)

  // ---- emotes (multiplayer): the button opens a wheel, tap one ----
  const emb = root.querySelector('#btn-emote'), wheel = root.querySelector('#emote-wheel');
  let lists = { def: [], own: () => [], title: () => '' }, page = 'def';
  const openWheel = (on) => { if (on) { page = 'pick'; drawWheel(); } wheel.classList.toggle('open', on); };
  press(emb, () => openWheel(!wheel.classList.contains('open')));
  wheel.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation();
    const tab = e.target.closest('.ew-tab, .ew-pick, .ew-back'); if (tab) { page = tab.dataset.p; drawWheel(); return; }
    const b = e.target.closest('.ew-item'); if (b) cb.onEmote && cb.onEmote(b.dataset.id); openWheel(false); });
  // two pages: DEFAULT EMOTES and the character's own ("CHLOE'S EMOTES"), picked with the tabs above the wheel
  function drawWheel() {
    let own = []; try { own = lists.own() || []; } catch (e) {} const ring = wheel.querySelector('.ew-ring');
    // first: which set? two big buttons in the middle of the screen (straight to the wheel if there's only one set)
    if (page === 'pick' && !own.length) page = 'def';
    wheel.classList.toggle('picking', page === 'pick');
    if (page === 'pick') { ring.innerHTML = `<div class="ew-choose"><button class="ew-pick" data-p="def"><span>😎</span><b>DEFAULT EMOTES</b></button><button class="ew-pick own" data-p="own"><span>${own[0].icon}</span><b>${lists.title()}</b></button></div>`; return; }
    const list = page === 'own' && own.length ? own : lists.def, n = list.length;
    const R = n > 5 ? 112 : 100;
    ring.innerHTML = (own.length ? `<button class="ew-back" data-p="pick">⬅ BACK</button>` : '') +
      list.map((em, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n, x = Math.cos(a) * R, y = Math.sin(a) * R;
      return `<button class="ew-item" data-id="${em.id}" style="transform:translate(calc(-50% + ${x.toFixed(0)}px), calc(-50% + ${y.toFixed(0)}px))"><span>${em.icon}</span><b>${em.name}</b></button>`; }).join('');
  }
  const setEmotes = (list, own = () => [], title = () => '') => { lists = { def: list, own, title }; };      // (drawn when the wheel opens)

  // ---- look + tap on the 3D view ----
  const canvas = cb.canvas;
  const looks = new Map();
  canvas.addEventListener('pointerdown', (e) => {
    cb.onUserGesture?.();
    looks.set(e.pointerId, { x: e.clientX, y: e.clientY, moved: 0, t: performance.now() });
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  });
  let pinch0 = 0;
  const pinchGap = () => { const [a, b] = [...looks.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointermove', (e) => {
    const l = looks.get(e.pointerId); if (!l) return;
    const dx = e.clientX - l.x, dy = e.clientY - l.y; l.x = e.clientX; l.y = e.clientY;
    // two fingers on the view: pinch to zoom (when zoom's allowed), not look
    if (looks.size === 2 && e.pointerType !== 'mouse') { l.moved += 99; const d = pinchGap(); if (pinch0 > 0 && zm.classList.contains('show') && cb.onPinch) showZoom(cb.onPinch(d / pinch0)); pinch0 = d; return; }
    pinch0 = 0;
    l.moved += Math.abs(dx) + Math.abs(dy);
    const k = e.pointerType === 'mouse' ? 0.004 : 0.006;
    cb.onLook(dx * k, dy * k);
  });
  const endLook = (e) => {
    const l = looks.get(e.pointerId); if (!l) return;
    looks.delete(e.pointerId);
    if (l.moved < 12 && performance.now() - l.t < 500) cb.onTap(e.clientX, e.clientY);
  };
  canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', (e) => looks.delete(e.pointerId));

  // ---- keyboard (desktop) ----
  const keys = new Set();
  const updKeys = () => {
    const x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const z = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    if (stickId === null) cb.onMove(x, z);
  };
  window.addEventListener('keydown', (e) => {
    if (!root.classList.contains('on')) return;
    if (e.code === 'KeyE') cb.onEat();
    else if (e.code === 'KeyT' && cb.onTurbo && !e.repeat) cb.onTurbo();
    else if (e.code === 'KeyC' && sit.classList.contains('show')) cb.onSit && cb.onSit();
    else if (e.code === 'KeyQ' && document.body.classList.contains('ui-fling')) cb.onGrab && cb.onGrab();
    else if (e.code === 'KeyQ' && !e.repeat && trick.classList.contains('show')) cb.onTrick && cb.onTrick();
    else if (e.code === 'Space' && !e.repeat && !document.body.classList.contains('ui-drive')) { e.preventDefault(); cb.onJump && cb.onJump(); }
    else if (e.code === 'Space' || e.code === 'KeyF') { e.preventDefault(); cb.onThrow(); }
    else if (e.code === 'KeyZ' && zm.classList.contains('show')) showZoom(cb.onZoom());
    else if (e.code === 'KeyG' && emb.classList.contains('show')) openWheel(!wheel.classList.contains('open'));
    else if (/^Digit[1-9]$/.test(e.code) && wheel.classList.contains('open')) { const b = wheel.querySelectorAll('.ew-item')[+e.code.slice(5) - 1]; if (b) { cb.onEmote && cb.onEmote(b.dataset.id); openWheel(false); } }
    else if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyR') && !e.repeat) showSprint(cb.onSprint());
    keys.add(e.code); updKeys();
  });
  window.addEventListener('keyup', (e) => { keys.delete(e.code); updKeys(); });

  let hushed = false; return {
    show(on) { root.classList.toggle('on', on); },
    busy(on) { if (root.classList.contains('busy') !== on) { root.classList.toggle('busy', on); if (stickId !== null) { stickId = null; setKnob(0, 0); } } },      // (let go of the stick when they hide or come back)
    setSprint: showSprint,
    setZoomAvailable(on, zoomed) { zm.classList.toggle('show', on); showZoom(on && zoomed); },
    // (the zoom button's words: it's LOOK while you're holding a picture)
    setZoomLabel(off, on, isOn) { if (zm.dataset.off === off && zm.dataset.onl === on && zm.classList.contains('on') === isOn) return; zm.dataset.off = off; zm.dataset.onl = on; showZoom(isOn); },
    setEatLabel(txt, enabled) { eat.textContent = txt; eat.classList.toggle('off', !enabled); },
    setEmotes, setEmoteAvailable(on) { if (emb.classList.contains('show') !== on) emb.classList.toggle('show', on); if (!on) openWheel(false); },
    // your own trick: which one's next, and dimmed till it's ready again (null: not just now)
    setTrick(label, off = false) { if (trick.classList.contains('show') !== !!label) trick.classList.toggle('show', !!label); if (label && trick.textContent !== label) trick.textContent = label; if (trick.classList.contains('off') !== off) trick.classList.toggle('off', off); },
    setThrowEnabled(on) { thr.classList.toggle('off', !on); },
    // the SIT button: there when you're by a free seat (or sat in one: then it's STAND)
    // (word: something else it does there: DRIVE by a car, GET OUT in one)
    setSit(avail, seated, word = '') { const on = !!(avail || seated); if (sit.classList.contains('show') !== on) sit.classList.toggle('show', on); showSit(!!seated, word); },
    // Fling the Family: GRAB, and THROW once you're holding someone (hot: you're at a sprint, or right at the line)
    setGrab(label, hot = false) { if (grab.dataset.l !== label) { grab.dataset.l = label; grab.textContent = label; } if (grab.classList.contains('hot') !== hot) grab.classList.toggle('hot', hot); },
    // (not in the middle of a superhero round: hero/round.js)
    hush(on) { hushed = on; if (on) hint.classList.remove('on'); },
    hint(txt) { if (hushed) return; hint.textContent = mine(txt); hint.classList.add('on'); clearTimeout(hint._t); hint._t = setTimeout(() => hint.classList.remove('on'), 2200); if (hint._p) return; hint._p = true; requestAnimationFrame(() => setTimeout(() => { hint._p = false;      // (measured once the picture's up, when the page has been laid out anyway: hud.js placeSoon)
      // (under the HUD's top line, and whatever else is up there where it'd be: never over it)
      const top = document.getElementById('hud-top'); hint.style.top = top && top.offsetParent ? Math.round(top.getBoundingClientRect().bottom + 8) + 'px' : ''; const r = hint.getBoundingClientRect(); let y = r.top; if (r.height) for (const el of document.querySelectorAll('#hud-toast.on, #satnav, #xpop.on, #nh-gps, #nh-dzb')) { const q = el.getBoundingClientRect(); if (q.height && q.left < r.right && q.right > r.left && q.bottom + 8 > y && q.top < y + r.height) y = q.bottom + 8; } if (y > r.top) hint.style.top = Math.round(y) + 'px'; }, 0)); },
  };
}
