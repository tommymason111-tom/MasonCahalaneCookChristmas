// COMFORT, in the headset: what stops people who've never used one from feeling ill.
//  - SOFT EDGES: while the stick's moving you, the edges of the view go dark, so your eyes see less of the world sliding past
//    than your balance can feel. It's the biggest help there is. Gone the moment you stop
//  - THREE WAYS OF WALKING (FEEL): everyone starts on the gentlest
//  - SAT DOWN: if your real head's low when you come in you're on a chair, so you're lifted to a stood-up height and can see over
//    the worktops. Stand up and it lets you down again
//  - NOTHING ELSE MOVES YOUR VIEW: turned to face somebody, or knocked over by Teddy, is a blink to dark, never a swing
//  - BLINK: anything that has to move you (TAKE ME BACK, a new height) happens while it's dark for a moment
// The page and the headset have one of these, whichever house you're in; player.js asks it how fast to go and what it may do.
import * as THREE from 'three';

export const FEEL = {
  gentle: { name: 'Gentle', speed: 0.7, run: 1.35, edge: 0.95, inner: 33 },
  middle: { name: 'Middle', speed: 0.85, run: 1.7, edge: 0.8, inner: 37 },
  quick: { name: 'Quick', speed: 1, run: 2.1, edge: 0, inner: 60 },
};
const TALL = 1.5, SAT = 1.28, UP = 1.42, MOST = 0.75, SOFT = 15, FAR = 2;      // metres (eye heights: what you're lifted to, sat below this, stood above this, the most it'll lift), degrees, metres
const RAD = Math.PI / 180;

const vert = 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const frag = 'varying vec3 vD; uniform float uK, uIn, uSoft; void main() { float a = acos(clamp(-normalize(vD).z, -1.0, 1.0)); gl_FragColor = vec4(0.012, 0.010, 0.014, uK * smoothstep(uIn, uIn + uSoft, a)); }';
// a piece of a ball round your head, from `from` to `to` degrees off the way you're looking
function shade(from, to, rings) {
  const g = new THREE.SphereGeometry(FAR, 40, rings, 0, Math.PI * 2, from * RAD, (to - from) * RAD).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { uK: { value: 0 }, uIn: { value: from * RAD }, uSoft: { value: SOFT * RAD } } }));
  m.frustumCulled = false; m.renderOrder = 9000; m.visible = false; m.castShadow = m.receiveShadow = false; m.name = 'comfort'; return m;
}

export class Comfort {
  constructor(renderer) {
    this.r = renderer; this.feel = 'gentle'; this.lift = 0; this.sit = null;      // (sit: null works it out, true / false: they've said)
    this.k = 0; this.moving = 0; this.dark = 0; this.todo = null; this.stoodT = 0; this.on = null;
    this.edges = shade(29, 80, 8); this.fade = shade(0, 180, 16); this.fade.material.uniforms.uIn.value = -1; this.fade.renderOrder = 9001; this.parts = [this.edges, this.fade];      // (the headset's for good, like your hands: main.js clearHouse keeps them)
    try { const f = localStorage.getItem('xm_vr_feel'); if (FEEL[f]) this.feel = f; } catch (e) {}
    this.edgeShape();
  }
  get F() { return FEEL[this.feel]; }
  setFeel(f) { if (!FEEL[f]) return; this.feel = f; try { localStorage.setItem('xm_vr_feel', f); } catch (e) {} this.edgeShape(); }
  // SOMEONE NEW'S PUTTING IT ON: the gentlest again, and their own height
  newPerson() { this.setFeel('gentle'); this.sit = null; }

  // it goes round the eyes of whoever's playing (each house has its own camera), or the hallway's
  wear(camera) {
    if (this.on === camera) return; this.on = camera; camera.add(...this.parts); }
  edgeShape() { const f = Math.min(this.F.inner, 60); this.edges.geometry.dispose(); this.edges.geometry = new THREE.SphereGeometry(FAR, 40, 8, 0, Math.PI * 2, f * RAD, (80 - f) * RAD).rotateX(-Math.PI / 2); this.edges.material.uniforms.uIn.value = f * RAD; }
  takeOff() { for (const m of this.parts) { m.removeFromParent(); m.visible = false; } this.on = null; this.k = this.dark = 0; const T = this.todo; this.todo = null; if (T && T.fn) T.fn(); }

  // how high to stand you: from where your real head is (metres off your real floor)
  measure(eye) { const sat = this.sit ?? eye < SAT; this.lift = sat ? THREE.MathUtils.clamp(TALL - eye, 0, MOST) : 0; this.stoodT = 0; return this.lift; }
  get sitting() { return this.lift > 0.01; }

  // do something that moves you while it's dark: { out, hold, in } in seconds
  blink(fn, { out = 0.13, hold = 0.05, back = 0.22 } = {}) {
    if (!this.r.xr.isPresenting || !this.on) { fn && fn(); return; }
    if (this.todo && this.todo.fn) this.todo.fn();      // (one was on its way already: do it now)
    this.todo = { fn, t: 0, out: out * (1 - this.dark), hold, back };
  }
  // (each picture, in real time: `went` is how fast the stick's moving you, 0 to 1)
  update(dt, went = 0) {
    if (!this.on) return;
    this.moving = went > 0.05 ? 0.12 : Math.max(0, this.moving - dt); const want = this.moving > 0 ? this.F.edge : 0;      // (a tick longer than the stick's held, so it never flickers)
    this.k += (want - this.k) * Math.min(1, dt * (want > this.k ? 14 : 7)); if (this.k < 0.004 && !want) this.k = 0;
    this.edges.visible = this.k > 0; this.edges.material.uniforms.uK.value = this.k;
    const T = this.todo; if (T) { T.t += dt; if (T.t < T.out) this.dark = Math.max(this.dark, T.t / T.out); else { this.dark = 1; if (T.fn) { const f = T.fn; T.fn = null; T.t = T.out; try { f(); } catch (e) { console.warn('comfort', e); } } else if (T.t > T.out + T.hold) { this.dark = Math.max(0, 1 - (T.t - T.out - T.hold) / T.back); if (!this.dark) this.todo = null; } } }
    this.fade.visible = this.dark > 0; this.fade.material.uniforms.uK.value = this.dark;
  }
  // have they got up? (told their real head height while they're lifted): true once they're up and need letting down
  stood(eye, dt) { if (!this.lift || this.sit) { this.stoodT = 0; return false; } this.stoodT = eye > UP ? this.stoodT + dt : 0; return this.stoodT > 0.7; }
}
