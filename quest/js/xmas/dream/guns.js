// THE GUNS: pistol, shotgun, AK-47, RPG, minigun, ray gun. What they look like, holding them, firing them, what they hit
export class Guns {
  constructor(d) { this.d = d; }
  async ready() {}
  start() {}
  update(dt) {}
  tap(ray) { return false; }
  button(k) { return false; }
  press(h, k) { return false; }
  busy(h) { return false; }
  give(id, h = null) {}      // (steal.js: the pistol out of the glove box, into that hand)
  model(id) { return null; }      // (a copy of a gun to look at, or for somebody to hold: { root, grip, muzzle, fire() })
  shot(from, to, kind = 'pistol', loud = 1) {}      // (cops.js: a shot of theirs to see and hear: the flash, the streak, the bang, the puff where it lands)
  stop() {}
  dispose() {}
}
