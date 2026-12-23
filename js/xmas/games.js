// Nan's hunger (NanHunger: the old background meter; Nan's Hangry itself is feednan.js) and FLING THE FAMILY
// (line everyone up in the garden, grab them, run up and launch them down the lawn from the line; the furthest fling wins).
import * as THREE from 'three';
import { later } from '../pace.js';      // (a timer that's forgotten if you leave this house first)
import * as CANNON from 'cannon-es';
import { FOODS } from '../config.js';
import { FAMILY, TEAMS } from './family.js';
import { SWEETS } from './xfood.js';
import { POSES } from './grips.js';
const FIST_POSE = POSES.fist;

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion();
const WANTS = ['qstreet', 'celebration', 'mincepie', 'choc', 'baileys', 'selectbox', 'sherry', 'pigblanket', 'roastie', 'pudding'];
const EMOJI = { qstreet: '🍬', celebration: '🍫', mincepie: '🥧', choc: '🍫', baileys: '🥛', selectbox: '🎁', sherry: '🍷', pigblanket: '🌭', roastie: '🥔', pudding: '🍮' };
const label = (t) => (FOODS[t] && FOODS[t].label) || t;
const nice = (t) => `${EMOJI[t] || '🍫'} ${label(t)}`;
const rnd = (a, b) => a + Math.random() * (b - a);

// Nan's numbers live with Nan's Hangry now (feednan.js, the mode itself); NanHunger below still reads them
import { HANGRY_TUNING } from './feednan.js';
export { HANGRY_TUNING };

// little text / glow pictures for the markers and signs
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
let GLOW = null;
const glowTex = () => GLOW || (GLOW = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(0.25, 'rgba(255,214,90,0.85)'); gr.addColorStop(0.6, 'rgba(255,170,40,0.25)'); gr.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }));
function labelSprite(text, { bg = 'rgba(40,10,6,0.85)', fg = '#ffd27a', border = '#ffd27a', h = 0.16, depthTest = true } = {}) {
  const tex = canvasTex(512, 128, (g, w, hh) => { g.font = '900 60px Arial Black, Arial, sans-serif'; const tw = Math.min(w - 16, g.measureText(text).width + 56);
    g.fillStyle = bg; g.strokeStyle = border; g.lineWidth = 7; g.beginPath(); g.roundRect((w - tw) / 2, 10, tw, hh - 20, 50); g.fill(); g.stroke();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, hh / 2 + 3, w - 40); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest })); s.scale.set(h * 4, h, 1); s.renderOrder = 12; return s;
}

// ---------------- Nan's hunger: a meter that creeps up; feed her to bring it down ----------------
export class NanHunger {
  constructor(game, { rate = 1 / 150, start = 0.25 } = {}) {
    this.g = game; this.v = start; this.rate = rate; this.want = WANTS[Math.floor(Math.random() * 4)]; this.fed = 0; this.lineT = 0; this.melt = 0;
    this.on = game.me !== 'joan';
  }
  get joan() { return this.g.who('joan'); }
  edible(it) { return !!(it && !it.dead && FOODS[it.type] && !it.def.prop && !it.def.veg); }
  update(dt, paused = false) {
    if (!this.on) return;
    if (!paused) this.v = Math.min(1, this.v + this.rate * dt);
    const j = this.joan; if (!j) return;
    this.lineT -= dt;
    if (this.v > 0.75 && this.lineT <= 0) { this.lineT = 10 + Math.random() * 6; j.say('hangry', 4); }
    // VR: hold something tasty up to her face and she has it
    for (const h of this.g.player.hands) if (h.tracked && this.edible(h.held) && j.headPos(_v).distanceTo(h.held.pos) < 0.45) this.feed(h.held);
  }
  // she eats it: the right thing knocks a big chunk off, any sweet a good bit, anything else a little
  feed(it) {
    const g = this.g, j = this.joan, T = HANGRY_TUNING; if (!j || !this.edible(it)) return false;
    for (const h of g.player.hands) if (h.held === it) h.held = null; if (g.player.flatHolder && g.player.flatHolder.held === it) g.player.flatHolder.held = null;
    const head = j.headPos(_v).clone();
    const wanted = it.type === this.want, sweet = SWEETS.includes(it.type);
    const drop = wanted ? T.dropWanted : sweet ? T.dropSweet : T.dropOther;
    this.v = Math.max(0, this.v - drop); this.fed++; this.melt = 0;
    g.items.remove(it); g.items.queueRespawn(it.type, 4);
    g.sfx('chomp', head, 1); g.sfx(wanted ? 'ding' : 'pop', head, 0.7); g.crumbs.burst(head, ['#6a3a1a', '#d4a21a', '#ffffff'], 26, 1.4);
    g.words.show(wanted ? 'JUST WHAT SHE WANTED!' : sweet ? 'NAN IS PLEASED!' : 'NAN ATE IT ANYWAY', head.clone().add({ x: 0, y: 0.35, z: 0 }), wanted ? '#ffd400' : '#ffffff', 0.18, 1.4);
    j.say(wanted ? ["Ooh, lovely! You ARE good to me.", 'Just what I fancied, darling.', "Oh, you angel."][Math.floor(Math.random() * 3)] : 'fed', 4);
    if (wanted || Math.random() < 0.5) this.pickWant();
    this.onFed && this.onFed(it, wanted);
    return true;
  }
  pickWant() {
    const old = this.want; let n = 0; do { this.want = WANTS[Math.floor(Math.random() * WANTS.length)]; } while (this.want === old && ++n < 8);
    const j = this.joan; if (j) later(() => j.say([`Ooh, I could just go a ${label(this.want).toLowerCase()} now, darling.`, `Is there a ${label(this.want).toLowerCase()} going, sweetheart?`, `You know what I fancy? A ${label(this.want).toLowerCase()}.`][Math.floor(Math.random() * 3)], 3), 2600);
  }
  // sweets thrown to Nan: she catches them
  onHitWith(c, it) { if (!this.on || c.id !== 'joan' || !this.edible(it)) return false; return this.feed(it); }
  // phone: holding food, tap Nan to hand it to her
  onTapPerson(c) { const it = this.g.player.flatHolder && this.g.player.flatHolder.held; if (!this.on || c.id !== 'joan' || !this.edible(it)) return false; return this.feed(it); }
  get wantLabel() { return this.on ? nice(this.want) : ''; }
}

