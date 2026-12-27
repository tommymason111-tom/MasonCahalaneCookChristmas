// SNOWBALLS, AND WHAT EVERYBODY SAYS (behind the coats: wood_folk.js uses both).
//   const B = new Snowballs(wood)   B.throw(from, to, hit)   to: a place, or a function that gives one (so it follows whoever it's meant for)   hit(at) when it lands   B.update(dt)   B.clear()
import * as THREE from 'three';
import { sfx } from '../../audio.js';

const N = 10, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _u = new THREE.Vector3(), UP = new THREE.Vector3(0.6, 1, 0.3).normalize();
export class Snowballs {
  constructor(W) {
    this.W = W; const g = new THREE.IcosahedronGeometry(0.07, 2), P = g.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { _p.fromBufferAttribute(P, i); const l = 0.5 + 0.5 * _p.clone().normalize().y, b = 1 + 0.07 * Math.sin(_p.x * 190) * Math.cos(_p.z * 170 + _p.y * 210); P.setXYZ(i, _p.x * b, _p.y * b, _p.z * b); c[i * 3] = 0.42 + 0.46 * l; c[i * 3 + 1] = 0.54 + 0.40 * l; c[i * 3 + 2] = 0.80 + 0.20 * l; } g.setAttribute('color', new THREE.BufferAttribute(c, 3));      // (lit from above, blue underneath, as the drifts are)
    const m = this.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ name: 'snowballs', vertexColors: true, toneMapped: false, fog: false }), N); m.name = 'snowballs'; m.frustumCulled = false; m.count = N; m.visible = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); W.add(m); this.L = Array.from({ length: N }, () => ({ on: false, t: 0, T: 1, a: new THREE.Vector3(), b: new THREE.Vector3(), up: 0, to: null, hit: null })); this.i = 0; this.live = 0;
  }
  throw(from, to, hit = null, speed = 12) {
    const b = this.L[this.i = (this.i + 1) % N]; b.on = true; b.t = 0; b.a.copy(from); b.to = typeof to === 'function' ? to : null; b.b.copy(b.to ? b.to(_u) : to); const d = b.a.distanceTo(b.b); b.T = Math.max(0.16, d / speed); b.up = 0.04 + d * 0.075; b.hit = hit; _u.copy(from).add(this.W.at); sfx('throw', _u, 0.45); }
  update(dt) {
    let live = 0; for (let i = 0; i < N; i++) { const b = this.L[i]; if (!b.on) { _s.setScalar(0); _p.set(0, 0, 0); this.m.setMatrixAt(i, _m.compose(_p, _q.identity(), _s)); continue; } b.t += dt; if (b.to) b.b.copy(b.to(_u)); const k = Math.min(1, b.t / b.T); _p.lerpVectors(b.a, b.b, k); _p.y += 4 * b.up * k * (1 - k); this.m.setMatrixAt(i, _m.compose(_p, _q.setFromAxisAngle(UP, b.t * 9 + i), _s.setScalar(1))); live++;
      if (k >= 1) { b.on = false; const W = this.W, p = b.b; for (let j = 0; j < 6; j++) { const a = j / 6 * 6.283 + i; W.puff(p.x, p.y, p.z, Math.sin(a) * 0.8, 0.45 + (j % 3) * 0.35, Math.cos(a) * 0.8, 0.15, 0.75, 0.75, 0.70, 0.80); } if (b.hit) b.hit(p); b.hit = b.to = null; } }
    if (live || this.live) this.m.instanceMatrix.needsUpdate = true; this.live = live; this.m.visible = live > 0;
  }
  clear() { for (const b of this.L) { b.on = false; b.hit = b.to = null; } this.live = 1; this.update(0); }
}

// what they say (each with a recording of the same name: wood_sounds.js). f: Fennel   b: Bert   m: Bramble   q: the Snow Queen   l: the Lion
export const SAY = {
  f1: 'Aaah! You came out of the COATS!', f2: 'I\'m Fennel! Quick, have you got warm hands? The Snow Queen\'s FROZEN our lamp. Give it a rub!', f3: 'The tall frosty thing! Go on. It won\'t bite.', f4: 'Never mind, I\'ll huff on it. Haaaah.', f5: 'Shh! Bells. Oh no. It\'s HER.', f6: 'SNOWBALLS! Get her, get her, get her!', f7: 'Merry Christmas! Come back soon!', f8: 'You came BACK! I knew it! I KNEW you would!',
  f9: 'Mind the lamp post. Everybody finds it with their nose.', f10: 'These hooves are murder on a carpet. I always wipe them. Twice.', f11: 'You must be frozen! Come under my umbrella.', f12: 'Is it true you\'ve got a tree? INDOORS?', f13: 'Oh! You made me jump. Again!', f14: 'You did it! You DID it!',
  b1: 'Evening! Watch this. Best tail in the wood, this.', b2: 'Uh-oh. Tummies in, everybody.', b3: 'Ha ha! Bullseye!', b4: 'That dam\'s nearly finished. It\'s been nearly finished since June.', b5: 'You don\'t want that chair leg, do you? No? Only asking.', b6: 'Nice teeth! Not as nice as mine, mind.', b7: 'Fish pie, anybody?',
  m1: 'Ooh, the lamp\'s LIT! Bert! BERT! We\'ve got company!', m2: 'Have THAT, you frosty madam!', m3: 'Don\'t let your dinner go cold, pet! They\'ll be wondering where you are!', m4: 'Look at your hands, pet, they\'re like ice! Where are your gloves?', m5: 'Have you eaten? You don\'t look like you\'ve eaten.', m6: 'I knitted his scarf. He\'s never had it off. NEVER.',
  q1: 'WHO... lit... that LAMP?', q2: 'YOU! With the warm hands! Did you even wipe your FEET?', q3: 'Right! That\'s it. MORE SNOW! Snow until EASTER!', q4: 'Ow! My HAIR!', q5: 'How DARE you! That was COLD!', q6: 'Who threw that? WHO threw that?', q7: 'Oh no. It\'s HIM. And I\'d only just DONE the snow! Drive on. DRIVE ON!', q8: 'You AGAIN! FEET!', q9: 'Hands OFF the sledge. I\'ve just had it iced.', q10: 'I am not cross. This is just my face.',
  l1: 'Good evening. Don\'t mind her. Nobody sent her a card.', l2: 'You lit the lamp. Now, finish the job. Put your hand on my mane.', l3: 'Closer. I don\'t bite. I\'ve had my tea.', l4: 'There. You see? You did that. Not me.', l5: 'The door\'s always there, for anybody who goes looking.', l6: 'There you are. We kept the lamp lit.', l7: 'Mmm. Just behind the ear. That\'s the place.', l8: 'You\'re braver than you know. You walked through a wall of coats.', l9: 'Mind the mane. I\'ve been growing it since the beginning of the world.', l10: 'Be kind to each other. That\'s all the magic there is.',
};
// and what you get if you tap one of them, or stroke them (what they say, and what they do)
export const TAPS = {
  faun: [['f9', 'bow'], ['f10', ''], ['f11', 'bow'], ['f12', ''], ['f13', 'jump']],
  bert: [['b4', ''], ['b1', 'slap'], ['b5', ''], ['b6', 'wave'], ['b7', '']],
  bramble: [['m4', ''], ['m5', ''], ['m6', ''], ['m3', 'wave']],
  queen: [['q9', 'point'], ['q10', '']],
  lion: [['l7', 'love'], ['l8', ''], ['l9', 'shake'], ['l10', 'love'], ['l5', '']],
};
