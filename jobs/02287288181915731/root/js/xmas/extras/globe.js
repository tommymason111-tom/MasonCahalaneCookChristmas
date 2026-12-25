// THE SNOW GLOBE on the side in the lounge (details_more2.js makes it). Shake it and it snows wherever you are, indoors and all: it comes down round you from room to room, lies on the floor
// and the tables, and melts away when it stops. On a screen a tap shakes it where it stands, and picking it up gives it a shake; in the headset you pick it up and shake it yourself.
//
// Two drawings, both all but free: the flakes (they fall, sway and come round again in the shader; nobody counts them), and what's settled (soft patches laid on whatever's really there, one a picture).
import * as THREE from 'three';
import { snd } from '../details_sound.js';
import { snowfall, squares, plain } from './snowfall.js';
const SECS = 70, WIDE = 11, HIGH = 4.6, FADE = 9, rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const SAYS = { joan: ["Oh, how lovely! It's snowing! In the house!", 'Well I never. A white Christmas, and I can keep my slippers on!'], karen: ["I've only just done that floor! ...Oh, go on then. It's beautiful.", 'Nobody walk that through the house!'], lisa: ['Who let the snow in?', 'Teddy! Teddy, come and look at the snow!'], michael: ["I've delivered the post in worse than this.", 'Is it me, or is it snowing in here?'],
  sophie: ['Quick, somebody take my picture!', "It's like a film! It's an actual film!"], jimmy: ['Snow. Indoors. Best house ever.', "I can catch these before they've even started falling."], tommy: ['Snowball fight!', "It's snowing! It's actually snowing!"], charli: ["I've paid good money to go and find snow, and it was at Nan's all along!", 'Right, who wants to build a snowman in the hall?'], paul: ["That'll be the loft. I can fix that.", 'Snow, free of charge. Lovely.'] };

const LIE_V = `
  attribute vec4 iP, iB; uniform float uT, uMelt; varying vec2 vU; varying vec3 vB;
  void main() { float g = smoothstep( 0.0, 1.0, ( uT - iB.x ) / 7.0 ), s = iP.w * ( 0.35 + 0.65 * g ); vU = position.xy * 2.0; vB = vec3( iB.y, g * uMelt, iP.w ); vec2 q = mat2( cos( iB.z ), sin( iB.z ), - sin( iB.z ), cos( iB.z ) ) * position.xy * s;
    gl_Position = projectionMatrix * viewMatrix * vec4( iP.x + q.x, iP.y, iP.z + q.y, 1.0 ); if ( iP.w <= 0.0 || vB.y <= 0.005 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`;
const LIE_F = `
  varying vec2 vU; varying vec3 vB;
  float h2( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
  float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
  float lay( vec2 u ) { vec2 q = u * vB.z * 15.0 + vB.x * 91.0; return 1.0 - length( u ) + 0.62 * ( n2( q * 0.7 ) - 0.5 ) + 0.13 * ( n2( q * 3.1 ) - 0.5 ); }
  void main() {
    float thin = 1.0 - vB.y, h = lay( vU ), a = smoothstep( 0.20 + 0.75 * thin, 0.42 + 0.75 * thin, h ); if ( a < 0.02 || length( vU ) > 0.995 ) discard;
    float lit = clamp( 0.5 + ( h - lay( vU + vec2( 0.10, 0.06 ) ) ) * 1.6, 0.0, 1.0 ), spark = step( 0.988, h2( floor( vU * vB.z * 210.0 ) + vB.x ) );      // (a little shading, so it's soft and thick rather than paint; and a glint here and there)
    gl_FragColor = vec4( mix( vec3( 0.50, 0.61, 0.78 ), vec3( 0.90, 0.94, 1.0 ), lit * 0.50 + 0.50 * smoothstep( 0.2, 0.62, h ) ) + spark * 0.25, a * 0.95 );
    #include <colorspace_fragment>
  }`;

