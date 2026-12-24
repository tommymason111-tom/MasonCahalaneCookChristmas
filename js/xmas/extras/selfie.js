// SOPHIE'S GROUP SELFIE. Her phone's been left on its little pink stand (SPOT), flashing: somebody's liked her picture. Pick it up and hold it up, and she shouts for everybody: they all come running and
// squeeze in, short ones at the front, pulling faces (selfie_poses.js). The corners go green, three, two, one, and it's a real picture of the lot of you, there on her phone for as long as you're holding it.
//   in the headset: hold it up in front of you, or pull the trigger      anywhere else: the SELFIE button, a tap, a click
// Then they all go back to what they were doing. (It's one of the house's loose things: held.js. The picture's taken the way Sophie's other one is: favours.js, `snap`)
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { Shape } from '../dream/leap_shape.js';
import { Held } from './held.js';
import { poses, POSE } from './selfie_poses.js';

export const SPOT = {};      // (x, y, z, the way its screen faces)
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, pick = (l) => l[Math.floor(Math.random() * l.length)], ease = (k) => k * k * (3 - 2 * k), W = 0.172, H = 0.0968, UP = 0.128;      // (UP: from the middle of your fist to the middle of her phone)
const SHOUT = ['GROUP SELFIE! Everybody in!', 'GROUP SELFIE! Squeeze up, squeeze up!', 'Everybody, over here! GROUP SELFIE!'], READY = ['Silly faces! After three!', 'Everybody say SPROUTS!', 'Closer! Closer! Pull a face!'], LOVE = ["That's the best one EVER. Straight in the group chat!", "Oh my God, look at us! I'm printing that.", "I love it. I love all of you. Again!", "That's my new background. Sorry, girls!"];
const COMING = { joan: ['Wait for me, my loves!', 'Ooh, is my hair alright?'], paul: ['Budge up! No charge!'], karen: ['Shoes off the rug! Oh, never mind, coming!'], lisa: ['Hang on, hang on! Bring Teddy!'], michael: ["I'm coming, I'm coming!"], jimmy: ["I'll go at the back, shall I?"], charli: ['Get my good side!'], tommy: ['Leave a gap for me!'] };

// (you look right through the middle of it, so its back and the cameras on it are only there from behind: whatever of them you'd see from the front is left out)
function seeThrough(geo) { const p = geo.attributes.position, I = geo.index.array, L = [], A = V(), B = V(), C = V(); for (let i = 0; i < I.length; i += 3) { A.fromBufferAttribute(p, I[i]); B.fromBufferAttribute(p, I[i + 1]); C.fromBufferAttribute(p, I[i + 2]); let mine = true; for (const q of [A, B, C]) if (Math.abs(q.x) > W / 2 + 0.0008 || Math.abs(q.y - UP) > H / 2 + 0.0008 || q.z > -0.003) mine = false; if (mine) { B.sub(A); C.sub(A); B.cross(C).normalize(); if (B.z > -0.5) continue; } L.push(I[i], I[i + 1], I[i + 2]); } geo.setIndex(L); }

