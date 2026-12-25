// Cheap, good-looking light: soft halos round every bulb (always facing you) and warm pools of light on floors and table tops.
// A house's own are all in the one draw with everything else that hangs in the air (air.js; levels/kit.js puts them there); this
// is the list of them, and the little batches that go about with something you can pick up.
import { Air } from '../air.js'; import * as THREE from 'three';

export class GlowBatch {
  // flat: lies on surfaces (light pools); otherwise faces the camera (halos)
  constructor(flat = false, intensity = 1, pow = 2.2) {
    this.flat = flat; this.list = []; this.intensity = intensity; this.pow = pow;
  }
  add(x, y, z, size, color) { const c = new THREE.Color(color); this.list.push([x, y, z, size, c.r, c.g, c.b]); }
  build(scene) {
    if (!this.list.length) return null;
    return this.mesh = new Air(this.flat ? [] : this.list, this.flat ? this.list : [], { flat: this.flat, intensity: this.intensity }).build(scene);
  }
}
