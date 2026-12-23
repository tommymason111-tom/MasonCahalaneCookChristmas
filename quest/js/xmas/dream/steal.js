// STEALING A CAR: any of the park's parked cars (room.park.cars), never Nan's, Karen's or Jimmy's
export class Steal {
  constructor(d) { this.d = d; }
  update(dt) {}
  tap(ray) { return false; }
  button(k) { return false; }
  press(h, k) { return false; }
  busy(h) { return false; }
  stop() {}
  dispose() {}
}