export default class Globe {
  constructor(E) { this.E = E; this.t = 0; this.on = false; this.K = 0; this.want = 0; this.heavy = 0; this.next = 0; this.nod = [0, 0]; this.way = [new THREE.Vector3(), new THREE.Vector3()]; this.since = [9, 9]; this.wag = 0; this.saying = []; this.bedroom = Object.entries(E.g.room.zones || {}).filter(([k]) => /bed|master|spare/i.test(k)).map(([, z]) => z); this._v = new THREE.Vector3(); this._w = new THREE.Vector3(); }
  async load() {
    const small = /Quest|OculusBrowser|iPhone|iPad|Android/i.test(navigator.userAgent), M = this.M = small ? 420 : 700, F = snowfall({ n: small ? 1500 : 2600, wide: WIDE, high: HIGH, indoors: true }); this.fall = F.mesh; this.U = F.U; F.U.uMelt = { value: 0 };
    this.lie = plain(new THREE.Mesh(squares([['iP', this.P = new Float32Array(M * 4), true], ['iB', this.B = new Float32Array(M * 4), true]], M), new THREE.ShaderMaterial({ name: 'snow lying', uniforms: F.U, vertexShader: LIE_V, fragmentShader: LIE_F, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })), 2);
    this.root = new THREE.Group(); this.root.name = 'snow'; this.root.userData.live = true; this.root.add(this.lie, this.fall);
    await this.E.ready(this.root); this.root.visible = false; if (!this.E.dead) this.E.g.scene.add(this.root);
  }
  // the globe's there (it's one of the little details, put out a bit after you're in): it can be picked up, and it knows to tell us when it's shaken
  meet(G) { this.G = G; G.shaken = () => this.shaken(); const R = this.E.g.room, e = this.e = { mesh: G.g, kind: 'object', name: 'the snow globe', mass: 0.4 }; (R.loose || (R.loose = [])).push(e); }
  shaken() {
    const E = this.E, G = this.G, was = this.on; if (E.calm) return; const at = G.mid(); snd('windchime', at, 0.5); this.heavy = Math.min(1, this.heavy + (was ? 0.25 : 0.75)); this.U.uGust.value = 1;
    E.run(this, SECS, was ? {} : { icon: '❄️', title: "It's snowing!", line: 'Indoors and all. Shake the globe again for more', secs: 5, over: 'The snow is stopping', fade: FADE }); this.want = 1; if (was) return;
    this.on = true; this.K = 0; this.age = 0; this.n = 0; this.P.fill(0); { const A = this.lie.geometry.attributes; A.iP.clearUpdateRanges(); A.iB.clearUpdateRanges(); A.iP.needsUpdate = true; } this.U.uMelt.value = 1; this.root.visible = true;
    // (whoever's near has something to say about it, one after another)
    const h = E.g.player.head, L = (E.g.cast || []).filter(c => SAYS[c.id] && Math.hypot(c.pos.x - h.x, c.pos.z - h.z) < 9).sort(() => Math.random() - 0.5).slice(0, 3); this.saying = L.map((c, i) => [3 + i * 5.5, c]);
  }
  fading(k) { this.want = k; }
  update(dt) {
    const G = this.E.g.globe, g = this.E.g, p = g.player; if (!this.G) { if (G && this.root) this.meet(G); return; }
    this.inHand(dt); if (!this.on) return; if (this.E.calm) { this.E.stop(this); return; }
    const U = this.U; this.t += dt; this.age += dt; this.heavy = Math.max(0.68, this.heavy - dt * 0.004); this.K += (this.want * this.heavy - this.K) * Math.min(1, dt * 0.9); U.uT.value = this.t; U.uAge.value = this.age; U.uK.value = this.K; U.uGust.value *= Math.exp(-dt * 0.7); U.uMelt.value += (Math.min(1, this.want * 1.15) - U.uMelt.value) * Math.min(1, dt * 1.5);
    U.uAt.value.set(p.head.x, (p.floorY || 0) - 0.75, p.head.z); if (this.want > 0.98 && this.age > 1.5 && (this.next -= dt) <= 0) { this.next = this.n < this.M * 0.6 ? 0.022 : 0.06; this.settle(p); }
    if (this.saying.length && this.age > this.saying[0][0]) { const [, c] = this.saying.shift(); if (!c.down && (c.id !== 'joan' || g.modeId !== 'hangry')) c.say(SAYS[c.id][Math.random() < 0.6 ? 0 : 1], 2); }
  }
  // a patch of it, on whatever's really under this bit of sky: the floor, or the top of something if it fits on there
  settle(p) {
    const g = this.E.g, R = g.room, a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 4.6, x = p.head.x + Math.cos(a) * r + p.fwd.x * 1.2, z = p.head.z + Math.sin(a) * r + p.fwd.z * 1.2, on = R.drawnOn, fl = R.floorAt ? R.floorAt(x, z) || 0 : 0; if (!on || Math.abs(fl - (p.floorY || 0)) > 1.2) return;
    const y = on(x, z, fl + 1.3, 1.36); if (y == null || y === -Infinity) return; const up = y - fl > 0.12; if (up && this.bedroom.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1)) return;      // (nothing on the beds)
    let s = up ? rnd(0.07, 0.17) : rnd(0.2, 0.62); const flat = (k) => { for (let i = 0; i < 4; i++) { const q = on(x + (i === 0 ? k : i === 1 ? -k : 0), z + (i === 2 ? k : i === 3 ? -k : 0), y + 0.03, 0.06); if (q == null || Math.abs(q - y) > 0.012) return false; } return true; };
    if (!flat(s * 0.42)) { s *= 0.42; if (!flat(s * 0.42)) return; }
    const i = this.n++ % this.M, A = this.lie.geometry.attributes, o = i * 4; this.P[o] = x; this.P[o + 1] = y + 0.004 + (i % 7) * 0.0004; this.P[o + 2] = z; this.P[o + 3] = s; this.B[o] = this.t; this.B[o + 1] = Math.random(); this.B[o + 2] = Math.random() * TAU; for (const t of [A.iP, A.iB]) { t.addUpdateRange(o, 4); t.needsUpdate = true; }
  }
  // in your hand: on a screen it's given a shake as you pick it up; in the headset, back and forth a few times and off it goes
  inHand(dt) {
    const g = this.E.g, L = g.loose, e = this.e, p = g.player; if (!L) return;
    if (p.flatMode) { const held = L.held === e; if (held !== !!this.held) { this.held = held; if (held) this.wag = 0.001; }
      if (this.wag && held) { const w = this.wag; this.wag += dt; const u = this.wag, k = u > 0.25 && u < 1.15 ? Math.sin((u - 0.25) / 0.9 * Math.PI) : 0; if (k && p.flatGrip) { const s = Math.sin(u * 30) * 0.022 * k, v = this._v.set(1, 0.35, 0).transformDirection(g.camera.matrixWorld).multiplyScalar(s); e.mesh.position.add(v); e.mesh.updateMatrixWorld(true); p.flatGrip.position.x += s; p.flatGrip.position.y += s * 0.35; } if (w < 0.6 && u >= 0.6) { this.G.shake(); this.shaken(); } if (u > 1.2) this.wag = 0; } else if (!held) this.wag = 0; return; }
    for (let i = 0; i < 2; i++) { const h = p.hands[i]; if (!h || h.extra !== e) { this.nod[i] = 0; continue; } if (!this.told) { this.told = true; if (!this.on) this.E.tell('❄️', 'A snow globe', 'Give it a shake!', 3.5); }
      this.since[i] += dt; if (this.since[i] > 0.6) this.nod[i] = 0; if (h.speed < 0.7) continue; const d = this._v.copy(h.vel).normalize(); if (this.nod[i] && d.dot(this.way[i]) > -0.2) continue; this.way[i].copy(d); this.since[i] = 0; if (++this.nod[i] >= 4) { this.nod[i] = 0; this.G.shake(); this.shaken(); h.pulse && h.pulse(0.5, 60); } }
    if (this.G.C.distanceToSquared(this._w.copy(e.mesh.position)) > 0.25) this.G.mid();
  }
  off() { this.on = false; this.want = this.K = this.heavy = 0; this.saying.length = 0; if (this.root) this.root.visible = false; }
  dispose() { if (this.G) this.G.shaken = null; this.saying.length = 0; if (this.root) { this.root.removeFromParent(); for (const m of [this.fall, this.lie]) { m.geometry.dispose(); m.material.dispose(); } } this.root = this.G = this.e = null; }
}
