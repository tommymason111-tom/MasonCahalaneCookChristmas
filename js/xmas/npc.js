// THE NEIGHBOURS: made-up people about the park and in the clubhouse (npc_people.js says who they are and what they say). They're the same kind of thing as the
// family (a SquadMember: the same walk, seats, hands and ragdoll), so they can be grabbed, dragged, flung, clouted and handed things just as the family can.
//
//   npc = new Neighbours(g, o)      g: main.js's game; o: { mode(), car(), cars(): the family's, wherever they've been left, bump(v): the car you're in has hit something }
//   npc.update(dt)                  every picture (main.js, after the family)
//   npc.on, npc.all                 whichever of them are here just now; and them and the family together (for whatever can be done to anybody)
//   npc.canGive(it), npc.give(it)   somebody in front of you who'd take what you're holding (their name); and it's handed over
//   npc.bang(at, loud)              a loud noise: they jump
//   npc.walkers                     whoever's out for a walk round the park (walkers.js): the same people, but on the move. And npc.cars(): anybody the car you're in runs into
//
// NOBODY'S THERE TILL YOU ARE. While you're in the house there's nobody and nothing's worked out. Out of doors, twice a second, whoever's place is near you is fetched, one at a
// time, and fades in; past sixty metres they're gone again, memory and all. Six at once at the most on a phone or a headset, whoever's out walking and all.
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { SquadMember, SQUAD } from '../squad.js';
import { Ragdoll, FLOOR, fetchModel, forgetModel } from '../ragdoll.js';
import { rest } from '../still.js';
import { Item } from '../foods.js';
import { pintSoon } from '../pint.js';
import { shapeSoon } from './moves.js';
import { quality } from '../quality.js';
import * as famtex from '../famtex.js'; import { early } from '../early.js'; import { piecemeal } from '../piecemeal.js';
import { sfx } from '../audio.js';
import { onLeave, picture } from '../pace.js'; import { whenFree } from '../handsfull.js';
import { SMALL_DEVICE } from '../letgo.js';
import { giveData } from '../piccache.js';
import { FOLK_EYES } from './folk_eyes.js';      // (where each of their eyes are, found beforehand: it was a stop of its own as each one first came in)
import { CLUB, clubWorld, PEOPLE as CLUBSPOTS } from '../levels/clubspec.js';
import { FAMILY } from './family.js';
import { PEOPLE, STREET, TALKS } from './npc_people.js';
import { PoolGame, pose as over, cue as along, down } from './npc_pool.js';
import { sipOf } from './sips.js';
import { Walkers } from './walkers.js'; import { ANYBODY } from './walkers_people.js'; import { ride, scoop } from './bonnet.js';
import { ouch, loadOuch } from './ouch.js'; import { join, speaking } from './npcvoice.js'; import { cross, mutter, polite, witness, fist, arms, clench, puddle } from './rude.js'; import { kindOf } from './kinds.js';
import { dip, lidoSpot } from './folk/lido.js';      // (the Christmas Day swimmers)

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _h = V(), _q = new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, UP = new THREE.Vector3(0, 1, 0), X1 = new THREE.Vector3(1, 0, 0);
const AT = './assets/folk/', IN = 42, OUT = 60, pace = () => (Ragdoll.pace ? Ragdoll.pace() : null), rnd = (a, b) => a + Math.random() * (b - a), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), pick = (L) => L[Math.floor(Math.random() * L.length)];
// by the swimming pool, between the loungers and the water: [x, z, facing], and the other place each has a stand
const POOLSIDE = [[-232.1, 85.8, 2.6, -232.5, 88.0], [-231.4, 84.1, -0.4, -231.0, 81.6]];

// ---------------------------------------------------------------- THEIR COLOURS
// Two people can share a model: their clothes and hair are painted pale, and each point says which piece it is (the fourth number of _HEADW: 1 top, 2 under it, 3 trousers, 4 hair,
// 5 shoes, in eighths). Each person's own colours are four bytes a point; nothing else about them is their own.
const REGION = new WeakMap(), PIECE = ['', 'top', 'under', 'legs', 'hair', 'shoes', 'hat', 'bobble', 'skin'], PALE = 0.56;
export function regions(G) { let R = REGION.get(G); if (R !== undefined) return R; let m = null; G.scene.traverse(o => { if (o.isMesh && !m) m = o; }); const a = m && m.geometry.attributes._headw; R = null;
  if (a && a.itemSize > 3) { const n = a.count, A = a.array; R = new Uint8Array(n); if (A instanceof Uint8Array && a.normalized && !a.isInterleavedBufferAttribute) for (let i = 0, o = 3; i < n; i++, o += a.itemSize) { R[i] = Math.round(A[o] / 255 * 8); A[o] = 0; } else for (let i = 0; i < n; i++) { R[i] = Math.round(a.getW(i) * 8); a.setW(i, 0); } }      // (and wiped, once read: to the ragdoll that number's how bare a leg is)
  REGION.set(G, R); return R; }
export function colours(R, dye, n) { const c = new Uint8Array(n * 4), k = new THREE.Color(), by = PIECE.map((p, i) => { const h = i && dye[p]; if (!h) return [191, 191, 191, 0]; k.set(h); return [Math.sqrt(k.r) * 255, Math.sqrt(k.g) * 255, Math.sqrt(k.b) * 255, (i === 1 || i === 6) && dye.white ? 255 : 0]; });
  for (let i = 0, o = 0; i < n; i++, o += 4) { const q = by[R[i]] || by[0]; c[o] = q[0]; c[o + 1] = q[1]; c[o + 2] = q[2]; c[o + 3] = q[3]; } return new THREE.BufferAttribute(c, 4, true); }
