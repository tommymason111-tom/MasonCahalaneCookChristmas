// THE DREAM: a secret. Sandy Bay, Free Roam only. Steal a car that isn't the family's (break its window, or yank its door
// till it gives) and it's still an ordinary morning. Drive off in it, and it isn't: action music, police cars, and guns
// lying about the park. Get shot down and the picture goes red: WHAT A WEIRD DREAM, and a button back to Nan's.
//
//   off     nothing's happened. steal.js is watching for hands on somebody else's car
//   stolen  you're sat in one. The rest of this (guns, police, music) is fetched now, not before, so nobody who never finds
//           it waits a moment for it
//   on      you've driven off in it. Everything's running, whether you're in the car or out of it
//           (steal_police.js: a police car that's stopped with nobody in it is yours for the having, too)
//           What there is to do about it's story.js's: fetch the family, get to the ramp, and off it onto the beach
//   over    shot down: the red picture and the button. Or you've done it: the card, with the score
//   free    the card put away: no police, and the beach is yours
//
// The parts each have  constructor(dream), async ready(), start(), update(dt), stop(), dispose()  and what's written at the
// top of each file. Nobody's hurt by it who's in the family: guns do nothing to them, or to Teddy, or to Nan's house.
import * as THREE from 'three';
import { step } from '../../pace.js';
import { extra } from '../../things.js';
const V = () => new THREE.Vector3();
export class Dream {
  // g: main.js's game (g.player, g.cast, g.room, g.scene, g.physics, g.teddy). o: { driving, camera, renderer, hud, app, touch, carols, loose, hint(t), hold(on), restart(), xr() }
  constructor(g, o) { this.g = g; this.o = o; this.phase = 'off'; this.t = 0; this.car = this.inn = null; this.owed = false; this.steal = this.guns = this.cops = this.show = this.nick = this.heavy = this.story = null; this.ease = 1; this.away = false; this.isReady = false; this.loading = null; this.dead = false; this.health = this.top = 1; this.stars = 0; this.downed = 0; this.hurtT = 99; this.heat = 0; this.lost = false; this.seenT = null; this.slow = 1; this._at = V(); this._v = V(); this._was = null; }
  static async open(g, o) { const d = new Dream(g, o), { Steal } = await import('./steal.js'); if (!d.dead) d.steal = new Steal(d); return d; }
  get on() { return this.phase === 'on'; }
  get player() { return this.g.player; }
  // where you are (in a car or on foot), and how fast you're going
  get at() { const c = this.o.driving && this.o.driving.now, h = this.g.player.head; return c ? this._at.set(c.x, (c.y || 0) + 0.9, c.z) : this._at.set(h.x, h.y - 0.35, h.z); }
  get vel() { return this._v; }

  // steal.js: you're sat in a stolen car
  stolen(car) { if (this.phase === 'free' && car !== this.car) { this.car = car; this.wake(); } this.car = car; if (this.phase === 'off') this.phase = 'stolen'; this.load(); }
  load() { return this.loading || (this.loading = (async () => { const [a, b, c, e, f, h] = await Promise.all([import('./guns.js'), import('./cops.js'), import('./show.js'), import('./steal_police.js'), import('./story.js'), import('./heat.js')]); if (this.dead) return;
    this.guns = new a.Guns(this); this.cops = new b.Cops(this); this.show = new c.Show(this); this.show.music.load(); extra('police').catch(() => {}); await this.guns.ready(); if (this.dead) return; await Promise.all([this.cops.ready(), this.show.ready()]); if (this.dead) return;      // (the guns first, with all the time that's going: it's the one in the glove box that's waited for. The band's on a helper thread, and the police car's on its way meanwhile)
    for (const _ of e.making(this.cops.kit)) { await step(); if (this.dead) return; } this.nick = new e.Nick(this); this.story = new f.Story(this); this.heavy = new h.Heat(this); this.isReady = true; })().catch(e => { console.warn('dream', e); for (const k of ['guns', 'cops', 'show']) { const p = this[k]; this[k] = null; if (p) try { p.dispose(); } catch (x) {} } this.loading = null; })); }      // (it didn't all get here: steal.js asks again in a few seconds)
  // you've got out of one you took: what was in its glove box is yours, had out or not (guns.js yours()), as soon as they're ready. (There's still one in there if you hadn't: steal.js stock())
  out(c) { if (this.phase !== 'on' && this.phase !== 'stolen') return; this.owed = true; this.load(); c.lidTo = 0; c.stuck = null; }
  // you've driven off
  start() { if (this.phase === 'on' || !this.isReady) return; this.phase = 'on'; this.t = 0; this.health = this.top = 1; this.hurtT = 99; this.stars = 1; this.downed = 0; this.heat = 0; this.lost = false; this.seenT = null; this.slow = 1; for (const p of [this.show, this.guns, this.cops, this.story, this.heavy]) p.start(); }
  // you've been shot (n: how much of you, 0 to 1; from: where from). It comes back if you're left alone
  hurt(n, from = null) { if (!this.on || !(n *= this.ease)) return; this.spotted(); this.health = Math.max(0, this.health - n); this.top = Math.max(0, this.top - n * 0.5); this.hurtT = 0; this.show.hurt(n, from); if (this.health <= 0) this.end(); }
  end() { if (this.phase !== 'on') return; this.phase = 'over'; this.show.over(() => this.back(), this.story.tally()); }
  // you've done it (story.js): the card without the red, and it can be put away
  win() { if (this.phase !== 'on') return; this.phase = 'over'; this.show.won(() => this.back(), this.story.tally()); }
  free() { if (this.phase !== 'over') return; this.phase = 'free'; for (const c of this.steal.cars) c.loot = false; this.show.stop(); this.heavy.stop(); this.cops.stop(); this.guns.stop(); this.story.stay(); }
  // you've stayed on the beach, and now you've left it: as if none of it ever was, but for whatever you're sat in. (In another stolen one by now? Then off it goes again)
  wake() { const N = this.nick, me = this.o.driving.now; if (this.phase !== 'free' || (me && N.all.includes(me))) return; for (const p of N.all) if (p.seen) N.away(p); this.story.stop(); this.phase = me && me.stolen && me !== this.car ? 'stolen' : 'off'; }
  // GO BACK TO NAN'S: all of it put away, and the game begun again at her door
  back() { this.stop(); this.o.restart(); }
  // one of the police is down: hotter, by a third of a star
  gotOne(who) { if (!this.on) return; this.downed++; if (this.story) this.story.got(); this.heat = Math.min(15, this.heat + 1); this.spotted(); this.show.gotOne(who); }
  // cops.js: one of them can see you, or is right behind you (as often as you like). Nobody for ten seconds and you've lost them (lost): the stars come off again, one every eight
  spotted() { if (!this.on) return; this.seenT = 0; this.lost = false; }
  chase(dt) { if (this.seenT != null) this.seenT += dt; const was = this.stars; if (!this.lost && this.seenT > 10) { this.lost = true; this.cool = 0; }
    if (this.lost) { if ((this.cool += dt) > 8) { this.cool = 0; this.heat = Math.max(0, (this.stars - 2) * 3); } } else if (this.seenT != null && this.heat < 6) this.heat = Math.min(6, this.heat + dt / 22);      // (just staying ahead of them warms it up as well, as far as three stars)
    this.stars = Math.min(5, 1 + Math.floor(this.heat / 3 + 1e-6)); return this.stars - was; }

