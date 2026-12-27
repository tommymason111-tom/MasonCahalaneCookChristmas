// COMFORT, in the headset: what stops people who've never used one from feeling ill.
//  - THREE WAYS OF WALKING (FEEL): everyone starts on the gentlest
//  - SAT DOWN: if your real head's low when you come in you're on a chair, so you're lifted to a stood-up height and can see over
//    the worktops. Stand up and it lets you down again
//  - NOTHING ELSE MOVES YOUR VIEW: turned to face somebody, or knocked over by Teddy, is a blink to dark, never a swing
//  - BLINK: anything that has to move you (TAKE ME BACK, a new height) happens while it's dark for a moment
// The page and the headset have one of these, whichever house you're in; player.js asks it how fast to go and what it may do.
// (The edges of the view never go dark while you walk: the owner doesn't want it.)
import * as THREE from 'three';

export const FEEL = {
  // (speed: times config.js's 3.2 metres a second. run: times that again, with the left stick clicked. The owner found the first ones slow: 0.7, 0.85 and 1)
  gentle: { name: 'Gentle', speed: 1.1, run: 1.6 },
  middle: { name: 'Middle', speed: 1.3, run: 1.65 },
  quick: { name: 'Quick', speed: 1.5, run: 1.7 },
};
const TALL = 1.5, SAT = 1.28, UP = 1.42, MOST = 0.75, FAR = 2;      // metres (eye heights: what you're lifted to, sat below this, stood above this, the most it'll lift), metres

const vert = 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const frag = 'uniform float uK; void main() { gl_FragColor = vec4(0.012, 0.010, 0.014, uK); }';
// a ball round your head (the blink)
function shade() {
  const g = new THREE.SphereGeometry(FAR, 24, 12);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { uK: { value: 0 } } }));
  m.frustumCulled = false; m.renderOrder = 9500; m.visible = false; m.castShadow = m.receiveShadow = false; m.name = 'comfort'; return m;
}

export class Comfort {
  constructor(renderer) {
    this.r = renderer; this.feel = 'gentle'; this.lift = 0; this.sit = null;      // (sit: null works it out, true / false: they've said)
    this.inside = false; this.eyes = 0;      // (inside: their real head's in a wall, and there's nothing to see in there: lean.js)
    this.dark = 0; this.todo = null; this.stoodT = 0; this.on = null;
    this.fade = shade(); this.parts = [this.fade];      // (the headset's for good, like your hands: main.js clearHouse keeps them)
    this.flip = true;      // (SpiderJim's backflip takes your view over with it: hero/tinsel_flip.js. The owner asked for it; it's the only thing that ever does)
    this.hop = false; this.turn = 30;      // (hop: from spot to spot instead of walking. turn: how far one flick of the right stick takes you)
    try { const f = localStorage.getItem('xm_vr_feel'); if (FEEL[f]) this.feel = f; this.hop = localStorage.getItem('xm_vr_hop') === '1'; if (localStorage.getItem('xm_vr_turn') === '45') this.turn = 45; this.flip = localStorage.getItem('xm_vr_flip') !== '0'; } catch (e) {}
  }
  get F() { return FEEL[this.feel]; }
  setFeel(f) { if (!FEEL[f]) return; this.feel = f; try { localStorage.setItem('xm_vr_feel', f); } catch (e) {} }
  // SOMEONE NEW'S PUTTING IT ON: the gentlest again, and their own height
  newPerson() { this.setFeel('gentle'); this.setHop(false); this.setTurn(30); this.sit = null; }
  setHop(on) { this.hop = !!on; try { localStorage.setItem('xm_vr_hop', on ? '1' : '0'); } catch (e) {} }
  setFlip(on) { this.flip = !!on; try { localStorage.setItem('xm_vr_flip', on ? '1' : '0'); } catch (e) {} }
  setTurn(d) { this.turn = d; try { localStorage.setItem('xm_vr_turn', String(d)); } catch (e) {} }
  get sat() { return this.sit ?? this.sitting; }

  // it goes round the eyes of whoever's playing (each house has its own camera), or the hallway's
  wear(camera) {
    if (this.on === camera) return; this.on = camera; camera.add(...this.parts); }
  takeOff() { for (const m of this.parts) { m.removeFromParent(); m.visible = false; } this.on = null; this.dark = this.eyes = 0; this.inside = false; const T = this.todo; this.todo = null; if (T && T.fn) T.fn(); }

  // how high to stand you: from where your real head is (metres off your real floor)
  measure(eye) { const sat = this.sit ?? eye < SAT; this.lift = sat ? THREE.MathUtils.clamp(TALL - eye, 0, MOST) : 0; this.stoodT = 0; return this.lift; }
  get sitting() { return this.lift > 0.01; }

  // do something that moves you while it's dark: { out, hold, in } in seconds
  blink(fn, { out = 0.13, hold = 0.05, back = 0.22 } = {}) {
    if (!this.r.xr.isPresenting || !this.on) { fn && fn(); return; }
    if (this.todo && this.todo.fn) this.todo.fn();      // (one was on its way already: do it now)
    this.todo = { fn, t: 0, out: out * (1 - this.dark), hold, back };
  }
  // dark this very picture, and softly back: when what moves you has had to happen already
  cut({ hold = 0.08, back = 0.35 } = {}) { if (!this.r.xr.isPresenting || !this.on) return; if (this.todo && this.todo.fn) this.todo.fn(); this.dark = 1; this.todo = { fn: null, t: 0, out: 0, hold, back }; this.fade.visible = true; this.fade.material.uniforms.uK.value = 1; }
  // (each picture, in real time)
  update(dt) {
    if (!this.on) return;
    const T = this.todo; if (T) { T.t += dt; if (T.t < T.out) this.dark = Math.max(this.dark, T.t / T.out); else { this.dark = 1; if (T.fn) { const f = T.fn; T.fn = null; T.t = T.out; try { f(); } catch (e) { console.warn('comfort', e); } } else if (T.t > T.out + T.hold) { this.dark = Math.max(0, 1 - (T.t - T.out - T.hold) / T.back); if (!this.dark) this.todo = null; } } }
    this.eyes = this.inside ? Math.min(1, this.eyes + dt / 0.12) : Math.max(0, this.eyes - dt / 0.22); const k = Math.max(this.dark, this.eyes);
    this.fade.visible = k > 0; this.fade.material.uniforms.uK.value = k;
  }
  // have they got up? (told their real head height while they're lifted): true once they're up and need letting down
  stood(eye, dt) { if (!this.lift || this.sit) { this.stoodT = 0; return false; } this.stoodT = eye > UP ? this.stoodT + dt : 0; return this.stoodT > 0.7; }
}
