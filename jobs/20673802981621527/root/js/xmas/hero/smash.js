// SUPER STRENGTH (hero.js H.smash). SMASH's file: this is only its shape, so the others can call it
export default class Smash {
  constructor(H) { this.H = H; }
  async load() {}
  on() {}
  off() {}
  update(dt) {}
  punch(pos, dir, power = 1) { return false; }
  lift(hand) { return false; }
  drop(hand) {}
  throw(hand, v) {}
  stomp(power = 1) {}
  dispose() {}
}
