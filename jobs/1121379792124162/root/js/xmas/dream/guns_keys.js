// A SCREEN'S WAY OF USING THE GUNS (dream/guns.js): the cross in the middle, and on a computer the mouse and keys. Left click fires (hold it down), right click
// aims, the wheel or Q swaps, X puts it away and gets it out, 1 to 6 are the guns themselves. The first click hides the pointer, so moving the mouse looks about (Esc gives it back).
// On a phone the buttons are show.js's: only the cross is from here. Nothing here does a thing unless there's a gun in your hand.
export class Keys {
  constructor(G) {
    this.G = G; this.mouse = false; this.seen = false; this.dot = false; this.locked = false; const cv = this.cv = G.d.o.renderer.domElement, X = this.x = document.createElement('div'); X.id = 'dream-cross'; X.setAttribute('aria-hidden', 'true');
    X.style.cssText = 'position:fixed;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;pointer-events:none;z-index:4;opacity:0;transition:opacity .15s;color:#fff'; X.innerHTML = `<svg viewBox="0 0 34 34" width="34" height="34" fill="none" stroke="currentColor" stroke-linecap="round" style="display:block;filter:drop-shadow(0 0 1.5px rgba(0,0,0,.85))"><g stroke-width="2"><path d="M17 4v6M17 24v6M4 17h6M24 17h6"/></g><circle cx="17" cy="17" r="1.3" fill="currentColor" stroke="none"/><g class="hit" stroke="#fff" stroke-width="2.6" style="opacity:0"><path d="M7 7l5 5M27 7l-5 5M7 27l5-5M27 27l-5-5"/></g></svg>`; document.body.appendChild(X); this.hitG = X.querySelector('.hit');
    const L = this.L = [], on = (t, e, fn, o) => { t.addEventListener(e, fn, o); L.push([t, e, fn, o]); }, can = () => this.G.holding && this.G.live && !this.G.xr && !this.G.p.menuLock, mine = (e) => e.pointerType === 'mouse';
    on(cv, 'pointerdown', (e) => { if (!mine(e)) { this.mouse = false; return; } this.mouse = true; if (!can()) return; if (e.button === 0) { this.G.trigger(true); if (!this.locked && cv.requestPointerLock) try { const q = cv.requestPointerLock(); if (q && q.catch) q.catch(() => {}); } catch (err) { /* (not here: drag to look, as ever) */ } } else if (e.button === 2) this.G.aim(true); }, true);
    const up = (e) => { if (!mine(e)) return; if (e.button === 2) this.G.aim(false); else if (e.type !== 'pointerup' || e.button === 0) this.G.trigger(false); }; on(window, 'pointerup', up, true); on(window, 'pointercancel', up, true); on(window, 'blur', () => { this.G.trigger(false); this.G.aim(false); });
    on(window, 'mouseup', (e) => { if (this.mouse) { if (e.button === 0) this.G.trigger(false); else if (e.button === 2) this.G.aim(false); } }, true); on(window, 'mousedown', (e) => { if (this.locked && can()) { if (e.button === 0) this.G.trigger(true); else if (e.button === 2) this.G.aim(true); } }, true);
    on(cv, 'contextmenu', (e) => { if (can()) e.preventDefault(); });
    on(document, 'mousemove', (e) => { if (!this.locked || !can()) return; const p = this.G.p, k = 0.0023 / Math.max(1, p.zoomK || 1); p.flatYaw -= Math.max(-200, Math.min(200, e.movementX)) * k; p.flatPitch = Math.max(-1.35, Math.min(1.35, p.flatPitch - Math.max(-200, Math.min(200, e.movementY)) * k)); });
    on(document, 'pointerlockchange', () => { this.locked = document.pointerLockElement === cv; if (!this.locked) this.G.trigger(false); });
    let last = 0; on(window, 'wheel', (e) => { if (!can() || this.G.have.length < 2) return; e.stopImmediatePropagation(); if (performance.now() - last < 130) return; last = performance.now(); this.G.next(e.deltaY > 0 ? 1 : -1); }, { capture: true, passive: true });
    on(window, 'keydown', (e) => { const G = this.G; if (!G.live || G.xr || e.repeat || G.p.menuLock || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return; this.mouse = true; if (!G.have.length) return; const n = /^Digit([1-6])$/.exec(e.code); if (e.code === 'KeyQ') G.next(1); else if (e.code === 'KeyX') G.away(); else if (n && !document.querySelector('#emote-wheel.open')) { const id = G.have[+n[1] - 1]; if (id) G.pick(id); } });
  }
  get wide() { return this.mouse ? 0.022 : 0.075; }
  // on: there's a gun out and it can be fired
  update(on) { on = on && !this.G.xr; if (on !== this.seen) { this.seen = on; this.x.style.opacity = on ? '1' : '0'; if (!on) this.unlock(); } }
  unlock() { if (document.pointerLockElement === this.cv) try { document.exitPointerLock(); } catch (e) { /* fine */ } }
  mark(on) { if (on === this.dot) return; this.dot = on; this.x.style.color = on ? '#ff5038' : '#fff'; }
  got() { if (!this.seen) return; const a = this.hitG; if (this.anim) this.anim.cancel(); this.anim = a.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 230 }); }
  stop() { this.update(false); this.mark(false); this.unlock(); }
  dispose() { this.stop(); for (const [t, e, fn, o] of this.L) t.removeEventListener(e, fn, o); this.L.length = 0; this.x.remove(); }
}
