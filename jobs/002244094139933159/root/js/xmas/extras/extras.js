// LITTLE THINGS TO FIND, dotted about both houses and the park. Nobody's told about them (no menus, no update notes): each says what it is on a
// pop-up as it happens. This is what they share; each one's its own file beside this, and says at the top what it does and where it is.
// They're only fetched once you're in the house and playing (main.js), so they cost nothing getting in.
//
//   a surprise is a class:  constructor(E)   E is this: E.g the game (main.js's `game`: player, cast, items, room, life, scene...), E.o { driving, camera, renderer, hud, app, touch, loose, carols }
//     async load()          its models and pictures, if it's any (made ahead with E.ready(mesh), so nothing hitches when it's first seen)
//     update(dt)            every picture. Keep it next to nothing till something's going on
//     ate(def, item)        something's been eaten or drunk (its FOODS entry)     press(hand, key) in the headset, the trigger ('sel') or the grip ('sq') going down: true if it was yours, and nothing else hears of it
//     tap(ray)              a screen: somebody's tapped or clicked: true if it was yours     word, sit()   what the SIT button's to say while it's yours (null: it isn't), and it's been pressed
//     off()                 stop, and put everything back exactly as it was (its time's up, a new game, the secret mode starting, leaving the headset)
//     dispose()             the house is closing
//
//   E.run(it, secs, { icon, title, line, over, fade, kind })   it's started: the pop-up comes up, and in `secs` it's over by itself. For its last `fade` seconds (5) it.fading(k) hears k go
//                         from 1 to 0, and E.tells it's wearing off if you gave it `over` to say. Again while it's going: more time. kind: only one of a kind at once ('size', 'place', 'speed')
//   E.left(it)            seconds to go (0: it isn't on)        E.stop(it)  that's it now
//   E.tell(icon, title, line, secs)   a pop-up by itself        E.calm      true: leave everybody alone (the secret mode's on, a card's up, somebody's in a car)
//                         (icon: an emoji, or your own picture: an image, a canvas, or a drawing (g, S) => {} in a square S across. The pop-up: popup.js. A ring round the picture runs down
//                         for as long as the thing's on; over 600 seconds, none)
//   E.found(id)           it's been found: into the book of surprises (../book.js). run() does it for you, if it's one of the book's and there's a title
//   E.near(x, z, r)       are you within r of there?
//   E.away                going somewhere else altogether, and home again: away.js (Away.of(E))
//   E.pace                how fast everything goes (1; a sugar rush: 1.6. The clocks here don't change with it)
//   Getting in a car stops whatever's going on (off), unless it was started with drive: true; the secret mode stops everything (off, then reset). Both just before they happen.
//   sfx: the sound it comes up with. card()  a menu's come up in the headset (Y): for the one that's changed your size
import * as THREE from 'three';
import { Popup } from './popup.js';
import { picture } from '../../pace.js'; import { shaders } from '../../early.js'; import { inStrips, picInStrips } from '../../sharper.js';
import { found as inBook } from '../book.js';
const WHICH = ['sugar', 'mincepie', 'party', 'globe', 'wardrobe', 'telly', 'cheats', 'scanner', 'wrap', 'shiny', 'suitcase', 'phone', 'scooter', 'plug', 'headset', 'stars', 'clubhouse', 'decor', 'glue', 'comics'];

