// THE POLICE: made-up people on foot and in cars, chasing you, shooting at you, falling over like the family do
export class Cops {
  constructor(d) { this.d = d; }
  async ready() {}
  start() {}
  update(dt) {}
  // the nearest of them (or their cars) along a ray: { d, point, normal, who, part } or null. who.hit({ point, dir, power, kind }) then does it
  rayHit(ray, max = 200) { return null; }
  // an explosion (kind 'blast') or a ray gun's ripple (kind 'bounce'): everybody within r metres, thrown harder the nearer they are
  blast(point, r, power, kind = 'blast') {}
  stop() {}
  dispose() {}
}