// (Feed Nan, its treat guide and its pointer: now NAN'S HANGRY, in feednan.js)

// ---------------- FLING THE FAMILY ----------------
// Everyone's lined up beside a run-up lane at the end of the lawn. Whoever's up steps forward; GRAB them (the grip in VR),
// run up to the white THROW LINE and THROW (let go mid-swing in VR). Your run-up speed is the power (sprint!), with a little
// extra for letting go right at the line. A foot over the line is a NO THROW. Where they land is measured from the line,
// along the tape, and a little sign goes in the grass there with their name and the distance.
export class Fling {
  constructor(game) {
    this.g = game; this.results = []; this.signs = []; this.tapReach = 0.5; this.thrown = new Set(); this.tries = new Map();
    this.cur = null; this.carrier = new Carry(game); this.flying = null; this.speed = 0;
    game.hud.objective('FLING THE FAMILY · everyone is lining up…');
  }
  // the lane, from room.lawn (read when the game starts: the levels can change): along the lawn's long side, starting
  // from the end nearest the garden start
  layout() {
    const r = this.g.room, L = r.lawn || { x0: -3, x1: 3, z0: -8, z1: -2 }, gs = r.gardenStart || { x: L.x0, z: (L.z0 + L.z1) / 2 };
    const lx = L.x1 - L.x0, lz = L.z1 - L.z0, alongX = lx >= lz, len = Math.max(lx, lz), cross = Math.min(lx, lz);
    let dir, a0;
    if (alongX) { const fromLo = Math.abs(gs.x - L.x0) <= Math.abs(gs.x - L.x1); dir = new THREE.Vector3(fromLo ? 1 : -1, 0, 0); a0 = new THREE.Vector3(fromLo ? L.x0 : L.x1, 0, (L.z0 + L.z1) / 2); }
    else { const fromLo = Math.abs(gs.z - L.z0) <= Math.abs(gs.z - L.z1); dir = new THREE.Vector3(0, 0, fromLo ? 1 : -1); a0 = new THREE.Vector3((L.x0 + L.x1) / 2, 0, fromLo ? L.z0 : L.z1); }
    // (a level can say exactly where: room.flingLane = { x0, z0, x1, z1 }, from the back of the run-up to the far end)
    const FL = r.flingLane; let len2 = len, cross2 = cross;
    if (FL) { dir = new THREE.Vector3(FL.x1 - FL.x0, 0, FL.z1 - FL.z0); len2 = dir.length(); dir.normalize(); a0 = new THREE.Vector3(FL.x0, 0, FL.z0).addScaledVector(dir, -0.45); cross2 = FL.w || Math.max(cross, 2.9); }
    return this.layoutFrom(dir, a0, len2, cross2, r);
  }
  layoutFrom(dir, a0, len, cross, r) {
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    const y = (x, z) => (r.floorAt ? r.floorAt(x, z) || 0 : 0);
    let runup = THREE.MathUtils.clamp(len * 0.27, 1.8, 4.4);
    let origin = a0.clone().addScaledVector(dir, 0.45);                  // the back of the run-up: where you start
    let line = origin.clone().addScaledVector(dir, runup);               // the THROW LINE
    // a small garden (Tewkes Road): the run-up comes in from behind the lawn (off the deck, the patio) as far as it's clear,
    // so the whole lawn is for landing on
    if (len < 10) {
      const B = r.bounds, f0 = y(a0.x, a0.z); let back = 0, fPrev = f0;
      for (let d = 0.25; d <= 4.2; d += 0.25) { const px = a0.x - dir.x * d, pz = a0.z - dir.z * d, f = y(px, pz);
        if (B && (px < B.x0 + 0.3 || px > B.x1 - 0.3 || pz < B.z0 + 0.3 || pz > B.z1 - 0.3)) break;
        if (Math.abs(f - fPrev) > 0.25 || (r.blockers || []).some(b => !b.soft && (b.y1 ?? 1) > 0.5 && px > b.x0 - 0.12 && px < b.x1 + 0.12 && pz > b.z0 - 0.12 && pz < b.z1 + 0.12)) break;
        back = d; fPrev = f; }
      if (back - 0.35 > 1) { line = a0.clone().addScaledVector(dir, 0.6); runup = Math.min(4.2, back - 0.35 + 0.6); origin = line.clone().addScaledVector(dir, -runup); }
    }
    // the measured lawn past the line (whole metres). A small garden's tape runs on over the fence: a fling into the
    // neighbour's garden still counts
    const onLawn = len - ((line.x - a0.x) * dir.x + (line.z - a0.z) * dir.z);      // lawn left past the line
    const tape = Math.max(9, Math.floor(onLawn - 0.25));
    const laneW = THREE.MathUtils.clamp(cross - 1.5, 1.4, 2.6);
    let fy = y(line.x, line.z); for (let i = 1; i <= 3; i++) { const p = line.clone().addScaledVector(dir, Math.min(tape, onLawn - 0.3) * i / 3); fy = Math.max(fy, y(p.x, p.z)); }
    this.lane = { dir, side, origin, line, runup, tape, laneW, y: fy, power: THREE.MathUtils.clamp(onLawn / 28, 0.35, 1), yaw: Math.atan2(dir.x, dir.z) };
  }
  // along the lane from the line (metres; negative behind it)
  along(p) { const l = this.lane; return (p.x - l.line.x) * l.dir.x + (p.z - l.line.z) * l.dir.z; }
  at(along, across) { const l = this.lane; return l.line.clone().addScaledVector(l.dir, along).addScaledVector(l.side, across); }