export default class Selfie {
  constructor(E) { this.E = E; this.g = E.g; this.state = 'off'; this.t = 0; this.who = []; this.taken = 0; this.raise = 0; this.up = 0; this.shown = null; }
  async load() {
    const g = this.g, s = SPOT[g.room.placeId]; if (!s || g.modeId !== 'roam' || !this.E.o.loose) return; poses();
    // the phone, held sideways: you see through the middle of it, till there's a picture on it. On a little stand you hold it by
    const S = new Shape(1400), PINK = 0xe8a0b4, DARK = 0x1d1e24, w = W + 0.014, h = H + 0.012, d = 0.0095, U = UP; S.wear('plain', DARK); for (const y of [-1, 1]) S.box(0, U + y * (H / 2 + 0.003), 0, w, 0.006, d); for (const x of [-1, 1]) S.box(x * (W / 2 + 0.0035), U, 0, 0.007, H, d);
    S.wear('plain', PINK); for (const y of [-1, 1]) { S.pipe([-w / 2, U + y * (h / 2 + 0.001), -0.0005], [w / 2, U + y * (h / 2 + 0.001), -0.0005], 0.0062, 0.0062, 8); } for (const x of [-1, 1]) S.pipe([x * (w / 2 + 0.001), U - h / 2, -0.0005], [x * (w / 2 + 0.001), U + h / 2, -0.0005], 0.0062, 0.0062, 8); for (const x of [-1, 1]) for (const y of [-1, 1]) S.ball(x * (w / 2 + 0.001), U + y * (h / 2 + 0.001), -0.0005, 0.0062, 0.0062, 0.0062, 8, 6);
    S.wear('plain', PINK).box(0, U, -0.0039, W, H, 0.001);
    S.wear('plain', 0x2a2b33).box(-W / 2 + 0.017, U + H / 2 - 0.012, -0.0075, 0.03, 0.022, 0.006); for (const x of [-0.007, 0.007]) S.wear('plain', 0x0c0d12).into(-W / 2 + 0.017 + x, U + H / 2 - 0.012, -0.0105, 0, 1, -Math.PI / 2).turned([[0.0055, 0], [0.0055, 0.002], [0, 0.002]], 14, (j) => (j > 1 ? 0x2a3a66 : 0x0c0d12)).out();
    S.wear('plain', PINK).box(0, U - h / 2 - 0.011, 0, 0.05, 0.012, 0.02).pipe([0, U - h / 2 - 0.02, 0], [0, 0.055, 0], 0.0085, 0.0085, 10).ball(0, 0.052, 0, 0.0125, 0.0125, 0.0125, 12, 8); S.wear('plain', 0xf4c4d0).turned([[0.013, -0.05], [0.0152, -0.044], [0.0148, 0.04], [0.012, 0.046], [0.006, 0.047]], 16); for (let i = 0; i < 4; i++) S.wear('plain', PINK).hoop(0, -0.03 + i * 0.018, 0, 0.0151, 0.0012, 16, 5); S.wear('plain', PINK); for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 1.0472; S.bent([[Math.sin(a) * 0.008, -0.045, Math.cos(a) * 0.008], [Math.sin(a) * 0.03, -0.072, Math.cos(a) * 0.03], [Math.sin(a) * 0.043, -0.088, Math.cos(a) * 0.043]], [0.006, 0.0055, 0.005], 7, true); }
    const geo = S.geo("sophie's phone"); for (const a of ['lay', 'part', 'uv']) geo.deleteAttribute(a); seeThrough(geo); const mat = this.mat = new THREE.MeshLambertMaterial({ vertexColors: true }), m = this.mesh = new THREE.Mesh(geo, mat); m.castShadow = true;
    // what's on its screen: the corners and the count, or a little heart while it's stood waiting; and behind that the picture
    const cv = this.cv = document.createElement('canvas'); cv.width = 344; cv.height = 194; const T = this.tex = new THREE.CanvasTexture(cv); T.colorSpace = THREE.SRGBColorSpace; T.generateMipmaps = false; T.minFilter = THREE.LinearFilter; const face = this.face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: T, transparent: true, depthWrite: false, toneMapped: false, fog: false })); face.position.set(0, UP, 0.0035); face.renderOrder = 7; m.add(face);
    this.blank = new THREE.DataTexture(new Uint8Array([20, 20, 24, 255]), 1, 1); this.blank.needsUpdate = true; const shot = this.shot = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: this.blank, toneMapped: false, fog: false })); shot.material.customProgramCacheKey = () => 'sophies-picture'; shot.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= sRGBTransferEOTF( texture2D( map, vMapUv ) );'); }; shot.position.set(0, UP, 0.002); m.add(shot);      // (kept the way a screen shows it: see favours.js, snap)
    this.draw('love'); const e = new THREE.Euler(0, s[3], 0), at = [s[0], s[1] + 0.0925, s[2]];
    this.held = new Held(this.E, { name: "Sophie's phone", mesh: m, mass: 0.25, at, quat: new THREE.Quaternion().setFromEuler(e), lean: 8, curl: { thumb: 0.62, index: 0.86, middle: 0.86, ring: 0.88, pinky: 0.9 }, word: () => (this.state === 'off' ? 'SELFIE' : ''), go: () => this.start(), took: (h) => this.took(h), left: () => this.left() });
    if (!document.getElementById('xs-css')) { const st = document.createElement('style'); st.id = 'xs-css'; st.textContent = '#btn-eat[data-l="SELFIE"] { --bc: rgba(214,70,120,0.92); --glow: #ff8ab8; } #btn-eat[data-l="SELFIE"]::before { content: "🤳"; }'; document.head.appendChild(st); }
    await this.E.ready(m); this.film = null;
  }
  // the little screen
  draw(what) { if (this.shown === what) return; this.shown = what; const c = this.cv, g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (what === 'love') { const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#ff9ac0'); k.addColorStop(1, '#ff5c93'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 46px Fredoka, sans-serif'; g.fillText('GROUP', w / 2, 62); g.fillText('SELFIE?', w / 2, 112); g.font = '600 22px Fredoka, sans-serif'; g.fillText('hold me up!', w / 2, 158); }
    else if (what === 'dark') { g.fillStyle = 'rgba(12,12,18,0.96)'; g.fillRect(0, 0, w, h); }
    else if (what !== 'none') { const [n, green] = what.split(':'); g.strokeStyle = green ? '#3dff7a' : '#ffffff'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 7; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = x ? w - 16 : 16, Y = y ? h - 16 : 16, a = x ? -1 : 1, b = y ? -1 : 1; g.beginPath(); g.moveTo(X + a * 42, Y); g.lineTo(X, Y); g.lineTo(X, Y + b * 34); g.stroke(); } if (n) { g.fillStyle = '#fff'; g.font = `700 ${n.length > 1 ? 30 : 118}px Fredoka, sans-serif`; g.fillText(n, w / 2, h / 2 + 4); } }
    this.tex.needsUpdate = true; }

  took() { this.draw('dark'); this.draw(':'); this.up = 0; if (!this.told) { this.told = true; this.E.tell('🤳', "SOPHIE'S PHONE", 'Hold it up for a group selfie!', 3.5); } }
  left() { this.raise = 0; if (this.state !== 'off') this.E.stop(this); this.clearShot(); this.draw('love'); }
  clearShot() { this.shot.material.map = this.blank; this.shot.visible = false; if (this.film) { this.film.dispose(); this.film = null; } }

  // ---------------------------------------------------------------- everybody in!
  free(c) { const m = this.g.mode, dz = m && m.dz; return !!(c.rag && c.rag.mesh) && !c.down && c.rag.mode === 'anim' && !(this.g.carrier && this.g.carrier.who === c) && !(dz && dz.busy && dz.busy(c)) && !c.birdPair && !c.emote && !c.wrapped; }
  start() {
    if (this.state !== 'off' || !this.held || !this.held.ready || this.E.calm) return false; const g = this.g, L = g.cast.filter(c => this.free(c)); if (!L.length || !g.life) return false; this.clearShot(); this.film0(); this.state = 'come'; this.t = 0; this.who = []; this.n = 0; this.taken++;
    const boss = L.find(c => c.id === 'sophie') || L.find(c => c.id === 'charli') || L[0]; this.boss = boss; boss.say(pick(SHOUT), 5); sfx('notify', this.mesh.position, 0.8);
    this.line(L); let chat = 0; for (const r of this.who) { const c = r.c; g.life.release(c); if (c.habit) g.life.habits.stop(c); c.active = false; c.life = { k: 'none', until: 1e12 }; c.nextMove = 1e9; c.path = null; if (c !== boss && COMING[c.id] && chat < 2 && Math.random() < 0.5) { chat++; r.say = 0.9 + chat * 1.1; } r.st = 'up'; r.wait = 0.15 + Math.random() * 0.45 + (c === boss ? 0 : 0.2); }
    this.E.run(this, 40, { icon: '🤳', title: 'GROUP SELFIE!', line: 'Hold it up while they squeeze in', secs: 3 }); this.draw(':'); return true;
  }
  // two rows of them (three if it's tight), short ones at the front, where there's floor for it: straight in front of you if it'll go
  line(L) {
    const g = this.g, p = g.player, nav = g.room.nav, h = p.head, f0 = Math.atan2(p.fwd.x, p.fwd.z), n = L.length, X = new THREE.Vector2(h.x, h.z), Y = new THREE.Vector2(), D = 0.57; let best = null, bs = -1e9;
    for (const off of [0, 0.3, -0.3, 0.62, -0.62, 1.0, -1.0, 1.5, -1.5]) for (const d of [1.95, 1.75, 2.2, 1.55]) { const a = f0 + off, sx = Math.sin(a), cz = Math.cos(a), S = []; for (const [row, xs] of [[0, [-0.5, 0.5, -1.5, 1.5]], [1, [0, -1, 1, -2, 2]], [2, [-0.5, 0.5, -1.5, 1.5]], [0, [-2.4, 2.4]]]) for (const u of xs) { const q = d + row * 0.5, x = h.x + sx * q + cz * u * D, z = h.z + cz * q - sx * u * D, k = nav ? nav.idx(x, z) : 0; if (nav && (k < 0 || !nav.free[k])) continue; if (nav && nav.clear && !nav.clear(X, Y.set(x, z))) continue; S.push({ x, z, u, row, d: q }); if (S.length >= n) break; } const s = Math.min(S.length, n) * 10 - Math.abs(off) * 5 - Math.abs(d - 1.95) * 4 - S.reduce((t, q) => t + q.row * 0.4, 0); if (s > bs) { bs = s; best = { a, S: S.slice(0, n), d }; } }
    const S = best.S, tall = (c) => c.rag.height || 1.7, R = L.slice().sort((a, b) => tall(a) - tall(b)); S.sort((a, b) => a.d - b.d); this.yaw = best.a; this.mid = _a.set(h.x + Math.sin(best.a) * (best.d + 0.3), 0, h.z + Math.cos(best.a) * (best.d + 0.3)).clone();
    // (each row's shared out left to right the way they're coming from, so they don't all cross over)
    let i = 0; for (const row of [...new Set(S.map(s => s.row))].sort()) { const s = S.filter(q => q.row === row).sort((a, b) => a.u - b.u), c = R.slice(i, i + s.length); i += s.length; const side = (o) => (o.rag.root.x - this.mid.x) * Math.cos(best.a) - (o.rag.root.z - this.mid.z) * Math.sin(best.a); c.sort((a, b) => side(a) - side(b)); c.forEach((o, j) => this.who.push({ c: o, x: s[j].x, z: s[j].z, u: s[j].u, yaw: Math.atan2(h.x - s[j].x, h.z - s[j].z), sat: o.seated })); }
  }
  // the ones a long way off (another room, down the garden) are fetched nearer first, somewhere you can't see them do it
  nearer(r) { const g = this.g, nav = g.room.nav, h = g.player.head, c = r.c, p = c.rag.root, d = Math.hypot(p.x - r.x, p.z - r.z); if (d < 6.5 || !nav) return; const seen = (x, z) => { const X = x - h.x, Z = z - h.z, l = Math.hypot(X, Z) || 1; return (X * g.player.fwd.x + Z * g.player.fwd.z) / l > 0.45; }; if (seen(p.x, p.z) && d < 14 && nav.clear(new THREE.Vector2(h.x, h.z), new THREE.Vector2(p.x, p.z))) return;
    const P = nav.path(p.x, p.z, r.x, r.z); if (!P || !P.length) return; let left = 5.2, x = r.x, z = r.z; for (let i = P.length - 1; i >= 0 && left > 0; i--) { const q = P[i], l = Math.hypot(q.x - x, q.y - z), k = Math.min(1, left / (l || 1)); x += (q.x - x) * k; z += (q.y - z) * k; left -= l; } const k = nav.nearestFree(x, z); if (k < 0) return; const o = nav.center(k); if (seen(o.x, o.y) && nav.clear(new THREE.Vector2(h.x, h.z), o)) return; g.onFeet(c, o.x, o.y, Math.atan2(r.x - o.x, r.z - o.y)); c.active = false; c.life = { k: 'none', until: 1e12 }; c.nextMove = 1e9; }
  // off home again
  letGo(r) { const c = r.c; if (r.gone) return; r.gone = true; const H = this.g.life && this.g.life.habits; if (c.habit && /^xs/.test(c.habit.kind) && H) H.stop(c); c.faceYaw = null; c.headExtra = null; if (c.down || c.rag.mode !== 'anim') { c.active = true; c.life = { k: 'none', until: 0 }; return; } c.active = true; c.life = { k: 'none', until: 0 }; c.nextMove = 0.4 + Math.random() * 2.5; c.path = null; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; } }

  update(dt) {
    const K = this.held; if (!K) return; K.update(dt); const g = this.g, m = this.mesh, h = K.h, S = this.state;
    if (!h) { this.raise = 0; return; } this.t += dt; const p = g.player;
    // on a screen it's lifted up in front of you while it's being taken, and to look at
    if (K.flat) { const want = S !== 'off' || (this.look > 0); if (this.look > 0) this.look -= dt; this.raise = clamp(this.raise + (want ? dt / 0.4 : -dt / 0.35), 0, 1); if (this.raise > 0) this.lift(p, ease(this.raise)); }
    else if (S === 'off' && !this.film) { m.getWorldQuaternion(_q); _a.set(0, 0, -1).applyQuaternion(_q); this.eye(_b); const high = _b.y > p.head.y - 0.24 && _b.distanceTo(p.head) < 0.75 && Math.abs(_a.y) < 0.45; this.up = high ? this.up + dt : 0; if (this.up > 0.8 && K.ready) { this.up = 0; this.start(); } }
    if (S === 'off') return; if (!K.ready && this.E.calm) { this.E.stop(this); return; } this[S](dt, p);
  }
  eye(out) { return out.set(0, UP, 0).applyMatrix4(this.mesh.matrixWorld); }
  lift(p, k) { const c = p.camera, m = this.mesh, t = Math.tan(c.fov * Math.PI / 360), d = Math.max(0.27, (W / 2 + 0.012) * 1.1 / (t * c.aspect)); c.updateMatrixWorld(true); c.getWorldQuaternion(_q2); _a.set(0, -UP - 0.004, -d).applyMatrix4(c.matrixWorld); m.position.lerp(_a, k); m.quaternion.slerp(_q2, k); m.updateMatrixWorld(true); this.held.wrap(p.flatHandModel, 'right'); }

  // they're on their way
  come(dt, p) {
    let all = true; const H = this.g.life.habits; for (const r of this.who) { const c = r.c; if (r.st === 'in' || r.gone) continue; if (!this.free(c)) { this.letGo(r); continue; } all = false; r.wait -= dt; if (r.say !== undefined && (r.say -= dt) < 0) { r.say = undefined; c.say(pick(COMING[c.id]), 4); }
      if (r.st === 'up') { if (r.wait > 0 || c.glide || c.seated) { if (c.seated && r.wait < -2) c.seated = false; continue; } this.nearer(r); r.st = 'go'; r.t = 0; c.state = 'idle'; c.faceYaw = null; c.goTo(r.x, r.z, c.id === 'joan' || c.id === 'michael' ? 1.5 : 2.3 + (r.u % 1) * 0.3); continue; }
      r.t += dt; const q = c.rag.root, d = Math.hypot(q.x - r.x, q.z - r.z); if (c.glide) continue;
      if (d < 0.14) { c.state = 'idle'; c.path = null; c.faceYaw = r.yaw; r.st = 'in'; c.stayPut = true; this.pose(r, H); continue; }
      if (c.state !== 'walk' || r.t > 7) { if (d < 1.7 || r.t > 7) { if (d < 3) { c.state = 'idle'; c.path = null; c.glide = { x0: q.x, z0: q.z, x: r.x, z: r.z, y0: c.rag.yaw, yaw: r.yaw, t: 0, dur: Math.max(0.35, d * 0.4) }; } else { this.g.onFeet(c, r.x, r.z, r.yaw); c.active = false; c.life = { k: 'none', until: 1e12 }; c.nextMove = 1e9; } } else c.goTo(r.x, r.z, 2.2); } }
    if (all || this.t > 10) { this.state = 'count'; this.t = 0; this.n = 4; if (this.boss && this.free(this.boss)) this.boss.say(pick(READY), 5); }
  }
  pose(r, H) { const c = r.c, L = POSE[c.id] || ['xsPeace']; H.start(c, L[(this.taken - 1) % L.length], { to: r.u > 0 ? 1 : -1 }); c.lookAt = null; }
  hold(p) { const H = this.g.life.habits; for (const r of this.who) { if (r.gone) continue; const c = r.c; if (!this.free(c)) { this.letGo(r); continue; } c.faceYaw = Math.atan2(p.head.x - c.rag.root.x, p.head.z - c.rag.root.z); c.lookAt = (r.eye || (r.eye = V())); this.eye(r.eye); c.lookUntil = this.g.life.t + 0.4; c.lookPri = 4; if (!c.habit && c.state === 'idle' && !c.glide) this.pose(r, H); } }
  // is the camera pointed at them?
  framed() { this.eye(_a); _b.set(0, 0, -1).applyQuaternion(this.mesh.getWorldQuaternion(_q)); _c.copy(this.mid); _c.y = (this.g.player.floorY || 0) + 1.35; _c.sub(_a).normalize(); return _b.angleTo(_c) < 0.42; }
  count(dt, p) { this.hold(p); const ok = this.framed(); if (!ok) { this.draw('POINT IT AT US!'); this.t = 0; this.n = 4; this.off0 = (this.off0 || 0) + dt; if (this.off0 > 14) this.E.stop(this); return; } this.off0 = 0; const n = 3 - Math.floor(this.t / 0.85); if (n < 1) { this.take(p); return; } if (n !== this.n) { this.n = n; this.draw(n + ':g'); sfx('beep', this.mesh.position, 0.6); this.held.buzz(0.4, 40); } }
  take(p) { this.state = 'done'; this.t = 0; this.draw('none'); sfx('shutter', this.mesh.position, 1); this.held.buzz(1, 90); this.snap(p); this.white = 1; sfx('crowd_laugh', null, 0.45); this.look = 6.5; }
  done(dt, p) { if (this.white > 0) { this.white = Math.max(0, this.white - dt * 3); this.shot.material.color.setScalar(1 + this.white * 5); } if (this.t < 1.1) this.hold(p); else if (!this.thanked) { this.thanked = true; if (this.boss && this.free(this.boss)) this.boss.say(pick(LOVE), 5); } if (this.t > 1.8) { this.thanked = false; this.E.stop(this); } }
  film0() { if (this.film) return; const r = this.g.renderer, t = this.film = new THREE.WebGLRenderTarget(672, 378, { samples: Math.min(4, r.capabilities.maxSamples || 0) }); t.texture.colorSpace = THREE.SRGBColorSpace; t.isXRRenderTarget = true; t.texture.internalFormat = 'RGBA8'; t.texture.anisotropy = 4; if (r.initRenderTarget) r.initRenderTarget(t); }
  // what her phone sees, once, from where it is and the way it's pointing. Not in it: your hands, her phone, and the game's own signs
  snap(p) {
    this.film0(); const g = this.g, r = g.renderer, S = r.shadowMap, cam = this.lens || (this.lens = new THREE.PerspectiveCamera(46, W / H, 0.06, 400)), off = [], was = { rt: r.getRenderTarget(), xr: r.xr.enabled, shade: S.render, clear: r.autoClear }, hide = (o) => { if (o && o.visible) off.push(o); };
    this.eye(cam.position); this.mesh.getWorldQuaternion(cam.quaternion); _a.set(0, 0, -1).applyQuaternion(cam.quaternion); cam.up.set(0, 1, 0); _b.copy(cam.position).add(_a); cam.lookAt(_b); cam.far = p.camera.far;      // (held a bit crooked, it's still a straight picture)
    // (far enough back to get them all in: it's as wide as the widest of them needs)
    let wide = 0, tall = 0; cam.updateMatrixWorld(true); _q.copy(cam.quaternion).invert(); for (const q of this.who) { if (q.gone || q.c.down) continue; q.c.headPos(_c); _c.sub(cam.position).applyQuaternion(_q); const z = Math.max(0.4, -_c.z); wide = Math.max(wide, (Math.abs(_c.x) + 0.36) / z); tall = Math.max(tall, (_c.y + 0.22) / z, 0.42); } cam.fov = clamp(2 * Math.atan(Math.max(tall, wide * H / W)) * 180 / Math.PI, 38, 74); cam.updateProjectionMatrix();
    hide(this.mesh); for (const o of p.rig.children) if (!o.isLight) hide(o); for (const n of ['headset cards', 'nan markers']) hide(g.scene.getObjectByName(n)); g.scene.traverseVisible(o => { if (o.isSprite || (o.material && o.material.depthTest === false)) off.push(o); }); for (const c of g.cast) if (c.bubble) hide(c.bubble); for (const o of off) o.visible = false;
    try { r.xr.enabled = false; S.render = () => {}; r.autoClear = true; r.setRenderTarget(this.film); r.render(g.scene, cam); } finally { r.setRenderTarget(was.rt); r.xr.enabled = was.xr; S.render = was.shade; r.autoClear = was.clear; for (const o of off) o.visible = true; }
    this.shot.material.map = this.film.texture; this.shot.visible = true;
  }
  fading() {}
  off() { for (const r of this.who) { delete r.c.stayPut; this.letGo(r); } this.who = []; this.state = 'off'; this.t = 0; this.up = -1.2; this.white = 0; this.thanked = false; if (this.shot) this.shot.material.color.setScalar(1); if (this.held && this.held.h && !this.film) this.draw(':'); else if (this.held && this.held.h) this.draw('none'); }
  reset() { if (!this.held) return; if (this.state !== 'off') this.off(); this.look = 0; this.raise = 0; this.held.home(); this.clearShot(); this.draw('love'); }
  dispose() { if (!this.held) return; this.reset(); this.held.dispose(); this.tex.dispose(); this.blank.dispose(); for (const o of [this.face, this.shot]) { o.geometry.dispose(); o.material.dispose(); } this.mat.dispose(); }
}
