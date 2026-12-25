// Shared behaviour for every character (Tommy and the squad): a physics
// ragdoll body, a speech bubble in their colour, walking, poses, throwing
// things, getting hit / slapped / knocked out / grabbed, and getting back up.
// Tommy (tommy.js) and the squad (squad.js) build on this.
import * as THREE from 'three';
import { nearBlockers, NEAR_SAFE } from './perf.js';
import { Ragdoll } from './ragdoll.js';
import { Gait, netFeet } from './gait.js';
import { Motion, spring } from './motion.js';      // (the twelve principles' live layer: follow-through, anticipation, breathing, squash: motion.js)
import { canvasTex, fitText, roundRect, blobTex } from './textures.js';
import { paintBubble, paintAside } from './paintaside.js';
import { Dialogue, BANKS } from './dialogue.js';
import { sfx, babble } from './audio.js';
import { voiceLine, cancelLine } from './voices.js';
import { sayWithDirections, lineParts } from './narrator.js';      // (a *stage direction* in a line: the narrator says it)
const MAX_TALKERS = 2;      // (how many people can be talking at once, around any one player)
export const TALK_RANGE = 12;      // (metres: further than this from every player, nobody chats. Voices fade out by audio.js HEAR_RANGE)
import { TUNING } from './config.js';
import { Item } from './foods.js';
import { MODE_LINES, modeGroup, modeBank, STRICT } from './modelines.js';
const PHONE_UI = typeof navigator !== 'undefined' && (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)));

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _fq = new THREE.Quaternion(), _fq2 = new THREE.Quaternion();
export const KO_IMPULSE = 6;          // N·s — anything harder than this knocks someone out

let starTex = null;

