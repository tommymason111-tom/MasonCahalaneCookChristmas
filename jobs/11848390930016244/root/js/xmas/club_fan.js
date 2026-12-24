// THE CLUBHOUSE'S FAN HEATER, on the end of the far bar. Press it (or tap it) and it whirrs, glows behind its slats, and the bits of tinsel somebody's tied to it stream out; press it again and it stops.
// The heater itself is part of the room (levels/clubin.js). This is only its front, drawn while it's going, and the tinsel, which hangs down over it when it's off.
import * as THREE from 'three';
import { fxBus } from '../audio.js';

const AT = [8.09, 1.07, -9.21], RY = Math.PI / 2 - 0.72, K = 1.17, FACE = [0, 0.1525, 0.0575];      // (where tools/park/clubin_parts.py stands it: onbars(), fan())
const SAY = ['Ooh, that\'s better. Lovely and warm.', 'Mind my hair, darling!', 'Who\'s feeling the cold, then?', 'Leave that on, my knees like it.'];
const VERT = `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`;
// (its front: the same zigzag slats, and between them the blades going round in front of a hot wire)
const FRAG = `uniform float uTurn, uOn, uWarm; varying vec2 vP;
void main() { vec2 p = vP / vec2( 0.0585, 0.0705 ); float r = length( p ); if ( r > 1.0 ) discard; float zig = abs( fract( vP.x / 0.034 + 0.25 ) - 0.5 ) * 0.016, s = fract( ( vP.y + zig ) / 0.0078 ), slat = smoothstep( 0.42, 0.52, s ) * smoothstep( 1.0, 0.9, s );
  float a = atan( vP.y, vP.x ) * 5.0 + uTurn, blade = smoothstep( - 0.35, 0.35, sin( a + length( vP ) * 30.0 ) ), wire = smoothstep( 0.2, 0.0, abs( fract( r * 3.6 ) - 0.5 ) ); vec3 deep = mix( vec3( 0.035, 0.03, 0.03 ), vec3( 0.16, 0.15, 0.15 ), blade ) + uWarm * ( vec3( 1.0, 0.3, 0.06 ) * ( 0.32 + wire * 0.9 ) * mix( 1.0, 0.45, blade ) );
  vec3 c = mix( deep, vec3( 0.72, 0.69, 0.66 ) + uWarm * vec3( 0.18, 0.05, 0.0 ), slat ) * smoothstep( 1.0, 0.94, r ); gl_FragColor = vec4( c * uOn, 1.0 );
  #include <colorspace_fragment>
}`;
const RIB = 5, SEG = 7, HUES = [[0.72, 0.04, 0.06], [0.85, 0.6, 0.16], [0.08, 0.42, 0.16], [0.85, 0.6, 0.16], [0.72, 0.04, 0.06]];
export default class {
  constructor(C) { this.C = C; this.on = false; this.k = 0; this.warm = 0; this.t = 0; this.quiet = 0; this.n = 0; this.gt = 0; }
  load() {
    const C = this.C, G = this.G = new THREE.Group(); G.position.set(...AT); G.rotation.y = RY; G.scale.setScalar(K); G.name = 'clubhouse: the fan'; G.userData.live = G.userData.park = true;
    const f = this.face = new THREE.Mesh(new THREE.PlaneGeometry(0.117, 0.141), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, toneMapped: false, uniforms: { uTurn: { value: 0 }, uOn: { value: 1 }, uWarm: { value: 0 } } })); f.material.userData.eyeOwn = true; f.position.set(...FACE); f.visible = false; f.raycast = () => {}; f.userData.live = true; f.geometry.userData.keep = true; G.add(f);
    const P = this.P = new Float32Array(RIB * (SEG + 1) * 6), Q = new Float32Array(RIB * (SEG + 1) * 6), I = []; for (let i = 0; i < RIB; i++) for (let j = 0; j <= SEG; j++) { const v = (i * (SEG + 1) + j) * 2, b = 0.75 + 0.5 * (j % 2); for (let q = 0; q < 2; q++) for (let c = 0; c < 3; c++) Q[(v + q) * 3 + c] = HUES[i][c] * b; if (j < SEG) I.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Q, 3)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.15, 0.12), 0.3); g.userData.keep = true; const r = this.rib = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false })); r.raycast = () => {}; r.userData.live = true; G.add(r); this.blow(); C.group.add(G); G.updateMatrixWorld(true);
    C.spot({ key: 'fan', at: [AT[0], 1.25, AT[2]], half: [0.13, 0.18, 0.09], ry: RY, far: 3, size: 0.12, word: () => this.on ? 'FAN OFF' : 'FAN ON', hint: 'The fan: press for on and off', use: () => { this.flip(); } }); this.at = C.world(AT[0], 1.25, AT[2]);
  }
  // the tinsel: from hanging straight down to streaming out in front
  blow() { const P = this.P, k = this.k, t = this.t; for (let i = 0; i < RIB; i++) { const x0 = (i - 2) * 0.021, y0 = 0.152 + Math.sqrt(1 - (x0 / 0.062) ** 2) * 0.071, L = 0.1 + (i * 37 % 5) * 0.012; let x = x0, y = y0, z = 0.0605; for (let j = 0; j <= SEG; j++) { const u = j / SEG, lift = k * (1.32 + 0.16 * Math.sin(t * 9 + i * 1.7) + 0.5 * u * Math.sin(t * 17 + i * 2.3 - u * 5)), v = (i * (SEG + 1) + j) * 6, w = 0.0032 * (1 - 0.35 * u); P[v] = x - w; P[v + 3] = x + w; P[v + 1] = P[v + 4] = y; P[v + 2] = z; P[v + 5] = z + 0.001; const s = L / SEG; y -= Math.cos(lift) * s; z += Math.sin(lift) * s; x += k * s * 0.35 * Math.sin(t * 7 + i * 2.1 + u * 3) + k * x0 * 0.7 * s / 0.06; } } this.geo.attributes.position.needsUpdate = true; }
  flip() { this.on = !this.on; const C = this.C; C.say('click', AT[0], 1.25, AT[2], 0.8); if (this.on) { this.hum(); if (C.t > this.quiet) { const N = C.g.npc && C.g.npc.on || []; let b = null, bd = 6; for (const c of N) { const d = Math.hypot(c.pos.x - this.at.x, c.pos.z - this.at.z); if (d < bd && !c.down && c.faded === 1) { bd = d; b = c; } } if (b) { this.quiet = C.t + 25; b.say(SAY[this.n++ % SAY.length], 3); } } } }
  // its whirr: a soft rush of air with a low hum under it, quieter from further off. (Told to stop again every time it's told to go on: nothing's left whirring if the game's stopped)
  hum() { if (this.snd) return; const b = fxBus(); if (!b || !b.noise) return; const c = b.ctx, g = c.createGain(), n = c.createBufferSource(), f = c.createBiquadFilter(), o = c.createOscillator(), og = c.createGain(); n.buffer = b.noise; n.loop = true; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.6; o.type = 'triangle'; o.frequency.value = 98; og.gain.value = 0.12; g.gain.value = 0; n.connect(f).connect(g); o.connect(og).connect(g); g.connect(b.out); n.start(); o.start(); this.snd = { c, g, n, o, f }; this.gt = 0; }
  hush() { const s = this.snd; if (!s) return; this.snd = null; const t = s.c.currentTime; s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, 0.12); try { s.n.stop(t + 0.8); s.o.stop(t + 0.8); } catch (e) {} s.n.onended = () => s.g.disconnect(); }
  update(dt) {
    const to = this.on ? 1 : 0; if (this.k !== to) this.k = to ? Math.min(1, this.k + dt * 1.6) : Math.max(0, this.k - dt * 0.9); if (!this.on && this.k < 0.25) this.hush(); const p = this.C.g.player.head, d = p.distanceTo(this.at), near = d < 7; this.rib.visible = near; this.face.visible = near && (this.k > 0 || this.warm > 0.02); if (!this.k && this.warm < 0.02) return;
    this.warm += (to * this.k - this.warm) * Math.min(1, dt * (to ? 0.9 : 0.5)); if (this.snd && (this.gt -= dt) < 0) { this.gt = 0.2; const s = this.snd, t = s.c.currentTime, G = s.g.gain; G.cancelScheduledValues(t); G.setTargetAtTime(0.13 * this.k / (1 + d * 0.8), t, 0.1); G.setTargetAtTime(0, t + 0.9, 0.1); } if (!near) return; this.t += dt; const u = this.face.material.uniforms; u.uTurn.value = (u.uTurn.value + dt * 41 * this.k) % (Math.PI * 2); u.uWarm.value = this.warm; if (this.k || this.was) this.blow(); this.was = this.k; }
  dim(k) { this.rib.material.color.setScalar(k); this.face.material.uniforms.uOn.value = 0.4 + 0.6 * k; }
  reset() { this.on = false; }
  dispose() { this.hush(); if (this.G) { this.G.removeFromParent(); for (const m of [this.face, this.rib]) { m.geometry.dispose(); m.material.dispose(); } } }
}
