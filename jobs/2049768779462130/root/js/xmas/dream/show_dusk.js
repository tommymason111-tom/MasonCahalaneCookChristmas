// THE LIGHT GOES FUNNY: as the dream starts the sun flickers, and comes back low and orange, with a violet sky. Nothing's added and nothing's built again: it's only the colours the
// sun, the sky and the clouds already have, moved along a bit, and put back to exactly what they were. (levels/outsun.js: the sky's own light; levels/sandybay.js: the dome; lightout.js: the street and Nan's own garden)
import * as THREE from 'three';
const C = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace), ease = (k) => k * k * (3 - 2 * k), SECS = 5;
// what each is multiplied by at the end of it
const SUN = C(1.0, 0.66, 0.40), SKYLIGHT = C(1.05, 0.72, 0.86), CLOUD = C(1.0, 0.62, 0.50), GLOW = C(1.0, 0.7, 0.42), STREET = C(1.0, 0.68, 0.56), DOME = { uZen: C(3.2, 0.72, 0.62), uMid: C(9.0, 0.85, 0.52), uHor: C(2.2, 0.72, 0.30), uLow: C(2.0, 0.62, 0.30) };
export class Dusk {
  constructor(room) { this.room = room; this.L = null; this.t = 0; }
  // [the colour it is, what it was, what it's heading for]
  start() { this.stop(); const R = this.room, L = this.L = [], add = (c, by) => c && c.isColor && L.push([c, c.clone(), c.clone().multiply(by)]), K = R.skyRefs || {}; this.t = 0; if (!R.sun) return; add(R.sun.color, SUN); let sk = null; for (let p = R.sun.parent; p && !sk; p = p.parent) sk = p.getObjectByName('the sky, out of doors'); if (sk) { add(sk.color, SKYLIGHT); add(sk.groundColor, SKYLIGHT); }
    const U = K.sky && K.sky.material.uniforms; if (U) for (const k in DOME) if (U[k]) add(U[k].value, DOME[k]); if (K.clouds) add(K.clouds.material.color, CLOUD); if (K.light) add(K.light, STREET); if (K.sunSprite) add(K.sunSprite.material.color, GLOW); }
  // (two soft dips, half a second apart: never a strobe)
  update(dt) { if (!this.L || this.t >= SECS) return; const t = this.t = Math.min(SECS, this.t + dt), k = ease(Math.min(1, t / SECS)), dip = (a, w, m) => 1 - m * Math.max(0, 1 - Math.abs(t - a) / w), f = dip(0.25, 0.2, 0.45) * dip(0.85, 0.25, 0.6); for (const [c, a, b] of this.L) c.lerpColors(a, b, k).multiplyScalar(f); }
  stop() { if (this.L) for (const [c, a] of this.L) c.copy(a); this.L = null; }
}
