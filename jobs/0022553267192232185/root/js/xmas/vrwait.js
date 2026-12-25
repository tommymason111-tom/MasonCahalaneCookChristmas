// NAN'S HALLWAY, IN THE HEADSET (vrhall.js): round you while you choose (the menus: vrmenu.js) and while a house is got ready
// behind it, so there's always something steady to stand in: never a black view, never a frozen one. It's a scene of its own
// with its own camera, drawn by main.js's one loop. What shows how far it's got is a separate piece that plugs in (setPiece):
// the string of bulbs, unless something else is.
//   a piece: (hall, group) => { show(on), update(dt, k, words), dispose() }: put what you like in `group` (you stand at 0, 0, 0
//   looking down -z, the living-room door 3.3 m ahead); k is how far it's got, 0 to 1
import * as THREE from 'three';
import { Hall, HALL } from './vrhall.js';
import { LifeHall, here } from './vrhall_life.js';
import { Menus, bulbs } from './vrmenu.js';
import { roomEnvTex } from '../levels/sandybay_tex.js';
import { handsIn, handsIdle, handsReady, controllerOf } from '../player.js';
import { Steady } from './steady.js'; import { wasSent } from '../chipload.js'; import { worked } from '../pace.js';

const YOU = { x: 0, z: 0.6 }, _f = new THREE.Vector3(), _p = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
// put you (your real head, wherever you're stood in your own room) at a spot, facing a way. Only inside a headset frame
export function standAt(renderer, rig, x, y, z, yaw) {
  const c = renderer.xr.getCamera(), f = _f.set(0, 0, -1).applyQuaternion(c.quaternion); if (Math.hypot(f.x, f.z) < 0.3) f.set(0, f.y > 0 ? -1 : 1, 0).applyQuaternion(c.quaternion);      // (looking right up or down: the way the top of your head points)
  const turn = yaw - Math.atan2(-f.x, -f.z), p = _p.set(c.position.x, 0, c.position.z).applyAxisAngle(UP, turn);
  rig.rotation.set(0, turn, 0); rig.position.set(x - p.x, y, z - p.z); rig.updateMatrixWorld(true);
}