const DYE = `{ vec3 dk = vColor.rgb * vColor.rgb * ${(1 / PALE).toFixed(3)}; diffuseColor.rgb = mix( diffuseColor.rgb * dk, diffuseColor.rgb, vColor.a * smoothstep( 0.66, 0.8, diffuseColor.g ) ); }`;      // (vColor.a: a pattern knitted in white stays white)
export function dyed(m) { const was = m.onBeforeCompile, key = m.customProgramCacheKey.call(m); m.vertexColors = true; m.onBeforeCompile = function (s, r) { was.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', DYE); }; m.customProgramCacheKey = () => key + '|neighbours'; return m; }

// ---------------------------------------------------------------- the cues, and the tags over their heads
let CUE = null; export const cueShape = () => CUE || (CUE = (() => { const g = new THREE.CylinderGeometry(0.006, 0.0145, 1.45, 10, 1); g.translate(0, 0.725, 0); const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { k.set(p.getY(i) > 0.7 ? 0xd8b27a : 0x3a2018); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; })());
let CUEMAT = null; export const cueMat = () => CUEMAT || (CUEMAT = new THREE.MeshLambertMaterial({ vertexColors: true }));
function tagArt(cv, name, col) { const g = cv.getContext('2d'); g.clearRect(0, 0, 256, 64); g.font = '900 34px Arial Black, Arial'; const w = Math.min(244, g.measureText(name).width + 40); g.fillStyle = 'rgba(20,4,8,0.78)'; g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.roundRect((256 - w) / 2, 8, w, 48, 24); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 128, 33); }
export const tagPic = (s, name, col) => { tagArt(s.material.map.image, name, col); s.material.map.needsUpdate = true; };      // (somebody else's name on it: crowd.js)
function tagOf(name, col) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; tagArt(cv, name, col); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.userData.redrawn = true; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(0.42, 0.105, 1); s.renderOrder = 11; s.userData.live = true; s.visible = false; return s; }

// ---------------------------------------------------------------- ONE OF THEM
export class Local extends SquadMember {
  constructor(N, P, B, spot) {
    SQUAD[P.id] = { name: P.name, title: '', fail: '', color: P.color, model: AT + P.m + '.glb', modelBody: B, banks: { ...P.lines, up: P.lines.up || P.lines.hit, vegHit: P.lines.hit }, look: {}, voicePitch: P.pitch, walk: P.walk, koMul: 1 };
    // (whoever builds the ragdoll starts it fetching its model, and keeps quiet about when it's done: heard here)
    const L = Ragdoll.prototype.loadModel; let coming = null; Ragdoll.prototype.loadModel = function (u) { return (coming = L.call(this, u)); };
    try { super(N.g.scene, N.g.room, N.g.physics, P.id, [spot.x, spot.z, spot.yaw], N.g); } finally { Ragdoll.prototype.loadModel = L; }
    this.coming = coming; this.rag.ownLevels = true; this.N = N; this.P = P; this.home = spot; this.neighbour = true; this.active = true; this.state = 'idle'; this.cfg.chatterEvery = 1e9; this.cfg.ownLook = true; this.cfg.gestures = P.hands ?? 0.7; this.cfg.koTime = 2.4;
    this.faded = 1; this.fadeTo = 1; this.lod = 0; this.far = null; this.late = 0; this.waveT = 0; this.holdT = 0; this.jumpT = 0; this.flewT = this.boings = 0; this.saidT = 0; this.nextMove = rnd(3, 9); this.met = 0; this.off = 99; this.see = null; this.solid = null; this.have = null;
    // their own way about: the house's walking grid stops at Nan's plot, so out here they go straight, kept out of whatever's solid by the park, as you are
    const room = N.g.room, park = room.park, own = this.room = Object.create(room); own.nav = null; if (park) own.bounds = N.bounds; const near = this.rag.constrain, me = { x: spot.x, z: spot.z };
    this.rag.constrain = (root) => { if (this.seated || this.glide || this.fixed) return; const b = room.bounds; if (root.x > b.x0 && root.x < b.x1 && root.z > b.z0 && root.z < b.z1) near(root); if (park) { const g = park.good; park.good = me; park.push(root, 0.22); park.good = g; } };      // (good: the park's note of where YOU last stood)
    for (const q of this.rag.list) q.body.local = true; this.mem = N.memory(P.id); this.tag = tagOf(P.name, P.color); N.g.scene.add(this.tag);
    if (P.prop === 'cue') { this.cue = new THREE.Mesh(cueShape(), cueMat()); this.cue.castShadow = true; N.g.scene.add(this.cue); } else if (P.prop) { this.prop = new Item(P.prop === 'tea' ? 'coffee' : P.prop).obj; this.prop.scale.setScalar(1); N.g.scene.add(this.prop); }
    { const R = this.rag, was = R.animate; R.animate = (...a) => { this.cup(a[0]); if (this.fistT > 0 || this.rage) clench(this); return was.apply(R, a); }; }
    this.rag.constrainForget && this.rag.constrainForget(); this.rag.placeAt(spot.x, spot.z, spot.yaw); if (spot.h) this.sitAt(spot); this.onEvent = (n) => N.happened(n, this); join(this); dip(this);
  }
  // ---- words
  line(bank) { const L = bank === 'up' && this.how === 'car' && (this.P.lines.ran ? Math.random() < 0.6 && this.P.lines.ran : ANYBODY.ran) || this.P.lines[bank]; if (!L || !L.length) return super.line(bank); return this.fill(this.pickFrom(L)); }
  fill(t, who = '') { return t.replace(/\{you\}/g, this.N.you).replace(/\{who\}/g, who); }
  speak(bank, pri = 3, who = '') { const L = this.P.lines[bank] || (bank === 'back' || bank === 'shot') && ANYBODY[bank]; if (!L || !L.length) return false; const ok = this.say(this.fill(this.pickFrom(L), who), pri); if (ok) this.saidT = this.N.t; return ok; }
  // ---- sat down: the clubhouse's seats aren't the house's, so how high they are comes with the place (Neighbours.seat)
  sitAt(s) { this.rag.placeAt(s.x, s.z, s.yaw); this.seated = true; this.faceYaw = s.yaw; this.life = { k: 'npc', seat: { x: s.x, z: s.z, who: this } }; }
  seatHere() { const s = this.home; return s.info || (s.info = { h: s.h, table: s.h > 0.7 ? 1.08 : s.h > 0.48 ? 0.74 : 0, seat: null, front: s.front || 0.2 }); }
  get atHome() { const r = this.rag.root, s = this.home; return Math.hypot(r.x - s.x, r.z - s.z) < 0.25; }
  // ---- what they do with themselves. (pickSpot: character.js asks where to wander to)
  pickSpot() { const P = this.P; this.nextMove = rnd(7, 16); if (this.rage || this.shot || this.seated || this.have || this.N.scene2 && this.N.scene2.who.includes(this)) return; const you = this.distToPlayer < 3.6 || this.speakT > 0;
    if (!this.home.h && this.home.way && !this.N.scare) { if (you) return; const L = this.home.way.filter(w => Math.hypot(w[0] - this.pos.x, w[1] - this.pos.z) > 0.8); if (L.length) { const w = pick(L); this.faceYaw = null; this.goTo(w[0], w[1], 0.72); this.settle = w[2]; } return; }
    if (!this.atHome) { const s = this.home; if (this.backTo(s.x, s.z, s.yaw, !!s.h) && s.h) this.sitAt(s); this.nextMove = 1.2; } }
  idleTick(dt) {
    const s = this.home, N = this.N; if (this.glide) return; if (this.rage) { this.busyHands = true; this.activity = null; return; } if (this.shot) { this.busyHands = true; this.activity = null; this.nextMove = 3; return; }      // (his go at the pool table: npc_pool.js has him)
    // (knocked off their stool: straight back to it once they're up, however many goes it takes)
    if ((s.h || !s.way) && !this.atHome && !this.seated && this.t - (this.upAt || 0) > 1.6 && this.nextMove > 1.2) this.nextMove = 0.4;
    if (s.h && this.atHome && !this.seated && !this.glide) this.sitAt(s);
    if (this.seated && s.h) this.faceYaw = s.yaw;
    // stood at something: facing it, till there's somebody to talk to
    else if (!s.way) this.faceYaw = this.distToPlayer < (this.P.does === 'serve' ? 5 : 2.6) && this.speakT > -1 && N.t - this.saidT < 7 ? null : this.atHome ? s.yaw : null;
    this.busyHands = !!this.have || this.waveT > 0 || this.holdT > 0.02 || this.fistT > 0;
    this.activity = this.have || this.waveT > 0 ? null : this.prop && this.P.prop !== 'glass' ? 'drink' : this.P.does === 'garden' && !this.prop && this.speakT <= 0 && this.distToPlayer > 3 && (this.t + this.idPh) % 31 < 11 ? 'watch' : null;
  }
  get idPh() { return this.P.id.charCodeAt(1) * 1.7; }
  get kind() { return kindOf(this); }      // (how strong they are, and what they do if you hit them: kinds.js)
  personalityPose(t) {
    super.personalityPose(t); const r = this.rag, w = Math.min(1, this.waveT * 4, (1.9 - this.waveT) * 4 + 0.05);
    if (this.P.does === 'serve' && this.activity === null && !this.waveT && !(this.speakT > 0) && !this.have && this.atHome) { const k = Math.sin(t * 7) * (((t + 2) % 9) < 6 ? 1 : 0); r.aim('uArmL', 0.18, -0.85, 0.5); r.aim('lArmL', -0.42, 0.18, 0.9); r.aim('uArmR', -0.2, -0.8, 0.55); r.aim('lArmR', 0.42 + k * 0.12, 0.26 + k * 0.05, 0.86); }      // (polishing a glass)
    if (this.waveT > 0) this.mug(); if (this.waveT > 0 && w > 0.05) { r.aim('uArmL', 0.62, 0.05, 0.45); r.aim('lArmL', 0.12 + Math.sin(t * 9.5) * 0.42, 1, 0.22); }
    if (this.cue && !this.seated) { r.aim('uArmR', -0.28, -0.8, 0.5); r.aim('lArmR', -0.12, 0.42, 0.9); if (this.shot) over(this, this.shot); }
    if (this.rage) arms(this, t); else if (this.fistT > 0 && !this.shot) fist(this, t);
    // taking something off you, and having it
    const H = this.have; if (H) { const u = H.t; if (u < 1.2) { r.aim('uArmR', -0.12, -0.55, 0.75); r.aim('lArmR', -0.02, 0.12, 1); } else if (H.eat && u < 3.4) { r.aim('uArmR', -0.18, -0.28, 1); r.aim('lArmR', 0.36, 1, -0.22); } else { r.aim('uArmR', -0.2, -0.95, 0.3); r.aim('lArmR', -0.05, 0.1, 1); } }
    else if (this.holdT > 0.02) { const k = Math.min(1, this.holdT * 3); r.aim('uArmR', -0.12, -1 + 0.42 * k, 0.15 + 0.6 * k); r.aim('lArmR', -0.02, -0.6 + 0.72 * k, 1); }
    if (this.jumpT > 0) { const k = Math.sin(Math.min(1, this.jumpT / 0.5) * Math.PI); r.bob += 0.07 * k * (this.seated ? 0.3 : 1); r.aim('uArmL', 0.55, 0.1, 0.5); r.aim('lArmL', -0.1, 1, 0.15); r.aim('uArmR', -0.55, 0.1, 0.5); r.aim('lArmR', 0.1, 1, 0.15); }
  }
  // (talking or waving with a mug or a pint in the other hand: it stays up in front of them, over the table, not down through it)
  mug() { if (!this.prop || this.P.prop === 'glass' || this.have || this.holdT > 0.02) return; const r = this.rag; r.aim('uArmR', -0.15, -1, 0.3); r.aim('lArmR', -0.05, 0.1, 1); }
  talkPose(t) { super.talkPose(t); this.mug(); }
  walkPose(dt, v, k) { super.walkPose(dt, v, k); if (this.rage) arms(this, this.t); }
  wave() { this.waveT = 1.9; }
  // ---- knocked about: remembered (and told to the others: Neighbours.happened)
  knockOut(line) { super.knockOut(line); this.pendingLine = 'up'; this.lost(); }
  grabbed(p) { this.lost(); super.grabbed(p); }
  released() { if (this.gone) return; super.released(); if (this.pendingLine) this.pendingLine = 'up'; if (this.rag.mode === 'ragdoll' && this.rag.speed() > 4) { this.air = 0.01; ouch(this, 'wah'); cross(this, 'thrown'); } }
  // (bite: nothing polite's started, as there's something else coming: rude.js. it: what they've been hit with, if it was food or a drink)
  bite() { if (!polite(this)) this.speakT = Math.max(this.speakT, 0.51); }
  slap(p, at, v) { if (!(this.slapCool > 0)) this.bite(); const r = super.slap(p, at, v); if (r) { cross(this, this.down ? 'wallop' : 'light', ouch(this, 'ow')); this.N.happened('hit', this); } return r; }
  hitBy(p, at, i, veg, it) { this.bite(); const r = super.hitBy(p, at, i, veg), D = it && it.def; cross(this, D && !D.prop && !D.cracker ? (D.drink ? 'wet' : 'food') : this.down ? 'wallop' : 'light', ouch(this, this.down ? 'oof' : 'ow', this.down ? 1 : 0.7)); this.N.happened('hit', this); return r; }
  // stung by a shot that hasn't finished them (power: how much of one of them it is, as it is with the police): a yelp, and they're still stood there. false: that's them done for
  stung(dir, power) { if (this.t - (this.stungT ?? -99) > 12) this.hp = 1; this.stungT = this.t; this.hp -= power; if (this.hp <= 0) return false; this.flinch(dir, 0.5 + power * 0.6); this.jumpT = Math.max(this.jumpT, 0.4); if (!cross(this, 'light', ouch(this, 'ow')) && this.speakT <= 0 && Math.random() < 0.6) this.N.later(0.5, () => { if (!this.gone && !this.down) this.speak('shot', 5); }); this.N.happened('hit', this); return true; }
  // sent flying: by a car, or by something going bang (v: how fast, and which way. how: 'car' | 'blast' | 'bounce' | 'shot'). Over they go, whatever they were at, and they're up again after with something to say about it.
  // Unless that's them done for (out): then they lie there seeing stars, as the police do, till they go in a puff; and they're back where they belong in a bit (Neighbours.putAway)
  launch(v, how = 'car', out = false) { if (this.gone || this.state === 'grabbed' || this.faded < 0.5) return false; const r = this.rag, first = !(this.state === 'ko' && this.flewT > 0); this.lost(); if (first) this.knockOut('hit'); else { this.state = 'ko'; if (r.mode !== 'ragdoll') r.setMode('ragdoll', 0); } this.stateT = 0; this.flewT = 6; this.how = how; if (out && !this.out) { this.out = true; this.outT = 0; } if (first || !(this.air > 0)) { this.air = 0.01; ouch(this, how === 'shot' ? 'oof' : Math.hypot(v.x, v.y, v.z) > 6 ? 'wah' : 'oof'); } r.flung = how !== 'shot'; this.boings = how === 'bounce' ? 3 : 0;
    if (v.car) { scoop(r, v.car, v.w, v.g, v.m); this.rideT = 0; this.rideK = v.m; } else r.shove(v.x, v.y, v.z); const l = Math.hypot(v.x, v.z) || 1, k = Math.min(1, Math.hypot(v.x, v.y, v.z) / 9) * (how === 'shot' ? 0.4 : 1), top = how === 'car' ? r.parts.chest : r.parts.head, p = top.body.position; if (!v.car) r.hit(top, _a.set(p.x, p.y, p.z), _b.set(v.x / l * 22 * k, 10 * k, v.z / l * 22 * k));
    if (first) { if (how !== 'shot' && this.rag.mesh) this.showLine(this.fill(this.pickFrom(this.P.lines.launched || ['Waaaaaah!'])), 6, 0); this.pendingLine = this.out ? null : 'up'; cross(this, how === 'car' ? 'car' : how === 'shot' ? 'wallop' : 'thrown', 0.5); this.N.happened('flung', this); } return true; }
  lost() { if (this.have) this.N.drop(this); this.waveT = this.holdT = 0; this.shot = null; this.crouchK = 0; }
  // ---- every picture
  update(dt, ctx) {
    this.waveT = Math.max(0, this.waveT - dt); this.jumpT = Math.max(0, this.jumpT - dt); if (this.fistT > 0) this.fistT -= dt; super.update(dt, ctx); if (this.cross || this.rage) mutter(this, dt); if (this.rideT > 0 && this.bubble) this.bubble.material.opacity = 0; else if (this.bubble && this.bubble.material.opacity === 0) this.bubble.material.opacity = 1; const p = this.pos, F = FLOOR.at; this.fx.position.y = F ? F(p.x, p.z) || 0 : 0;
    // (nobody starts getting up while they're still going through the air; a ray gun's lot come back up a few times first)
    if (this.flewT > 0) { this.flewT -= dt; const r = this.rag, q = r.parts.pelvis.body; if (this.state !== 'ko') { this.flewT = 0; this.boings = 0; } else { if (r.speed() > 1.6) this.stateT = Math.min(this.stateT, 0.9); if (this.boings > 0 && this.stateT > 0.2 && q.velocity.y < 0.4 && q.position.y - (F ? F(p.x, p.z) || 0 : 0) < 0.36) { const k = [0.42, 0.62, 0.85][--this.boings]; sfx('boing', p, 0.4 + k * 0.5); for (const b of r.list) { b.body.velocity.y = Math.max(b.body.velocity.y, 6 * k); b.body.velocity.x *= 0.9; b.body.velocity.z *= 0.9; } } } }
    // (coming down: a thud, whatever's on the ground flying up, and an oof; then a groan or two, lying there; and a grunt getting up)
    { const r = this.rag, q = r.parts.pelvis.body; if (this.state === 'ko' && r.mode === 'ragdoll') { if (this.air > 0) { this.air += dt; const y = q.position.y - (F ? F(p.x, p.z) || 0 : 0), v = r.speed(); if (this.air > 0.22 && (y < 0.34 || y < 0.6 && v < 2)) { const hard = Math.min(1, 0.35 + v / 9); this.air = 0; this.moanT = rnd(0.8, 1.5); sfx('body_fall', q.position, hard); this.N.g.crumbs.burst(_h.set(q.position.x, q.position.y - 0.15, q.position.z), DUST, Math.round(6 + 12 * hard), 0.8 + hard); const o = hard > 0.5 ? ouch(this, 'oof', 0.9) : 0; if (this.cross) this.cross.wait = Math.max(0.35, o + 0.15); } } else if (this.moanT > 0 && (this.moanT -= dt) <= 0) { if (this.cross || speaking(this)) this.moanT = 0.7; else { ouch(this, 'groan'); this.moanT = this.out && this.outT < 2 ? rnd(2.2, 3) : 0; } } }      // (never in the middle of what they're telling you)
      else { if (this.moanT !== undefined && this.state === 'recover') { this.moanT = undefined; if (!speaking(this)) ouch(this, 'up'); } this.air = 0; } }
    if (this.out) { if (this.state !== 'ko' || this.rag.mode !== 'ragdoll') { this.out = this.leaving = false; if (this.fadeTo === 0) this.fadeTo = 1; } else { this.outT += dt; this.stateT = Math.min(this.stateT, 1.2); if (!this.leaving && (this.outT > 4.6 && this.rag.speed() < 0.5 || this.outT > 9)) { this.leaving = true; this.fadeTo = 0; sfx('ph_poof', p, 0.6); this.N.g.crumbs.burst(_h.set(p.x, p.y + 0.15, p.z), PUFF, 16, 1.3); } } }
    if (this.settle !== undefined && this.state === 'idle' && !this.down) { this.faceYaw = this.settle ?? null; this.settle = undefined; }
    // (flying, being carried or lying there: kept out of the homes, the walls and the hedges, a part at a time, as anything thrown out here is)
    const K = this.N.g.room.park; if (K && this.rag.mode === 'ragdoll') for (const q of this.rag.list) K.bounce(q.body.position, q.body.velocity, Math.min(0.14, (q.radius || 0.08) * 0.8));
    if (this.cue) this.placeCue(); const H = this.have; if (H) { H.t += dt; const it = H.it; const Q = H.eat && it.def.drink && this._sip && this._sip.m === it.obj ? this._sip : null, k = Math.min(1, 0.12 + H.t * 1.5); if (Q) { _b.copy(it.pos); _q.copy(it.obj.quaternion); Q.place(); if (k < 1) { it.obj.position.lerpVectors(_b, _c.copy(it.obj.position), k); it.obj.quaternion.copy(_q.slerp(it.obj.quaternion, k)); } if (it.obj.position !== it.pos) it.pos.copy(it.obj.position); } else { this.rag.grip('lArmR', _a); it.pos.lerp(_a, k); if (it.obj.position !== it.pos) it.obj.position.copy(it.pos); } if (H.eat && H.t > (Q ? 2.7 : 2.3) && !H.bit) { H.bit = true; const h = this.headPos(_h); sfx(it.def.drink ? 'gulp' : 'chomp', h, 0.8); if (!it.def.drink) this.N.g.crumbs.burst(h, ['#d9a35c', '#fff1cf'], 8, 0.8); } if (H.t > (Q ? 5 : H.eat ? 3.2 : 4.5)) this.N.finish(this); }
  }
  // the cue: stood on its end in the hand, or down along the shot
  placeCue() { const c = this.cue, R = this.rag.grip('lArmR', _a), f = FLOOR.at ? FLOOR.at(R.x, R.z) || 0 : 0, k = down(this.shot); c.visible = !this.down && this.faded > 0.5; if (k > 0) along(this.shot, c); if (k >= 1) return; _b.set(R.x, Math.max(f + 0.01, R.y - 1.12), R.z); _q.setFromAxisAngle(X1, 0.03); if (k > 0) { c.position.lerp(_b, 1 - k); c.quaternion.slerp(_q, 1 - k); } else { c.position.copy(_b); c.quaternion.copy(_q); } }
  // ---- what's drawn of them
  fade(k) { if (k === this.faded) return; this.faded = k; const m = this.rag.mesh; if (m && this.see) { m.material = k < 1 ? this.see : this.solid; this.see.opacity = k; m.visible = k > 0.01; } const on = k > 0.5; if (this.prop) this.prop.visible = on; if (this.cue) this.cue.visible = on; this.fx.children[0].material.opacity = k; if (!on) { this.bubble.visible = false; this.tag.visible = false; } }
  // A CUP IN THE HAND, theirs or one you've given them: held level in front of them, and a proper mouthful now and then (sips.js); the fingers and the thumb go round it
  cup(dt = 1 / 60) {
    const r = this.rag, hp = r.handPose && r.handPose.lArmR, H = this.have, it = H && H.eat && H.it.def.drink ? H.it.obj : null, own = !H && this.prop && this.P.prop === 'tea' ? this.prop : null, m = it || own; if (!hp || !r.handAxes || !r.handAxes.lArmR || !m && !this._sip) return;
    const S = sipOf(this), on = !!m && !this.down && r.mode === 'anim' && this.faded > 0; if (on && m !== S.m) { S.lift = S.tip = 0; S.take(m); } this.gripK = clamp((this.gripK || 0) + (on ? 5 : -7) * dt, 0, 1);
    if (!on) { if (S.lift > 0) S.let(); if (!this.gripK) return; } const k = this.gripK, z = S.R && S.R.th < 0.02 ? 1.5 : 1; hp.curl = hp.mid = 0.5 * k * z; hp.thumb = 0.42 * k; hp.opp = 0.35 * k; if (!on) return;
    // (when: one they've been given, as soon as they've got it; their own tea, every so often, but never while they're talking, walking or waving)
    let want = false; if (it) want = H.t > 0.9 && H.t < 3.5; else if (this.state !== 'idle' || this.speakT > 0 || this.waveT > 0 || this.holdT > 0.02) this.sipIn = Math.max(this.sipIn || 0, 1.2); else { this.sipIn = (this.sipIn ?? rnd(1, 6)) - dt; want = this.sipIn < 0; if (this.sipIn < -2.7) this.sipIn = rnd(4, 9); }
    S.step(dt, want, it ? clamp(H.t / 0.6, 0, 1) : k * (1 - clamp(this.holdT * 3, 0, 1))); this.sip = S.lift; }
  placeProp(dt, ctx) { if (this.prop && this.have) { this.prop.visible = false; return; } super.placeProp(dt, ctx); if (this.prop && this.P.prop === 'tea' && this.prop.visible && this._sip && this._sip.m === this.prop) this._sip.place(); if (this.prop && (this.faded < 0.5 || this.down)) this.prop.visible = false; }
  level(i) { if (i === this.lod || !this.far) return; this.lod = i; this.rag.mesh.geometry = this.far[i]; }
  dispose() {
    if (this.gone) return; this.gone = true; if (this.have) this.N.drop(this); const r = this.rag, w = this.N.g.physics.world; this.state = 'ko'; for (const k of w.constraints.slice()) if (r.list.some(p => p.body === k.bodyA || p.body === k.bodyB)) w.removeConstraint(k);      // (whoever's got hold of them lets go)
    r.qlod = null; super.dispose(); w.addBodyEvent.body = w.removeBodyEvent.body = null;      // (cannon remembers the last body put in and taken out: enough to keep a whole person in memory)
    this.bubbleTex.dispose(); this.bubble.material.dispose(); for (const s of this.stars) s.material.dispose(); this.fx.children[0].geometry.dispose(); this.fx.children[0].material.dispose(); this.tag.removeFromParent(); this.tag.material.map.dispose(); this.tag.material.dispose(); if (this.cue) this.cue.removeFromParent();
    if (this.far) for (const g of this.far) { for (const k in g.attributes) if (k !== 'color') delete g.attributes[k]; g.index = null; g.userData.keep = false; g.dispose(); }      // (only what's their own: the points themselves are shared with whoever else has this model)
    if (r.mesh) { r.mesh.skeleton.dispose(); for (const m of [this.solid, this.see]) if (m) m.dispose(); } delete SQUAD[this.P.id]; this.life = this.lookAt = null;
  }
}

// ---------------------------------------------------------------- ALL OF THEM
const NEAR = [1.9, 5.5, 13], _L = [], DUST = ['#8d8371', '#a89c86', '#6f6757'], PUFF = ['#ffffff', '#f4f1e6', '#ffe9a8'];
export class Neighbours {
  constructor(g, o) {
    this.g = g; this.o = o; this.t = 0; this.on = []; this.kept = []; this.all = []; loadOuch(); this.mem = new Map(); this.shapes = new Map(); this.due = this.lodDue = 0; this.inT = 0; this.busy = null; this.run = {}; this.quiet = 0; this.talkDue = 12; this.scare = 0; this.scene2 = null; this.shots = 1e9; this.was = V(); this.speed = 0; this.ctx = { head: null, mouth: null, fwd: null };
    const park = g.room.park, b = g.room.bounds; this.bounds = park && park.outer ? { ...b, x0: park.outer.x0, x1: park.outer.x1, z0: park.outer.z0, z1: park.outer.z1 } : b; if (park) this.fences();
    this.who = (park ? PEOPLE : STREET).map(P => ({ P, spot: this.spotOf(P), about: Math.random() < (P.odds ?? 1), roll: rnd(120, 260), wait: 0 }));
    const me = FAMILY[g.me]; this.you = me ? (g.me === 'joan' ? 'Joan' : me.name) : 'you'; LIVE = this; this.game = new PoolGame(this); this.walkers = park ? new Walkers(this) : null; this.party = this.porch = this.round = null; puddle(this);
  }
  // The house's physics has a wall right round Nan's plot, going on for ever each way: two hundred metres off, by the pool, somebody falling over would be on the wrong side of
  // it, and thrown back towards the house. So those walls (not the ground) are nothing to do with the neighbours
  fences() { const w = this.g.physics.world, B = w.broadphase, was = B.needBroadphaseCollision, n = new CANNON.Vec3(); if (B.fences) return; B.fences = true; for (const b of w.bodies) if (b.type === CANNON.Body.STATIC && b.shapes[0] instanceof CANNON.Plane) { b.quaternion.vmult(new CANNON.Vec3(0, 0, 1), n); if (n.y < 0.5) b.fence = true; }
    B.needBroadphaseCollision = function (a, b) { if (a.fence ? b.local : b.fence && a.local) return false; return was.call(this, a, b); }; }
  memory(id) { let m = this.mem.get(id); if (!m) this.mem.set(id, m = { met: false, sore: 0, soreT: 0, gifts: 0, seen: -999, warned: false }); return m; }
  // where somebody's place is, in the game's metres
  spotOf(P) { const A = P.at; if (A.club !== undefined) { const s = CLUBSPOTS[A.club], [x, z] = clubWorld(s.x, s.z); return { x, z, yaw: s.ry + CLUB.ry, h: s.h || 0, club: true }; }
    if (A.lido) return lidoSpot(P, this.g.room.park.pool);
    if (A.pool !== undefined) { const [x, z, yaw, x1, z1] = POOLSIDE[A.pool]; return { x, z, yaw, h: 0, way: [[x, z, yaw], [x1, z1, 1.45]] }; }
    if (A.over) { const r = this.g.room.zones.road, n = this.g.room.over || null; const x = n ? n.x : (r.x0 + r.x1) / 2 + 1.5, z = n ? n.z : r.z1 - 0.7; return { x, z, yaw: Math.PI, h: 0, way: [[x, z, Math.PI], [x + 2.2, z, Math.PI], [x - 1.8, z, Math.PI]] }; }
    return { x: A.x, z: A.z, yaw: A.yaw, h: 0, way: P.way && P.way.map((w, i) => [w[0], w[1], i ? undefined : A.yaw]) }; }
  get lite() { return SMALL_DEVICE || this.g.renderer.xr.isPresenting || !(quality.tier === 'high' || quality.tier === 'ultra'); }

  // ---------------------------------------------------------------- every picture
  update(dt) {
    this.t += dt; const g = this.g, h = g.player.head, on = this.on; if ((this.due -= dt) <= 0) { this.speed = Math.hypot(h.x - this.was.x, h.z - this.was.z) / Math.max(0.1, 0.5 - this.due); this.was.copy(h); this.due = 0.5; this.think(h); } if (this.party) this.party.update(dt, h); if (this.porch) this.porch.update(dt, h); if (this.round) this.round.update(dt, h); if (!on.length && !this.all.length) return;
    // (them and the family together, for whatever can be done to anybody: hits, slaps, taps, grabs)
    const A = this.all; let n = 0; for (const c of g.cast) A[n++] = c; for (const c of on) if (c.faded >= 1 && c.fadeTo >= 1) A[n++] = c; A.length = on.length ? n : 0; if (on.length) { if (g.player.cast === g.cast) g.player.cast = A; } else if (g.player.cast === A) g.player.cast = g.cast; if (!on.length) return;
    const G = g.dream && g.dream.guns, shots = G ? G.fired | 0 : 0; if (shots > this.shots) this.bang(h); this.shots = shots;      // (the secret bit: they jump at it)
    const X = this.ctx; X.head = h; X.mouth = g.player.mouth || h; X.fwd = g.player.fwd; this.quiet = Math.max(0, this.quiet - dt); this.scare = Math.max(0, this.scare - dt); if ((this.lodDue -= dt) <= 0) this.levels();
    for (let i = on.length - 1; i >= 0; i--) { const c = on[i]; if (c.fadeTo !== c.faded) { c.fade(c.fadeTo > c.faded ? Math.min(1, c.faded + dt * 1.6) : Math.max(0, c.faded - dt * 1.6)); if (c.faded === 0 && c.fadeTo === 0) { if (c.crowd) c.crowd.puffed(c); else if (c.leaving) this.putAway(c); else this.drop1(c); continue; } }      // (crowd: one of a crowd's, only lent: crowd.js)
      // (behind you, or well off: worked out every third picture, with the time saved up, as the family are)
      const dx = c.pos.x - h.x, dz = c.pos.z - h.z, d = c.off = Math.hypot(dx, dz), f = X.fwd, seen = d < 3 || !f || (dx * f.x + dz * f.z) / (d * (Math.hypot(f.x, f.z) || 1)) > 0.25; c.late += dt; if (!c.down && c.rag.mode === 'anim' && !c.have && (!seen || d > 22) && ++c.skip % 3 && c.late < 0.15) { if (!seen) rest(c.rag); continue; } const k = Math.min(0.12, c.late); c.late = 0; c.skip = 0; c.update(k, X); if (!c.down) this.mind(c, k, h, d);
      const hd = c.headPos(_h), v = c.tag; v.visible = c.faded === 1 && !c.bubble.visible && d < 9 && d > 0.6; if (v.visible) v.position.set(hd.x, hd.y + 0.27, hd.z); }
    if (this.walkers) this.walkers.update(dt); if (this.lido) this.lido.update(dt, h); this.cars(dt);
    const CL = g.room.park && g.room.park.club; if (CL) this.game.update(dt, CL.near ? CL.pool : null); this.hands(h); this.chats(dt, h);
  }
  // twice a second: who should be here?
  think(h) {
    const g = this.g, R = g.room, roam = this.o.mode() === 'roam'; if (!roam) { if (this.on.length || this.kept.length || this.busy) this.clear(); return; }
    if (R.indoors && R.indoors(h.x, h.z)) { this.inT += 0.5; if (this.inT > 15 && (this.on.length || this.kept.length || this.busy)) this.tidy(R); return; } this.inT = 0;
    const club = R.park && R.park.club, inClub = !!(club && club.near && club.inside(h.x, h.z)), W = this.walkers, B = this.party, most = B && B.C && B.C.on && inClub ? (this.lite ? 2 : 5) : (this.lite ? inClub || W && !(g.dream && g.dream.on) ? 6 : 5 : W ? 12 : 9); _L.length = 0; if (W) W.think(h);
    if (this.kept.length) this.returns(h, inClub);
    if (!this.brawl && !this.brawlAsked && this.on.length && this.t > 6 && !this.busy) { this.brawlAsked = true; import('./brawl.js').then(m => { if (LIVE === this) this.brawl = m.join(this); }).catch(e => console.warn('fighting back', e)); }      // (hit them and some fight back, some run for it: brawl.js)
    if (!B && !this.partyAsked && R.park && R.placeId !== 'tewkes' && Math.hypot(h.x - CLUB.x, h.z - CLUB.z) < 125) { this.partyAsked = true; import('./club_busy.js').then(m => { if (LIVE === this) this.party = new m.BusyClub(this); }).catch(e => console.warn('the clubhouse crowd', e)); }      // (the clubhouse, packed: club_busy.js)
    if (!this.porchAsked && R.park && R.placeId !== 'tewkes') { this.porchAsked = true; import('./folk/out.js').then(m => { if (LIVE === this) this.porch = new m.Out(this); }).catch(e => console.warn('the porches', e)); }      // (out on their porches, and going round the park: folk/out.js)
    if (!this.roundAsked && R.park && R.placeId !== 'tewkes' && this.t > 6) { this.roundAsked = true; import('./round/round.js').then(m => { if (LIVE === this) this.round = new m.Round(this); }).catch(e => console.warn('round the park', e)); }      // (whoever's out on the roads: round/round.js)
    for (const w of this.who) { const s = w.spot, c = w.c; if (c && (c.kept || c.leaving)) continue; if (s.club && B && B.has(w.P.id)) { if (c) c.fadeTo = 0; continue; } w.d = (c ? Math.hypot(c.pos.x - h.x, c.pos.z - h.z) : Math.hypot(s.x - h.x, s.z - h.z)) - (s.club && inClub ? 100 : s.first || 0); if (w.out) { if (w.rest) { if (c && !c.down) c.fadeTo = 0; continue; } if (!inClub) w.d = Math.min(w.d, 14); } if (!c && (w.roll -= 0.5) < 0) { w.roll = rnd(120, 260); w.about = Math.random() < (w.P.odds ?? 1); } if (w.wait > 0) w.wait -= 0.5;
      if (c) { const d = w.out ? 0 : Math.hypot(c.pos.x - h.x, c.pos.z - h.z); if (d > OUT || (s.club && !(club && club.near) && !c.down)) { c.fadeTo = 0; continue; } }
      else if (!w.about || w.wait > 0 || w.d > (s.club ? 26 : IN) || (w.out && s.x > 9e5) || (s.club && !(club && club.near && club.inside(s.x, s.z)))) continue; let i = 0; while (_L[i] && _L[i].d - (_L[i].c ? 4 : 0) <= w.d - (c ? 4 : 0)) i++; _L.splice(i, 0, w); }
    _L.forEach((w, i) => { const c = w.c; if (c) { if (i >= most && !c.down && !c.have && (c.off > 5 || inClub)) { c.fadeTo = 0; if (c.faded === 0) this.drop1(c); } else if (i < most && c.fadeTo === 0 && c.faded > 0) c.fadeTo = 1; } });
    if (!this.busy && this.speed < 9) for (let i = 0; i < Math.min(most, _L.length); i++) if (!_L[i].c) { if (this.on.reduce((n, c) => n + (c.crowd ? 0 : 1), 0) + this.kept.length < most) this.bring(_L[i]); break; }
  }
  // sat at the clubhouse: on the very chair or stool that's there, at its measured height (the clubhouse's own list: levels/clubin.js), so nobody floats over it or sinks in
  seat(s) { if (!s.club || !s.h || s.real) return; const K = this.g.room.park && this.g.room.park.club; let b = null, bd = 0.45; for (const q of K ? K.seats() : []) { const d = Math.hypot(q.x - s.x, q.z - s.z); if (d < bd) { bd = d; b = q; } } if (b) { s.x = b.x; s.z = b.z; s.yaw = b.yaw; s.h = b.h; s.front = b.front; s.info = null; s.real = true; } }
  // one of them made: fetched, skinned a step at a time, coloured, its shader made off to one side. Out of sight till it's wanted. (crowd.js makes its spare ones this way too)
  // (nobody's model's let go of while somebody who has it is still being made, from the very start: their pictures would be off the chip and the page's own copies gone, and there'd be nothing to send)
  async make(P, spot, gone = () => false) {
    const M = this.makes || (this.makes = new Map()), m = P.m; M.set(m, (M.get(m) || 0) + 1); let c = null;
    try { return c = await this.made(P, spot, gone); } finally { const n = M.get(m) - 1; if (n > 0) M.set(m, n); else M.delete(m); if (!c) this.release(m); }
  }
  async made(P, spot, gone) {
    const g = this.g, url = AT + P.m + '.glb'; let c = null;
    try {
      if (!this.bodies) this.bodies = await (await fetch(AT + 'folk.json')).json(); const G = await fetchModel(url); if (gone()) return null; regions(G); await pace(); if (gone()) return null;
      if (P.prop === 'pint') { await pintSoon(pace); if (gone()) return null; } this.seat(spot); c = new Local(this, P, this.bodies[P.m], spot); c.rag.group.visible = false; c.fx.visible = false; await c.coming; await pace(); if (gone() || !c.rag.mesh) throw null; if (c.rag.finKey && c.rag.rig && c.rag.rig.lids) { giveData('eyes|' + c.rag.finKey, FOLK_EYES[P.m]); c.rag.rig.lids.set(0); await pace(); } await shapeSoon(c.rag, pace); if (gone()) throw null; await this.dress(c, G, url); if (gone()) throw null;
      if (!this.warm && g.renderer.compileAsync) { const m = c.rag.mesh; for (const q of [c.solid, c.see]) { m.material = q; c.rag.group.visible = true; const p = g.renderer.compileAsync(c.rag.group, g.camera, g.scene).catch(() => {}); c.rag.group.visible = false; await p; if (gone()) throw null; } this.warm = true; }
      if (!(c.solid.map && c.solid.map.userData.astc)) { const S = this.shapes.get(P.m); if (S) S.crowd = (S.crowd || 0) + 1; try { await early(c.rag.mesh, [], () => !gone()); } finally { if (S) S.crowd--; } if (gone()) throw null; }      // (plain pictures, 32 MB of them, and their shape: to the chip a bit at a time, or they'd all go in the first picture you see them in. A headset's come packed, and small: they're no trouble, and waiting for this only kept whoever it was from coming)
      else { const S = this.shapes.get(P.m); if (S) { S.crowd = (S.crowd || 0) + 1; try { await piecemeal(g.renderer, g.scene, S.g0, () => !gone(), () => whenFree(picture)); } finally { S.crowd--; } } if (gone()) throw null; }      // (but their shape's over a megabyte, and it did go in the first picture: so that's sent by itself, in three)
      c.faded = 0.99; c.fade(0); c.skip = 0; famtex.settle(url, g.renderer, pace).catch(() => {}).then(() => { const S = famtex.setOf(url); if (S && S.full) S.hi = null; }); return c;      // (S.hi: the file it came in, not wanted once it's sent)
    } catch (e) { if (c) c.dispose(); throw e; }
  }
  // and in it comes
  async bring(w) {
    const run = this.run, P = w.P, gone = () => this.run !== run; this.busy = P;
    try { const c = await this.make(P, w.spot, gone); if (!c) return; c.fadeTo = 1; c.rag.group.visible = c.fx.visible = true; w.c = c; c.w = w; this.on.push(c); }
    catch (e) { if (this.run === run) this.busy = null; this.release(P.m); w.wait = 30; if (e && !gone()) console.warn('neighbour', P.id, e); } finally { if (this.run === run) this.busy = null; }
  }
  async dress(c, G, url) {
    const m = c.rag.mesh, id = c.P.m, R = regions(G); let S = this.shapes.get(id);
    if (!S) { const g0 = m.geometry, L = [g0.index]; for (let i = 1; i < 4; i++) { const o = G.scene.getObjectByName('far' + i); if (!o) break; L.push(o.geometry.index); } g0.userData.keep = true; S = { g0, L, url }; this.shapes.set(id, S); }
    else if (m.geometry !== S.g0) m.geometry.dispose();
    const g0 = S.g0, col = colours(R && R.length === g0.attributes.position.count ? R : new Uint8Array(g0.attributes.position.count), c.P.dye || {}, g0.attributes.position.count);
    c.far = S.L.map(ix => { const x = new THREE.BufferGeometry(); for (const k in g0.attributes) x.setAttribute(k, g0.attributes[k]); x.setAttribute('color', col); x.setIndex(ix); x.boundingSphere = g0.boundingSphere; x.boundingBox = g0.boundingBox; x.userData.keep = true; return x; }); m.geometry = c.far[0]; c.lod = 0; c.level(Math.min(2, c.far.length - 1));
    c.solid = dyed(m.material); const f = m.material.clone(); f.onBeforeCompile = m.material.onBeforeCompile; f.customProgramCacheKey = m.material.customProgramCacheKey; f.alphaHash = true; c.see = f;
  }
  // done for, and gone in a puff: kept by, out of sight and out of everybody's way, so they've not to be fetched and dressed all over again
  putAway(c) { for (const L of [this.on, this.all]) { const i = L.indexOf(c); if (i >= 0) L.splice(i, 1); } if (this.scene2 && this.scene2.who.includes(c)) this.scene2 = null; c.kept = true; c.backIn = rnd(14, 24); c.out = c.leaving = false; c.pendingLine = null; c.updateStars(false, c.pos); const r = c.rag; r.setMode('anim'); r.flung = false; for (const q of r.list) { q.body.velocity.setZero(); q.body.angularVelocity.setZero(); q.body.position.y -= 80; q.body.aabbNeedsUpdate = true; } r.group.visible = c.fx.visible = false; c.tag.visible = c.bubble.visible = false; this.kept.push(c); }
  // back again, right as rain: at home if they've a home, or along the road if they were out for a walk. When you're not looking, if you'll look the other way for a second
  returns(h, inClub) { const R = this.g.room, club = R.park && R.park.club, f = this.g.player.fwd, fl = Math.hypot(f.x, f.z) || 1; for (let i = this.kept.length - 1; i >= 0; i--) { const c = this.kept[i], w = c.w, s = c.home; c.backIn -= 0.5; if (!w || !w.out && Math.hypot(s.x - h.x, s.z - h.z) > OUT || s.club && !(club && club.near)) { this.drop1(c); continue; } if (c.backIn > 0 || w.rest) continue;
      if (w.out) { if (!this.walkers.place(w, h)) continue; } else { const dx = s.x - h.x, dz = s.z - h.z, d = Math.hypot(dx, dz); if (d < 1.2 || (c.backIn > -9 && d < 26 && (dx * f.x + dz * f.z) / (d * fl) > 0.2)) continue; }
      this.kept.splice(i, 1); c.kept = false; c.mem.back = true; c.hp = 1; c.met = 0; c.flewT = c.boings = c.air = 0; c.moanT = undefined; c.how = null; c.path = null; c.state = 'idle'; c.stateT = 0; c.speakT = 0; c.late = 0; c.seated = false; c.faceYaw = null; c.settle = undefined; c.nextMove = 4; c.rag.group.visible = c.fx.visible = true; if (w.out) this.walkers.put(w); else { c.rag.placeAt(s.x, s.z, s.yaw); if (s.h) c.sitAt(s); c.fadeTo = 1; } this.on.push(c); return; } }
  // gone: and if nobody else has that model, the model too
  drop1(c) { if (c.crowd) return c.crowd.back(c, true); const i = this.on.indexOf(c); if (i >= 0) this.on.splice(i, 1); const l = this.kept.indexOf(c); if (l >= 0) this.kept.splice(l, 1); const j = this.all.indexOf(c); if (j >= 0) this.all.splice(j, 1); if (this.scene2 && this.scene2.who.includes(c)) this.scene2 = null; if (c.w) { c.w.c = null; c.w = null; } const m = c.P.m; c.dispose(); this.release(m); }
  release(m) { const S = this.shapes.get(m); if (!S || S.crowd > 0 || (this.makes && this.makes.has(m)) || this.on.some(c => c.P.m === m) || this.kept.some(c => c.P.m === m) || (this.busy && this.busy.m === m)) return;      // (nor while somebody else who has it is on their way in: they'd arrive with no pictures, and nothing else could be drawn)
    this.shapes.delete(m); S.g0.userData.keep = false; S.g0.dispose(); forgetModel(S.url); }
  // (you've been indoors a while: everybody outside's let go. Not anybody you've brought in with you)
  tidy(R) { this.run = {}; this.busy = null; while (this.kept.length) this.drop1(this.kept[0]); for (let i = this.on.length - 1; i >= 0; i--) { const c = this.on[i]; if (!c.down && !R.indoors(c.pos.x, c.pos.z)) this.drop1(c); } for (const m of [...this.shapes.keys()]) this.release(m); }
  clear() { this.run = {}; this.busy = null; while (this.kept.length) this.drop1(this.kept[0]); while (this.on.length) this.drop1(this.on[0]); for (const m of [...this.shapes.keys()]) this.release(m); this.all.length = 0; const p = this.g.player; if (p.cast === this.all) p.cast = this.g.cast; }
  dispose() { for (const q of [this.party, this.porch, this.round]) if (q) q.dispose(); this.party = this.porch = this.round = null; this.makes = null; this.clear(); if (LIVE === this) LIVE = null; }
  // how much of each is drawn: only the nearest in full (the police's own sums: folk.js)
  levels() {
    this.lodDue = 0.2; const cam = this.g.camera.getWorldPosition(_a), big = !this.lite, k = big ? 2.2 : 1, most = big ? 400000 : 100000; _L.length = 0; for (const c of this.on) if (c.far) { c.off2 = cam.distanceTo(c.pos); let i = 0; while (_L[i] && _L[i].off2 < c.off2) i++; _L.splice(i, 0, c); } let sum = 0; const n = (c) => c.far[c.want].index.count / 3;
    _L.forEach((c, i) => { const h = (q) => NEAR[q] * k * (c.lod <= q ? 1.08 : 0.92); c.want = Math.min(c.far.length - 1, c.off2 < h(0) && (big || !i) ? 0 : c.off2 < h(1) ? 1 : c.off2 < h(2) ? 2 : 3); sum += n(c); });
    for (let q = 1; q < 3 && sum > most; q++) for (let i = _L.length - 1; i > 0 && sum > most; i--) { const c = _L[i]; if (c.want <= q && c.want < c.far.length - 1) { sum -= n(c); c.want++; sum += n(c); } } for (const c of _L) c.level(c.want); this.tris = sum; _L.length = 0;
  }

  // ---------------------------------------------------------------- WHAT'S ON THEIR MIND: you
  mind(c, dt, h, d) {
    const M = c.mem, in_ = c.home.club, far = in_ ? 5 : 7.5, car = this.o.car && this.o.car(), me = this.g.me; if (M.sore > 0 && this.t - M.soreT > 75) M.sore = 0;
    if (car) { const f = this.g.player.fwd, sp = this.speed; if (Math.abs(car.v) > 3) { if (!c.seated && this.coming(c, car)) return; } else if (d < 3.4 && sp > 1.5 && this.t - (c.dodge || -9) > 4 && !c.seated) { c.dodge = this.t; c.speak('car', 5); const s = Math.sign((c.pos.x - h.x) * f.z - (c.pos.z - h.z) * f.x) || 1; c.faceYaw = null; c.goTo(c.pos.x + f.z * s * 1.9, c.pos.z - f.x * s * 1.9, 1.7); } else if (d < 16 && this.t - (c.waved || -99) > 25) { c.waved = this.t; c.wave(); this.look(c, h, 3); if (this.quiet <= 0 && c.speak('wave', 3)) this.quiet = 4; } return; }
    if (d < far) { M.seen = this.t; if (!(c.lookUntil > c.t && c.lookAt !== h)) { c.lookAt = h; c.lookUntil = c.t + 0.6; } }
    if (d > far + 3) c.met = c.met && this.t - c.met < 30 ? c.met : 0;      // (well off for a while: they'll say hello again)
    if (c.state !== 'idle' && c.state !== 'walk' || c.have || c.faded < 1) return;
    if (d < far && !c.met && this.quiet <= 0 && c.speakT <= 0) { const sore = M.sore > 0, bank = M.back ? 'back' : sore ? 'wary' : me === 'joan' && c.P.lines.joan ? 'joan' : M.met ? 'again' : 'hello'; if (c.speak(bank, 3)) { c.met = this.t; M.back = false; if (sore) M.warned = true; else { M.met = true; c.wave(); } this.quiet = 3.4; if (c.state === 'walk' && d < 4.5 && !in_) { c.state = 'idle'; c.stateT = 0; c.path = null; } if (c.home.way || c.atHome) c.nextMove = Math.max(c.nextMove, 7); } return; }
    if (d < 2.7) { if (c.home.way || c.atHome) c.nextMove = Math.max(c.nextMove, 3); if (!c.seated && c.home.way) c.faceYaw = null; if (c.speakT <= 0 && this.quiet <= 0 && this.t - c.saidT > (c.more || 5)) { const bank = M.sore > 0 && !M.warned ? 'wary' : me !== 'joan' && Math.random() < 0.34 ? 'nan' : 'chat'; if (c.speak(bank, 3)) { M.warned = M.warned || bank === 'wary'; c.more = rnd(4.5, 9); this.quiet = 2; } } }
    // (something in your hand, held out near them: a hand comes out for it)
    const it = this.held(), want = !!it && d < (c.seated ? 1.5 : 1.9) && this.facing(c, h) > 0.75; c.holdT = clamp(c.holdT + (want ? dt * 2.4 : -dt * 3), 0, 1);
  }
  // the car's coming straight at them: one in seven has the sense to jump for it, and the rest stand there with their arms up
  coming(c, car) { const s = Math.sin(car.ry), k = Math.cos(car.ry), g = Math.sign(car.v), dx = c.pos.x - car.x, dz = c.pos.z - car.z, lx = dx * k - dz * s, tti = ((dx * s + dz * k) * g - car.C.L / 2) / Math.abs(car.v); if (tti < 0 || tti > 1.5 || Math.abs(lx) > car.C.W / 2 + 0.7 || c.down) return false;
    if (this.t - (c.sawT || -9) > 4) { c.sawT = this.t; c.jumpy = Math.random() < 0.15; this.look(c, this.g.player.head, 1.6); c.speakT = 0; c.speak('car', 5); if (!c.jumpy && c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; if (c.w) c.w.hold = 1.6; } }
    if (tti < 0.95 && !(c.dodging > this.t)) { if (c.jumpy) { const m = Math.sign(lx) || 1; c.dodging = this.t + 1.3; c.faceYaw = null; c.jumpT = 0.4; c.goTo(c.pos.x + k * m * 2.6, c.pos.z - s * m * 2.6, 3.4); } else if (c.jumpT <= 0) c.jumpT = 0.5; } return true; }
  // THE CAR YOU'RE IN, AND ANYBODY IN FRONT OF IT: over the bonnet they go if you're shifting, flat on their back if you're only rolling, out of the way if it's barely moving, and nobody's ever under it. They're up again after with
  // something to say. (The family the same: car_family.js)
  cars(dt) {
    // (a car that's been left somewhere: nobody walks through it)
    const L = this.o.cars && this.o.cars(); if (L) for (const o of L) for (const c of this.on) { const dx = c.pos.x - o.x, dz = c.pos.z - o.z; if (dx * dx + dz * dz > 9 || c.seated || c.rag.mode !== 'anim' || c.state === 'grabbed') continue; const s = Math.sin(o.ry), k = Math.cos(o.ry), lx = dx * k - dz * s, lz = dx * s + dz * k, a = o.C.W / 2 + 0.24 - Math.abs(lx), b = o.C.L / 2 + 0.24 - Math.abs(lz); if (a <= 0 || b <= 0) continue; const q = Math.min(1, dt * 14), r = c.rag.root; if (a < b) { const n = a * q * (Math.sign(lx) || 1); r.x += k * n; r.z -= s * n; } else { const n = b * q * (Math.sign(lz) || 1); r.x += s * n; r.z += k * n; } }
    const me = this.o.car && this.o.car(); if (!me) { this.carV = 0; return; } const s = Math.sin(me.ry), k = Math.cos(me.ry), C = me.C, v = me.v, w = Math.max(Math.abs(v), (this.carV || 0) - 12 * dt), g = Math.sign(v) || this.carG || 1, far = w * Math.min(dt, 0.12); this.carV = w; this.carG = g;      // (w: how fast it was going, even if it's just been stopped dead by something. far: how far it's come since the last picture, so nobody's ever jumped over)
    for (const c of this.on) { if (c.faded < 0.5 || c.state === 'grabbed' || c.gone) continue; const dx = c.pos.x - me.x, dz = c.pos.z - me.z; if (dx * dx + dz * dz > 25 + far * 9) continue; const lx = dx * k - dz * s, lz = dx * s + dz * k, inside = Math.abs(lx) < C.W / 2 + 0.28 && Math.abs(lz) < C.L / 2 + 0.3;
      const met = inside ? lz * g > 0 : Math.abs(lx) < C.W / 2 + 0.28 && lz * g <= -C.L / 2 && lz * g > -C.L / 2 - 0.3 - far;
      if (met && w > 0.9 && c.pos.y < 1.5 && !(c.rag.mode === 'ragdoll' && (w < 3.2 || c.rideT > 0 || c.rag.parts.pelvis.body.position.y - (me.y || 0) > 0.6)) && this.t - (c.ranT || -9) > 0.7) { c.ranT = this.t; const m = Math.sign(lx) || 1, soft = w < 1.8, p = 1.4 + w * 0.7, side = m * (0.12 + 0.3 * Math.random()), q = soft ? _c.set((s * g + k * side) * p, 0.7 + w * 0.35, (k * g - s * side) * p) : { x: s * g * w, y: 2.4, z: k * g * w, car: me, w, g, m }; if (c.launch(q, 'car')) { me.v *= 0.93; this.o.bump && this.o.bump(soft ? 0.7 : Math.min(2.6, 1.3 + w * 0.08)); this.g.sfx(soft ? 'tackle' : 'bonk', c.pos, soft ? 0.5 : 0.9); this.g.words.show(pick(soft ? ['OOF!', 'WHOOPS!', 'OOPS!'] : ['BONK!', 'BOSH!', 'WALLOP!', 'WHOOPS!', 'BOINK!']), c.headPos(V()).add({ x: 0, y: 0.35, z: 0 }), '#ffd400', 0.26, 1.1); } }
      if (c.rag.mode === 'ragdoll') ride(c, c.rag, me, dt, () => { this.g.sfx('body_fall', c.pos, 0.8); this.g.sfx('hit_metal', c.pos, 0.35); });
      else if (inside && !c.seated) { const m = Math.sign(lx) || 1, n = (C.W / 2 + 0.3 - Math.abs(lx)) * m, z = Math.abs(lz) > C.L / 2 - 0.35 && w < 0.5 ? (C.L / 2 + 0.3 - Math.abs(lz)) * Math.sign(lz) : 0, r = c.rag.root, q = Math.min(1, dt * 12); if (z) { r.x += s * z * q; r.z += k * z * q; } else { r.x += k * n * q; r.z -= s * n * q; } } } }
  look(c, at, s) { c.lookAt = at; c.lookUntil = c.t + s; }
  facing(c, h) { const f = this.g.player.fwd, x = c.pos.x - h.x, z = c.pos.z - h.z; return (x * f.x + z * f.z) / ((Math.hypot(x, z) || 1) * (Math.hypot(f.x, f.z) || 1)); }
  // ---- something's happened to one of them: remembered, and the others have something to say about it
  happened(n, c) {
    if (n === 'hit' || n === 'flung') for (const q of [this.party, this.porch, this.round]) if (q) q.hurt(c); const M = c.mem; if (n === 'hit' || n === 'flung') { M.sore = Math.min(3, M.sore + 1); M.soreT = this.t; M.warned = false; c.met = c.met || this.t; if (this.scene2 && this.scene2.who.includes(c)) this.scene2 = null; if (n === 'hit' && !(this.t - (this.oiT || -99) > 7)) return; if (n === 'hit' && c.state !== 'ko' && Math.random() < 0.6) return;
      let b = null, bd = 8; for (const o of this.on) { if (o === c || o.down || o.faded < 1) continue; const d = o.pos.distanceTo(c.pos); if (d < bd) { bd = d; b = o; } if (d < 8) this.look(o, c.pos, 3); } if (b) { this.oiT = this.t; this.later(0.7, () => { if (!b.gone && !b.down && (witness(this, b, c) || b.speak('oi', 4, c.name))) { this.quiet = 3; b.jumpT = Math.max(b.jumpT, 0.35); } }); } } }
  later(s, f) { (this.soon || (this.soon = [])).push({ t: this.t + s, f }); }
  // a bang: everybody near it jumps
  bang(at, loud = 1) { if (this.t - (this.bangT || -9) < 1.1) return; this.bangT = this.t; if (this.party) this.party.bang(at); if (this.porch) this.porch.bang(at); if (this.round) this.round.bang(at); this.scare = 3; let said = false; for (const c of this.on) { if (c.down || c.faded < 1 || at && c.pos.distanceTo(at) > 26 * loud) continue; c.jumpT = 0.5; if (at) this.look(c, at.clone(), 2.4); if (!said && c.speakT <= 0 && this.t - (this.bangSaid || -99) > 6 && c.speak('bang', 3)) { said = true; this.bangSaid = this.t; } } }

  // ---------------------------------------------------------------- HANDED THINGS
  held() { const p = this.g.player; if (p.flatMode) return p.flatHolder && p.flatHolder.held || null; for (const h of p.hands) if (h.held && h.held.def) return h.held; return null; }
  taker(reach = 2.2) { const h = this.g.player.head; let b = null, s = 0.72; for (const c of this.on) { if (c.down || c.have || c.faded < 1 || c.off > reach || c.state !== 'idle' && c.state !== 'walk') continue; const f = this.facing(c, h); if (f > s) { s = f; b = c; } } return b; }
  canGive(it) { if (!it || !it.def || it.def.gun || !this.on.length) return null; const c = this.taker(); return c ? c.name : null; }
  give(it) { const c = this.canGive(it) && this.taker(); return c ? this.take(c, it) : false; }
  // (a headset: it's put in their hand, or held up to them)
  hands() { const p = this.g.player; if (this.soon) { for (let i = this.soon.length - 1; i >= 0; i--) if (this.soon[i].t <= this.t) this.soon.splice(i, 1)[0].f(); } if (p.flatMode) return; for (const h of p.hands) { const it = h.held; if (!it || !it.def || it.def.gun || h.extra) continue; for (const c of this.on) { if (c.down || c.have || c.faded < 1 || c.off > 1.7) continue; const q = c.rag.parts.chest.body.position; if (c.rag.grip('lArmR', _a).distanceTo(h.pos) < 0.2 && c.holdT > 0.6 || Math.hypot(q.x - h.pos.x, q.z - h.pos.z) < 0.34 && Math.abs(h.pos.y - q.y) < 0.45) { if (this.take(c, it)) h.pulse && h.pulse(0.5, 60); break; } } } }
  take(c, it) {
    const p = this.g.player, eat = !it.def.prop && (it.def.chonk > 0 || it.def.drink || it.def.bites > 0) && !it.def.cracker; if (p.flatHolder && p.flatHolder.held === it) p.flatDrop(); for (const h of p.hands) if (h.held === it) p.release(h, true); it.heldBy = c; it.vel.set(0, 0, 0); it.thrownByPlayer = false; it.resting = false; c.have = { it, t: 0, eat, bit: false }; c.holdT = 0; c.faceYaw = c.seated ? c.home.yaw : null; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; }
    const M = c.mem, sorry = M.sore > 0; M.gifts++; M.sore = M.goes = 0; c.cross = c.rage = null; M.warned = false; c.speakT = 0; c.speakPri = 0; c.speak(sorry ? 'forgive' : !eat ? 'thing' : it.def.drink ? 'drink' : 'fed', 4); c.met = this.t; this.quiet = 3.5; this.g.sfx('pop', c.pos, 0.5); this.g.words.show('CHEERS!', c.headPos(V()).add({ x: 0, y: 0.4, z: 0 }), '#ffd400', 0.17, 1.1); return true;
  }
  finish(c) { const H = c.have; c.have = null; if (!H) return; const it = H.it, I = this.g.items; it.heldBy = null; if (H.eat) { I.remove(it); I.queueRespawn(it.type, 8); } else { it.vel.set(0, 0, 0); it.resting = false; } }      // (something you can't eat: put down again, by their feet)
  drop(c) { const H = c.have; c.have = null; if (H) { H.it.heldBy = null; H.it.resting = false; } }

  // ---------------------------------------------------------------- TWO OF THEM TALKING, while you're near enough to overhear
  chats(dt, h) {
    const S = this.scene2; if (S) { const [a, b] = S.who; if (a.gone || b.gone || a.down || b.down || a.have || b.have) { this.scene2 = null; return; } S.t += dt; this.quiet = Math.max(this.quiet, 0.6); const said = S.last; if (said && (said.speakT > 0.25 || S.t < 1)) return;
      if (S.i >= S.lines.length) { this.scene2 = null; this.quiet = 2.5; return; } let l = S.lines[S.i++], c = a; if (l[0] === '>') { c = b; l = l.slice(1); } const o = c === a ? b : a; if (!c.say(c.fill(l), 3)) { this.scene2 = null; return; } c.saidT = this.t; S.last = c; S.t = 0; this.look(c, o.headPos(S.at[0]), 5); this.look(o, c.headPos(S.at[1]), 5); return; }
    if ((this.talkDue -= dt) > 0 || this.quiet > 0) return; this.talkDue = 3; const L = []; for (const T of TALKS) { if (this.lastTalk === T) continue; const a = this.on.find(c => c.P.id === T[0]), b = this.on.find(c => c.P.id === T[1]); if (!a || !b || a.down || b.down || a.have || b.have || a.faded < 1 || b.faded < 1 || a.speakT > 0 || b.speakT > 0 || a.mem.sore || b.mem.sore) continue; if (Math.min(a.off, b.off) > 9 || Math.min(a.off, b.off) < 1.3 || a.pos.distanceTo(b.pos) > 6 || !a.met && !b.met) continue; L.push([T, a, b]); }
    if (!L.length) return; const [T, a, b] = pick(L); this.lastTalk = T; this.talkDue = rnd(14, 26); this.scene2 = { who: [a, b], lines: T.slice(2), i: 0, t: 0, last: null, at: [V(), V()] };
  }
}
// (tools/ready.mjs: each of their models skinned once, for the ready-made files)
export async function ready(g) { const N = new Neighbours(g, { mode: () => 'roam' }), seen = new Set(); for (const w of N.who) if (!seen.has(w.P.m)) { seen.add(w.P.m); await N.bring(w); } await new Promise(r => setTimeout(r, 1500)); N.dispose(); }
let LIVE = null; onLeave(() => { if (LIVE) LIVE.dispose(); LIVE = null; for (const x of [CUE, CUEMAT]) if (x) x.dispose(); CUE = CUEMAT = null; });
