// THE SHOW: the action music, the stars, how hurt you are, the words, the red picture and WHAT A WEIRD DREAM
//
//   show_music.js  the chase (show_tune.js: the tune itself)      show_dusk.js  the light goes funny
//   show_page.js   what's on the screen of a phone or computer: the stars, the red, FIRE and its friends, the last card
//   show_xr.js     the same in a headset: the stars low in view and on your wrist, the red all round you, the last card
//
// This file says when; those two say how it looks. Both are told the same few things (S, below), and only the one you're using draws.
// It runs at the ordinary speed even when the dream's in slow motion, and not at all while the game's paused.
import * as THREE from 'three';
import { fxBus } from '../../audio.js';
import { showHit } from '../hitwords.js';
import { Chase } from './show_music.js';
import { Page } from './show_page.js';
import { Worn } from './show_xr.js';
import { Dusk } from './show_dusk.js';

const clamp = THREE.MathUtils.clamp, DOWN = ['TIMBER!', 'NIGHTY NIGHT!', 'DOWN YOU GO!', 'WALLOP!', 'HAVE A SIT DOWN!', 'MIND THE STEP!', 'KERPLONK!', 'SLEEP TIGHT!'], FALL = 1.9;      // (FALL: how long the end takes, in seconds, before the card's up)
const told = new Set();      // (how-to words are said once, however many times you dream it)

export class Show {
  constructor(d) {
    this.d = d; const o = d.o; this.music = new Chase(o.carols, () => !!(o.app.world && o.app.world.isPaused())); this.page = new Page(this); this.worn = new Worn(this); this.dusk = new Dusk(d.g.room);
    this.S = { stars: 0, lost: false, health: 1, red: 0, side: 0, from: new THREE.Vector3(0, 0, -1), pop: 0, on: false }; this.t = 0; this.stars = 0; this.beat = 0; this.beatT = 0; this.wordT = 0; this.endT = 0; this.backTo = null; this.last = '';
  }
  get xr() { return this.d.o.xr(); }
  async ready() { this.page.make(); await this.worn.ready(); await this.music.ready(2.5); }

  start() { this.t = 0; this.stars = 1; this.beat = this.beatT = 0; this.wordT = 2.2; this.endT = 0; this.lost = false; this.backTo = null; Object.assign(this.S, { stars: 1, lost: false, health: 1, red: 0, side: 0, pop: 1, on: true }); this.music.start(); this.dusk.start(); this.page.start(); this.worn.start(); }

  // you've been shot: a red flash on the side it came from, a thud, and it's felt in your hands
  hurt(n, from) { const S = this.S, d = this.d; if (from) { S.from.copy(from).sub(d.g.player.head); S.from.y = clamp(S.from.y, -1.5, 3); if (S.from.lengthSq() < 0.01) S.from.set(0, 1, 0); S.from.normalize(); } else S.from.set(0, 1, 0);
    S.side = Math.min(1, Math.max(S.side, 0.35) + 0.25 + n * 2); this.thump(0.5 + Math.min(0.5, n * 3), 95); if (this.xr) this.worn.jolt(n); else { this.page.jolt(S.from); try { navigator.vibrate && navigator.vibrate(35); } catch (e) {} } }
  gotOne(who) { const p = who && (who.pos || (who.rag && who.rag.root)), W = this.d.g.words; if (!p || !W) return; let w; do w = DOWN[Math.floor(Math.random() * DOWN.length)]; while (w === this.last); this.last = w; showHit(W, { text: w, color: '#ffd27a', size: 0.24 }, new THREE.Vector3(p.x, (p.y || 0) + 1.5, p.z), 'dream'); }

  update(dt) {
    const d = this.d, S = this.S; this.t += dt; if (d.phase === 'over') { this.ending(dt); this.draw(dt); return; } if (d.phase !== 'on') return;
    // the stars
    if (d.stars !== this.stars) { const up = d.stars > this.stars; this.stars = S.stars = d.stars; S.pop = up ? 1 : 0.4; d.g.sfx(up ? 'stageup' : 'ting', null, up ? 0.35 : 0.25); } if (d.lost !== this.lost) { this.lost = S.lost = d.lost; S.pop = Math.max(S.pop, 0.5); if (d.lost && !(d.story && d.story.flying)) this.say('lost' + d.downed, "You've lost them! For now…", 3); } this.music.level(d.stars, d.lost);
    // how hurt you are: nothing till you've lost a good bit, then redder and redder, and your heart
    const h = S.health = d.health, bad = clamp((0.75 - h) / 0.75, 0, 1); S.side = Math.max(0, S.side - dt * (0.6 + S.side)); if (bad > 0.12) { if ((this.beatT -= dt) <= 0) { this.beatT = THREE.MathUtils.lerp(1.05, 0.58, bad); this.beat = 1; this.heart(0.25 + bad * 0.6); } } this.beat = Math.max(0, this.beat - dt * 2.6);
    const want = bad > 0 ? 0.05 + bad * 0.25 + this.beat * bad * 0.09 : 0; S.red += (want - S.red) * Math.min(1, dt * 9); if (S.red < 0.002) S.red = 0;
    this.dusk.update(dt); this.hints(dt); this.draw(dt);
  }
  draw(dt) { const S = this.S; S.pop = Math.max(0, S.pop - dt * 1.4); if (this.xr) { this.page.hide(); this.worn.update(dt, S); } else { this.worn.hide(); this.page.update(dt, S); } }