export class Waiting {
  constructor(renderer, comfort = null, A = {}) {
    this.r = renderer; this.comfort = comfort; const pm = new THREE.PMREMGenerator(renderer), sky = roomEnvTex(); this.env = pm.fromEquirectangular(sky); pm.dispose(); sky.dispose();
    this.hall = this.build(); this.scene = this.hall.scene;
    this.rig = new THREE.Group(); this.cam = new THREE.PerspectiveCamera(70, 1, 0.05, 120); this.cam.position.y = 1.6; this.rig.add(this.cam); this.scene.add(this.rig); this.rig.position.set(YOU.x, 0, YOU.z);
    this.group = new THREE.Group(); this.group.position.set(YOU.x, 0, YOU.z); this.scene.add(this.group);
    this.on = false; this.k = 0; this.words = ''; this.own = 4; this.flick = false; this.steady = new Steady(); this.undress = null; this.setPiece(bulbs);
    this.menus = new Menus(this, { ...A, comfort, put: (blink) => { if (blink && comfort) comfort.blink(() => { this.place = true; }); else if (this.r.xr.isPresenting) this.stand(); } });
  }
  // (as it'd really look, if that's come; the plain one if it hasn't)
  build() { return here() ? new LifeHall({ env: this.env.texture, soft: !!this.r.getContextAttributes().antialias }) : new Hall({ env: this.env.texture }); }
  // it's come after all, and nobody's in here: it takes the plain one's place, with whatever was in that
  better() { if (this.hall.life || this.on || !here()) return false; this.hall = this.build(); this.scene = this.hall.scene; this.scene.add(this.rig, this.group); this.setPiece(bulbs); return true; }
  setPiece(make) { if (this.piece) this.piece.dispose(); this.piece = make(this.hall, this.group); }
  // (you're stood in it, facing the living-room door, from the next picture on)
  show(words) { if (this.undress) this.undress(); this.wait(words); this.on = true; this.place = true; handsIn(this.rig, this.r); this.last = performance.now(); }
  hide() { this.menus.close(); this.on = false; }
  // the menus (vrmenu.js), or the bulbs while a house is got ready
  choose(screen, o) { if (!this.on) this.show(''); this.menus.open(screen, o); }
  wait(words) { this.menus.close(); this.k = 0; this.words = words; }
  // DRESSED AS YOU'LL FIND IT, before anybody's in the headset, so it can be drawn once unseen (main.js, hallReady): your hands in it, what they point with, and
  // every screen that's painted. Gives back what puts it all away again
  dress() {
    const M = this.menus, was = [], on = (o) => { if (o) { was.push([o, o.visible]); o.visible = true; } }, lent = handsReady().filter(h => !h.root.parent), all = [];
    for (const h of lent) { this.group.add(h.root); on(h.root); h.root.position.set(0, 1.2, -0.6); } for (const id in M.scr) if (M.scr[id].done) on(M.scr[id].root); on(M.pt.root); M.pt.root.traverse(o => on(o)); on(M.gold); if (M.gold && !M.gold.parent) M.root.add(M.gold);
    this.scene.traverse(o => { if (o.frustumCulled && o.isMesh) { o.frustumCulled = false; all.push(o); } });
    // (put away once: by whoever dressed it, or by somebody coming in while it's still going on: show())
    return this.undress = () => { if (!this.undress) return; this.undress = null; this.cam.rotation.set(0, 0, 0); for (const o of all) o.frustumCulled = true; for (const [o, v] of was) o.visible = v; for (const h of lent) { h.root.position.set(0, 0, 0); if (h.root.parent === this.group) this.group.remove(h.root); } };
  }
  // (k: which way to look. The hallway's own goings-on are run too, so they're quick by the time you're here)
  glance(k) { this.hall.update(1 / 72); this.cam.rotation.set(0, k * Math.PI / 4, 0); this.scene.updateMatrixWorld(); }
  get choosing() { return this.on && this.menus.on; }
  // stood at your own height (or lifted to one, if you're sat down), and the cards brought up or down to suit
  stand() { const y = this.r.xr.getCamera().position.y, up = this.comfort ? this.comfort.measure(y) : 0; this.rig.position.y = up; this.group.position.y = THREE.MathUtils.clamp(y + up - 1.6, -0.22, 0.2); }
  // round to face another way, a flick of either stick at a time (there's nowhere to walk to in here, so they both do it)
  sticks() {
    let x = 0; for (const side of ['left', 'right']) { const c = controllerOf(side), g = c && c.data && c.data.gamepad; if (!g || !g.axes) continue; const v = (g.axes.length >= 4 ? g.axes[2] : g.axes[0]) || 0; if (Math.abs(v) > Math.abs(x)) x = v; }
    if (Math.abs(x) < 0.35) this.flick = false; if (this.flick || Math.abs(x) < 0.65) return; this.flick = true;
    const a = -Math.sign(x) * THREE.MathUtils.degToRad((this.comfort && this.comfort.turn) || 30), R = this.rig, h = _p.setFromMatrixPosition(this.r.xr.getCamera().matrixWorld).setY(0), y = R.position.y; R.position.sub(h).setY(0).applyAxisAngle(UP, a).add(h).setY(y); R.rotation.y += a; R.updateMatrixWorld(true);
  }
  // how long there is between two pictures for getting a house ready, once the hallway's own drawing and a bit in hand are taken off:
  // less than that and nothing's ever held up by it
  // (steady.js: and less while you're moving, or when one's just been late. Nothing at all for the first moment you're stood in here)
  spare(hz = 72) { return this.steady.ms(this.own, hz); }
  rest() { return this.steady.rest(performance.now()); }
  // (the piece's own signs got ready while there are cards to pick, a bit every quarter of a second, when you're not looking round. soon: what it'll say. main.js)
  signs(dt) { if (!this.soon || !this.piece.ahead || this.steady.moving || !this.menus.painted || (this.signT = (this.signT || 0) - dt) > 0) return; this.signT = 0.25; this.piece.ahead(this.soon, (t) => { try { this.r.initTexture(t); } catch (e) {} }); }
  // how far it's got: it only ever goes up
  at(k) { this.k = Math.max(this.k, Math.min(1, k)); }
  frame() {
    const t = performance.now(), dt = Math.min(0.1, (t - this.last) / 1000), xr = this.r.xr.isPresenting, gap = t - this.last; this.last = t; if (xr && !this.inXR) this.steady.hush(t); this.inXR = xr; this.steady.choosing = !!this.choosing;
    if (xr) { const c = this.r.xr.getCamera(), s = this.r.xr.getSession(); this.steady.picture(t, gap, (s && s.frameRate) || 72, { p: c.position, q: c.quaternion }, ['left', 'right'].map(k => { const h = controllerOf(k), o = h && (h.grip.visible ? h.grip : h.hand.joints && h.hand.joints.wrist); return o && o.visible ? { p: o.position } : null; }), worked() < 1 && !wasSent()); }
    const C = this.comfort, M = this.menus; if (this.place && xr) { this.place = false; if (C) C.wear(this.cam); this.stand(); standAt(this.r, this.rig, YOU.x, this.rig.position.y, YOU.z, 0); } else if (xr) this.sticks(); if (C && xr) C.update(dt, 0);
    if (!xr) { const a = innerWidth / innerHeight; if (this.cam.aspect !== a) { this.cam.aspect = a; this.cam.updateProjectionMatrix(); } }
    this.hall.update(dt); if (this.piece.show) this.piece.show(!M.on); if (!M.on) this.piece.update(dt, this.k, this.words); else this.signs(dt); M.update(dt); handsIdle(M.poses); this.r.render(this.scene, this.cam); this.own += (Math.min(12, performance.now() - t) - this.own) * 0.05;
  }
  dispose() { this.piece.dispose(); this.env.dispose(); }
}
export { HALL };
