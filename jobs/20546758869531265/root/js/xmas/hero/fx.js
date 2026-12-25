// WHAT THE HEROES' POWERS LOOK LIKE, shared by all four (hero.js H.fx): rings of air, dust, sparks, puffs of snow, soft glows. Each kind's one drawing, made before the suit's on, with room for so many at once: the oldest gives way.
import * as THREE from 'three';
export class Fx {
  constructor(H) { this.H = H; }
  async load() {}
  ring(pos, dir, size = 1, hue = '#ffffff') {}
  dust(pos, n = 12, size = 1) {}
  sparks(pos, dir, n = 12, hue = '#ffd36b') {}
  snow(pos, n = 30, size = 1) {}
  glow(pos, size = 1, hue = '#ffe6a8', secs = 0.6) {}
  gust(pos, dir) {}
  update(dt) {}
  clear() {}
  dispose() {}
}