  // the painted run-up, the THROW LINE, the tape and the metre lines (built once, on top of the lawn)
  buildMarkings() {
    const l = this.lane, g = this.g, grp = this.paint = new THREE.Group();
    grp.position.set(l.line.x, l.y, l.line.z); grp.rotation.y = Math.atan2(-l.dir.z, l.dir.x);      // (local +x is down the lane, local z across it)
    const mat = (o) => { const m = new THREE.MeshLambertMaterial(o); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; };
    const flat = (w, d, m, x, z, y = 0.008) => { const geo = new THREE.PlaneGeometry(w, d); geo.rotateX(-Math.PI / 2); const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.receiveShadow = true; grp.add(me); return me; };
    const W = l.laneW, R = l.runup + 0.3;
    // the run-up: a terracotta long-jump runway with white edge lines
    const runTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#b4523a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(60,10,0,0.1)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      c.fillStyle = '#f6f2ea'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5);
      c.save(); c.translate(w * 0.62, h / 2); c.rotate(Math.PI / 2); c.font = '900 30px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(246,242,234,0.85)'; c.fillText('RUN UP', 0, 0); c.restore();
      c.fillStyle = 'rgba(246,242,234,0.85)'; for (let k = 0; k < 3; k++) { const x = w * 0.78 + k * 30; c.beginPath(); c.moveTo(x, h * 0.28); c.lineTo(x + 20, h / 2); c.lineTo(x, h * 0.72); c.lineTo(x + 7, h / 2); c.fill(); } });
    const runM = mat({ map: runTex }), yAt = (a) => { const q = this.at(a, 0); return this.g.room.floorAt ? this.g.room.floorAt(q.x, q.z) || 0 : 0; };
    { let a = -R; while (a < 0) { const f = yAt(a + 0.05); let b = a + 0.25; while (b < 0 && Math.abs(yAt(b + 0.05) - f) < 0.02) b += 0.25; b = Math.min(0, b);
        if (Math.abs(f - l.y) < 0.02 || b - a > 0.9) { const len = b - a, m = flat(len, W, runM, (a + b) / 2, 0, f - l.y + 0.006); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, ((a + b) / 2 + (uv.getX(i) - 0.5) * len + R) / R); uv.needsUpdate = true; }
        a = b; } }
    // the THROW LINE: a bright white board across the lane, with the words painted just behind it
    flat(0.12, W + 0.3, mat({ color: 0xffffff, emissive: 0x444444 }), 0.06, 0, 0.011);
    const lineTxt = canvasTex(512, 96, (c, w, h) => { c.font = '900 64px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('THROW LINE', w / 2, h / 2 + 4); });
    const lt = flat(Math.min(W, 1.7), 0.32, mat({ map: lineTxt, transparent: true }), -0.26, 0, 0.01); lt.rotation.z = 0; lt.geometry.rotateY(-Math.PI / 2);
    // the landing lane: white edge lines, a faint line across every metre and a bold one every five, and big numbers every five
    const white = mat({ color: 0xf4f4f0 }), faint = mat({ color: 0xffffff, transparent: true, opacity: 0.5 });
    flat(l.tape, 0.05, white, l.tape / 2, W / 2); flat(l.tape, 0.05, white, l.tape / 2, -W / 2);
    for (let m = 1; m <= l.tape; m++) { const five = m % 5 === 0; flat(five ? 0.07 : 0.025, W, five ? white : faint, m, 0, 0.009);
      if (five || l.tape < 7) { const nt = canvasTex(256, 128, (c, w, h) => { c.font = '900 96px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText(m + 'm', w / 2, h / 2 + 6); });
        const n = flat(five ? 1.0 : 0.72, five ? 0.5 : 0.36, mat({ map: nt, transparent: true, opacity: 0.9 }), m - (five ? 0.4 : 0.3), 0, 0.01); n.geometry.rotateY(-Math.PI / 2); } }
    // the measuring tape along the edge (yellow, black ticks: every 10 cm, 50 cm and metre; a number every metre, red every five)
    const TW = 0.24, pxm = Math.min(220, Math.floor(4000 / l.tape)), tw = Math.round(l.tape * pxm), th = Math.round(TW * pxm);
    const tapeTex = canvasTex(tw, th, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe14a'); gr.addColorStop(0.5, '#ffd21c'); gr.addColorStop(1, '#e8b80a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, w, 2); c.fillRect(0, h - 2, w, 2);
      for (let k = 0; k <= l.tape * 10; k++) { const x = Math.min(w - 2, k * pxm / 10), big = k % 10 === 0, mid = k % 5 === 0; c.fillRect(x, h - (big ? h * 0.55 : mid ? h * 0.35 : h * 0.2), big ? 3 : 1.5, h); }
      for (let m = 1; m <= l.tape; m++) { const five = m % 5 === 0; c.font = `900 ${Math.round(h * (five ? 0.5 : 0.4))}px Arial Black, Arial`; c.fillStyle = five ? '#c81e1e' : '#1a1a1a'; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText(String(m), m * pxm - 5, 4); } });
    const tapeM = flat(l.tape, TW, mat({ map: tapeTex }), l.tape / 2, -(W / 2 + 0.2), 0.012);
    tapeM.geometry.rotateY(0);
    // a little zero end-cap where the tape starts at the line
    flat(0.05, TW + 0.04, mat({ color: 0x9a9a9a }), 0.025, -(W / 2 + 0.2), 0.013);
    grp.userData.live = true; g.scene.add(grp);
  }
  // (played again where it is, no loading: main.js restartInPlace)
  dispose() {
    const g = this.g; this.started = false; this.timers = null; this.flying = this.cur = this.vrHeld = null; this.carrier.dispose();
    for (const o of [this.paint, ...this.signs]) if (o) { o.removeFromParent(); o.traverse(x => { if (!x.isMesh) return; x.geometry.dispose(); for (const m of [x.material].flat()) { if (m.map) m.map.dispose(); m.dispose(); } }); }
    this.paint = null; this.signs = []; for (const c of this.queue || []) { c.stayPut = false; c.spot = null; c.popAt = 0; }
    g.hud.meter(null); g.hud.board([]); g.touch && g.touch.setGrab('GRAB', false);
  }
  start() {
    this.started = true; this.layout(); this.buildMarkings();
    const l = this.lane, g = this.g;
    // everyone straight into the queue beside the run-up (no waiting for them to walk out): in the order they'll go
    this.queue = g.cast.slice().sort(() => Math.random() - 0.5);
    this.queue.forEach((c, i) => this.lineUp(c, i));
    this.toStart(true); this.next();
    g.hud.toast(g.vr ? "Grab whoever's up with the side button, run at the white line, swing and let go!" : '🚀 GRAB whoever\'s up, SPRINT down the run-up and THROW at the white line! (In VR: grip, run, swing and let go.)', 6);
  }
  // (FASTER LOADING, main.js: the family come in one at a time once you're playing. Whoever arrives joins the back of the queue,
  // and if everyone here's been flung, the next one up is whoever arrives next)
  join(c) { if (!this.started || this.queue.includes(c)) return; this.queue.push(c); this.lineUp(c, this.queue.length - 1); if (this.waiting) { this.waiting = false; this.next(); } }
  lineUp(c, i) {
    const l = this.lane, g = this.g;
    {
      const q = this.at(-l.runup + 0.35 + i * 0.68, l.laneW / 2 + 0.6); let x = q.x, z = q.z;
      if (g.room.nav) { const k = g.room.nav.nearestFree(x, z); if (k >= 0) { const cc = g.room.nav.center(k); if (Math.hypot(cc.x - x, cc.y - z) < 0.6) { x = cc.x; z = cc.y; } } }
      c.spot = { x, z }; c.active = false; c.seated = false; c.glide = null; c.activity = null; c.stayPut = true;
      if (c.state !== 'ko' && c.state !== 'recover') c.state = 'idle';
      const yaw = Math.atan2(-l.side.x, -l.side.z); c.rag.placeAt(x, z, yaw); c.faceYaw = yaw;
    }
  }
  // you: back to the back of the run-up, facing down the lane
  toStart(now) {
    const p = this.g.player, l = this.lane, xr = this.g.renderer.xr.isPresenting; if (!l) return;
    if (xr && !now && p.comfort) { p.comfort.blink(() => this.toStart(true)); return; }      // (in the headset: while it's dark for a moment, never dragged down the lawn)
    if (p.seated) p.standUp();
    p.rig.updateMatrixWorld(true); p.camera.getWorldPosition(_v);
    p.rig.position.x += l.origin.x - _v.x; p.rig.position.z += l.origin.z - _v.z;
    if (xr) { p.camera.getWorldDirection(_w); const have = Math.atan2(-_w.x, -_w.z), want = Math.atan2(-l.dir.x, -l.dir.z); p.rotateAroundHead(Math.atan2(Math.sin(want - have), Math.cos(want - have))); }
    else { p.flatYaw = Math.atan2(-l.dir.x, -l.dir.z) - p.rig.rotation.y; p.flatPitch = -0.15; }
    p.resetHandHistory && p.resetHandHistory();
  }
  // the next one in the queue steps forward, to just in front of the back of the run-up
  next() {
    this.cur = this.queue.find(c => !this.thrown.has(c)) || null;
    if (!this.cur && this.g.pending && this.g.pending.size) { this.waiting = true; return; }      // (someone's still on their way: main.js)
    if (!this.cur) { this.finishing = 1.6; return; }
    const at = this.at(-this.lane.runup + 1.1, 0.5); this.pick = { x: at.x, z: at.z };
    this.popTo(this.cur, at.x, at.z, Math.atan2(this.lane.origin.x - at.x, this.lane.origin.z - at.z));      // (straight there, facing you: nobody walks in Fling)
    this.g.hud.toast(`${this.cur.fam ? this.cur.fam.emoji || '' : ''} ${this.cur.name} is up! GRAB them.`.trim(), 2.5);
    this.cur.say(['Be gentle with me!', 'Oh no. Not me.', 'Go on then, I trust you.', 'Mind the shed!'][Math.floor(Math.random() * 4)], 3);
  }
  // GRAB (phone / computer): whoever's in front of you (one of the queue); THROW once you've got them
  onGrabButton() {
    if (!this.started || this.flying || G_OVER(this.g)) return;
    if (this.carry) return this.throwNow();
    const p = this.g.player; let best = null, bd = 2.2;
    _w.set(p.fwd.x, 0, p.fwd.z).normalize();
    for (const c of this.queue) { if (this.thrown.has(c) || c.state === 'ko' || c.state === 'recover') continue; const rt = c.rag.root, dx = rt.x - p.head.x, dz = rt.z - p.head.z, d = Math.hypot(dx, dz);
      if (d < bd && (dx * _w.x + dz * _w.z) / Math.max(d, 1e-3) > 0.35) { bd = d; best = c; } }
    if (!best) { this.g.hud.toast(this.cur ? `Get right up to ${this.cur.name} to grab them!` : 'Nobody in front of you!', 1.8); return; }
    this.grab(best);
  }
  grab(c) { this.cur = c; this.carrier.grab(c); }
  get carry() { return this.carrier.k; }
  throwNow() {
    const k = this.carry; if (!k) return;
    const g = this.g, p = g.player, l = this.lane, c = k.c;
    this.carrier.drop();
    const gap = -this.along(p.head);                    // how far behind the line you are (negative: over it)
    const timing = gap < -0.12 ? 0 : gap <= 0 ? 1 : Math.max(0, 1 - gap / 1.6);      // (right on the line, toes touching it: perfect)
    const foul = gap < -0.12;
    // power: your run-up speed, plus a little for letting go right at the line
    // standing still: 4-6 m; a sprint: ~16 m; a sprint let go right at the line: 20-25 m; a MEGA one: near the end of a 30 m lane
    // (a short garden scales it all down to fit: lane.power)
    const q = Math.min(1, this.speed / 4.9), K = Math.sqrt(l.power);
    const v = (5 + 5.5 * q + 5 * timing * q) * K, up = (4.8 + 3.5 * q + 3 * timing * q) * K;      // (ragdoll.js caps a body's speed at 14 m/s: a perfect throw lands ~19-20 m)
    _w.set(p.fwd.x, 0, p.fwd.z).normalize();
    // (aimed where you're looking, but kept within 25° of straight down the lane)
    let a = Math.atan2(_w.x * l.dir.z - _w.z * l.dir.x, _w.x * l.dir.x + _w.z * l.dir.z); a = THREE.MathUtils.clamp(a, -0.44, 0.44);
    const dx = l.dir.x * Math.cos(a) + l.dir.z * Math.sin(a), dz = l.dir.z * Math.cos(a) - l.dir.x * Math.sin(a);
    c.released();      // (first: letting go resets the body's speeds from its pose; then the throw's)
    for (const pt of c.rag.list) pt.body.velocity.set(dx * v, up, dz * v);
    g.sfx('throw', c.pos, 1); g.sfx('whoosh', c.pos, 0.8);
    const big = q > 0.8 && timing > 0.75;
    g.words.show(foul ? 'OVER THE LINE!' : big ? 'MEGA FLING!' : timing > 0.8 ? 'PERFECT TIMING!' : 'FLING!', c.pos.clone().add({ x: 0, y: 1, z: 0 }), foul ? '#ff7a7a' : '#ff5a36', 0.28, 1.2);
    this.launched(c, foul);
  }
  // somewhere in a puff: no walking, no getting stuck
  popTo(c, x, z, yaw) {
    if (!c || c.down || c.rag.mode !== 'anim') return;
    const g = this.g, fy = g.room.floorAt ? g.room.floorAt(x, z) || 0 : 0;
    if (Math.hypot(c.rag.root.x - x, c.rag.root.z - z) > 0.6) { g.crumbs.burst(c.pos.clone(), ['#ffffff', '#e8eef6', '#ffd27a'], 18, 1.2); g.crumbs.burst(new THREE.Vector3(x, fy + 0.9, z), ['#ffffff', '#e8eef6', '#ffd27a'], 22, 1.4); g.sfx('whoosh', null, 0.35); }
    c.state = 'idle'; c.glide = null; c.seated = false; c.rag.placeAt(x, z, yaw); c.faceYaw = yaw;
  }
  later(t, fn) { (this.timers || (this.timers = [])).push({ t, fn }); }      // (in game time: paused with the game)
  launched(c, foul) { this.flying = { c, t: 0, still: 0, foul }; }
  update(dt) {
    if (!this.started) return;
    const g = this.g, p = g.player, l = this.lane, xr = g.renderer.xr.isPresenting;
    // your speed down the lane (the run-up), smoothed
    if (this.lastHead) { const vs = Math.hypot(p.head.x - this.lastHead.x, p.head.z - this.lastHead.z) / Math.max(dt, 1e-3); this.speed += (Math.min(8, vs) - this.speed) * Math.min(1, dt * 6); }
    (this.lastHead || (this.lastHead = new THREE.Vector3())).copy(p.head);
    for (const q of this.queue || []) if (q.popAt > 0 && (q.popAt -= dt) <= 0) { if (q.down || q.rag.mode !== 'anim') q.popAt = 0.5; else if (q.spot) this.popTo(q, q.spot.x, q.spot.z, Math.atan2(-this.lane.side.x, -this.lane.side.z)); }
    if (this.timers) for (let i = this.timers.length - 1; i >= 0; i--) { const tm = this.timers[i]; if ((tm.t -= dt) <= 0) { this.timers.splice(i, 1); tm.fn(); } }
    for (const sg of this.signs) if (sg.userData.grow < 1) { const k = sg.userData.grow = Math.min(1, sg.userData.grow + dt * 2.5); sg.scale.setScalar(k < 1 ? Math.max(0.01, Math.sin(k * Math.PI * 0.62) / Math.sin(Math.PI * 0.62)) : 1); }      // (the signs pop up out of the grass)
    if (this.finishing != null) { if ((this.finishing -= dt) <= 0) { this.finishing = null; this.finish(); } return; }
    // whoever's up waits at the front, facing you; the rest stand in the queue
    for (const c of this.queue) { if (c === this.cur || c.down || c.state === 'grabbed' || c.rag.mode !== 'anim') continue; if (c.spot && Math.hypot(c.rag.root.x - c.spot.x, c.rag.root.z - c.spot.z) > 0.25 && !(c.popAt > 0)) this.popTo(c, c.spot.x, c.spot.z, Math.atan2(-l.side.x, -l.side.z)); }
    const c = this.cur;
    if (c && !this.carry && !this.flying) {
      if (c.state === 'idle' && !c.down) { c.faceYaw = Math.atan2(p.head.x - c.pos.x, p.head.z - c.pos.z); if (Math.hypot(c.rag.root.x - this.pick.x, c.rag.root.z - this.pick.z) > 0.3) this.popTo(c, this.pick.x, this.pick.z, c.faceYaw); }
    }
    // VR: grabbed by hand (any of the queue), and let go = launched (foot over the line: no throw)
    if (!this.carry && !this.flying) for (const q of this.queue) { if (this.thrown.has(q)) continue;
      if (q.state === 'grabbed') { this.vrHeld = q; this.cur = q; }
      else if (this.vrHeld === q) { this.vrHeld = null; if (q.rag.speed() > 1.5) { this.launched(q, this.along(p.head) > 0.12); g.sfx('whoosh', q.pos, 0.8); } } }
    // carrying (phone / computer): they come with you, held out in front
    this.carrier.update(dt);
    // the objective line: who's up, your speed (the power) and how far to the line
    const gap = -this.along(p.head);
    const holding = !!(this.carry || this.vrHeld); g.hud.meter(holding ? Math.min(1, this.speed / 5) : null, gap > -0.12 && gap < 1.2);      // (the speed bar: a real bar under the objective)
    if (holding) g.hud.objective(`🚀 ${(this.carry || { c: this.vrHeld }).c.name} · ${gap > 0.12 ? `line in ${gap.toFixed(1)} m` : gap > -0.12 ? 'THROW NOW!' : 'OVER THE LINE!'}`);
    else if (c && !this.flying) g.hud.objective(`FLING THE FAMILY · ${c.name} is up · ${xr ? 'squeeze the side button to grab them' : 'GRAB them'} (${this.thrown.size + 1} of ${this.queue.length})`);
    if (!xr) g.touch && g.touch.setGrab(this.carry ? 'THROW' : 'GRAB', !!this.carry && (this.speed > 3.6 || (gap < 1.2 && gap > -0.12)));
    // in the air: when they've come to rest, measure from the line and plant their sign
    if (this.flying) {
      const f = this.flying, fc = f.c; f.t += dt;
      const pp = fc.rag.pos('pelvis', _w); let sp = 0; for (const pt of fc.rag.list) { const v = pt.body.velocity; sp = Math.max(sp, Math.hypot(v.x, v.y, v.z)); }
      f.still = sp < 0.6 ? f.still + dt : 0;
      // a long fling: your view follows them down the lane (on a screen: turning a headset's view for you would make you ill)
      if (!xr && f.t > 0.3) { const dx = pp.x - p.head.x, dz = pp.z - p.head.z; if (dx * dx + dz * dz > 25) { const want = Math.atan2(-dx, -dz) - p.rig.rotation.y; let d = want - p.flatYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.flatYaw += d * Math.min(1, dt * 3); p.flatPitch += (-0.12 - p.flatPitch) * Math.min(1, dt * 3); } }
      if ((f.still > 0.5 && f.t > 1) || f.t > 7 || (f.t > 1 && fc.state !== 'ko' && fc.state !== 'grabbed')) this.landed(f, f.rest || pp.clone());
      if (fc.state === 'ko' && f.still > 0.2 && !f.rest) f.rest = pp.clone();      // (where they first came to rest, before they get up)
    }
  }
  landed(f, at) {
    const g = this.g, c = f.c; this.flying = null;
    const d = Math.max(0, this.along(at)), tries = (this.tries.get(c) || 0) + 1; this.tries.set(c, tries);
    if (!f.foul && this.along(at) < 0.3 && tries < 3) {      // (didn't even reach the line: thrown from way back, or dropped. Not a fling: again)
      g.hud.toast(`📏 ${c.name} didn't reach the line! Run right up to it and THROW. Another go.`, 3);
      g.words.show('SHORT!', at.clone().add({ x: 0, y: 0.8, z: 0 }), '#ffd27a', 0.24, 1.4);
    } else if (f.foul && tries < 2) {
      g.hud.toast(`🚩 NO THROW: a foot over the line! ${c.name} gets another go.`, 3); g.sfx('whistle_ref', null, 0.7);
      g.words.show('NO THROW', at.clone().add({ x: 0, y: 0.8, z: 0 }), '#ff8a8a', 0.26, 1.6);
    } else {
      this.thrown.add(c);
      const r = { name: c.name, id: c.id, d: f.foul ? 0 : d, foul: f.foul }; this.results.push(r);
      this.plantSign(at, r);
      g.words.show(f.foul ? 'NO THROW' : d.toFixed(1) + ' m!', at.clone().add({ x: 0, y: 0.8, z: 0 }), '#ffd400', 0.3, 2);
      const best = Math.max(...this.results.filter(x => x !== r).map(x => x.d), 0);
      g.hud.toast(f.foul ? `🚩 ${c.name}: NO THROW (over the line again!)` : `📏 ${c.name}: ${d.toFixed(1)} m${d > best && this.results.length > 1 ? ' · NEW LEADER! 🏆' : ''}`, 3);
      g.sfx(d > 6 ? 'cheer' : 'crowd_ooh', null, 0.7);
      const fan = g.cast.find(x => x !== c && !x.down); fan && fan.say(d > 6 ? 'What a fling!' : d > 3 ? 'Not bad!' : 'Is that it?', 3);
      g.hud.board(this.results.slice().sort((a, b) => b.d - a.d));
    }
    c.active = false; this.cur = null;
    c.popAt = 2.6;      // (back in the queue in a puff once they're up: see update)
    this.later(1.3, () => { this.toStart(); this.next(); });
  }
  // a little sign in the grass where they landed: their name and how far, facing back up the lane
  plantSign(at, r) {
    const g = this.g, l = this.lane, f = FAMILY[r.id] || {}, col = f.team === 'host' ? '#e6b422' : (TEAMS[f.team] && TEAMS[f.team].color) || '#ffd27a';
    const tex = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.strokeStyle = col; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#222'; c.font = '900 46px Arial Black, Arial'; c.fillText(r.name, w / 2, 52, w - 30);
      c.fillStyle = r.foul ? '#c81e1e' : '#b8001e'; c.font = `900 ${r.foul ? 36 : 54}px Arial Black, Arial`; c.fillText(r.foul ? 'NO THROW' : r.d.toFixed(1) + ' m', w / 2, 112, w - 30); });
    const grp = new THREE.Group(), y = g.room.floorAt ? g.room.floorAt(at.x, at.z) || 0 : 0;
    const wood = new THREE.MeshLambertMaterial({ color: 0x8a5a32 });
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.5, 0.035), wood); post.position.y = 0.25; post.castShadow = true; grp.add(post);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.02), [wood, wood, wood, wood, new THREE.MeshLambertMaterial({ map: tex }), new THREE.MeshLambertMaterial({ map: tex })]);
    board.position.y = 0.6; board.castShadow = true; grp.add(board);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), new THREE.MeshBasicMaterial({ color: col })); dot.rotation.x = -Math.PI / 2; dot.position.y = 0.015; grp.add(dot);
    grp.position.set(at.x, y, at.z); grp.rotation.y = Math.atan2(-l.dir.x, -l.dir.z);      // (the face looks back towards the run-up)
    grp.scale.setScalar(0.01); grp.userData.grow = 0; grp.userData.live = true; g.scene.add(grp); this.signs.push(grp);
    g.sfx('thud', at, 0.6);
  }
  onTapPerson(c) {
    // a tap on whoever's up (or anyone still in the queue): grab them; tapping while you're carrying: throw
    if (this.flying) return true;
    if (this.carry) { this.throwNow(); return true; }
    if (this.thrown.has(c) || !this.queue.includes(c)) return false;
    if (Math.hypot(c.rag.root.x - this.g.player.head.x, c.rag.root.z - this.g.player.head.z) > 2.4) { this.g.hud.toast(`Get closer to ${c.name}!`, 1.5); return true; }
    this.grab(c); return true;
  }
  finish() {
    const r = this.results.slice().sort((a, b) => b.d - a.d), tot = r.reduce((s, x) => s + x.d, 0), fouls = r.filter(x => x.foul).length;
    this.g.over('FLING THE FAMILY 🚀', [`Furthest fling: ${r[0] ? r[0].name + ' — ' + r[0].d.toFixed(1) + ' m' : '—'}`, ...r.slice(1, 4).map(x => `${x.name}: ${x.foul ? 'no throw' : x.d.toFixed(1) + ' m'}`), `Total: ${tot.toFixed(1)} m${fouls ? ` · ${fouls} no throw${fouls > 1 ? 's' : ''}` : ''}`, 'Nan: "You\'ll be clearing that lawn up."'], { key: 'fling', title: r[0] && !r[0].foul ? 'What a fling!' : 'Oh dear!', s: r[0] && !r[0].foul ? r[0].d : null, t: r[0] ? r[0].d.toFixed(1) + ' m' : '', low: false, line: r[0] && !r[0].foul ? `${r[0].name} went ${r[0].d.toFixed(1)} metres` : 'No throws counted', more: [`Total ${tot.toFixed(1)} metres`] });
  }
}