const GETUP_KEYS = {
  sit:   { chest: -0.25, uArmL: [0.3, -1, -0.45], lArmL: [0.1, -1, -0.2], uLegL: [0.12, -0.12, 1], lLegL: [0.05, -0.2, 1] },
  fours: { chest: 1.25, uArmL: [0.18, -1, 0.12], lArmL: [0.08, -1, 0.1], uLegL: [0.1, -1, 0.05], lLegL: [0.03, -0.12, -1] },
  knee:  { chest: 0.45, uArmL: [0.2, -0.75, 0.6], lArmL: [-0.05, -0.85, 0.45], uArmR: [-0.15, -1, 0.1], lArmR: [-0.06, -1, 0.15],
           uLegL: [0.06, -0.1, 1], lLegL: [0.02, -1, 0.04], uLegR: [-0.06, -1, -0.04], lLegR: [-0.02, -0.12, -1] },
  stand: { chest: 0.04, uArmL: [0.1, -1, 0.02], lArmL: [0.05, -1, 0.15], uLegL: [0.04, -1, 0], lLegL: [0.02, -1, 0.02] },
};
const TALK_ARMS = ['uArmL', 'lArmL', 'uArmR', 'lArmR'];
const TALK_GESTURES = [{ k: 'beat' }, { k: 'beat' }, { k: 'open' }, { k: 'still' }, { k: 'point', min: 0.4 }, { k: 'shrug', min: 0.3 }, { k: 'chest' }, { k: 'count', min: 0.6 }, { k: 'wave', min: 0.75 }];
// how far it is to walk: along the path's corners to the goal
const routeLen = (pos, path, x, z) => { let L = 0, px = pos.x, pz = pos.z; for (const p of path) { L += Math.hypot(p.x - px, p.y - pz); px = p.x; pz = p.y; } return L + Math.hypot(x - px, z - pz); };
export class Character {
  static ALL = new Set();          // everyone currently in the level (for steering round each other)
  // cfg: { id, name, color, body: {h, sw, girth, limb}, banks: { bank: [lines] }, spawn: [x, z, yaw] }
  constructor(scene, room, physics, cfg) {
    this.scene = scene;
    this.room = room;
    this.physics = physics;
    this.cfg = cfg;
    this.id = cfg.id;
    this.name = cfg.name;
    this.color = cfg.color || '#1f4fbf';
    this.dialogue = new Dialogue();
    this.banks = cfg.banks || {};
    this.rag = new Ragdoll(scene, physics, cfg.body || {});
    this.motion = cfg.motion === false ? null : new Motion(this);      // (cfg.motion false: no live layer)
    Character.ALL.add(this);
    this.koMul = cfg.koMul || 1;

    this.fx = new THREE.Group(); scene.add(this.fx);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.004; this.fx.add(blob);

    // speech bubble
    this.bubbleCanvas = document.createElement('canvas');
    this.bubbleK = PHONE_UI ? 0.75 : 1; this.bubbleCanvas.width = 1024 * this.bubbleK; this.bubbleCanvas.height = 512 * this.bubbleK;      // (a phone: 3/4 size, still sharp at phone size; ~1MB less each, with a whole squad that adds up)
    this.bubbleTex = new THREE.CanvasTexture(this.bubbleCanvas);
    this.bubbleTex.colorSpace = THREE.SRGBColorSpace;
    this.bubbleTex.generateMipmaps = false; this.bubbleTex.minFilter = THREE.LinearFilter;
    this.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.bubbleTex, transparent: true, depthTest: false, depthWrite: false }));
    this.bubble.renderOrder = 12;
    this.bubble.scale.set(1.2, 0.6, 1);
    // up close (someone in your face for their attack), a full-size bubble filled the screen and ran off both edges: it's
    // sized for the distance it's seen from as it's drawn (full size from ~2m out), and sits lower over their head
    { const bub = this.bubble, cp = new THREE.Vector3(); bub.userData.head = new THREE.Vector3();
      // (sized for how far away it is, and gone by 26 m: they're seen through walls, so from out in the park they were white specks on the homes; lifted by main.js's notification referee if something's in the way: userData.lift)
      bub.userData.place = (camPos) => { const hd = bub.userData.head, d = hd.distanceTo(camPos), k = Math.min(1, Math.max(0.35, d * 0.46)) * Math.min(1, Math.max(0.001, (26 - d) / 8));
        bub.scale.set(1.2 * k, 0.6 * k, 1); bub.position.set(hd.x, hd.y + 0.12 + 0.43 * k + (bub.userData.lift || 0), hd.z); if (bub.userData.side) bub.position.add(bub.userData.side); bub.updateMatrixWorld(); };
      bub.onBeforeRender = (r, sc, cam) => { cp.setFromMatrixPosition(cam.matrixWorld); bub.userData.place(cp); }; }      // (read, never asked for: in a headset, asking puts that eye back in the middle of the house, and everything after the bubble was drawn from there)
    this.bubble.visible = false;
    scene.add(this.bubble);

    // dizzy stars
    starTex = starTex || canvasTex(64, 64, (g) => { g.fillStyle = '#ffe14d'; g.font = '56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 32, 34); });
    this.stars = [];
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false }));
      s.scale.setScalar(0.09); s.visible = false; scene.add(s); this.stars.push(s);
    }

    this.heldItem = null;      // mesh shown in the hand while winding up a throw
    this.state = 'enter';
    this.t = Math.random() * 10; this.stateT = 0;
    this.speakT = 0; this.speakPri = 0;
    this.moveTarget = null;
    this.nextMove = 8 + Math.random() * 6;
    this.quietT = Math.random() * 8;
    this.pendingLine = null;
    this.hits = 0;
    this.grabbedBy = 0;
    this.slapCool = 0;
    this.onThrow = null;        // (start, velocity, itemType, thrower) => item
    this.onEvent = null;        // (name, data) => void
    this.active = true;         // false = standing aside (doesn't wander or attack)
    this.setIdlePose(0);
    // keep animated characters inside the room and out of the furniture
    const prev = { x: 1e9, z: 1e9 };      // (where the root was last time: see below)
    this.rag.constrainForget = () => { prev.x = 1e9; prev.z = 1e9; };      // (after a jump to somewhere new: no 'side they came in from')
    this.rag.constrain = (root) => {
      const b = this.room.bounds, m = 0.3;
      root.x = THREE.MathUtils.clamp(root.x, b.x0 + m, b.x1 - m);
      root.z = THREE.MathUtils.clamp(root.z, b.z0 + m, b.z1 - m);
      if (this.seated || this.glide) return;          // sat down in a chair / on a sofa (or gliding the last bit into one, or into their place at the bar): it's meant to be "in" the furniture
      // (only the furniture near them: perf.js. If being pushed out takes them further than that covers, the whole lot)
      const x0 = root.x, z0 = root.z, out = (list) => { for (let li = 0; li < list.length; li++) { const k = list[li];
        const p = 0.22;
        if (root.x > k.x0 - p && root.x < k.x1 + p && root.z > k.z0 - p && root.z < k.z1 + p) {
          // back out the side they came in from (where they were last frame): the nearest side, for something thin like a
          // bench, was the far side once they were half-way in, and they popped straight through it
          const pv = prev && Math.hypot(prev.x - x0, prev.z - z0) < 1 ? prev : null, pin = pv && pv.x > k.x0 - p && pv.x < k.x1 + p && pv.z > k.z0 - p && pv.z < k.z1 + p;
          if (pv && !pin) { if (pv.x <= k.x0 - p) root.x = k.x0 - p; else if (pv.x >= k.x1 + p) root.x = k.x1 + p; else if (pv.z <= k.z0 - p) root.z = k.z0 - p; else root.z = k.z1 + p; }
          else { const dl = root.x - (k.x0 - p), dr = (k.x1 + p) - root.x, dn = root.z - (k.z0 - p), df = (k.z1 + p) - root.z;
            const mn = Math.min(dl, dr, dn, df);
            if (mn === dl) root.x = k.x0 - p; else if (mn === dr) root.x = k.x1 + p; else if (mn === dn) root.z = k.z0 - p; else root.z = k.z1 + p; }
          if (Math.abs(root.x - x0) > NEAR_SAFE || Math.abs(root.z - z0) > NEAR_SAFE) far = true;
        }
      } };
      let far = false; out(nearBlockers(this.room, x0, z0));
      if (far) { root.x = x0; root.z = z0; out(this.room.blockers); }
      prev.x = root.x; prev.z = root.z;
    };
    const sp = cfg.spawn || [room.tommySpots[0].x, room.tommySpots[0].y, 0];
    this.rag.placeAt(sp[0], sp[1], sp[2] || 0);
  }

  // ---------------- convenience ----------------
  get pos() { return this.rag.pos('pelvis', this._pos || (this._pos = new THREE.Vector3())); }
  headPos(out) { return this.rag.pos('head', out); }
  get down() { return this.state === 'ko' || this.state === 'recover' || this.state === 'grabbed' || this.state === 'clinging'; }
  get busy() { return this.down || this.state === 'act' || this.state === 'windup' || this.state === 'throw'; }

  // ---------------- speech ----------------
  pickFrom(list) { const fresh = list.filter(l => !this.dialogue.recent.includes(l)), pool = fresh.length ? fresh : list, l = pool[Math.floor(Math.random() * pool.length)];
    this.dialogue.recent.push(l); if (this.dialogue.recent.length > 8) this.dialogue.recent.shift(); return l; }
  line(bank) {
    const g = modeGroup(globalThis.RS_MODE), strict = !!(g && STRICT.has(g) && MODE_LINES[this.cfg.id]);
    const mb = modeBank(this.cfg.id, globalThis.RS_MODE, bank);      // (a mode with its own bank for them: Tommy at the bar in Run the Pub)
    if (mb && mb.length) return this.pickFrom(mb);
    if (bank === 'chatter' && (strict || Math.random() < 0.5)) {      // half the time: something about the game mode we're in (in some modes, only that)
      const own = g && (MODE_LINES[this.cfg.id] || {})[g], m = strict ? [...(own || []), ...(MODE_LINES._[g] || [])] : g && (own || (Math.random() < 0.3 && MODE_LINES._[g]));
      if (m && m.length) { const fresh = m.filter(l => !this.dialogue.recent.includes(l)); if (fresh.length || strict) return this.pickFrom(m); }
      if (strict) return null;
    }
    const own = this.banks[bank];
    if (own && own.length) {
      const fresh = own.filter(l => !this.dialogue.recent.includes(l));
      const pool = fresh.length ? fresh : own;
      const l = pool[Math.floor(Math.random() * pool.length)];
      this.dialogue.recent.push(l); if (this.dialogue.recent.length > 8) this.dialogue.recent.shift();
      return l;
    }
    if (BANKS[bank] && this.cfg.globalBanks) return this.dialogue.pick(bank);
    return null;
  }

  say(bankOrText, priority = null) {
    const isBank = !!(this.banks[bankOrText] || (this.cfg.globalBanks && BANKS[bankOrText]) || modeBank(this.cfg.id, globalThis.RS_MODE, bankOrText));
    const pri = priority ?? (isBank && BANKS[bankOrText] ? BANKS[bankOrText].pri : 3);
    if (Character.sayGate && !Character.sayGate(this)) return false;      /* a mode can quiet the background (Date Night: only Chloe and whoever's in the film talk) */
    if (!this.rag.mesh) return false;          // not here yet (still loading): no floating speech bubbles
    if ((this.speakT > 0.6 || this.voicePending) && pri < this.speakPri) return false;
    // only a couple of people talk at once (no wall of bubbles and voices, e.g. everyone greeting you as you join);
    // the important lines (attacks, being hit, the game's own announcements: priority 4+) always get through
    // and only people NEAR someone talk: chatter from the far side of the map is just noise (and a wall of bubbles).
    // The important lines (attacks, being hit, the game's own announcements: priority 4+) always get through, and only a
    // couple of people talk at once around any one player (no wall of bubbles and voices, e.g. everyone greeting you
    // as you join). Players who could hear: Character.hearers() (you, plus everyone in the room when you're the host)
    if (pri < 4 && !this.mpPuppet && !this.canChat(this.headPos(_v))) return false;
    const text = isBank ? this.line(bankOrText) : (BANKS[bankOrText] || this.banks[bankOrText] ? null : bankOrText);
    if (!text) return false;
    this.speakPri = pri; this.quietT = 0;
    // a real voice (voices.js): the bubble comes up the moment the sound starts. Otherwise, the bubble and the babble now
    // (a line with a *stage direction*: they say their words, the narrator says what they did, one after the other)
    if (lineParts(text).has) { this.voicePending = true;
      sayWithDirections(text, (spoken, after) => { if (this.disposed) return; if (!voiceLine(this.id, spoken, this.headPos(_v), { key: 'npc_' + this.id, onStart: (dur) => { this.showLine(text, pri, dur); if (after) after(dur); } })) { this.showLine(text, pri, 0); babble(this.headPos(_v), Math.min(14, 4 + Math.floor(spoken.length / 8)), this.cfg.voicePitch || 1); if (after) after(0); } });
      return true; }
    if (voiceLine(this.id, text, this.headPos(_v), { key: 'npc_' + this.id, onStart: (dur) => this.showLine(text, pri, dur) })) { this.voicePending = true; return true; }
    this.showLine(text, pri, 0);
    babble(this.headPos(_v), Math.min(14, 4 + Math.floor(text.length / 8)), this.cfg.voicePitch || 1);
    return true;
  }
  // is someone near enough to hear me, who hasn't already got MAX_TALKERS people talking near them?
  canChat(at) {
    const hs = Character.hearers ? Character.hearers() : []; if (!hs.length) return true;
    for (const h of hs) {
      if (!h || h.distanceTo(at) > TALK_RANGE) continue;
      let n = 0; for (const c of (Character.ALL || [])) if (c !== this && !c.disposed && !c.mpPuppet && (c.speakT > 0 || c.voicePending) && c.rag && c.rag.mesh && c.headPos(_v2).distanceTo(h) <= TALK_RANGE) n++;
      if (n < MAX_TALKERS) return true;
    }
    return false;
  }
  // the bubble up, for as long as the line takes to say (or read)
  showLine(text, pri, dur = 0) {
    this.voicePending = false;
    this.drawBubble(text);
    this.bubble.visible = !this.bubbleWait;
    this.speakT = Math.max(2.2 + text.length * 0.055, dur + 0.6);
    this.speakPri = pri;
    this.quietT = 0;
  }

  drawBubble(text) {
    const k = this.bubbleK || 1, d = { text: String(text), lp: lineParts(text), color: this.color, name: this.name.toUpperCase(), k }, c = this.bubbleCanvas;
    const here = () => { paintBubble(c.getContext('2d'), d); this.bubbleTex.needsUpdate = true; this.bubbleWait = false; if (this.speakT > 0) this.bubble.visible = true; };
    // (in a headset: painted to one side, and up the moment it's on the chip (paintaside.js))
    this.bubbleWait = paintAside('bubble', d, c.width, c.height, this.bubbleTex, this, () => { this.bubbleWait = false; if (this.speakT > 0 && !this.disposed) this.bubble.visible = true; }, here);
    if (!this.bubbleWait) here();
  }

  // ---------------- getting hit ----------------
  partAt(pos, r) { return this.rag.nearestPart(pos, r); }

  hitBy(part, point, impulse, isVeg = false) {
    const mag = impulse.length();
    if (this.rag.mode === 'ragdoll') { this.rag.hit(part, point, impulse); return 'wobble'; }
    const ko = KO_IMPULSE * this.koMul;
    if (mag >= ko || part.name === 'head' && mag >= ko * 0.6) { this.knockOut(isVeg ? 'vegHit' : 'hit'); this.rag.hit(part, point, impulse); return 'ko'; }
    this.flinch(impulse, part.name === 'head' ? 1 : 0.6);
    if (!this.down && this.speakT <= 0.5 && Math.random() < 0.5) this.say(isVeg && this.banks.vegHit ? 'vegHit' : 'hit');
    return 'wobble';
  }

  slap(part, point, handVel) {
    if (this.slapCool > 0) return null;
    this.slapCool = 0.35;
    const speed = handVel.length();
    _v2.copy(handVel).multiplyScalar(2.2); _v2.y += speed * 0.4;
    if (this.state === 'clinging') { this.rag.hit(part, point, _v2); this.letGo(true); return 'ko'; }
    if (this.rag.mode === 'ragdoll') { this.rag.hit(part, point, _v2); return 'slap'; }
    if (speed > 3.2 * this.koMul && !this.down) { this.knockOut('slap'); this.rag.hit(part, point, _v2); return 'ko'; }
    this.flinch(_v2, part.name === 'head' ? 1 : 0.7);
    if (!this.down && speed > 1.5 && this.speakT <= 0.5) this.say(this.banks.slap ? 'slap' : 'hit', 4);
    return 'slap';
  }

  // grabbed, hit or knocked over while sat down: out of the seat completely, so the whole body goes (nothing held to the chair)
  unseat() {
    if (!this.seated && !this.glide) return;
    this.seated = false; this.glide = null; this.activity = null; const r = this.rag; r.bob = 0; r.shiftZ = 0; this._seat = null;
    const L = this.life; if (L && L.seat) { if (L.seat.who === this) L.seat.who = null; this.life = { k: 'none' }; }
    this.onUnseat && this.onUnseat();
  }
  knockOut(line = 'hit') {
    this.unseat();
    if (!this.banks[line] && !(this.cfg.globalBanks && BANKS[line])) line = 'hit';
    this.hits++;
    this.dropHeld();
    this.cancelAction && this.cancelAction();
    this.state = 'ko'; this.stateT = 0;
    this.rag.setMode('ragdoll', 0);
    this.rag.moveVel.set(0, 0, 0);
    this.pendingLine = line;
    this.bubble.visible = false; this.speakT = 0; if (this.voicePending) { this.voicePending = false; cancelLine('npc_' + this.id); }      // (a line still getting ready isn't said now)
    sfx('ko', this.headPos(_v), 1);
    this.onEvent && this.onEvent('ko', this);
  }

  grabbed() {
    this.unseat();
    this.grabbedBy++;
    if (this.state !== 'grabbed') {
      if (this.state === 'clinging') this.letGo(false);
      this.dropHeld();
      this.cancelAction && this.cancelAction();
      this.state = 'grabbed'; this.stateT = 0;
      this.rag.setMode('ragdoll', 0.25);
      this.rag.moveVel.set(0, 0, 0);
      this.say('grabbed', 5);
    }
  }
  released() {
    this.grabbedBy = Math.max(0, this.grabbedBy - 1);
    if (this.grabbedBy > 0 || this.state !== 'grabbed') return;
    const sp = this.rag.speed(); this.rag.flung = sp > 5;      // (thrown: no speed cap till they're up again (ragdoll.js floorNet))
    this.state = 'ko'; this.stateT = sp > 3 ? 0 : 1.2;
    this.rag.setMode('ragdoll', 0);
    this.pendingLine = 'hit';
    if (sp > 5) this.say(this.banks.launched ? 'launched' : 'WORTH IIIIIIT!', 6);
    this.hits++;
    this.onEvent && this.onEvent('flung', this);
  }

  dropHeld() { if (this.heldItem) this.heldItem.visible = false; }

  // A light hit: an animated recoil away from the hit (no ragdoll)
  flinch(dir, amount = 0.7) {
    _v.copy(dir); _v.y = 0;
    if (_v.lengthSq() < 1e-6) _v.set(0, 0, -1);
    _v.normalize().applyAxisAngle(_v2.set(0, 1, 0), -this.rag.yaw);     // into their own frame
    this.flinchDir = { x: _v.x, z: _v.z, amount, t: 0 };
    // (with the live layer: a spring kicked by the hit, so the recoil snaps away, overshoots back past upright a little and
    // settles (FOLLOW-THROUGH), a touch bigger for the livelier ones (EXAGGERATION, motion.js TEMPO.ex), with a hunch of the
    // shoulders (SQUASH, volume kept))
    if (this.motion) { this.flinchDir.s = new Float32Array([0, 17.3 * this.motion.T.ex]); this.motion.kick(0.35 * amount); }
  }
  applyFlinch(dt) {
    const f = this.flinchDir;
    if (!f) return;
    f.t += dt;
    let k;
    if (f.s) { k = spring(f.s, 0, 11, 0.35, dt); if (f.t > 1.2) { this.flinchDir = null; return; } }      // (peak ~0.12 s, a ~30% rebound, settled by ~0.8 s)
    else { k = f.t < 0.12 ? f.t / 0.12 : Math.max(0, 1 - (f.t - 0.12) / 0.45); if (k <= 0 && f.t > 0.2) { this.flinchDir = null; return; } }
    const a = 0.35 * f.amount * k;
    // lean away from the hit: rotate about the axis perpendicular to it
    _q.setFromAxisAngle(_v.set(f.z, 0, -f.x).normalize(), a);
    this.rag.pose.chest.premultiply(_q);
    this.rag.pose.head.premultiply(_q).premultiply(_q);
    const kb = Math.max(0, k); this.rag.root.x += f.x * 0.25 * dt * kb * 6; this.rag.root.z += f.z * 0.25 * dt * kb * 6;   // step back a touch
  }

  // ---------------- poses (target directions in their own frame, +Z = forward) ----------------
  // Standing about: breathing, the weight slowly shifting from one leg to the other (hip drops, the other knee
  // softens), arms hanging and swaying with it, and every so often a little fidget of their own.
  setIdlePose(t) {
    const r = this.rag; if (this.idPhase == null) { let h = 7; for (const ch of String(this.id || 'x')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; this.idPhase = (h % 628) / 100; this.idRate = 0.86 + ((h >>> 9) % 29) / 100; }
    const ph = this.idPhase, rt = t * this.idRate;      // (everyone's own rhythm: nobody breathes or shifts their weight in step with anyone else)
    // (the breath is motion.js's when there's a live layer: an in-and-out wave with the ribcage widening)
    const M = this.motion, A = M ? M.asym : null, breathe = M ? 0 : Math.sin(rt * 1.55 + ph) * 0.016, sway = Math.sin(rt * 0.7 + ph) * 0.025;
    // which leg the weight's on (-1..1), held, then swapped: eased over (slow in, slow out), never a linear slide
    const w = Math.sin(rt * 0.33 + ph), wa = Math.min(1, Math.abs(w) * 2.2), shift = Math.sign(w) * wa * wa * (3 - 2 * wa);
    // NO TWINS (solid posing): each arm drifts on its own slow sway, and each person has one arm a touch further forward
    // and one elbow a touch more bent (motion.js asym), so the two sides are never a mirror image
    const sw2 = M ? -0.6 * sway + Math.sin(rt * 0.57 + ph + 1.9) * 0.02 : -sway, fw = A ? A.fwd : 0, eb = A ? A.elb : 0;
    const hoL = r.handOut ? r.handOut.L : 0, hoR = r.handOut ? r.handOut.R : 0;      // (the hands just off the hips: shoulders.js handRoom)
    r.aim('uArmL', 0.1 + shift * 0.02, -1, 0.02 + sway + fw); r.aim('lArmL', 0.05 + hoL, -1, 0.16 + sway * 0.6 + fw + eb);
    r.aim('uArmR', -0.1 + shift * 0.02, -1, 0.02 + sw2 - fw); r.aim('lArmR', -0.05 - hoR, -1, 0.16 + sw2 * 0.6 - fw - eb);
    // CONTRAPPOSTO: the weight on one leg: the hips drop on the free side and sit over the standing foot (gait.js), the
    // shoulders tilt the other way (~3 deg), the chest turns a touch toward the free leg, and the head tilts back toward
    // level (an S through the body, not a stack of blocks)
    const ct = M ? 0.05 : 0.035;
    _q.setFromAxisAngle(_v.set(0, 0, 1), shift * ct); r.pose.chest.setFromAxisAngle(_v.set(1, 0, 0), breathe).premultiply(_q);
    if (M) r.pose.chest.premultiply(_q.setFromAxisAngle(_v.set(0, 1, 0), -shift * 0.03));
    this.contraRoll = M ? -shift * 0.03 : 0;
    // the legs and hips (gait.js): feet planted where they stand, the hip dropping on the relaxed side and the weight over
    // the other foot; still moving (slowing to a stop, being shoved, turning round) they step, and the arms and trunk ease
    // out of the walk
    const g = this.gait || (this.gait = new Gait(this)); g.shift = shift; g.update(null, false);
    // (just stopped: the weight carries on forward a touch and settles back, a little rock over the feet)
    if (!this.motion && this.stopV > 0.05) { const u = t - this.stopAt; if (u > 1.2 || u < 0) this.stopV = 0; else r.pose.chest.premultiply(_q.setFromAxisAngle(_v.set(1, 0, 0), 0.075 * Math.min(1.4, this.stopV) * Math.exp(-3.5 * u) * Math.sin(u * 8.5))); }
    if (this.wobble && !this.drunk) { const w = this.wobble, sw = (Math.sin(t * 0.9 + ph) * 0.6 + Math.sin(t * 2.3 + ph) * 0.4) * 0.045 * w;   // (a wobbly stand: never quite still)
      r.pose.chest.premultiply(_q.setFromAxisAngle(_v.set(0, 0, 1), sw)); r.pose.pelvis.premultiply(_q.setFromAxisAngle(_v.set(0, 0, 1), -sw * 0.4)); }
    if (this.drunk) { const sw = Math.sin(t * 1.3 + ph) * 0.09 * this.drunk, sw2 = Math.sin(t * 0.83 + ph) * 0.07 * this.drunk;   // swaying where they stand
      r.pose.chest.premultiply(_q.setFromAxisAngle(_v.set(0, 0, 1), sw)).premultiply(_q.setFromAxisAngle(_v.set(1, 0, 0), sw2 + 0.06 * this.drunk)); r.pose.pelvis.premultiply(_q.setFromAxisAngle(_v.set(0, 0, 1), -sw * 0.5)); }
    if (this.state === 'idle' && !(this.speakT > 0) && !this.clip) this.fidget(t);      // (someone playing a move from punteranims.js has their own)
  }
  // Little things people do while they wait: look round the room, scratch their head, check the time, stretch,
  // rub their hands, put their hands on their hips, fold their arms. One at a time, eased in and out.
  fidget(t) {
    const r = this.rag;
    if (this.gait && this.gait.nf > 0) return;      // (mid-wobble: the arms are out for balance)
    if (this.habit) return;      // (busy with something of their own: js/xmas/habits.js)
    if (this.fidgetT == null) { this.fidgetT = 3 + Math.random() * 6; this.fidgetK = null; }
    if (!this.fidgetK) { if (t > (this.fidgetAt ?? (this.fidgetAt = t + this.fidgetT))) { this.fidgetK = ['look', 'scratch', 'watch', 'stretch', 'rub', 'hips', 'fold', 'look', 'nod'][Math.floor(Math.random() * 9)]; this.fidgetS = t; this.fidgetD = 1.8 + Math.random() * 2.2; this.fidgetSide = Math.random() < 0.5 ? -1 : 1; } return; }
    const u = (t - this.fidgetS) / this.fidgetD;
    if (u >= 1) { this.fidgetK = null; this.fidgetAt = t + 4 + Math.random() * 8; this.headExtra = null; return; }
    const e0 = Math.max(0, Math.min(1, u / 0.18, (1 - u) / 0.18)), e = e0 * e0 * (3 - 2 * e0), s = this.fidgetSide;      // (slow in, slow out)
    // (each arm eased from where it was by e: they used to snap to the fidget once it was 30% in, and back again at the end)
    const mixAim = (n, x, y, z) => { _fq.copy(r.pose[n]); r.aim(n, x, y, z); if (e < 0.999) r.pose[n].copy(_fq2.copy(_fq).slerp(r.pose[n], e)); };
    switch (this.fidgetK) {
      case 'look': this.headExtra = { yaw: s * 0.9 * e * Math.sin(Math.min(1, u * 1.4) * Math.PI), pitch: -0.05 * e }; break;
      case 'nod': this.headExtra = { yaw: 0, pitch: Math.sin(u * 18) * 0.12 * e }; break;
      case 'scratch': { mixAim('uArmR', -0.55, 0.55, 0.3); mixAim('lArmR', 0.6, 0.5 + Math.sin(t * 22) * 0.12, -0.3); this.headExtra = { yaw: 0.1 * e, pitch: 0.12 * e }; } break;
      case 'watch': { mixAim('uArmL', 0.25, -0.75, 0.55); mixAim('lArmL', -0.75, 0.35, 0.5); this.headExtra = { yaw: 0.35 * e, pitch: 0.42 * e }; } break;
      case 'stretch': { mixAim('uArmL', 0.35, 1, -0.1); mixAim('lArmL', -0.1, 1, 0); mixAim('uArmR', -0.35, 1, -0.1); mixAim('lArmR', 0.1, 1, 0); r.pose.chest.premultiply(_q.setFromAxisAngle(_v.set(1, 0, 0), -0.18 * e)); this.headExtra = { yaw: 0, pitch: -0.3 * e }; } break;
      case 'rub': { const k = Math.sin(t * 16) * 0.08; mixAim('uArmL', 0.15, -0.75, 0.55); mixAim('lArmL', -0.9, 0.05 + k, 0.45); mixAim('uArmR', -0.15, -0.75, 0.55); mixAim('lArmR', 0.9, 0.05 - k, 0.45); } break;
      case 'hips': { mixAim('uArmL', 0.8, -0.6, -0.1); mixAim('lArmL', -0.7, -0.6, 0.1); mixAim('uArmR', -0.8, -0.6, -0.1); mixAim('lArmR', 0.7, -0.6, 0.1); } break;
      case 'fold': { mixAim('uArmL', 0.2, -1, 0.35); mixAim('lArmL', -1, 0.15, 0.3); mixAim('uArmR', -0.2, -1, 0.35); mixAim('lArmR', 1, 0.2, 0.3); } break;
    }
  }
  // stepping round on the spot when they turn a long way (not sliding round on their heels): the feet stay planted and
  // step round on their own as the body turns (gait.js)
  turnSteps(dt, dyaw) {}
  // GETTING UP: key poses (in the body's own turned frame, left side; the right mirrored), eased one into the next. On their back
  // they sit up first; then everyone's on all fours, then up on one knee (a hand on it), then stood
  getUpPose(u) {
    const r = this.rag, P = r.parts, uL = P.uLegL.def, lL = P.lLegL.def, L1 = uL.a.distanceTo(uL.b), L2 = lL.a.distanceTo(lL.b), hip = uL.a.y;
    const K = GETUP_KEYS, kneel = L1 + 0.05 * r.height / 1.68 - hip, sat = 0.12 * r.height / 1.68 - hip;
    const seq = this.landed === 'back' ? [K.sit, K.fours, K.knee, K.stand] : [K.fours, K.fours, K.knee, K.stand];
    const bobs = this.landed === 'back' ? [sat, kneel, kneel, 0] : [kneel, kneel, kneel, 0];
    const tt = Math.max(0, (u - 0.2) / 0.8) * (seq.length - 1), i = Math.min(seq.length - 2, Math.floor(tt)), f = tt - i, e = f * f * (3 - 2 * f), A = seq[i], B = seq[i + 1];
    const mix = (a, b) => _v.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e);
    for (const nm of ['uArm', 'lArm', 'uLeg', 'lLeg']) for (const S of ['L', 'R']) { const key = nm + S, a = A[key] || A[nm + 'L'], b = B[key] || B[nm + 'L'], m = mix(a, b), sg = S === 'R' && !(A[key] && B[key]) ? -1 : 1; r.aim(key, m.x * sg, m.y, m.z); }
    r.pose.chest.setFromAxisAngle(_v.set(1, 0, 0), A.chest + (B.chest - A.chest) * e);
    r.pose.pelvis.identity(); r.bob = bobs[i] + (bobs[i + 1] - bobs[i]) * e; r.shiftZ = 0;
    this.headExtra = { yaw: 0, pitch: -0.2 * (1 - u) };
    this.keepOffFloor();
  }
  // the key poses' hip drops are for a typical body: mid-blend a shin or a knee could be driven 10-30 cm under the floor
  // (and the bodies drawn sunk into it), so lift the whole pose until its lowest point (its shapes, its skin,
  // its feet: ragdoll.js overFloor) is on the floor
  keepOffFloor() {
    const r = this.rag, fk = r.computeFK(r._fk || (r._fk = r.list.map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion() }))));
    let lo = 0; for (let i = 0; i < r.list.length; i++) lo = Math.min(lo, r.overFloor(i, fk[i].p, fk[i].q));
    r.bob -= lo;
  }
  // each character can override this for their own idle (flexing, filming, holding a pint...)
  personalityPose(t) {}
  // talking with their hands: both hands go, palms out on the big words, a nod or a head tilt now and then
  // (a different gesture every second or two, from a few kinds, weighted by how animated they are (cfg.gestures: 0 calm ..
  // 1 lots); two people talking at once never move in step)
  talkPose(t) {
    const r = this.rag, E = this.cfg.gestures ?? 0.7, talking = this.speakT > 0;
    // (EASED, not snapped: the hands go into the talk over ~0.3 s from wherever they were, each new gesture blends on from the
    //  last over ~0.3 s, and when the line's over they go back over ~0.4 s: no pop of the arms on a word or at the end)
    const dt = Math.min(0.1, Math.max(0, t - (this._talkT ?? t))); this._talkT = t;
    this.talkW = Math.min(1, Math.max(0, (this.talkW || 0) + (talking ? dt / 0.3 : -dt / 0.4)));
    const ARMS = TALK_ARMS, base = this._talkBase || (this._talkBase = Object.fromEntries(ARMS.map(n => [n, new THREE.Quaternion()]))), last = this._talkLast || (this._talkLast = Object.fromEntries(ARMS.map(n => [n, new THREE.Quaternion()])));
    for (const n of ARMS) base[n].copy(r.pose[n]);
    if (talking && (!this.gest || t > this.gest.until || t < this.gest.t0)) { const pool = TALK_GESTURES.filter(g => !g.min || E >= g.min), lastK = this.gest && this.gest.k;
      let k = pool[Math.floor(Math.random() * pool.length)].k; if (k === lastK) k = pool[Math.floor(Math.random() * pool.length)].k;
      const from = this.gest && this._talkHad ? Object.fromEntries(ARMS.map(n => [n, last[n].clone()])) : null;
      this.gest = { k, t0: t, until: t + 1.1 + Math.random() * 1.6 * (1.3 - E * 0.5), side: Math.random() < 0.5 ? 1 : -1, f: 0.85 + Math.random() * 0.4, from }; }
    if (!this.gest) return;
    const G = this.gest, u = (t - G.t0) * G.f, s = G.side, E2 = 0.6 + 0.6 * E, beat = Math.max(0, Math.sin(u * 5.2)), g2 = Math.sin(u * 3.7 + 1);
    const A = (n, x, y, z) => r.aim(n, x, y, z), L = s > 0 ? 'L' : 'R', R = s > 0 ? 'R' : 'L', sx = s;      // (the leading hand and the other)
    let head = null;
    switch (G.k) {
      case 'beat': A('uArm' + L, sx * 0.45, -0.55, 0.45); A('lArm' + L, sx * (0.25 + beat * 0.25 * E2), 0.15 + beat * 0.3 * E2, 1); A('uArm' + R, -sx * 0.18, -1, 0.15); A('lArm' + R, -sx * 0.05, -0.85, 0.5); break;
      case 'open': A('uArmL', 0.5, -0.6, 0.4); A('lArmL', 0.55 + g2 * 0.1, 0.05, 1); A('uArmR', -0.5, -0.6, 0.4); A('lArmR', -0.55 - g2 * 0.1, 0.05, 1); break;
      case 'point': A('uArm' + L, sx * 0.2, -0.25, 1); A('lArm' + L, sx * 0.1, 0.05 + beat * 0.08, 1); A('uArm' + R, -sx * 0.12, -1, 0.1); A('lArm' + R, -sx * 0.05, -1, 0.25); break;
      case 'shrug': { const k = Math.sin(Math.min(1, u / 0.8) * Math.PI); A('uArmL', 0.35, -0.8, 0.3); A('lArmL', 0.7, 0.05 + 0.2 * k, 0.75); A('uArmR', -0.35, -0.8, 0.3); A('lArmR', -0.7, 0.05 + 0.2 * k, 0.75);
        head = { yaw: 0, pitch: -0.05, roll: 0.18 * k * s }; break; }
      case 'chest': A('uArm' + L, sx * 0.2, -0.9, 0.35); A('lArm' + L, -sx * 0.85, 0.35, 0.4); A('uArm' + R, -sx * 0.14, -1, 0.1); A('lArm' + R, -sx * 0.05, -0.9, 0.35); break;
      case 'count': A('uArm' + L, sx * 0.3, -0.7, 0.6); A('lArm' + L, -sx * 0.15, 0.35, 1); A('uArm' + R, -sx * 0.3, -0.7, 0.6); A('lArm' + R, sx * 0.25, 0.4 + beat * 0.1, 1); break;
      case 'wave': A('uArm' + L, sx * 0.4, -0.65, 0.5); A('lArm' + L, sx * (0.3 + Math.sin(u * 7) * 0.35), 0.15, 1); A('uArm' + R, -sx * 0.14, -1, 0.1); A('lArm' + R, -sx * 0.05, -0.9, 0.3); break;
      case 'still': break;      // (just talking: the hands stay where they were, a nod)
    }
    const kx = G.from ? Math.min(1, (t - G.t0) / 0.3) : 1, kk = kx * kx * (3 - 2 * kx), w = this.talkW * this.talkW * (3 - 2 * this.talkW);
    for (const n of ARMS) { if (kk < 1) r.pose[n].copy(_q.copy(G.from[n]).slerp(r.pose[n], kk)); last[n].copy(r.pose[n]); if (w < 1) r.pose[n].copy(_q.copy(base[n]).slerp(r.pose[n], w)); }
    this._talkHad = true; if (!talking && this.talkW <= 0) { this._talkHad = false; this.gest = null; }
    if (head) { this.headExtra = { yaw: head.yaw * w, pitch: head.pitch * w, roll: head.roll * w }; return; }
    r.pose.chest.premultiply(_q.setFromAxisAngle(_v.set(0, 1, 0), g2 * 0.05 * E2 * w));
    this.headExtra = { yaw: Math.sin(u * 1.3) * 0.1 * w, pitch: (Math.sin(u * 6.1) * 0.04 + beat * 0.045 * E2) * w, roll: Math.sin(u * 0.9) * 0.05 * w };
  }

  // Walking, jogging or sprinting, whatever speed they're really going (gait.js): planted feet that never slide, the
  // swing leg on real hip and knee curves (a high knee and a kicked-up heel at a sprint), the hips bobbing, dropping and
  // twisting, the chest turning against them and leaning with speed, the arms pumping opposite to the legs with the
  // elbows bending to ~90 degrees at a sprint, leaning into speed-ups and corners, the head steady. `speed` is only a
  // hint: the stride is matched to how fast the feet really move over the floor.
  walkPose(dt, speed = 0.9, blend = 1) {
    const g = this.gait || (this.gait = new Gait(this)); g.hint = speed; g.update(dt, true, blend);
  }
  flailPose(t) {
    const r = this.rag;
    r.aim('uArmL', Math.cos(t * 9), Math.sin(t * 9), 0.3); r.aim('lArmL', Math.cos(t * 9 + 1), Math.sin(t * 9 + 1), 0.3);
    r.aim('uArmR', -Math.cos(t * 8), Math.sin(t * 8), 0.3); r.aim('lArmR', -Math.cos(t * 8 + 1), Math.sin(t * 8 + 1), 0.3);
    r.aim('uLegL', 0.1, -1, Math.sin(t * 12) * 0.9); r.aim('uLegR', -0.1, -1, -Math.sin(t * 12) * 0.9);
    r.aim('lLegL', 0, -1, Math.sin(t * 12 + 1) * 0.6); r.aim('lLegR', 0, -1, -Math.sin(t * 12 + 1) * 0.6);
  }
  // winding up: weight back on the rear leg, the chest turned away, the throwing arm cocked back, the other arm out front aiming
  windupPose() {
    const r = this.rag, k0 = Math.min(1, this.stateT / 0.35), k = k0 * k0 * (3 - 2 * k0);      // (eased in and out)
    r.aim('uArmR', -0.3, 0.7, -0.7 * k); r.aim('lArmR', -0.1, 0.75, -0.85 * k);
    r.aim('uArmL', 0.25, 0.05, 1); r.aim('lArmL', 0.1, 0.1, 1);
    r.aim('uLegL', 0.05, -1, 0.3 * k); r.aim('lLegL', 0, -1, 0.25 * k); r.aim('uLegR', -0.03, -1, -0.15 * k); r.aim('lLegR', 0, -1, -0.32 * k);
    r.pose.chest.setFromAxisAngle(_v.set(0, 1, 0), 0.45 * k).premultiply(_q.setFromAxisAngle(_v.set(1, 0, 0), -0.18 * k));
    r.pose.pelvis.setFromAxisAngle(_v.set(0, 1, 0), 0.2 * k); r.bob = -0.03 * k;
  }
  // the throw: stepping into it, hips and chest whipping round, the arm coming through and following through low
  throwPose() {
    // (fast out of the wind-up, past the release and on down (FOLLOW-THROUGH), easing back a touch to settle)
    const r = this.rag, u = this.stateT / 0.18, k = u < 1 ? 1 - (1 - u) * (1 - u) * (1 - u) : 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (u - 1) / 1.6));
    r.aim('uArmR', -0.15 + 0.3 * k, 0.1 - 0.5 * k, 1); r.aim('lArmR', -0.1 + 0.35 * k, -0.2 - 0.5 * k, 1);
    r.aim('uArmL', 0.4, -0.8, -0.2); r.aim('lArmL', 0.2, -0.6, 0.3);
    r.aim('uLegL', 0.05, -1, 0.45); r.aim('lLegL', 0, -1, 0.3); r.aim('uLegR', -0.03, -1, -0.35); r.aim('lLegR', 0, -1, -0.55);
    r.pose.chest.setFromAxisAngle(_v.set(0, 1, 0), -0.4 * k).premultiply(_q.setFromAxisAngle(_v.set(1, 0, 0), 0.32 * k));
    r.pose.pelvis.setFromAxisAngle(_v.set(0, 1, 0), -0.22 * k); r.bob = -0.04;
  }

  // ---------------- behaviour ----------------
  // ctx: { head, fwd, mouth, player }
  update(dt, ctx) {
    const r = this.rag;
    this.t += dt; this.stateT += dt;
    if (this.benched) { this.rag.setMode('anim', 0); this.rag.root.set(0, -50, -60); this.rag.animate(dt); this.rag.sync(); return; }    // (a player is being him in multiplayer)
    if (this.netDriven) { this.netUpdate(dt); return; }
    if (this.slapCool > 0) this.slapCool -= dt;
    if (this.speakT > 0) { this.speakT -= dt; if (this.speakT <= 0) { this.bubble.visible = false; this.onSpeechEnd && this.onSpeechEnd(); } }
    else this.quietT += dt;

    const pos = this.pos, playerHead = ctx.head; Gait.eye = playerHead;
    _v.set(playerHead.x - pos.x, 0, playerHead.z - pos.z);
    const toPlayerYaw = Math.atan2(_v.x, _v.z);
    this.distToPlayer = _v.length();
    r.moveVel.set(0, 0, 0);
    // gliding the last bit back into their seat / spot (backTo): smooth, never a jump
    if (this.glide) { const g = this.glide; if (this.down || this.state !== 'idle') this.glide = null; else { g.t += dt; const k = Math.min(1, Math.max(0, g.t / g.dur)), e = k * k * (3 - 2 * k);      // (t < 0: a moment's wait first, e.g. getting up: motion.js)
      r.root.x = g.x0 + (g.x - g.x0) * e; r.root.z = g.z0 + (g.z - g.z0) * e; r.yaw = g.y0 + wrapAngle(g.yaw - g.y0) * e; if (k >= 1) this.glide = null; } }

    const st0 = this.state;
    switch (st0) {
      case 'enter':
        this.setIdlePose(this.t); this.personalityPose(this.t);
        this.turnSmooth(this.faceYaw ?? toPlayerYaw, dt, 2);
        if (this.stateT > 1.0 + (this.cfg.enterDelay || 0)) { this.say('greet'); this.state = 'idle'; this.stateT = 0; }
        break;
      case 'idle':
        if (this.headExtra && !this.fidgetK && !(this.speakT > 0)) this.headExtra = null;
        // (THE LAST BIT OF A WALK: rolling to a stop on the way to where they were going, a few centimetres, not stock still from one frame to the next)
        if (this.coast > 0) { this.coast *= Math.exp(-dt / 0.13); if (this.coast < 0.03 || this.seated || this.glide || this.activity || this.stateT > 0.6) this.coast = 0; else r.moveVel.set(this.coastX * this.coast, 0, this.coastZ * this.coast); }
        this.setIdlePose(this.t);
        this.personalityPose(this.t);
        if ((this.speakT > 0 || this.talkW > 0.01) && !this.cfg.noTalkPose && !this.busyHands && !this.habit) this.talkPose(this.t); else this.talkW = 0;      // (busy with a habit: js/xmas/habits.js)
        { const la = this.lookAt && this.t < (this.lookUntil || 0) ? this.lookAt : null, laYaw = la ? Math.atan2(la.x - pos.x, la.z - pos.z) : null;
          let want = this.faceYaw ?? (this.distToPlayer < 3.5 || !this.cfg.ownLook ? toPlayerYaw : la && Math.abs(wrapAngle(laYaw - r.yaw)) > 1.1 ? laYaw : r.yaw);
          // STAGING: someone talking with you near enough to hear faces you; talking in a group they "cheat out" a quarter
          // of the way toward you, as actors open up to the audience (the group stays a group, and you see their faces)
          if (this.motion && this.speakT > 0 && !this.seated && !this.activity && this.distToPlayer < 6) want = this.faceYaw != null ? want + wrapAngle(toPlayerYaw - want) * 0.25 : toPlayerYaw;
          const dy = wrapAngle(want - r.yaw); if (Math.abs(dy) > 0.35 && !this.seated && !this.activity) this.turnSteps(dt, dy); this.turnSmooth(want, dt, 3);
          this._turnLead = this.seated ? 0 : dy; }
        if (!this.active) break;
        this.nextMove -= dt;
        this.idleTick && this.idleTick(dt, ctx);
        if (this.state !== 'idle') break;
        this.closeT = this.distToPlayer < 0.8 ? (this.closeT || 0) + dt : 0;
        if (this.trip && this.resumeTrip()) break;
        if ((this.nextMove <= 0 || this.closeT > 3) && !this.stayPut && !this.trip) { this.closeT = 0; this.pickSpot(playerHead, ctx.fwd); }
        if (this.quietT > (this.cfg.chatterEvery || 16) && this.speakT <= 0) this.say('chatter', 1);
        break;
      case 'walk': {
        const later = this.pathLater && this.walkGoal && this.room.nav ? this.room.nav.ask(this, pos.x, pos.z, this.walkGoal.x, this.walkGoal.z) : undefined;
        if (later !== undefined) { const g = this.walkGoal; this.pathLater = false;
          this.path = later; if (this.path && this.path.length) { this.walkLimit = this.stateT + 8 + routeLen(pos, this.path, g.x, g.z) * 2.2 / Math.max(0.4, this.walkSpeed || 0.9); this.moveTarget = this.path.shift(); } }
        _v2.set(this.moveTarget.x - pos.x, 0, this.moveTarget.y - pos.z);
        let d = _v2.length();
        if (d < 0.15 && this.path && this.path.length) { this.moveTarget = this.path.shift(); _v2.set(this.moveTarget.x - pos.x, 0, this.moveTarget.y - pos.z); d = _v2.length(); }   // next waypoint (and straight on to it: a frame missed here was a hitch in the walk at every corner)
        if (d < 1.6 && !this.spreadDone && !(this.path && this.path.length) && this.t > (this.spreadT || 0)) { this.spreadT = this.t + 0.25; this.spreadOut(); }
        if (d < 0.15 || this.stateT > (this.walkLimit || 8) || (this.walkT || 0) > 45) {      /* (walkT: the whole walk, however often it was re-aimed) */ this.noteTrip(); this.stopV = this.curSp || 0; this.stopAt = this.t; if (this.motion && d < 0.2) { this.coast = this.curSp || 0; this.coastX = _v2.x / (d || 1); this.coastZ = _v2.z / (d || 1); } this.curSp = 0; this.walkDirYaw = null; this.state = this.afterWalk || 'idle'; this.afterWalk = null; this.stateT = 0; this.nextMove = 8 + Math.random() * 8; if (d > 0.5) this.slipOut(); break; }
        // not getting anywhere (caught on a corner, a shelf, someone else)? find a new way round, and if that fails too, stop
        this.walkT = (this.walkT || 0) + dt;                                              // (keeps counting even when someone keeps re-aiming the walk)
        if (!this.walkProbe) this.walkProbe = { t: this.walkT, x: pos.x, z: pos.z, tries: 0 };
        if (this.walkT - this.walkProbe.t > 1.2) {
          const moved = Math.hypot(pos.x - this.walkProbe.x, pos.z - this.walkProbe.z);
          if (moved < 0.12) {
            // (held up by someone in the way, a doorway or a crowd: wait for them to move, up to ten seconds, instead of giving up
            //  a metre or two short. Over long runs with the whole family about, people stopped short of rooms this way)
            if (this.walkGoal && (this.walkWait || 0) < 10 && this.onFloor() && [...Character.ALL].some(o => o !== this && !o.down && o.rag.mesh && Math.hypot(o.pos.x - pos.x, o.pos.z - pos.z) < 1.2)) {
              if (!(this.squeezeT > this.t)) this.squeezeT0 = this.t; this.squeezeT = this.t + 3;      // (and squeeze past them: squeeze(), below)
              this.askWay();
              this.walkWait = (this.walkWait || 0) + (this.walkT - this.walkProbe.t); this.walkLimit = Math.max(this.walkLimit || 8, this.stateT + 4);
              this.walkProbe = { t: this.walkT, x: pos.x, z: pos.z, tries: this.walkProbe.tries }; if (this.walkGoal) { const g = this.walkGoal, after = this.afterWalk, sp0 = this.walkSpeed, w = this.walkWait, tr = this.walkProbe, lim = this.walkLimit, st = this.stateT; this.goTo(g.x, g.z, sp0, after); this.walkWait = w; this.walkProbe = tr; this.walkLimit = Math.max(this.walkLimit, lim - st); } break; }
            if (this.walkGoal && this.walkProbe.tries < 2) { const g = this.walkGoal, tries = this.walkProbe.tries + 1, after = this.afterWalk, sp0 = this.walkSpeed;
              const a = Math.random() * 6.28; pos.x += Math.cos(a) * 0.04; pos.z += Math.sin(a) * 0.04;          // a little wiggle free
              this.goTo(g.x, g.z, sp0, after); this.walkProbe = { t: this.walkT, x: pos.x, z: pos.z, tries }; break; }
            this.noteTrip(); this.state = this.afterWalk || 'idle'; this.afterWalk = null; this.stateT = 0; this.nextMove = 2 + Math.random() * 3; this.walkProbe = null; this.walkT = 0; this.stallT = 3; this.slipOut(); break;
          }
          this.walkProbe = { t: this.walkT, x: pos.x, z: pos.z, tries: 0 };
        }
        _v2.normalize(); this.steer(_v2, pos);                                           // edge round anyone in the way
        if (this.drunk) { const w = Math.sin(this.t * 1.7) * 0.45 * this.drunk; const c2 = Math.cos(w), s2 = Math.sin(w), x = _v2.x; _v2.x = x * c2 + _v2.z * s2; _v2.z = -x * s2 + _v2.z * c2; }   // a stagger
        const wantYaw = Math.atan2(_v2.x, _v2.z), turnLeft = Math.abs(wrapAngle(wantYaw - r.yaw)); this.walkDirYaw = wantYaw;
        this.turnTo(wantYaw, dt, 6);
        const sp = (this.walkSpeed || 0.9) * 1.15 * (this.walkMul || 1);   // a touch brisker than a stroll (walkMul: someone who walks slower, e.g. with a stick)
        // (getting going and slowing down take a moment: never from stood to full speed in a frame; facing the wrong way, they
        // turn round first, a step or two on the spot, then set off)
        // (ANTICIPATION: from stood still, a moment's wind-up first (motion.js): the weight across onto one foot, a little
        // sink; the feet stay put till it's done)
        const hold = this.motion && this.motion.holding();
        const want = hold ? 0 : Math.min(sp, d * 2.5) * THREE.MathUtils.clamp(1 - (turnLeft - 0.7) / 1.3, 0.12, 1), cs = this.curSp || 0;
        if (this.motion) {      // SLOW IN / SLOW OUT: the speed on a critically damped spring: the push-off builds up (peak ~1.8 m/s^2 to a stroll), never a jolt
          const ss = this._spS || (this._spS = new Float32Array(2)); if (!(cs > 0)) ss[1] = 0; ss[0] = cs;
          this.curSp = Math.max(0, spring(ss, want, (want < cs ? 6.5 : 5) * Math.sqrt(this.motion.fk), 1, dt)); }
        else this.curSp = want > cs ? Math.min(want, cs + dt * 1.9) : Math.max(want, cs - dt * 3.2);
        r.moveVel.copy(_v2).multiplyScalar(this.curSp);
        this.walkPose(dt, r.moveVel.length());
        break;
      }
      case 'windup':
        this.setIdlePose(this.t);
        this.turnTo(toPlayerYaw, dt, 6);
        this.windupPose();
        if (this.heldItem) this.heldItem.visible = true;
        if (this.stateT >= (this.throwSpec?.windup ?? 0.9)) this.release(ctx);
        break;
      case 'throw':
        this.setIdlePose(this.t);
        this.turnTo(toPlayerYaw, dt, 6);
        this.throwPose();
        if (this.stateT > 0.6) { this.state = 'idle'; this.stateT = 0; this.onEvent && this.onEvent('thrown', this); }
        break;
      case 'act':                    // character-specific move (see squad.js)
        this.actUpdate && this.actUpdate(dt, ctx);
        break;
      case 'clinging':               // hanging off Ronnie (Dylan)
        r.setMode('ragdoll', 0.25);
        this.flailPose(this.t);
        this.clingUpdate && this.clingUpdate(dt, ctx);
        break;
      case 'ko':                     // a proper limp ragdoll
        if (this.stateT > (this.cfg.koTime || 2.2)) { this.state = 'recover'; this.stateT = 0; this.setIdlePose(this.t); r.pose.head.identity();
          // how they landed (on their back, front or side): which way to get up
          const q = r.parts.pelvis.body.quaternion; _q.set(q.x, q.y, q.z, q.w); const fy = _v.set(0, 0, 1).applyQuaternion(_q).y, uy = _v.set(0, 1, 0).applyQuaternion(_q).y;
          this.landed = uy > 0.6 ? 'up' : fy > 0.45 ? 'back' : fy < -0.45 ? 'front' : 'side';
          this.getUpDur = this.landed === 'up' ? 0.9 : ((this.def && this.def.quick) ? 1.3 : 2.1);
          r.getUp(this.landed === 'up' ? 0.9 : this.getUpDur * 0.3);
          // (Michael: his stick, if it's landed within reach, is what he gets up on)
          const st = this.stick; if (st && this.landed !== 'up' && (st.mode === 'lying' || st.mode === 'fall') && Math.hypot(st.pos.x - r.root.x, st.pos.z - r.root.z) < 1.4) { st.mode = 'getup'; this.getUpDur *= 1.15; } }
        break;
      case 'recover':                // getting up: a real get-up (a roll, all fours, a knee, up), blended out of how they lay
        r.flung = false;
        this.setIdlePose(this.t);
        if (this.landed && this.landed !== 'up') this.getUpPose(Math.min(1, this.stateT / this.getUpDur));
        if (this.stick && this.stick.mode === 'getup' && this.landed !== 'up') { const k = Math.min(1, this.stateT / this.getUpDur), e = Math.sin(Math.PI * Math.min(1, Math.max(0, (k - 0.25) / 0.7))); if (e > 0.01) { r.aim('uArmR', -0.3, -0.55, 0.55); r.aim('lArmR', -0.15, -0.75, 0.45); } }
        if (r.mode === 'anim' && (!this.landed || this.landed === 'up' || this.stateT >= this.getUpDur)) {
          this.state = 'idle'; this.stateT = 0; this.upAt = this.t;
          if (this.pendingLine) { this.say(this.pendingLine, 4); this.pendingLine = null; }
          this.onEvent && this.onEvent('up', this);
        }
        break;
      case 'grabbed':
        this.flailPose(this.t);
        break;
    }

    // (the frame a walk ends or is aimed again: one more step's pose all the same, still rolling, or it hung for a frame)
    if (st0 === 'walk' && !this.down && r.mode === 'anim' && this.gait && this.gait.frame !== r.frameNo) { if (this.state === 'idle' && this.coast > 0) r.moveVel.set(this.coastX * this.coast, 0, this.coastZ * this.coast); this.walkPose(dt, 0); }
    this.afterPose && this.afterPose(dt);      // (sitting down / getting up out of a seat, eased over whatever they're doing)
    // head turns smoothly to look at the player (within reason)
    if (!this.down) {
      // WHERE THEY LOOK: something they've been given to look at (who's talking, Teddy running past, someone going over:
      // js/xmas/life.js sets lookAt), else where they're walking (the head turns into a corner first), else you if you're
      // close, else straight ahead. Within what a neck can do, with little saccades so the head's never dead still
      let rel = 0, lp = 0; const la = this.lookAt && this.t < (this.lookUntil || 0) ? this.lookAt : null;
      if (this.lookOverride != null) rel = this.lookOverride;
      else if (la) { const hp = this.headPos(_v2), dx = la.x - hp.x, dz = la.z - hp.z, dh = Math.hypot(dx, dz) || 1; rel = THREE.MathUtils.clamp(wrapAngle(Math.atan2(dx, dz) - r.yaw), -1.25, 1.25); lp = THREE.MathUtils.clamp(-Math.atan2((la.y ?? hp.y) - hp.y, dh), -0.4, 0.5); }
      else if (this.state === 'walk' && this.walkDirYaw != null) rel = THREE.MathUtils.clamp(wrapAngle(this.walkDirYaw - r.yaw) * 0.9, -0.9, 0.9);
      else if (this.distToPlayer < 4) rel = THREE.MathUtils.clamp(wrapAngle(toPlayerYaw - r.yaw), -0.8, 0.8);
      if (this.t > (this.sacAt || 0)) { this.sacAt = this.t + 0.25 + Math.random() * 1.2; this.sacY = (Math.random() - 0.5) * 0.08; this.sacP = (Math.random() - 0.5) * 0.05; }
      this.sacCurY = (this.sacCurY || 0) + ((this.sacY || 0) - (this.sacCurY || 0)) * Math.min(1, dt * 22); this.sacCurP = (this.sacCurP || 0) + ((this.sacP || 0) - (this.sacCurP || 0)) * Math.min(1, dt * 22);
      const hx = this.headExtra || { yaw: 0, pitch: 0 }, M = this.motion;
      if (M) {
        // ANTICIPATION in a turn: the eyes and head go first, then the trunk, then the feet (the head leads by a share of
        // the turn still to go, and by how fast the body's turning); within what a neck can do
        if (this.lookOverride == null && !la) rel = THREE.MathUtils.clamp(rel + THREE.MathUtils.clamp(this._turnLead || 0, -0.8, 0.8) * 0.6 + THREE.MathUtils.clamp(M.wy * 0.12, -0.35, 0.35), -1.2, 1.2);
        // SLOW IN / SLOW OUT: the head on critically damped springs (it sets off and arrives softly, about as quick as before)
        const hs = this._hdS || (this._hdS = [new Float32Array([this.headYaw || 0, 0]), new Float32Array([this.headPitch || 0, 0])]);
        hs[0][0] = this.headYaw || 0; hs[1][0] = this.headPitch || 0;
        this.headYaw = spring(hs[0], rel + hx.yaw, 10 * Math.sqrt(M.fk), 1, dt);
        // ARCS: a head turning dips a little through the middle of the turn (its path is a curve, not a flat swing)
        this.headPitch = spring(hs[1], (hx.pitch || 0) + lp + Math.min(0.07, Math.abs(hs[0][1]) * 0.03), 12 * Math.sqrt(M.fk), 1, dt);
      } else {
        this.headYaw = (this.headYaw || 0) + (rel + hx.yaw - (this.headYaw || 0)) * Math.min(1, dt * 5);
        this.headPitch = (this.headPitch || 0) + ((hx.pitch || 0) + lp - (this.headPitch || 0)) * Math.min(1, dt * 6); }
      this._turnLead = 0;
      r.pose.head.setFromAxisAngle(_v.set(0, 1, 0), this.headYaw + this.sacCurY).multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), this.headPitch + this.sacCurP));
      // (the shoulders go a little way with the head: a look over the shoulder turns the chest too)
      if (!this.seated && r.mode === 'anim' && Math.abs(this.headYaw) > 0.2) r.pose.chest.premultiply(_q.setFromAxisAngle(_v.set(0, 1, 0), (this.headYaw - Math.sign(this.headYaw) * 0.2) * 0.28));
      this.headRoll = (this.headRoll || 0) + ((hx.roll || 0) + (this.state === 'idle' ? this.contraRoll || 0 : 0) - (this.headRoll || 0)) * Math.min(1, dt * 6);      // (+ the contrapposto's head tilt)
      if (Math.abs(this.headRoll) > 1e-3) r.pose.head.multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), this.headRoll));      // (a head tilt: singing, laughing, an argument)
      if (this.state !== 'idle' && this.state !== 'walk') this.headExtra = null;
      this.applyFlinch(dt);
    }
    // animated characters walk by moving their feet (root); ragdolls are left to physics
    if (r.mode !== 'ragdoll') {
      r.root.x += r.moveVel.x * dt; r.root.z += r.moveVel.z * dt;
      if (this.motion) this.motion.pose(dt);      // (follow-through, overlap, anticipation, breathing: motion.js)
      r.animate(dt);
    }
    if (this.down) r.limpFeet();      // (knocked over, flung, getting up: their feet turned to lie on the floor, not down through it)
    r.sync();
    if (this.motion) this.motion.skin();      // (squash and stretch, volume kept, on the bones just placed)
    this.afterUpdate && this.afterUpdate(dt, ctx);

    this.fx.position.set(pos.x, 0, pos.z);
    const head = this.headPos(_v);
    this.bubble.position.set(head.x, Math.max(head.y, 0.7) + 0.55, head.z); this.bubble.userData.head.set(head.x, Math.max(head.y, 0.7), head.z);
    this.updateStars(this.state === 'ko' || (this.state === 'recover' && this.stateT < 0.6), head);
    if (this.heldItem && this.heldItem.visible) r.grip('lArmR', this.heldItem.position);
  }

  // Local avoidance: people (and Ronnie) just ahead push the walking direction sideways, so two people meeting in a
  // gap pass each other instead of walking into one another. dir is a unit vector, changed in place.
  steer(dir, pos, extra = null) {
    let sx = 0, sz = 0;
    const consider = (ox, oz, rad) => { const dx = ox - pos.x, dz = oz - pos.z, d = Math.hypot(dx, dz); if (d < 0.05 || d > rad) return;
      const ahead = (dx * dir.x + dz * dir.z) / d; if (ahead < 0.2) return;
      const side = Math.sign(dx * dir.z - dz * dir.x) || 1, w = (1 - d / rad) * ahead;          // step to whichever side they're not on
      sx += -dir.z * side * w; sz += dir.x * side * w; };
    for (const o of Character.ALL) { if (o === this || o.down || !o.rag.mesh) continue; const p = o.pos; consider(p.x, p.z, 1.1); }
    if (extra) consider(extra.x, extra.z, 1.0);
    if (this.squeezing()) { sx *= 0.25; sz *= 0.25; }      // (it's squeeze() that eases them over)
    if (sx || sz) { dir.x += sx * 0.9; dir.z += sz * 0.9; const l = Math.hypot(dir.x, dir.z) || 1; dir.x /= l; dir.z /= l; }
    return dir;
  }
  // SQUEEZING PAST: somebody held up behind somebody else where there's only room for one (Nan's corridor: whoever stopped in
  // it for a chat had the rest queueing for up to three quarters of a minute). For a few seconds they may go by shoulder to
  // shoulder: each eases over to their own side of the way through, never into the wall. True while they're at it (so
  // nobody's pushed back the way they came)
  squeezing() { return this.state === 'walk' && this.squeezeT > this.t; }
  squeeze(o, dt) {
    const p = this.rag.root, q = o.rag.root, m = this.moveTarget, nav = this.room.nav; let ux = m.x - p.x, uz = m.y - p.z; const l = Math.hypot(ux, uz); if (l < 0.05) return; ux /= l; uz /= l;
    const dx = q.x - p.x, dz = q.z - p.z, side = dx * uz - dz * ux, along = dx * ux + dz * uz, need = 0.42 - Math.abs(side); if (need <= 0 || along < -0.3) return;      // (clear of them already, or past)
    if (need > 0.1 && along > 0 && along < 0.5 && this.t - this.squeezeT0 < 2.5) { const b = Math.min((0.5 - along) / 2, 1.2 * dt); p.x -= ux * b; p.z -= uz * b; if (!o.seated && !o.glide) { q.x += ux * b; q.z += uz * b; } }      // (not a step further till they're side by side)
    const sg = side < 0 ? -1 : 1, rx = uz * sg, rz = -ux * sg, k = Math.min(need / 2, 0.6 * dt);      // (r: over to their side)
    const room = (at, x, z) => { if (!nav) return true; const i = nav.idx(at.x + x * (k - 0.07), at.z + z * (k - 0.07)); return i >= 0 && !!nav.free[i]; };      // (a hand's breadth nearer the wall than anybody walks)
    if (room(p, -rx, -rz)) { p.x -= rx * k; p.z -= rz * k; }
    if (!o.seated && !o.glide && room(q, rx, rz)) { q.x += rx * k; q.z += rz * k; }
  }
  // (EXCUSE ME: anybody stood about in a narrow place that somebody's trying to get through goes and stands somewhere with
  // more room: the far side of them if there is one, so nobody has to back up)
  askWay() {
    const nav = this.room.nav, p = this.pos; if (!nav || !nav.roomy) return;
    for (const o of Character.ALL) { if (o === this || o.state !== 'idle' || o.down || o.seated || o.glide || o.stayPut || o.habit || o.birdPair || o.active === false || !o.rag.mesh || (o.wayT || 0) > o.t) continue;
      const x = o.pos.x, z = o.pos.z; if (Math.hypot(x - p.x, z - p.z) > 1.6 || nav.roomy(x, z)) continue;
      const taken = (a, b) => [...Character.ALL].some(c => c !== o && !c.down && c.rag.mesh && (Math.hypot(c.pos.x - a, c.pos.z - b) < 0.65 || c.state === 'walk' && c.walkGoal && Math.hypot(c.walkGoal.x - a, c.walkGoal.z - b) < 0.65)), ok = (a, b) => !taken(a, b);
      const at = nav.roomNear(x, z, ok, (a, b) => Math.hypot(a - p.x, b - p.z) > 0.4) || nav.roomNear(x, z, ok, () => true); if (!at) continue;
      o.wayT = o.t + 5; const back = o.nextMove; o.sideTrip(at.x, at.y, 0.85); o.nextMove = Math.max(back || 0, 3); if (Math.random() < 0.3 && !(o.speakT > 0) && o.say) o.say(['Oh, sorry!', 'Sorry, am I in the way?', 'Come through, come through.'][Math.floor(Math.random() * 3)], 2); }
  }
  // Appear right in front of someone (an attack starting): no walking over, so no time wasted and no getting stuck on the
  // furniture on the way. The spot is the nearest clear one in front of them (then off to the sides, then behind),
  // in sight of them, `dist` away. Returns false if there isn't one (they walk over like before)
  blinkTo(head, fwd, dist) {
    const nav = this.room.nav, d = Math.max(0.9, dist || 1), fx = fwd && Math.hypot(fwd.x, fwd.z) > 0.01 ? fwd.x / Math.hypot(fwd.x, fwd.z) : 0, fz = fwd && Math.hypot(fwd.x, fwd.z) > 0.01 ? fwd.z / Math.hypot(fwd.x, fwd.z) : -1;
    const ok = (x, z) => { if (!nav) return true; const k = nav.idx(x, z); if (k < 0 || !nav.free[k]) return false; return nav.clear(new THREE.Vector2(head.x, head.z), new THREE.Vector2(x, z)); };
    for (const dd of [d, d * 0.8, d * 1.25]) for (const a of [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2.2, -2.2, Math.PI]) {
      const c = Math.cos(a), sn = Math.sin(a), x = head.x + (fx * c - fz * sn) * dd, z = head.z + (fx * sn + fz * c) * dd;
      if (!ok(x, z)) continue;
      const from = this.pos.clone(); this.rag.placeAt(x, z, Math.atan2(head.x - x, head.z - z)); this.chase = null; this.path = null;
      Character.onBlink && Character.onBlink(from, new THREE.Vector3(x, 0, z));
      return true; }
    return false;
  }
  // Follow a nav path toward a moving goal (Ronnie), re-planning a few times a second; returns the distance left.
  chaseTo(gx, gz, dt, speed, stopAt) {
    const pos = this.pos, nav = this.room.nav, r = this.rag;
    const c = this.chase || (this.chase = { t: 0, path: null, probeT: 0, px: pos.x, pz: pos.z, stuck: 0 });
    const dist = Math.hypot(gx - pos.x, gz - pos.z);
    if (dist <= stopAt) { this.chase = null; return dist; }
    c.t -= dt;
    if (c.t <= 0 || !c.path || !c.path.length) { const has = c.path && c.path.length, way = nav ? nav.ask(this, pos.x, pos.z, ...(nav.job && nav.job.who === this ? [nav.job.x1, nav.job.z1] : [gx, gz])) : null;      // (one half looked for: carry on with that one, though they've moved a step since)
      if (way === undefined) { if (has) c.t = 0; else c.path = [new THREE.Vector2(gx, gz)]; }      // (path finding's had its time this frame: keep to the route we've got, look again in a moment)
      else { c.t = 0.45; c.path = way; if (!c.path || !c.path.length) c.path = [new THREE.Vector2(gx, gz)]; } }
    let wp = c.path[0]; while (c.path.length > 1 && Math.hypot(wp.x - pos.x, wp.y - pos.z) < 0.25) { c.path.shift(); wp = c.path[0]; }
    _v2.set(wp.x - pos.x, 0, wp.y - pos.z); if (_v2.lengthSq() < 1e-6) _v2.set(gx - pos.x, 0, gz - pos.z);
    _v2.normalize(); this.steer(_v2, pos);
    this.turnTo(Math.atan2(_v2.x, _v2.z), dt, 9);
    const sp = Math.min(speed * (this.walkMul || 1), Math.max(1.0 * (this.walkMul || 1), (dist - stopAt) * 3));      // slow up as they arrive
    r.moveVel.copy(_v2).multiplyScalar(sp);
    this.walkPose(dt, sp);
    // stuck on something? a sidestep and a fresh plan
    c.probeT += dt; if (c.probeT > 0.8) { const moved = Math.hypot(pos.x - c.px, pos.z - c.pz); if (moved < 0.15) { c.stuck++; c.t = 0; const a = Math.random() * 6.28; r.root.x += Math.cos(a) * 0.12; r.root.z += Math.sin(a) * 0.12; } else c.stuck = 0; c.probeT = 0; c.px = pos.x; c.pz = pos.z; }
    return dist;
  }
  // multiplayer (someone else is the host): every body part follows where the host says it is
  netUpdate(dt) {
    const r = this.rag, tg = this.netTarget;
    if (this.speakT > 0) { this.speakT -= dt; if (this.speakT <= 0) this.bubble.visible = false; }
    if (tg && r.list) { const k = Math.min(1, dt * 14);
      if (r.mode !== 'anim') r.setMode('anim', 0);
      r.list.forEach((p, i) => { const a = tg[i]; if (!a) return; const b = p.body;
        if (!p.netInit) { b.position.set(a[0], a[1], a[2]); b.quaternion.set(a[3], a[4], a[5], a[6]); p.netInit = true; }
        b.position.x += (a[0] - b.position.x) * k; b.position.y += (a[1] - b.position.y) * k; b.position.z += (a[2] - b.position.z) * k;
        _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w).slerp(_q2.set(a[3], a[4], a[5], a[6]).normalize(), k);
        b.quaternion.set(_q.x, _q.y, _q.z, _q.w); b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0); });
      const pv = r.parts.pelvis.body.position; r.root.x = pv.x; r.root.z = pv.z; netFeet(r); }
    r.sync();
    const pos = this.pos; this.fx.position.set(pos.x, 0, pos.z);
    this.placeProp && this.placeProp(dt, null);
    const head = this.headPos(_v); this.bubble.position.set(head.x, Math.max(head.y, 0.7) + 0.55, head.z);
    this.updateStars(this.netRag === 1, head);
  }
  turnTo(yaw, dt, speed) { this.rag.yaw += wrapAngle(yaw - this.rag.yaw) * Math.min(1, dt * speed); }
  // SLOW IN / SLOW OUT for turning round where they stand: a critically damped spring on the body's heading, so a turn
  // starts gently and arrives gently (the old turnTo jumped off at full speed). About as quick overall (w = 2.1 x speed)
  // and never faster than ~3.5 rad/s. Walking keeps turnTo: steering wants an answer this frame
  turnSmooth(yaw, dt, speed) {
    if (!this.motion) return this.turnTo(yaw, dt, speed);
    const r = this.rag, s = this._turnS || (this._turnS = new Float32Array(2)), f = r.frameNo || 0;
    const m = this._turnM || (this._turnM = new Float32Array(2));
    if (this._turnF !== f - 1 && this._turnF !== f) { s[1] = 0; m[0] = 0; m[1] = 0; } this._turnF = f;      // (not turned this way last frame: from still)
    // (two critically damped springs in a row, the heading chasing a target that itself chases the goal: a true S-curve that
    // leaves with no speed at all; a single implicit spring jumps to over half its top speed in the first frame)
    const w = 3.4 * speed * Math.sqrt(this.motion.fk), goal = wrapAngle(yaw - r.yaw);
    spring(m, goal, w, 1, dt);      // (m: where the heading's headed, relative to now)
    s[0] = 0; spring(s, m[0], w, 1, dt); s[1] = Math.max(-3.5, Math.min(3.5, s[1]));
    // A STEP-TURN: stood on planted feet, the hips turn over them only as far as hips and ankles really twist (~35 deg);
    // then they wait for a foot to step round (gait.js) before turning on. Turned past that, the scan's foot was dragged round
    // with the leg and slid over the floor at up to ~1.5 m/s. (Only while the legs are being solved; not for ever: if no
    // step comes within a second and a half the turn carries on)
    const g = r.legIK;
    if (g && g.feet && g.written && g.frame === r.frameNo && r.mode === 'anim' && !this.seated && (g.vb || 0) < 0.3 && (this._turnHeld || 0) < 1.5) {
      const L = 0.6; let held = false;
      for (const ft of g.feet) { if (!ft.stance) continue; const d = wrapAngle(r.yaw + s[0] - ft.pyaw);
        if (d > L && s[0] > 0) { s[0] = Math.max(0, s[0] - (d - L)); held = true; } else if (d < -L && s[0] < 0) { s[0] = Math.min(0, s[0] - (d + L)); held = true; } }
      if (held) { s[1] = dt > 0 ? s[0] / dt : 0; this._turnHeld = (this._turnHeld || 0) + dt; } else this._turnHeld = 0;
    } else if (!g || (g.vb || 0) >= 0.3) this._turnHeld = 0;
    m[0] -= s[0]; r.yaw += s[0]; r.turnAhead = m[0]; r.turnAheadF = f;      // (how much further they mean to turn: a foot stepping round lands turned that way already)
  }

  yawFromBody() {
    const q = this.rag.parts.pelvis.body.quaternion; _q.set(q.x, q.y, q.z, q.w);
    _v.set(0, 0, 1).applyQuaternion(_q);
    if (Math.abs(_v.y) < 0.9) this.rag.yaw = Math.atan2(_v.x, _v.z);
  }

  updateStars(on, head) {
    if (this.id === 'michael') on = false;      // (never round his)
    this.stars.forEach((s, i) => {
      s.visible = on;
      if (!on) return;
      const a = this.t * 5 + i * Math.PI * 2 / 3;
      s.position.set(head.x + Math.cos(a) * 0.16, head.y + 0.16, head.z + Math.sin(a) * 0.16);
    });
  }

  // Walk somewhere (x, z); state goes back to idle (or `after`) on arrival.
  // Back to their own spot (a chair, a till, a job) after being knocked away from it: they WALK back. Only the last few
  // centimetres go in one step; true once they're there. (Every mode used to put them straight back the moment they were
  // up: a knocked-over squad member got up and vanished back into their chair, metres away.) Only if three walks there in
  // a row get nowhere is it the instant way, so nobody's stuck for ever
  // nearly there and someone's already stood on the spot (the whole family sent to one place): take the nearest free spot
  // round it instead (open floor, in sight of the spot, nobody stood there or heading there), so they gather round it
  // rather than queueing in the doorway pushing at whoever's in it. Not for a seat, a hug or a chat: those spots are exact
  spreadOut() {
    const nav = this.room.nav, g = this.walkGoal, L = this.life; if (!nav || !g || this.afterWalk || (L && !['none', 'wander', 'follow', 'start'].includes(L.k))) { this.spreadDone = true; return; }
    const others = [...Character.ALL].filter(o => o !== this && !o.down && o.rag.mesh), taken = (x, z, r) => others.some(o => Math.hypot(o.pos.x - x, o.pos.z - z) < r || (o.state === 'walk' && o.walkGoal && Math.hypot(o.walkGoal.x - x, o.walkGoal.z - z) < r));
    if (!others.some(o => o.state !== 'walk' && Math.hypot(o.pos.x - g.x, o.pos.z - g.z) < 0.55)) return;
    this.spreadDone = true;
    const pos = this.pos, at = new THREE.Vector2(g.x, g.z), c = new THREE.Vector2(); let best = null, bd = Infinity;
    for (const rr of [0.65, 1.1, 1.55, 2]) { for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + rr; c.set(g.x + Math.cos(a) * rr, g.z + Math.sin(a) * rr);
        const q = nav.idx(c.x, c.y); if (q < 0 || !nav.free[q] || !nav.clear(at, c) || taken(c.x, c.y, 0.6)) continue;
        const dd = Math.hypot(c.x - pos.x, c.y - pos.z) + rr * 0.5; if (dd < bd) { bd = dd; best = c.clone(); } }
      if (best) break; }
    if (!best) return;
    this.walkGoal = { x: best.x, z: best.y }; this.moveTarget = best; this.path = nav.clear(new THREE.Vector2(pos.x, pos.z), best) ? null : nav.path(pos.x, pos.z, best.x, best.y);
    if (this.path && this.path.length) this.moveTarget = this.path.shift(); else this.path = null;
  }
  backTo(x, z, yaw, sit = false) {
    if (this.glide) return false;
    const rt = this.rag.root, d = Math.hypot(rt.x - x, rt.z - z);
    if (d <= 0.12) { this.backTries = 0; this.rag.placeAt(x, z, yaw); if (sit) this.seated = true; return true; }      // (already there: still sat down properly, not stood in the chair)
    // close (a chair is inside the furniture, so walking stops short of it), or the walks keep failing: a smooth glide in
    if (d <= 1.5 || (this.backTries || 0) >= 3) { if (this.state === 'idle' && this.rag.mode === 'anim') { this.backTries = 0; this.seated = !!sit; this.glide = { x0: rt.x, z0: rt.z, x, z, y0: this.rag.yaw, yaw, t: 0, dur: Math.max(0.35, d * 0.45) }; } return false; }
    if (this.state === 'idle' && this.rag.mode === 'anim') { this.backTries = (this.backTries || 0) + 1; this.seated = false; this.activity = null; this.goTo(x, z, 1.0); }
    return false;
  }
  // UNFINISHED TRIPS: a walk that stopped short (held up in a crowd at a doorway till they gave up) is remembered, and so is
  // one cut short by stepping aside for someone or Michael going back for his stick; once they're stood free again they
  // set off for it again (a few tries, for a minute or so) instead of staying wherever they ended up
  noteTrip() {
    const g = this.walkGoal, u = this.trip; if (!g) return;
    if (u && Math.hypot(u.x - g.x, u.z - g.z) > 0.3) return;      // (a side walk ended: the trip it interrupted is still to do)
    if (Math.hypot(g.x - this.pos.x, g.z - this.pos.z) < 0.5) { this.trip = null; return; }      // (got there)
    this.trip = { x: g.x, z: g.z, sp: this.walkSpeed || 0.9, after: this.afterWalk, t0: u ? u.t0 : this.t, tries: u ? u.tries : 0, next: this.t + 1.5 + Math.random() * 1.5 };
  }
  // a side trip (stepping aside, the stick) that keeps the unfinished trip to go back to afterwards
  sideTrip(x, z, speed, after) {
    const g = this.state === 'walk' && !this.trip ? this.walkGoal : null;
    if (g && Math.hypot(g.x - this.pos.x, g.z - this.pos.z) > 0.5) this.trip = { x: g.x, z: g.z, sp: this.walkSpeed || 0.9, after: this.afterWalk, t0: this.t, tries: 0, next: 0 };
    this.keepTrip = true; this.goTo(x, z, speed, after); this.keepTrip = false;
  }
  resumeTrip() {
    const u = this.trip;
    if (this.stayPut) { this.trip = null; return false; }      // (a game's put them somewhere to stay)
    if (this.seated || this.glide || this.down || this.habit || this.rag.mode !== 'anim' || this.t < u.next || (this.life && this.life.k === 'getStick')) return false;
    if (Math.hypot(u.x - this.pos.x, u.z - this.pos.z) < 0.5 || u.tries >= 4 || this.t - u.t0 > 75) { this.trip = null; return false; }
    u.tries++; u.next = this.t + 2 + Math.random() * 2;
    this.keepTrip = true; this.goTo(u.x, u.z, u.sp, u.after); this.keepTrip = false;
    return true;
  }
  onFloor() { const nav = this.room.nav, p = this.rag.root, k = nav ? nav.idx(p.x, p.z) : -1; return !nav || (k >= 0 && !!nav.free[k]); }      // (wedged in behind something, it's not somebody in the way that's holding them up)
  // (given up walking, and stood where nobody can: knocked or thrown in behind something, the route starting from the far side
  // of a thin wall, so every walk went at that wall for good. They slip across to the nearest clear floor, then carry on)
  slipOut() {
    const nav = this.room.nav, p = this.rag.root; if (!nav || this.state !== 'idle' || this.glide || this.seated || this.stayPut) return; if (this.onFloor()) return;
    const n = nav.nearestFree(p.x, p.z); if (n < 0) return; const c = nav.center(n), d = Math.hypot(c.x - p.x, c.y - p.z), y = this.rag.yaw; if (d < 0.05 || d > 4) return;      // (a couple of metres, from the corner behind a bed)
    this.glide = { x0: p.x, z0: p.z, x: c.x, z: c.y, y0: y, yaw: y, t: 0, dur: Math.max(0.35, d * 0.9) };
  }
  goTo(x, z, speed = 0.9, after = null) {
    // big levels: follow a path round the furniture
    const nav = this.room.nav, pos = this.pos;
    const way = nav ? nav.ask(this, pos.x, pos.z, x, z) : null; this.pathLater = way === undefined;      // (path finding's had its time this frame, or it's a long way round: straight at it for now, the route in a frame or a few)
    this.path = way || null;
    if (this.path && this.path.length) { this.walkLimit = 8 + routeLen(pos, this.path, x, z) * 2.2 / Math.max(0.4, speed); this.moveTarget = this.path.shift(); }
    else { this.moveTarget = new THREE.Vector2(x, z); this.walkLimit = 8 + Math.hypot(x - pos.x, z - pos.z) * 2.2 / Math.max(0.4, speed); }
    if (!this.keepTrip) this.trip = null;      // (a new walk replaces any unfinished one, except a step aside or a fetch: see noteTrip)
    this.walkWait = 0; this.spreadDone = false;
    this.walkSpeed = speed;
    this.afterWalk = after;
    this.walkGoal = { x, z };
    if (this.state !== 'walk') { this.walkProbe = null; this.walkT = 0; this.curSp = 0;
      if (this.motion && this.state === 'idle' && !this.glide && !this.seated && this.rag.mode === 'anim') this.motion.startSetOff(Math.atan2(x - pos.x, z - pos.z)); }
    this.state = 'walk'; this.stateT = 0;
  }

  pickSpot(playerHead, playerFwd) {
    const pos = this.pos;
    let best = null, bestScore = -Infinity, fallback = null, fd = Infinity;
    for (const s of this.room.tommySpots) {
      const dx = s.x - playerHead.x, dz = s.y - playerHead.z;
      const d = Math.hypot(dx, dz);
      const self = Math.hypot(s.x - pos.x, s.y - pos.z);
      if (self < fd && self > 0.3) { fd = self; fallback = s; }
      if (d < 1.4 || self < 0.3) continue;
      if (this.othersNear && this.othersNear(s)) continue;
      if (!this.room.nav && !this.pathClear(pos.x, pos.z, s.x, s.y)) continue;
      if (this.room.nav && d > 9) continue;   // big levels: hang around within sight of Ronnie
      const facing = (dx * playerFwd.x + dz * playerFwd.z) / d;
      const score = facing * 2 + Math.random();
      if (score > bestScore) { bestScore = score; best = s; }
    }
    this.nextMove = 6 + Math.random() * 6;
    best = best || (Math.hypot(pos.x - playerHead.x, pos.z - playerHead.z) < 0.8 ? fallback : null);
    if (!best) return;
    this.goTo(best.x, best.y, 0.9);
  }

  pathClear(x0, z0, x1, z1) {
    const pad = 0.25;
    for (let i = 1; i <= 20; i++) {
      const t = i / 20, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      for (const b of this.room.blockers) if (x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad) return false;
    }
    return true;
  }

  // ---------------- throwing things at Ronnie ----------------
  // spec: { item: 'broccoli', speed: 3, windup: 0.9, line: 'vegThrow', target: 'mouth' | 'chest' }
  startThrow(spec) {
    if (this.down) return false;
    this.throwSpec = spec;
    if (!this.heldItem || this.heldItemType !== spec.item) {
      if (this.heldItem) this.scene.remove(this.heldItem);
      this.heldItem = new Item(spec.item).obj; this.heldItem.scale.setScalar(1); this.scene.add(this.heldItem);
      this.heldItemType = spec.item;
    }
    this.heldItem.visible = false;
    if (spec.line) this.say(spec.line, 3);
    this.state = 'windup'; this.stateT = 0;
    return true;
  }

  release(ctx) {
    const spec = this.throwSpec || { item: 'broccoli', speed: TUNING.broccoliSpeed };
    if (this.heldItem) this.heldItem.visible = false;
    this.state = 'throw'; this.stateT = 0;
    const start = this.rag.tip('lArmR', new THREE.Vector3());
    start.y = Math.max(start.y, 1.2);
    const target = _v.copy(spec.target === 'chest' ? ctx.head : ctx.mouth);
    if (spec.target === 'chest') target.y -= 0.35;
    if (spec.spread) { target.x += (Math.random() - 0.5) * spec.spread; target.z += (Math.random() - 0.5) * spec.spread; }
    const vel = ballistic(start, target, spec.speed || TUNING.broccoliSpeed, this.room.bounds.y1);
    sfx('throw', start, 0.8);
    this.onThrow && this.onThrow(start, vel, spec.item, this, spec);
  }
}

// Velocity for a lob from start to target at roughly `speed` m/s horizontally, under the ceiling.
export function ballistic(start, target, speed, ceiling) {
  const dist = Math.hypot(target.x - start.x, target.z - start.z);
  let T = THREE.MathUtils.clamp(dist / speed, 0.45, 1.3);
  for (let i = 0; i < 20; i++) {
    const vy = (target.y - start.y) / T - 0.5 * TUNING.gravity * T;
    if (vy <= 0 || start.y + (vy * vy) / (-2 * TUNING.gravity) < ceiling - 0.2) break;
    T *= 0.92;
  }
  return new THREE.Vector3((target.x - start.x) / T, (target.y - start.y) / T - 0.5 * TUNING.gravity * T, (target.z - start.z) / T);
}

export function wrapAngle(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }
