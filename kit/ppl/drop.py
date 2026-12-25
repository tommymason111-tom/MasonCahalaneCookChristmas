import sys, os
root=sys.argv[1]; os.chdir(root)
def sub(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,t.count(a),a[:80]); t=t.replace(a,b)
    open(p,'w').write(t)
sub('js/levels/tewkes_open.js',[
("""// a turned knob, stood off the face at `at`""",
"""// an oven's door: hinged along its bottom edge, it drops down toward you till it's flat (`t`: 0 shut, 1 right down)
export class DropDoor extends SwingDoor {
  constructor(scene, o) { super(scene, o); this.drops = true; this.t = 0; this.target = 0; this.openT = 0; this.fall = o.fall ?? 1.54; this.fz = o.fz ?? 1;
    this.th = o.t ?? 0.03; this.q0 = this.group.quaternion.clone(); this.q1 = this.q0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), this.fz * this.fall)); }
  toggle() { this.target = this.target > 0.5 ? 0 : 1; this.openT = 0; return this; }
  open() { this.target = 1; } close() { this.target = 0; }
  get isOpen() { return this.t > 0.1; }
  turn() { this.group.quaternion.slerpQuaternions(this.q0, this.q1, this.t); }
  rayHit(ray) {
    this.group.updateMatrixWorld(true); _r.copy(ray).applyMatrix4(_m.copy(this.group.matrixWorld).invert());
    _b.min.set(0, 0, -this.th / 2 - 0.02); _b.max.set(this.w, this.h, this.th / 2 + 0.02);
    const p = _r.intersectBox(_b, _v); return p ? p.applyMatrix4(this.group.matrixWorld).distanceTo(ray.origin) : Infinity;
  }
  update(dt) {
    if (!this.drag) { const d = this.target - this.t; if (Math.abs(d) > 1e-4) { this.t += d * Math.min(1, dt * 5); this.turn(); } }
    if (this.isOpen && !this.drag) { if ((this.openT += dt) > AUTO) { this.close(); this.openT = 0; } } else this.openT = 0;
    cull(this.group, !!this.drag || this.t > 0.005 || this.target > 0.005);
  }
  // (pulled down by hand: as far as the hand's gone out from the hinge)
  follow(p) { _v.set(p.x, p.y, p.z).sub(this.group.position).applyQuaternion(_q.copy(this.q0).invert()); this.t = this.target = Math.max(0, Math.min(1, Math.atan2(_v.z * this.fz, _v.y) / this.fall)); this.turn(); }
}

// a turned knob, stood off the face at `at`"""),
("_b = new THREE.Box3();\nconst AUTO","_b = new THREE.Box3(), _q = new THREE.Quaternion();\nconst AUTO"),
("open = 1.7, build = null, handleAt = null }) {","open = 1.7, build = null, handleAt = null, drop = 0 }) {"),
("const door = new CabDoor(scene, { name, hinge, w, h, t, closed, open: closed + s * open,","const door = new (drop ? DropDoor : CabDoor)(scene, { name, hinge, w, h, t, closed, fz, fall: drop, open: closed + s * open,"),
("//   SlideDrawer         a drawer:","//                       (drop: how far it drops down, in radians, hinged along its bottom edge instead: an oven's door)\n//   SlideDrawer         a drawer:"),
])
sub('js/levels/tewkes_rooms.js',[
("w: ow, h: oh, t: 0.03, open: 1.6, handleAt","w: ow, h: oh, t: 0.03, drop: 1.54, handleAt"),
])
t=open('js/levels/tewkes_rooms.js').read(); a="The oven and the microwave are hinged on the left"
print('comment',t.count(a)); t=t.replace(a,"The oven's door drops down, the microwave's is hinged on the left"); open('js/levels/tewkes_rooms.js','w').write(t)
sub('js/xmas/reach.js',[("else if (d.q1) { const a = Math.abs(d.q1.y) > 0.01 ? 'y' : 'xz';","else if (d.q1) { const a = !d.drops && Math.abs(d.q1.y) > 0.01 ? 'y' : 'xz';")])
