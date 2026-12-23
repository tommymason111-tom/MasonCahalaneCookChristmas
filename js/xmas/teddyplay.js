// PLAYING WITH TEDDY (first stage: stroking him in the headset)
export class Play {
  constructor(td) { this.td = td; this.pose = null; this.look = null; this.lids = this.lean = this.leanY = 0; this.mouthful = this.busy = this.holding = false; }
  update() {}
  where() {}
  hands(hands) { const td = this.td; for (const h of hands) { if (!h.tracked || h.speed < 0.06 || h.held || h.heldPart || h.extra) continue; if (td.body.at('chest', 0, 0.30, 0.05, V).distanceTo(h.pos) < 0.2 || td.headPos(V).distanceTo(h.pos) < 0.16) { if (td.pet('hand')) h.pulse && h.pulse(0.3, 50); return; } } }
}
import * as THREE from 'three';
const V = new THREE.Vector3();