  // ---- the end: it all slows down and goes red, the music runs down like a record with the plug pulled out, and there's the card
  over(back, tally = null) { this.tally = tally; this.win = false; this.backTo = back; this.endT = 0; this.S.side = Math.max(this.S.side, 0.5); this.music.fall(FALL - 0.1); this.d.slow = 0.8; }
  // you got away with it: no red, no slowing down, just the card. It can be put away (its own button, or Y or B), and you're left on the beach
  won(back, tally) { this.tally = tally; this.win = true; this.up = false; this.backTo = back; this.S.red = this.S.side = 0; this.S.on = false; this.music.fall(FALL - 0.1); this.endT = 0; }
  close() { const W = this.d.o.app.world; if (W && W.isPaused()) W.setPaused(false); this.backTo = null; this.up = false; this.worn.shut(); this.d.free(); }
  winning(dt) { this.dusk.update(dt); if ((this.endT += dt) < FALL * 0.7) return; const W = this.d.o.app.world; if (this.up && W && !W.isPaused()) { this.close(); return; } this.card(); this.up = !!(W && W.isPaused()); }
  ending(dt) { if (this.win) return this.winning(dt); const S = this.S, t = this.endT += dt, k = clamp(t / FALL, 0, 1); this.d.slow = Math.max(0.1, 0.8 - t * 0.62); S.side = Math.max(0, S.side - dt * 0.9); S.red += (0.12 + 0.42 * k * k * (3 - 2 * k) - S.red) * Math.min(1, dt * 8);
    if ((this.beatT -= dt) <= 0 && t < FALL) { this.beatT = 0.7 + t * 0.35; this.heart(0.9 - t * 0.3); } this.dusk.update(dt); if (t >= FALL) this.card(); }
  // (it's asked for again at every picture that isn't paused: so whatever shuts it, the headset coming off or going on, it's back in the right form)
  card() { const W = this.d.o.app.world; if (!W || !this.backTo) return; if (this.xr && !this.worn.canShow()) return; this.music.stop(); this.S.red = this.win ? 0 : 0.5; this.S.side = 0; if (!W.isPaused()) W.setPaused(true); this.page.card(); if (this.xr) { this.worn.update(0, this.S); this.worn.show(); } else { this.worn.hide(); this.page.update(0, this.S); } }
  // GO BACK TO NAN'S
  wake() { const f = this.backTo; if (!f) return; this.backTo = null; this.worn.shut(); this.d.o.app.comfort.blink(f); }

  // ---- words, once each, a few seconds apart
  say(key, text, secs = 3.5) { if (told.has(key)) return false; told.add(key); this.d.o.hud.toast(text, secs); this.wordT = secs + 1.2; return true; }
  hints(dt) { if ((this.wordT -= dt) > 0 || this.d.away || this.d.story && this.d.story.flying) return; const d = this.d, G = d.guns || {}, xr = this.xr, touch = !xr && this.page.touch, car = d.o.driving && d.o.driving.driving, N = (G.NAMES && G.NAMES[G.near]) || 'gun', id = G.holding; this.wordT = 0.3;
    if (id) { if (this.say('fire', xr ? 'Right trigger fires. B opens the weapon wheel' : touch ? 'Hold FIRE to shoot, and drag it to aim' : 'Left click fires, right click aims. X puts it away', 4)) return; if (id === 'minigun' && this.say('mini', xr ? 'The minigun needs both hands: hold its handle with your left' : 'The minigun: it takes a second to spin up', 4)) return; if (/ray/.test(id) && this.say('ray', 'The ray gun sends them bouncing. Near enough is good enough', 4)) return; if (G.have && G.have.length > 1 && this.say('swap', xr ? 'Right stick, up or down: swap guns' : touch ? 'Tap SWAP for the next gun, hold it for the wheel' : 'Tap Q for the next gun, hold it for the wheel', 3.5)) return; }
    else if (G.near && this.say('near', xr ? `There's a ${N}! Point at it and squeeze to pick it up` : touch ? `There's a ${N}! Tap it to pick it up` : `There's a ${N}! Click it to pick it up`, 4)) return;
    if (d.health < 0.45 && this.say('hurt', "You're hurt. Get out of the way for a bit and you'll feel better", 4)) return;
    if (this.t > 24 && !d.lost && this.say('lose', "Ten seconds out of their sight and you've lost them", 4)) return;
    if (this.t > 42 && car && this.say('out', xr ? 'You can get out and run for it: A or X' : touch ? 'You can get out and run for it: GET OUT' : 'You can get out and run for it: C', 4)) return; }

  // ---- two sounds of its own: your heart, and being hit
  thump(v, f = 58, at = 0, len = 0.16) { const B = fxBus(); if (!B) return; const c = B.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.001, v), t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); const p = c.createOscillator(), q = c.createGain(); p.type = 'triangle'; p.frequency.value = f * 2.6; q.gain.value = 0.16; o.connect(g); p.connect(q).connect(g); g.connect(B.out); o.start(t); p.start(t); o.stop(t + len + 0.02); p.stop(t + len + 0.02); o.onended = () => g.disconnect(); }
  heart(v) { this.thump(v, 62); this.thump(v * 0.7, 54, 0.2, 0.2); }

  stop() { this.S.on = false; this.backTo = null; this.S.red = this.S.side = 0; this.music.stop(); this.dusk.stop(); this.page.stop(); this.worn.stop(); }
  dispose() { this.stop(); this.music.dispose(); this.page.dispose(); this.worn.dispose(); }
}
