// LITTLE THINGS TO FIND, dotted about both houses and the park. Nobody's told about them (no menus, no update notes): each says what it is on a
// pop-up as it happens. This is what they share; each one's its own file beside this, and says at the top what it does and where it is.
// They're only fetched once you're in the house and playing (main.js), so they cost nothing getting in.
//
//   a surprise is a class:  constructor(E)   E is this: E.g the game (main.js's `game`: player, cast, items, room, life, scene...), E.o { driving, camera, renderer, hud, app, touch, loose, carols }
//     async load()          its models and pictures, if it's any (made ahead with E.ready(mesh), so nothing hitches when it's first seen)
//     update(dt)            every picture. Keep it next to nothing till something's going on
//     ate(def, item)        something's been eaten or drunk (its FOODS entry)     press(hand, key) the use button: true if it was yours
//     tap(ray)              a screen: somebody's tapped or clicked: true if it was yours     word, sit()   what the SIT button's to say while it's yours (null: it isn't), and it's been pressed
//     off()                 stop, and put everything back exactly as it was (its time's up, a new game, the secret mode starting, leaving the headset)
//     dispose()             the house is closing
//
//   E.run(it, secs, { icon, title, line, over, fade, kind })   it's started: the pop-up comes up, and in `secs` it's over by itself. For its last `fade` seconds (5) it.fading(k) hears k go
//                         from 1 to 0, and E.tells it's wearing off if you gave it `over` to say. Again while it's going: more time. kind: only one of a kind at once ('size', 'place', 'speed')
//   E.left(it)            seconds to go (0: it isn't on)        E.stop(it)  that's it now
//   E.tell(icon, title, line, secs)   a pop-up by itself        E.calm      true: leave everybody alone (the secret mode's on, a card's up, somebody's in a car)
//   E.near(x, z, r)       are you within r of there?
import * as THREE from 'three';
const WHICH = ['sugar', 'mincepie', 'party', 'globe', 'wardrobe', 'telly', 'cheats', 'scanner', 'wrap', 'shiny', 'suitcase', 'selfie', 'dig', 'statues', 'scooter', 'plug', 'stars'];

export class Extras {
  static async open(g, o) { const E = new Extras(g, o); await E.load(); return E; }
  constructor(g, o) { this.g = g; this.o = o; this.all = []; this.by = {}; this.on = new Map(); this.dead = false; }
  async load() {
    for (const n of WHICH) { if (this.dead) return; try { const m = await import(`./${n}.js`); if (this.dead) return; if (!m.default) continue; const it = new m.default(this); it.id = n; if (it.load) await it.load(); if (this.dead) { it.dispose && it.dispose(); return; } this.all.push(it); this.by[n] = it; } catch (e) { console.warn('extras ' + n, e); }
      await new Promise(r => setTimeout(r, 60)); }      // (one at a time, with room for a few pictures between)
  }
  get calm() { const d = this.g.dream, D = this.o.driving; return !!((d && d.phase !== 'off') || (D && D.driving)); }
  near(x, z, r) { const h = this.g.player.head; return Math.hypot(h.x - x, h.z - z) < r; }
  // a pop-up: the same words on a screen and in the headset
  tell(icon, title, line = '', secs = 4) { this.o.hud.toast(`${icon} ${title}${line ? ' ' + line : ''}`, secs); }
  run(it, secs, say = {}) {
    const was = this.on.get(it); if (was) { was.t = Math.max(was.t, secs); was.told = false; if (it.fading) it.fading(1); } else { if (say.kind) for (const [o, s] of this.on) if (s.kind === say.kind) this.stop(o); this.on.set(it, { t: secs, fade: say.fade || 5, kind: say.kind, over: say.over, told: false }); }
    if (say.title) this.tell(say.icon || '✨', say.title, say.line, say.secs); }
  left(it) { const s = this.on.get(it); return s ? s.t : 0; }
  stop(it) { if (!this.on.delete(it)) return; try { it.off && it.off(); } catch (e) { console.warn('extras ' + it.id, e); } }
  update(dt) {
    for (const [it, s] of this.on) { s.t -= dt; if (s.t <= 0) { this.stop(it); continue; } if (s.t < s.fade) { if (!s.told) { s.told = true; if (s.over) this.tell('⏳', s.over, '', 2.5); } if (it.fading) it.fading(s.t / s.fade); } }
    for (const it of this.all) if (it.update) try { it.update(dt); } catch (e) { if (!it.bad) { it.bad = true; console.warn('extras ' + it.id, e); } } }
  ate(def, item) { for (const it of this.all) if (it.ate) it.ate(def, item); }
  press(h, k) { for (const it of this.all) if (it.press && it.press(h, k)) return true; return false; }
  tap(ray) { for (const it of this.all) if (it.tap && it.tap(ray)) return true; return false; }
  get word() { for (const it of this.all) if (it.word) return it.word; return null; }
  sit() { for (const it of this.all) if (it.word && it.sit && it.sit()) return true; return false; }
  // a new game, the secret mode, out of the headset: everything back as it was
  clear() { for (const it of [...this.on.keys()]) this.stop(it); for (const it of this.all) if (it.reset) try { it.reset(); } catch (e) { console.warn('extras ' + it.id, e); } }
  async ready(o) { const R = this.o.renderer; if (R.compileAsync) await R.compileAsync(o, this.o.camera, this.g.scene).catch(() => {}); o.traverse(m => { for (const x of [].concat(m.material || [])) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) if (x[k] && x[k].image) R.initTexture(x[k]); }); }
  dispose() { this.clear(); this.dead = true; for (const it of this.all) try { it.off && it.off(); it.dispose && it.dispose(); } catch (e) { console.warn('extras ' + it.id, e); } this.all = []; this.by = {}; }
}