  update(dt) { if (this.dead) return; const D = this.o.driving, now = D && D.now; this.t += dt; if (this.steal) this.steal.update(dt); const inn = now && now.stolen ? now : null; if (inn !== this.inn) { const c = this.inn; this.inn = inn; if (c && !now) this.out(c); }
    if (this.owed && (this.isReady || (this.phase !== 'on' && this.phase !== 'stolen'))) { this.owed = false; if (this.phase === 'on' || this.phase === 'stolen') this.guns.yours(); }
    if (this.phase === 'stolen' && now && now.stolen && Math.abs(now.v) > 1.2 && (!window.XM || XM.allIn)) this.start();      // (not ready yet, or the family are still arriving, and it's them you're to fetch: it begins as soon as they are)
    if (!this.show) return; const a = this.at; if (this._was && dt > 0) this._v.subVectors(a, this._was).divideScalar(dt); (this._was || (this._was = V())).copy(a);
    if (this.phase === 'on') { this.hurtT += dt; if (this.lost) this.top = Math.min(1, this.top + dt * 0.02); if (this.hurtT > 5) this.health = Math.max(this.health, Math.min(this.top, this.health + dt * 0.08));      // (top: half of every knock stays with you till you've lost them, so it's never a drive about for ever)
      this.chase(dt); }
    if (this.phase === 'stolen' && this.isReady && !this.guns.holding) this.guns.hits.true.tick(a);      // (what the first shot wants, got ready a bit each picture before there's a gun in your hand)
    if (this.phase === 'on' || this.phase === 'over') { this.guns.update(dt); this.cops.update(dt); this.heavy.update(dt); this.nick.update(dt); this.story.update(dt); this.show.update(dt / this.slow); }
    else if (this.phase === 'free') { this.nick.update(dt); this.story.update(dt); }
    else if (this.phase === 'stolen' && (this.guns.have.length || this.guns.wheel && this.guns.wheel.out)) this.guns.update(dt); }      // (the glove box's pistol, in your hand before you've driven off. And the ending's in slow motion, main.js goes by `slow` too: but the show runs at the ordinary speed)

  // ---- main.js asks these first: true means it was ours
  tap(ray) { return !!((this.guns && this.guns.tap(ray)) || (this.steal && this.steal.tap(ray))); }      // (a tap or a click, on foot or in a car)
  button(k) { return !!((this.guns && this.guns.button(k)) || (this.steal && this.steal.button(k))); }      // (k: 'grab', 'eat', 'sit')
  press(h, k) { return !!((this.guns && this.guns.press(h, k)) || (this.steal && this.steal.press(h, k))); }      // (a headset hand's trigger ('sel') or grip ('sq') just pressed: is it for one of ours? Its going up again: watch h.sel and h.sq)
  busy(h) { return !!((this.guns && this.guns.busy(h)) || (this.steal && this.steal.busy(h))); }      // (has that hand got one of ours in it? Then its trigger isn't the horn)

  // paused (main.js): there'll be no pictures of ours till it isn't, so nothing's left hanging in the air
  hush() { if (this.guns) this.guns.hush(); }

  // everything put away (starting again, or leaving the house)
  stop() { const N = this.o.driving && this.o.driving.nav; if (N && N.hunt) N.hunt(false); for (const p of [this.story, this.nick, this.heavy, this.cops, this.guns, this.show, this.steal]) if (p) try { p.stop(); } catch (e) { console.warn('dream', e); } this.phase = 'off'; this.car = this.inn = null; this.owed = false; this._was = null; this.slow = 1; this.lost = false; this.health = 1; this.stars = 0; }
  dispose() { this.stop(); this.dead = true; for (const p of [this.story, this.nick, this.heavy, this.cops, this.guns, this.show, this.steal]) if (p) try { p.dispose(); } catch (e) { console.warn('dream', e); } this.story = this.nick = this.heavy = this.cops = this.guns = this.show = this.steal = null; }
}