export class Extras {
  static async open(g, o) { const E = new Extras(g, o); await E.load(); return E; }
  constructor(g, o) { this.g = g; this.o = o; this.all = []; this.by = {}; this.on = new Map(); this.dead = false; this.pace = 1; this.pop = new Popup(this); g.player.mine = this.mine = (h, k) => this.press(h, k); }
  async load() {
    if (this.o.app && this.o.app.ui) try { await this.ready(this.pop.make()); } catch (e) { console.warn('extras pop-up', e); }      // (the headset's card: made and sent to the chip now, not the moment it's wanted)
    for (const n of WHICH) { if (this.dead) return; try { const m = await import(`./${n}.js`); if (this.dead) return; if (!m.default) continue; const it = new m.default(this); it.id = n; if (it.load) await it.load(); if (this.dead) { it.dispose && it.dispose(); return; } this.all.push(it); this.by[n] = it; } catch (e) { console.warn('extras ' + n, e); }
      await new Promise(r => setTimeout(r, 60)); }      // (one at a time, with room for a few pictures between)
  }
  get calm() { const d = this.g.dream, D = this.o.driving; return !!((d && d.phase !== 'off') || (D && D.driving)); }
  near(x, z, r) { const h = this.g.player.head; return Math.hypot(h.x - x, h.z - z) < r; }
  // a pop-up: the same words on a screen and in the headset
  tell(icon, title, line = '', secs = 4) { this.pop.tell(icon, title, line, secs); }
  run(it, secs, say = {}) {
    const was = this.on.get(it); if (was) { was.t = Math.max(was.t, secs); was.all = was.t; was.told = false; if (it.fading) it.fading(1); } else { if (say.kind) for (const [o, s] of this.on) if (s.kind === say.kind) this.stop(o); this.on.set(it, { t: secs, all: secs, fade: say.fade || 5, kind: say.kind, over: say.over, icon: say.icon, drive: !!say.drive, told: false }); }
    if (say.title) { this.pop.tell(say.icon || '✨', say.title, say.line, say.secs, it, say.sfx); if (it.id) this.found(it.id); } }
  // (the first time each is found. It's said once there's nothing else being said, and you're back home and out of the car: never over the top of the thing itself)
  found(id) { let f = null; try { f = inBook(id, this.g.me, this.g.room.placeId); } catch (e) { console.warn('extras book', e); } if (f && f.fresh) { this.news = { id, ...f }; this.quiet = 0; } return !!(f && f.fresh); }
  tellBook(dt) { const f = this.news, A = this.away; if (this.pop.now || this.pop.next.length || this.calm || (A && (A.on || A.busy)) || (f.id === 'stars' && this.on.has(this.by.stars)) || (f.id === 'selfie' && this.by.phone && this.by.phone.up)) { this.quiet = 0; return; } if ((this.quiet += dt) < 0.9) return; this.news = null;
    this.pop.tell('📖', f.id === 'stars' ? 'In the book' : 'In the book!', f.id === 'stars' ? 'Max and Archie have a page of their own in the menu' : f.extra ? "A secret page! Hardly anybody finds that one" : f.n >= f.all ? `That's all ${f.all} surprises. You've found the lot!` : f.n === 1 ? `That's your first surprise, of ${f.all}. The book's in the menu` : `That's ${f.n} of ${f.all} surprises. The book's in the menu`, 4); }
  left(it) { const s = this.on.get(it); return s ? s.t : 0; }
  stop(it) { if (!this.on.delete(it)) return; this.pop.drop(it); try { it.off && it.off(); } catch (e) { console.warn('extras ' + it.id, e); } }
  update(dt) {
    if (this.away) this.away.update(dt);
    this.guard();
    for (const [it, s] of this.on) { s.t -= dt; if (s.t <= 0) { this.stop(it); continue; } if (s.t < s.fade) { if (!s.told) { s.told = true; if (s.over) this.pop.tell(s.icon || '⏳', s.over, '', 2.5, it); } if (it.fading) it.fading(s.t / s.fade); } }
    for (const it of this.all) if (it.update) try { it.update(dt); } catch (e) { if (!it.bad) { it.bad = true; console.warn('extras ' + it.id, e); } }
    if (this.news) this.tellBook(dt); this.pop.update(this.on); }
  // (each asked on its own: one that goes wrong never stops the next, or your hands from picking things up)
  ask(it, what, a, b) { if (typeof it[what] !== 'function') return false; try { return it[what](a, b); } catch (e) { if (!it.bad) { it.bad = true; console.warn('extras ' + it.id + ' ' + what, e); } return false; } }
  ate(def, item) { for (const it of this.all) this.ask(it, 'ate', def, item); }
  card() { for (const it of this.all) if (it.card) try { it.card(); } catch (e) { console.warn('extras ' + it.id, e); } }
  // (the secret mode's about to start, or you're getting in a car: put back FIRST, so neither ever starts with you tiny, or on a beach)
  guard() {
    const d = this.g.dream, D = this.o.driving, E = this; if (d && this.dreams !== d) { this.dreams = d; const go = d.start; d.start = function (...a) { if (!E.dead && this.phase !== 'on' && this.isReady) { E.clear(); E.found('dream'); } return go.apply(this, a); }; }
    if (D && this.drives !== D) { this.drives = D; const go = D.getIn; D.getIn = function (...a) { if (!E.dead) for (const [it, s] of [...E.on]) if (!s.drive) E.stop(it); return go.apply(this, a); }; } }
  get small() { return this.g.player.scale < 0.5; }      // (the size of a toy, mincepie.js: you can't work any of the others from down there)
  press(h, k) { if (this.small) return false; for (const it of this.all) if (this.ask(it, 'press', h, k)) return true; return false; }
  tap(ray) { if (this.small) return false; for (const it of this.all) if (this.ask(it, 'tap', ray)) return true; return false; }
  get word() { if (this.small) return null; for (const it of this.all) if (typeof it.word === 'string' && it.word) return it.word; return null; }
  sit() { if (this.small) return false; for (const it of this.all) if (typeof it.word === 'string' && it.word && this.ask(it, 'sit')) return true; return false; }
  // a new game, the secret mode, out of the headset: everything back as it was
  clear() { if (this.away) this.away.home({ now: true }); this.pop.clear(); for (const it of [...this.on.keys()]) this.stop(it); for (const it of this.all) if (it.reset) try { it.reset(); } catch (e) { console.warn('extras ' + it.id, e); } }
  // (its shaders are made one to a picture of the game, and its pictures go to the graphics chip the same way: the wood has nine, and all at once they held up whichever picture of the street you were in the middle of)
  async ready(o) { const R = this.o.renderer, S = new Set(); await shaders(o, () => !this.dead); if (this.dead) return; o.traverse(m => { for (const x of [].concat(m.material || [])) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) if (x[k] && x[k].image) S.add(x[k]); }); for (const t of S) { if (R.properties.get(t).__webglTexture && R.properties.get(t).__version === t.version) continue; if (!await inStrips(R, t, picture, 0.5, 2e5) && !await picInStrips(R, t, picture, () => 1, 5e5)) R.initTexture(t); await picture(); if (this.dead) return; } }      // (the sheet of words for the suitcase and the beach is 2 MB, and it went all at once: half a megabyte a picture)
  dispose() { this.clear(); if (this.away) this.away.dispose(); this.away = null; if (this.g.player.mine === this.mine) this.g.player.mine = null; this.pop.dispose(); this.dead = true; for (const it of this.all) try { it.off && it.off(); it.dispose && it.dispose(); } catch (e) { console.warn('extras ' + it.id, e); } this.all = []; this.by = {}; }
}