// ---------------- carrying someone (phone / computer): GRAB in any game (Fling the Family, Free Roam, Feed Nan) ----------------
// They're held upright out in front of you, a little to the right, by the chest with the hips held under it; launch()
// lets go with a velocity. (In VR you grab people with your own hands: player.js)
export class Carry {
  constructor(game) { this.g = game; this.k = null; this.body = null; }
  dispose() { if (this.k) this.drop(); if (this.carryBody) { this.g.physics.world.removeBody(this.carryBody); this.carryBody = null; } }
  get who() { return this.k ? this.k.c : null; }
  grab(c) {
    const g = this.g, part = c.rag.parts.chest || c.rag.list[0];
    if (this.k) this.drop();
    if (!this.carryBody) { this.carryBody = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, collisionFilterGroup: 0, collisionFilterMask: 0 }); this.carryBody.addShape(new CANNON.Sphere(0.03)); g.physics.world.addBody(this.carryBody); }
    this.holdPoint(_v); this.carryBody.position.set(_v.x, _v.y, _v.z);
    c.grabbed(part); part.grabbed = true;
    // held upright, off to your right: by the chest, and the hips held under it (so they don't swing upside down)
    const pel = c.rag.parts.pelvis, ph = part.body.position.y - (pel ? pel.body.position.y : part.body.position.y - 0.45);
    const joint = new CANNON.PointToPointConstraint(this.carryBody, new CANNON.Vec3(0, 0, 0), part.body, new CANNON.Vec3(0, 0, 0), 2500);
    const joint2 = pel ? new CANNON.PointToPointConstraint(this.carryBody, new CANNON.Vec3(0, -Math.max(0.3, ph), 0), pel.body, new CANNON.Vec3(0, 0, 0), 1500) : null;
    g.physics.world.addConstraint(joint); joint2 && g.physics.world.addConstraint(joint2);
    this.k = { c, part, joint, joint2 };
    g.sfx('whoosh', c.pos, 0.6); g.words.show('GOT YOU!', c.pos.clone().add({ x: 0, y: 0.9, z: 0 }), '#ffd400', 0.2, 1);
  }
  // where you hold them: out in front, at shoulder height, a little to the right (so you can see the line past them)
  holdPoint(out) { const p = this.g.player; _w.set(p.fwd.x, 0, p.fwd.z).normalize(); return out.copy(p.head).addScaledVector(_w, 1.2).add({ x: -_w.z * 0.42, y: -0.45 + (p.jumpY || 0) * 0.5, z: _w.x * 0.42 }); }      // (further out and a bit to the right, held lower: your fist on their collar's in view, clear of their arms)
  drop() { const k = this.k; if (!k) return null; this.k = null; this.g.player.gripWorld = null; this.g.player.extraCurl = null; this.g.player.extraPose = null; const w = this.g.physics.world; w.removeConstraint(k.joint); k.joint2 && w.removeConstraint(k.joint2); k.part.grabbed = false; return k; }
  // let go of them flying: (dx, dz) a direction along the ground, v its speed, up the upward speed
  launch(dx, dz, v, up) { const k = this.drop(); if (!k) return null; const c = k.c; this.g.player.swingHand && this.g.player.swingHand(v * 0.7); c.released(); for (const pt of c.rag.list) pt.body.velocity.set(dx * v, up, dz * v); return c; }
  update(dt) {
    const k = this.k, p = this.g.player; if (!k) { if (p.gripWorld) { p.gripWorld = null; p.extraCurl = null; p.extraPose = null; } return; }
    // your hand's on them: on the collar (the top of the chest, the near side), fingers closed round it
    const cb0 = k.part.body.position, rr = (k.part.radius || 0.15) * 1.4 + 0.05; _w.set(p.head.x - cb0.x, 0, p.head.z - cb0.z).normalize(); (p.gripWorld || (p.gripWorld = new THREE.Vector3())).set(cb0.x + _w.x * rr, cb0.y + 0.14, cb0.z + _w.z * rr);      // (on the front of the collar, the side facing you) p.extraCurl = 0.9; p.extraPose = FIST_POSE;
    this.holdPoint(_v); const cb = this.carryBody, idt = 1 / Math.max(dt, 1e-3);
    cb.velocity.set((_v.x - cb.position.x) * idt, (_v.y - cb.position.y) * idt, (_v.z - cb.position.z) * idt); cb.position.set(_v.x, _v.y, _v.z);
    if (k.c.state !== 'grabbed') { this.drop(); p.gripWorld = null; p.extraCurl = null; p.extraPose = null; }
  }

}
const G_OVER = (g) => !!(g.G && g.G.over);
