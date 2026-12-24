// BIGGER TROUBLE (the secret mode): what comes after ordinary police cars, as the stars go up.
//
//   3 stars   ROADBLOCKS on the road ahead of you, and strips of spikes for your tyres             heat_block.js
//   4 stars   the HELICOPTER, with its searchlight                                                heat_heli.js
//   5 stars   the ARMOURED VAN                                                                    heat_van.js
//   any       what your own car's been through, and having to find another (d.wreck)               wreck.js
//
// Each one's made ahead of need, a few thousandths of a second at a time: the next star's things begin when the one before it arrives, so nothing stops when they turn up. Everybody who
// only ever gets one star never fetches any of it. dream.js runs this as it does its other parts (dream.heavy); cops.js asks ray() and blast() about the helicopter, as nobody's car.
// It all goes when you've lost them, or when it's over (stop(): straight away, and as often as you like).
import { Kit, pace } from './heat_kit.js';
import { Wreck } from './wreck.js';

const PARTS = [['block', 2, () => import('./heat_block.js')], ['heli', 3, () => import('./heat_heli.js')], ['van', 4, () => import('./heat_van.js')]];

export class Heat {
  constructor(d) { this.d = d; this.on = false; this.kit = null; this.busy = null; this.tries = 0; this.block = this.heli = this.van = null; this.wreck = d.wreck = new Wreck(d); }
  async ready() {}      // (nothing's needed yet)
  get cops() { return this.d.cops; }
  say(t, s = 4) { const h = this.d.o.hud; if (h && h.toast) h.toast(t, s); }

  start() { this.stop(); this.on = true; this.t = 0; this.wreck.start(); for (const [k] of PARTS) if (this[k]) this[k].start(); }
  // the next thing wanted, one at a time
  make(k, open) { this.busy = (async () => { let p = null; try { if (!this.kit) { const K = new Kit(); this.kit = K; await K.ready(this.d.o.renderer); } if (this.dead) return; const M = await open(); await pace(); if (this.dead) return; p = new M.default(this); await p.ready(); if (this.dead) { p.dispose(); return; } this[k] = p; if (this.on) p.start(); } catch (e) { if (!this.dead) console.warn('heat', k, e); if (p && this[k] !== p) try { p.dispose(); } catch (q) {}      // (half made: nothing of it's left about)
      this.tries++; if (this.kit && !this.kit.mat) { this.kit.dispose(); this.kit = null; } this.waitT = 6; } finally { this.busy = null; } })(); }
  update(dt) { if (!this.on || !(dt > 0) || !this.cops || !this.cops.isReady) return; const d = this.d; this.t += dt; this.wreck.update(dt); if (this.waitT > 0) this.waitT -= dt;
    else if (!this.busy && this.tries < 4) for (const [k, star, open] of PARTS) if (!this[k] && d.stars >= star) { this.make(k, open); break; }
    if (this.block) this.block.update(dt); if (this.heli) this.heli.update(dt); if (this.van) this.van.update(dt); }

  // cops.js: what a shot meets, and what's near a bang
  ray(ray, max) { return this.heli ? this.heli.ray(ray, max) : null; }
  blast(p, r, power, kind) { this.wreck.blast(p, r, power, kind); if (this.heli) this.heli.blast(p, r, power, kind); }

  stop() { this.on = false; try { this.wreck.stop(); } catch (e) { console.warn('wreck', e); } for (const [k] of PARTS) if (this[k]) try { this[k].stop(); } catch (e) { console.warn('heat', e); } }
  dispose() { this.stop(); this.dead = true; this.wreck.dispose(); this.d.wreck = null; for (const [k] of PARTS) if (this[k]) { try { this[k].dispose(); } catch (e) { console.warn('heat', e); } this[k] = null; } const K = this.kit; this.kit = null; if (K) K.dispose(); }
}
