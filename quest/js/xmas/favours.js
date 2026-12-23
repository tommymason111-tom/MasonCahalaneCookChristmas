// NAN'S HANGRY: LENDING A HAND (the distractions). Every half a minute or so one of the family turns up in front of you,
// where you're looking, holding something out for you to take, and there's something to do with your hands:
//   Karen: a mop, and muddy footprints on the real floor to scrub · Sophie: her phone, take her picture (twice) · Paul: one
//   end of the fairy lights, walk back till they're tight · Charli: a cracker to pull · Jimmy: his game, beat the boss ·
//   Tommy: Nan's phone, swat the pop-ups · Michael: Christmas cards to hand out · Lisa: Teddy's lead, he's run off · Teddy: his
//   ball, throw it · Nan: she's lost the telly remote. EVERYBODY HAS A SECOND ONE (favours2.js), turn and turn about with the first.
// NOTHING EVER HOLDS YOU STILL OR COVERS YOUR VIEW, and there's nothing to stand and wait for: walk off and they come after you
// once or twice, then say never mind. Do it and they hand you what Nan's asked for (feednan.js: Hangry runs one of these at a time).
//
// A Favour goes: offer (they hold it out: touch it, point and pull, tap it) → do (TASK[key]) → thank (Nan's treat held out) → over.
// (id: whose it is. key: which of theirs, 'karen' or 'karen2')
import * as THREE from 'three';
import { FOODS } from '../config.js';
import { EXTRA_GEO } from '../foods.js';
import { addHoldSpecs } from '../hold.js';
import { part, merge, cyl, sph, box } from '../geo.js';
import { FAMILY } from './family.js';
import { HABITS } from './habits.js';
import { reachableNear, sensibleSpot, roomAt, zoneAt, floorY as boardsY, who, nm, aName, EMOJI, aimMix } from './feednan.js';
import { MORE, kitMore } from './favours2.js';
import { letGo } from './favprops.js';
// (the floor you see, its planks and rugs, not the bare boards under it: floortop.js. The footprints, the mop and the lights lie on it)
const floorY = (room, x, z) => (room.floorUnder ? room.floorUnder(x, z) : boardsY(room, x, z));

const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const V3 = THREE.Vector3, _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _e = new V3(), _q = new THREE.Quaternion(), _2a = new THREE.Vector2(), _2b = new THREE.Vector2(), _m = new THREE.Matrix4(), _col = new THREE.Color();
const X = new V3(1, 0, 0), Y = new V3(0, 1, 0);
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

// ---------------------------------------------------------------- the things they hand you (real items, so your hands hold them like anything else)
const P = (label, radius, mass) => ({ label, chonk: 0, bites: 1, radius, mass, prop: true, hidden: true });
Object.assign(FOODS, { fvmop: P("Karen's mop", 0.05, 0.6), fvcam: P("Sophie's phone", 0.05, 0.2), fvphone: P("Nan's phone", 0.05, 0.2), fvlights: P('Fairy lights', 0.04, 0.2), fvpad: P("Jimmy's game", 0.06, 0.3),
  fvball: P("Teddy's ball", 0.034, 0.06), fvremote: P('The telly remote', 0.045, 0.12), fvlead: P("Teddy's lead", 0.045, 0.1), fvcards: P('Christmas cards', 0.06, 0.05) });
Object.assign(EXTRA_GEO, {
  // (stood on its head: the origin's where it meets the floor)
  fvmop() { const p = [part(cyl(0.0125, 0.0125, 1.2, 12), 0x2f7fc4, [0, 0.68, 0]), part(sph(0.016, 10, 8), 0xf2f2f2, [0, 1.285, 0]), part(cyl(0.02, 0.03, 0.09, 12), 0xf2f2f2, [0, 0.085, 0]), part(box(0.24, 0.022, 0.085), 0x2f7fc4, [0, 0.04, 0])];
    for (let i = 0; i < 15; i++) for (const s of [-1, 0, 1]) p.push(part(new THREE.CapsuleGeometry(0.0085, 0.034, 3, 6), (i + s) % 3 ? 0xf4f1e8 : 0xd9e6f2, [-0.119 + i * 0.017, 0.018, s * 0.034 + (i % 2) * 0.006], [s * 0.5, 0, (i - 7) * 0.03])); return merge(p); },
  // (Sophie's phone, held sideways: you see through the middle of it. The front (what you look at) is +Z)
  fvcam() { const W = 0.19, H = 0.108, t = 0.007, d = 0.009, c = 0x24262c, r = 0xe8a7b8; return merge([part(box(W, t, d), c, [0, H / 2 - t / 2, 0]), part(box(W, t, d), c, [0, -H / 2 + t / 2, 0]), part(box(t * 1.6, H, d), c, [-W / 2 + t * 0.8, 0, 0]), part(box(t * 1.6, H, d), c, [W / 2 - t * 0.8, 0, 0]),
    part(box(W + 0.006, 0.004, d + 0.004), r, [0, H / 2 + 0.001, 0]), part(box(W + 0.006, 0.004, d + 0.004), r, [0, -H / 2 - 0.001, 0]), part(box(0.004, H + 0.006, d + 0.004), r, [-W / 2 - 0.001, 0, 0]), part(box(0.004, H + 0.006, d + 0.004), r, [W / 2 + 0.001, 0, 0])]); },
  fvphone() { return merge([part(box(0.09, 0.176, 0.01), 0x6a3fa0), part(box(0.082, 0.168, 0.0105), 0x15151a, [0, 0, 0.0004])]); },
  fvpad() { const p = [part(box(0.128, 0.09, 0.016), 0x2a2c33), part(new THREE.CapsuleGeometry(0.02, 0.05, 6, 12), 0xe8443a, [-0.078, 0, 0]), part(new THREE.CapsuleGeometry(0.02, 0.05, 6, 12), 0x2f9fe8, [0.078, 0, 0]), part(cyl(0.009, 0.01, 0.012, 14), 0x1a1a1e, [-0.079, 0.018, 0.02], [Math.PI / 2, 0, 0]), part(cyl(0.009, 0.01, 0.012, 14), 0x1a1a1e, [0.079, -0.016, 0.02], [Math.PI / 2, 0, 0])];
    for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) p.push(part(cyl(0.0035, 0.0035, 0.006, 10), 0xf2f2f2, [0.079 + x * 0.008, 0.018 + y * 0.008, 0.02], [Math.PI / 2, 0, 0]), part(box(0.006, 0.006, 0.005), 0xf2f2f2, [-0.079 + x * 0.007, -0.016 + y * 0.007, 0.02])); return merge(p); },
  fvlights() { const p = [part(new THREE.TorusGeometry(0.026, 0.004, 8, 20), 0x1c5a34, [0, 0, 0], [0, Math.PI / 2, 0]), part(new THREE.TorusGeometry(0.022, 0.004, 8, 20), 0x23693e, [0.006, 0.004, 0], [0.2, Math.PI / 2, 0])]; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; p.push(part(sph(0.007, 8, 6), [0xffd27a, 0xff5a4a, 0x5ad68a, 0x6ab0ff][i % 4], [0.004 * (i % 2), Math.cos(a) * 0.03, Math.sin(a) * 0.03])); } return merge(p); },
  fvball() { const s = new THREE.TorusGeometry(0.0262, 0.0016, 6, 28); return merge([part(sph(0.033, 20, 14), 0xc8e03a), part(s, 0xf6f6ee, [0.02, 0, 0], [0, Math.PI / 2, 0]), part(s.clone(), 0xf6f6ee, [-0.02, 0, 0], [0, Math.PI / 2, 0])]); },
  fvremote() { const p = [part(box(0.044, 0.016, 0.16), 0x1b1c20), part(box(0.038, 0.002, 0.15), 0x2c2e35, [0, 0.0085, 0]), part(cyl(0.005, 0.005, 0.004, 12), 0xe03a3a, [-0.011, 0.0105, -0.064])]; for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) p.push(part(box(0.008, 0.003, 0.007), j === 5 ? 0x5aa0ff : 0xd8dae0, [-0.012 + i * 0.012, 0.0105, -0.044 + j * 0.014])); p.push(part(new THREE.TorusGeometry(0.01, 0.0025, 6, 18), 0xb8bcc6, [0, 0.0105, 0.055], [Math.PI / 2, 0, 0])); return merge(p); },
  fvlead() { return merge([part(new THREE.TorusGeometry(0.036, 0.0055, 8, 22), 0xd0202a, [0, 0, 0], [0, 0, 0], [1, 1.25, 1]), part(box(0.018, 0.02, 0.014), 0xa81820, [0, -0.047, 0]), part(cyl(0.004, 0.004, 0.02, 8), 0xc8ccd2, [0, -0.06, 0])]); },
  fvcards() { return merge([part(box(0.165, 0.115, 0.003), 0xf6efe0, [0.006, -0.006, -0.005], [0, 0, 0.06]), part(box(0.165, 0.115, 0.003), 0xfbf6ea), part(box(0.167, 0.012, 0.0032), 0xc02a30, [0, 0.053, 0])]); },
});
addHoldSpecs({ fvmop: { axis: [0, 1, 0], up: [0, 0, 1], at: [0, 1.0, 0], r: 0.0125 }, fvcam: { rest: [0, -0.054, 0], fwd: [0, 0, -1] }, fvphone: { rest: [0, -0.06, 0], fwd: [0, 0, -1] }, fvpad: { rest: [0, -0.045, 0], fwd: [0, 0, -1] }, fvcards: { rest: [0, -0.05, 0], fwd: [0, 0, -1] },
  fvlights: { axis: [0, 0, 1], up: [0, 1, 0], at: [0, -0.02, 0], r: 0.014 }, fvball: { r: 0.033 }, fvremote: { rest: [0, -0.009, 0.03], fwd: [0, 0, -1] }, fvlead: { axis: [1, 0, 0], up: [0, 1, 0], at: [0, 0.045, 0], r: 0.008 } });

// ---------------------------------------------------------------- how they stand: holding it out to you, and Sophie's poses
// (somebody with a walking stick in their right hand holds out their left: the stick keeps hold of the right arm whatever the pose says, so
//  Michael's hand used to stay down by his side with the cards in it. Should he put the stick down or pick it up half way, they swap over smoothly)
const stickHand = (c) => !!(c.stick && c.stick.mode === 'hand'), leftOut = (c) => (c.habit && c.habit.kind === 'fv_offer' && c.habit.left != null ? c.habit.left > 0.5 : stickHand(c));
HABITS.fv_offer = { dur: 60, sit: true, keep: true, hand: true, pose(c, r, u, e, t, h) { const b = Math.sin(t * 2.4) * 0.03, w = stickHand(c) ? 1 : 0, dt = Math.min(0.1, Math.max(0, t - (h.at ?? t))); h.at = t; h.left = h.left == null ? w : Math.abs(w - h.left) < 0.01 ? w : h.left + (w - h.left) * Math.min(1, dt * 7); const L = h.left, R = 1 - L;
  aimMix(r, 'uArmR', -0.16, -1, 0.1, e * 0.7 * L); aimMix(r, 'lArmR', -0.06, -0.9, 0.34, e * 0.7 * L); aimMix(r, 'uArmL', 0.16, -1, 0.1, e * 0.7 * R); aimMix(r, 'lArmL', 0.06, -0.9, 0.34, e * 0.7 * R);
  aimMix(r, 'uArmR', -0.12, -0.52, 0.72, e * R); aimMix(r, 'lArmR', 0.12, 0.2 + b, 1, e * R); aimMix(r, 'uArmL', 0.12, -0.52, 0.72, e * L); aimMix(r, 'lArmL', -0.12, 0.2 + b, 1, e * L); c.headExtra = { yaw: 0, pitch: 0.04, roll: 0.08 * e * (R - L) }; } };
const POSE = [
  (c, r, e, t) => { aimMix(r, 'uArmR', -0.62, -0.62, -0.12, e); aimMix(r, 'lArmR', 0.55, -0.35, 0.25, e); aimMix(r, 'uArmL', 0.5, 0.25, 0.4, e); aimMix(r, 'lArmL', -0.25, 1, 0.3, e); c.headExtra = { yaw: 0.12 * e, pitch: -0.04, roll: -0.16 * e }; },      // a hand on her hip, the other up by her hair
  (c, r, e, t) => { const j = Math.sin(t * 5) * 0.05; aimMix(r, 'uArmL', 0.75, 0.62 + j, 0.2, e); aimMix(r, 'lArmL', 0.45, 0.9, 0.2, e); aimMix(r, 'uArmR', -0.75, 0.62 - j, 0.2, e); aimMix(r, 'lArmR', -0.45, 0.9, 0.2, e); c.headExtra = { yaw: 0, pitch: -0.12 * e, roll: 0.1 * e }; },      // both arms up
  (c, r, e, t) => { aimMix(r, 'uArmL', 0.15, -0.6, 0.75, e); aimMix(r, 'lArmL', -0.35, 0.85, 0.35, e); aimMix(r, 'uArmR', -0.15, -0.6, 0.75, e); aimMix(r, 'lArmR', 0.35, 0.85, 0.35, e); c.headExtra = { yaw: -0.08 * e, pitch: 0.02, roll: 0.18 * e }; },      // hands under her chin
];
HABITS.fv_pose = { dur: 60, keep: true, hand: true, pose(c, r, u, e, t, h) { POSE[(h.n || 0) % POSE.length](c, r, e, t); } };

// ---------------------------------------------------------------- everything drawn for them, made once while the house is got ready (userData.drawAhead), and kept for the game
const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { g, t, w, h, draw(fn) { fn(g, w, h); t.needsUpdate = true; } }; };
const FONT = '900 {}px "Arial Black", Arial, sans-serif', font = (g, px) => { g.font = FONT.replace('{}', px); };
function fit(g, s, x, y, w, px) { do { font(g, px); } while (g.measureText(s).width > w && (px -= 2) > 10); g.fillText(s, x, y); }
const flat = (o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
const ADS = [['BINGO BONANZA!', 'Claim now', '#d81e7a'], ["YOU'VE WON A CRUISE!*", '*you haven\'t', '#1f6fe0'], ['KNITTING DEALS', 'near you', '#7a3fd0'], ['SOCKS 70% OFF', 'odd ones only', '#d86a10'], ['FREE CHOCOLATE?!', 'not really', '#15935a'], ['1,000 VIRUSES FOUND', 'on a toaster', '#c02a2a']];
const NL = 24, LEADN = 14;
export class FavourKit {
  constructor(g) {
    this.g = g; const R = this.root = new THREE.Group(); R.name = 'favours'; g.scene.add(R); const all = this.all = [];
    const add = (o, on = R) => { o.visible = false; o.userData.drawAhead = true; o.raycast = () => {}; o.frustumCulled = false; on.add(o); all.push(o); return o; };
    // a gold arrow over what they're holding out; and one at the edge of your view when they're not in it
    const gold = flat({ color: 0xffc22e, transparent: true, opacity: 0.96, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), dark = flat({ color: 0x5a2a08, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    const sh = (k) => { const s = new THREE.Shape(); [[-0.09, 0.026], [0, 0.026], [0, 0.062], [0.085, 0], [0, -0.062], [0, -0.026], [-0.09, -0.026]].forEach(([x, y], i) => { const a = x + (x < 0 ? -k : x > 0.05 ? k * 1.5 : 0), b = y + Math.sign(y) * k; i ? s.lineTo(a, b) : s.moveTo(a, b); }); return new THREE.ShapeGeometry(s); };
    const arrow = () => { const a = new THREE.Group(), o = new THREE.Mesh(sh(0.011), dark), i = new THREE.Mesh(sh(0), gold); o.renderOrder = 40; i.renderOrder = 41; for (const m of [o, i]) { m.frustumCulled = false; m.raycast = () => {}; } a.add(o, i); return add(a); };
    this.mark = arrow(); this.side = arrow();
    // Sophie's phone: the corners of the picture (green when she's in it), the flash, and the picture you took
    this.cornersM = flat({ color: 0xffffff, transparent: true, opacity: 0.95, side: THREE.DoubleSide }); { const p = [], W = 0.072, H = 0.038, l = 0.018, t = 0.0024; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const a = new THREE.PlaneGeometry(l, t); a.translate(sx * (W - l / 2), sy * H, 0); const b = new THREE.PlaneGeometry(t, l); b.translate(sx * W, sy * (H - l / 2), 0); p.push(a, b); }
      const n = p.length, P0 = new Float32Array(n * 12), I = []; p.forEach((q, i) => { P0.set(q.attributes.position.array, i * 12); for (const k of q.index.array) I.push(k + i * 4); }); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P0, 3)); G.setIndex(I); this.corners = add(new THREE.Mesh(G, this.cornersM)); }
    this.flash = add(new THREE.Mesh(new THREE.PlaneGeometry(0.168, 0.094), flat({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })));
    this.film = null; this.noFilm = new THREE.DataTexture(new Uint8Array([20, 20, 24, 255]), 1, 1); this.noFilm.needsUpdate = true; this.shotM = add(new THREE.Mesh(new THREE.PlaneGeometry(0.168, 0.094), flat({ map: this.noFilm }))); this.shotM.material.customProgramCacheKey = () => 'sophies-picture';
    this.shotM.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= sRGBTransferEOTF( texture2D( map, vMapUv ) );'); };      // (it's kept the way a screen shows it: see snap)
    // the screens: Nan's phone, Jimmy's game, the name on the envelope
    this.phone = canvas(164, 336); this.phoneM = add(new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.16), flat({ map: this.phone.t }))); this.pad = canvas(320, 220); this.padM = add(new THREE.Mesh(new THREE.PlaneGeometry(0.116, 0.08), flat({ map: this.pad.t })));
    this.name = canvas(320, 210); this.nameM = add(new THREE.Mesh(new THREE.PlaneGeometry(0.155, 0.1), new THREE.MeshLambertMaterial({ map: this.name.t })));
    // the pop-ups
    this.ads = ADS.map(([a, b, col]) => { const c = canvas(300, 200); c.draw((g, w, h) => { g.fillStyle = col; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 22); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const m = a.split(' '), k = Math.ceil(m.length / 2); fit(g, m.slice(0, k).join(' '), w / 2, 78, w - 84, 40); if (m.length > 1) fit(g, m.slice(k).join(' '), w / 2, 118, w - 44, 40); g.font = '700 22px Arial, sans-serif'; g.fillText(b, w / 2, 160);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(w - 36, 36, 22, 0, 7); g.fill(); g.strokeStyle = '#c01818'; g.lineWidth = 7; g.beginPath(); g.moveTo(w - 45, 27); g.lineTo(w - 27, 45); g.moveTo(w - 27, 27); g.lineTo(w - 45, 45); g.stroke(); });
      const m = add(new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.16), flat({ map: c.t, transparent: true, depthTest: false, side: THREE.DoubleSide }))); m.renderOrder = 38; return m; });
    // the muddy boot prints
    const bt = canvas(128, 256); bt.draw((g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#4a2f18'; const blob = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }; blob(64, 82, 40, 66); blob(64, 206, 31, 36); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 7; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(20, 34 + i * 19); g.lineTo(64, 44 + i * 19); g.lineTo(108, 34 + i * 19); g.stroke(); } for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(34, 190 + i * 16); g.lineTo(94, 190 + i * 16); g.stroke(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.8; for (let i = 0; i < 26; i++) blob(rnd(10, 118), rnd(10, 246), rnd(1.5, 5), rnd(1.5, 5)); g.globalAlpha = 1; });
    const pg = new THREE.PlaneGeometry(0.15, 0.3).rotateX(-Math.PI / 2); this.prints = Array.from({ length: 5 }, () => { const m = add(new THREE.Mesh(pg, new THREE.MeshLambertMaterial({ map: bt.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))); m.renderOrder = 4; return m; });
    // Paul's fairy lights, and the wire (Teddy's lead's the same kind of line)
    this.bulbs = add(new THREE.InstancedMesh(new THREE.SphereGeometry(0.013, 10, 8), flat(), NL)); for (let i = 0; i < NL; i++) this.bulbs.setColorAt(i, _col.set(0x333333));
    const line = (n, col) => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage)); const I = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } G.setIndex(I); return add(new THREE.Mesh(G, flat({ color: col, side: THREE.DoubleSide }))); };
    this.wire = line(NL + 2, 0x1c5a34); this.lead = line(LEADN, 0xd0202a);
    kitMore(this, add, { canvas, flat, line });
  }
  // SOPHIE'S PICTURE IS THE ONE YOU TOOK. load(): a small picture for it to go on, got ready as you take her phone (and let go of again once it's been
  // looked at). snap(): what her phone sees, drawn on it once, from where it is in your hand and the way it's pointing: her, whoever's walked in behind her,
  // the room, all as they were that moment. Lit, toned and coloured by the very shaders that are drawing the game (the target says it's a headset's, as in
  // look.js, so nothing's built for it), with the shadows there already are. Not in it: your hands, her phone, and the game's own signs and arrows
  load() { if (this.film) return; const r = this.g.renderer, t = this.film = new THREE.WebGLRenderTarget(672, 376, { samples: Math.min(4, r.capabilities.maxSamples || 0) }); t.texture.colorSpace = THREE.SRGBColorSpace; t.isXRRenderTarget = true; t.texture.internalFormat = 'RGBA8'; t.texture.anisotropy = 4; if (r.initRenderTarget) r.initRenderTarget(t); }
  snap(it) {
    this.load(); const g = this.g, r = g.renderer, p = g.player, S = r.shadowMap, cam = this.lens || (this.lens = new THREE.PerspectiveCamera(46, 672 / 376, 0.06, 400)), off = [], was = { rt: r.getRenderTarget(), xr: r.xr.enabled, shade: S.render, clear: r.autoClear }, hide = (o) => { if (o && o.visible) { o.visible = false; off.push(o); } };
    it.obj.updateMatrixWorld(true); it.obj.matrixWorld.decompose(cam.position, cam.quaternion, _a); cam.far = p.camera.far; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    hide(it.obj); for (const o of p.rig.children) if (!o.isLight) hide(o); hide(this.mark); hide(this.side); for (const n of ['headset cards', 'nan markers']) hide(g.scene.getObjectByName(n)); g.scene.traverseVisible(o => { if (o.isSprite || (o.material && o.material.depthTest === false)) off.push(o); }); for (const o of off) o.visible = false; for (const c of g.cast) if (c.bubble) hide(c.bubble);
    try { r.xr.enabled = false; S.render = () => {}; r.autoClear = true; r.setRenderTarget(this.film); r.render(g.scene, cam); } finally { r.setRenderTarget(was.rt); r.xr.enabled = was.xr; S.render = was.shade; r.autoClear = was.clear; for (const o of off) o.visible = true; }
    this.shotM.material.map = this.film.texture;
  }
  unload() { if (!this.film) return; this.shotM.material.map = this.noFilm; this.film.dispose(); this.film = null; }
  // a line of n points as a thin ribbon turned to you
  ribbon(m, pts, w, eye) { const A = m.geometry.attributes.position, n = pts.length; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)]; _a.subVectors(q, o); _b.subVectors(eye, p).cross(_a); if (_b.lengthSq() < 1e-10) _b.set(0, 1, 0); _b.setLength(w / 2); A.setXYZ(i * 2, p.x + _b.x, p.y + _b.y, p.z + _b.z); A.setXYZ(i * 2 + 1, p.x - _b.x, p.y - _b.y, p.z - _b.z); } A.needsUpdate = true; m.visible = true; }
  on(o, it, z) { it.obj.add(o); o.position.set(0, 0, z); o.quaternion.identity(); o.scale.setScalar(1); o.visible = true; }      // (a screen on a thing you've been handed)
  hide() { for (const o of this.all) { o.visible = false; if (o.parent !== this.root) this.root.add(o); } }
  dispose() { this.hide(); this.unload(); this.g.scene.remove(this.root); if (this.snow) this.snow.clear(); letGo(); this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } }); this.bulbs.dispose(); this.noFilm.dispose(); }
}

// ---------------------------------------------------------------- what they say
const SAY = {
  karen: { ask: ["Someone's walked mud in, and I've only just done that floor! Here, grab the mop.", "Look at these footprints! It's not even my house. Take the mop, love.", "I only sat down for five minutes! Who's had their boots on? Here, mop.", 'Boots off at the door, I said. Give us a hand with this floor?'], ok: ['Look at that. Spotless! Thank you.', 'Lovely. See? You could eat your dinner off that.'] },
  sophie: { ask: ["Take my picture? It's for the girls' group chat!", 'Quick, get one of me by the decorations! The girls need to see this.', "This outfit can't go to waste. Take my picture?", "One for the girls! And get my good side."], ok: ['Obsessed. Going straight on the group chat.', 'Oh my God, love it. You should do this for a living.'] },
  paul: { ask: ["Hold the end of these lights, will you? Two quid, these were. Walk back till they're tight.", 'Grab the other end of these. I can fix them. Walk back a bit.', "Nobody's buying new lights while I'm here. Grab that end!", "Bloke at work was chucking these out. Hold that end, will you?"], ok: ['Would you look at that. Two quid! Told you.', 'Good as new. Why would you ever buy new ones?'] },
  charli: { ask: ['Pull a cracker with me! I literally never win.', "Come on, pull this with me. I'm on a losing streak.", "I've been all round the world and never won a cracker. Pull this!", 'Quick, cracker! Loser reads the joke.'], ok: ['I literally never win. Fine. Here.', 'Okay, that joke was so bad.'] },
  jimmy: { ask: ["I'm stuck on this boss! Quick, you have a go.", 'The kids at school can\'t beat this one. Can you?', 'My thumbs have gone! Take over, quick!', "One of the kids got past this at lunchtime. I can't. Help!"], ok: ['GG! The kids at school will never believe it.', 'You did it! Absolute legend.'] },
  tommy: { ask: ["Nan's phone's full of pop-ups again. You have a go, I've done it nine times today!", "Helpdesk's closed for Christmas. Swat these, will you?", "She's said yes to everything again, bless her. Give us a hand?", "I've turned it off and on again. Your go."], ok: ['Ticket closed. Nice work.', 'Legend. Same time tomorrow?'] },
  michael: { ask: ["Psst. I've still got a few cards to deliver. Do us a favour? Don't tell Nan.", "I'm meant to be retired. Pop these round for me, will you?", 'Last post! Hand these out for me?', 'Once a postie, always a postie. Drop these off for me?'], ok: ['First class service, that.', 'Never lost one yet.'] },
  lisa: { ask: ["Teddy's run off! Take his lead and bring my baby back!", "Where's Teddy gone? Here's his lead, can you fetch him for me?", "My baby's done a runner! Here, take his lead.", "Teddy's gone off without his mummy. Bring him back for me?"], ok: ["Oh, my baby! Thank you! Come to Mummy.", "There he is! Who's a naughty boy?"] },
  joan: { ask: [], ok: ['Oh, you ARE clever. Thank you, darling.', "There it is! You're an angel, sweetheart."] },
};
// what Nan's put down somewhere. ask, and what to call it
const LOST = [
  { item: 'fvremote', icon: '📺', it: 'the remote', how: "She's lost the telly remote", ask: ["I've gone and lost the telly remote, darling. Can you find it for me?", 'Have you seen the remote, my love? It was here a minute ago.'] },
  { item: 'fvphone', icon: '📱', it: 'her phone', how: "She's put her phone down somewhere", ask: ["I've put my phone down somewhere, darling. Can you find it for me?", "My phone's gone walkies, sweetheart. Have you seen it?"] },
  { item: 'fvcards', icon: '✉️', it: 'her cards', how: "She's put her Christmas cards down somewhere", ask: ['I had the Christmas cards a minute ago, my love. Can you find them?', "I've gone and put my cards down somewhere, darling. Have a look for me?"] },
];
const CARD_SAY = ['Ooh, a card! Is he STILL doing his round?', 'For me? Aw, lovely handwriting.', "A card! Don't worry, I won't tell Nan he's been working.", 'Ooh, thank you! Door to door, that\'s service.'];
const NEVER = ["Never mind, I'll sort it.", "Don't worry, you're busy. I'll do it.", 'No worries, you look after Nan!'];

// ---------------------------------------------------------------- what there is to do. item: what they hand you · ask: what to do with it (the sign) · place(f, h, p): how it sits in your hand
const TASK = {
  // KAREN: the prints are on the real floor; the mop goes where you point it, and you rub
  karen: { item: 'fvmop', free: true, ask: 'Take the mop', near: 7, btn: '🧽 SCRUB!',
    offer(f, it, G) { it.pos.set(G.x, floorY(f.g.room, G.x, G.z) + 0.02, G.z); it.obj.rotation.set(0, f.c.rag.yaw + 0.3, 0); },
    by(f, q) { const p = f.it.pos; return Math.hypot(q.x - p.x, q.y - clamp(q.y, p.y + 0.12, p.y + 1.22), q.z - p.z); },      // (how far a hand is from the pole: take it anywhere along it)
    come(f) { TASK.karen.lay(f); },
    // every one on floor you can see, within the mop's reach from where you're stood, and well apart: where you'll see them, first of all. (They're there as
    // she turns up, so it's plain what the mop's for.) A few places tried, not the lot: it's all done in one picture
    lay(f) { const g = f.g, room = g.room, me = f.p.head, k = f.c.rag.root, W = f.M.ways, SO = globalThis.XM && globalThis.XM.solid, S = f.prints = [], fl = f.floor(), y0 = f.look(), most = f.vr ? 1.35 : 1.8, many = 5; f.F = null; f.lx = me.x; f.lz = me.z; for (const m of f.kit.prints) m.visible = false;
      const seen = (x, z) => { if (Math.abs(floorY(room, x, z) - fl) > 0.03) return false; if (SO && SO.hits) { f.eye(_a); _b.set(x, fl + 0.05, z); return !SO.hits(_a, _b, _a.distanceTo(_b) - 0.03); } return W.made ? !!W.free(x, z) : f.stand(x, z); };
      for (const [gap, wide] of [[0.52, 0.85], [0.42, 1.1], [0.32, 1.6], [0.26, 3.14]]) for (let n = 0; n < 26 && S.length < many; n++) { const a = y0 + rnd(-wide, wide), d = rnd(0.5, most), x = me.x + Math.sin(a) * d, z = me.z + Math.cos(a) * d;
        if (Math.hypot(x - k.x, z - k.z) < 0.34 || S.some(q => Math.hypot(q.x - x, q.z - z) < gap) || !seen(x, z) || !seen(x + 0.09, z) || !seen(x - 0.09, z) || !seen(x, z + 0.09) || !seen(x, z - 0.09)) continue;
        const m = f.kit.prints[S.length]; m.position.set(x, floorY(room, x, z) + 0.007, z); m.rotation.set(0, Math.random() * 6.283, 0); m.material.opacity = 1; m.scale.setScalar(1); m.visible = true; S.push({ x, z, m, rub: 0 }); }
      f.left = S.length; return S.length; },
    // (you've walked off with the mop: they're laid again where you are)
    start(f) { const me = f.p.head, S = f.prints || [], reach = f.vr ? 1.5 : 1.95; if (S.length < 3 || S.some(q => Math.hypot(q.x - me.x, q.z - me.z) > reach)) TASK.karen.lay(f); for (const q of f.prints) q.m.visible = q.rub < 1; f.F = f.lastF = null; f.readyT = 0.5; if (!f.prints.length) { f.never(pick(NEVER)); return; } f.g.sfx('splat', f.prints[0].m.position, 0.5); },
    // (the pole runs from the floor, where the controller (or the middle of the screen) points, up through your hand)
    place(f, h, p) { const o = f.it.obj, fl = f.floor(), H = _e.copy(h.pos), flatm = p.flatMode; let ox, oy, oz; if (flatm) { p.camera.getWorldPosition(_a); p.camera.getWorldDirection(_b); } else { h.ctrl.getWorldPosition(_a); _b.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)); } ox = _a.x; oy = _a.y; oz = _a.z;
      let d = _b.y < -0.05 ? (fl - oy) / _b.y * Math.hypot(_b.x, _b.z) : 9; d = clamp(d, flatm ? 0.75 : 0.22, flatm ? 1.9 : 1.25); const l = Math.hypot(_b.x, _b.z) || 1; _c.set(ox + _b.x / l * d, fl + 0.004, oz + _b.z / l * d);
      if (f.aimT > 0 && f.aim) { const w = Math.sin(f.t * 26) * 0.09; _c.set(f.aim.x + _b.z / l * w, fl + 0.004, f.aim.z - _b.x / l * w); }
      if (!f.F) f.F = _c.clone(); else f.F.lerp(_c, flatm ? 0.35 : 0.6); o.position.copy(f.F); _d.subVectors(H, f.F); const L = _d.length() || 1; o.quaternion.setFromUnitVectors(Y, _d.divideScalar(L)); if (f.it.spawnScale >= 1) o.scale.set(1, clamp(L / 1.12, 0.8, 1.5), 1); },
    update(f, dt) { f.aimT = Math.max(0, (f.aimT || 0) - dt); if (!f.F) return; const mv = f.lastF ? Math.min(0.12, f.F.distanceTo(f.lastF)) : 0; (f.lastF || (f.lastF = new V3())).copy(f.F); let left = 0; f.readyT -= dt;      // (the mop swinging into your hand isn't mopping)
      for (const q of f.prints) { if (q.rub >= 1) continue; if (f.readyT <= 0 && Math.hypot(q.x - f.F.x, q.z - f.F.z) < 0.23 && mv > 0.002) { q.rub += Math.min(mv / 1.15, dt / 0.75);      // (rubbed, back and forth: however fast you swing it, one swipe's only the start of it)
        q.m.material.opacity = clamp(1.05 - q.rub, 0, 1); if ((f.wipeT = (f.wipeT || 0) - dt) <= 0) { f.wipeT = 0.22; f.g.sfx('mop', f.F, 0.5); f.pulse(0.25, 30); } } if (q.rub >= 1) { q.m.visible = false; f.g.sfx('ding', f.F, 0.35); f.pulse(0.7, 60); } else left++; }
      f.left = left; if (!left && f.prints.length) f.win(); },
    scrub(f, q) { f.aim = q; f.aimT = 0.45; q.rub += 0.18; f.g.sfx('mop', null, 0.4); },
    press(f) { if (!f.p.flatMode) return; let b = null, bd = 9; for (const q of f.prints) if (q.rub < 1) { const d = Math.hypot(q.x - f.p.head.x, q.z - f.p.head.z); if (d < bd) { bd = d; b = q; } } if (b && bd < 2.4) TASK.karen.scrub(f, b); },
    tap(f, ray) { if (ray.direction.y > -0.02) return true; const t = (f.floor() - ray.origin.y) / ray.direction.y; ray.at(t, _a); for (const q of f.prints) if (q.rub < 1 && Math.hypot(q.x - _a.x, q.z - _a.z) < 0.34) { TASK.karen.scrub(f, q); break; } return true; },
    line: (f) => `Scrub the footprints: ${f.left || (f.prints || []).length} to go`, how: (f) => (f.vr ? 'Point the mop at one and rub back and forth' : 'Rub over the footprints, or tap them') },

  // SOPHIE: you see her through the phone; the corners go green when she's in the picture
  sophie: { item: 'fvcam', ask: 'Take her phone', near: 7, btn: '📸 SNAP!', btnOn: (f) => !(f.snaps > 1), away: true,
    start(f) { const k = f.kit; k.on(k.corners, f.it, 0.006); k.on(k.flash, f.it, 0.0055); k.flash.material.opacity = 0; f.snaps = 0; f.hold('fv_pose', { n: 0 }); k.load(); f.c.say(pick(['Get my good side!', 'Is it on? Go on, then!']), 5); },
    // (on a screen: brought up close to look at the picture you took)
    place(f, h, p) { const u = f.seeT = p.flatMode && f.snaps > 1 ? Math.min(1, (f.seeT || 0) + 0.05) : 0, k = u * u * (3 - 2 * u), near = p.camera.aspect < 0.8 ? 0.3 : 0.2; f.up(h, p, 0.45 + (near - 0.45) * k, 0.02 * (1 - k), 0, 0.115); },
    update(f, dt) { const k = f.kit, F = k.flash.material; F.opacity = Math.max(0, F.opacity - dt * 3.2); if (f.snaps > 1) { if ((f.showT -= dt) <= 0) f.win(); return; }
      f.eye(_a); _b.subVectors(f.it.pos, _a).normalize(); f.c.headPos(_c); _c.y -= 0.14; _c.sub(_a).normalize(); f.framed = _b.angleTo(_c) < (f.vr ? 0.19 : 0.17); k.cornersM.color.setHex(f.framed ? 0x3dff7a : 0xffffff); if (f.framed && !f.was) f.pulse(0.3, 25); f.was = f.framed; },
    press(f) { if (f.snaps > 1) return; if (!f.framed) { f.hint('Point it at Sophie!'); f.g.sfx('ph_wrong', null, 0.3); return; } f.snaps++; f.kit.flash.material.opacity = 1; f.g.sfx('shutter', null, 0.9); f.pulse(0.9, 70);
      if (f.snaps === 1) { f.hold('fv_pose', { n: 1 + Math.floor(Math.random() * 2) }); f.c.say(pick(['One more!', 'Hold on, different pose!']), 5); } else { f.showT = 2.4; const k = f.kit; k.snap(f.it); k.on(k.shotM, f.it, 0.005); k.corners.visible = false; } },
    tap(f) { TASK.sophie.press(f); return true; },
    end(f) { f.kit.unload(); },
    line: (f) => f.snaps > 1 ? 'Lovely one!' : f.framed ? 'Got her! Take it' : f.snaps ? 'One more: get her in it' : 'Get her in the picture', how: (f) => f.snaps > 1 ? 'Look, that\'s the one you took' : (f.vr ? 'Hold it up to her, then pull the trigger' : 'Point it at her, then SNAP') },

  // PAUL: his end, your end; walk back till it's tight and they light up
  paul: { item: 'fvlights', keeps: true, ask: 'Take the end', near: 7, btn: '💪 PULL!',
    start(f) { const c = f.c.rag.root, d0 = f.gap(); let far = 0; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; for (let d = 1.2; d <= 2.8; d += 0.2) { const x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (f.stand(x, z)) far = Math.max(far, d); } }
      f.L = Math.max(d0 + 0.3, Math.min(1.9, far - 0.75)); f.tug = 0; f.tight = 0; f.lit = 0; f.kit.bulbs.visible = f.kit.wire.visible = true; f.c.say(pick(['Back a bit. Bit more. Bit more...', "That's it, keep going!"]), 5); },
    update(f, dt) { const d = f.gap() + f.tug, k = clamp((d / f.L - 0.55) / 0.42, 0, 1); f.k = k; const lit = Math.floor(k * NL); if (lit > f.lit) { f.g.sfx('tick', null, 0.3); f.pulse(0.2 + 0.4 * k, 20); } f.lit = lit; if (k >= 0.99) { f.tight += dt; if (f.tight > 0.35 && !f.done) { f.done = 1; f.g.sfx('bulbs_on', null, 0.9); f.pulse(1, 120); } if (f.done && f.tight > 1.3) f.win(); } else if (!f.done) f.tight = 0; else f.tight += dt; },
    draw(f) { const A = f.hand(f.c, f.A || (f.A = new V3())), h = f.holder(); if (!h) return; const B = f.B || (f.B = new V3()); B.copy(f.it.pos); const d = A.distanceTo(B), sag = f.done ? 0.01 : Math.sqrt(Math.max(0, 0.375 * f.L * (f.L - d - f.tug))), fl = f.floor(), P0 = f.pts || (f.pts = Array.from({ length: NL + 2 }, () => new V3())), cols = [0xffd27a, 0xff5a4a, 0x5ad68a, 0x6ab0ff];
      for (let i = 0; i < NL + 2; i++) { const u = i / (NL + 1), q = P0[i].lerpVectors(A, B, u); q.y = Math.max(fl + 0.02, q.y - sag * 4 * u * (1 - u)); if (i && i <= NL) { const j = i - 1; _m.makeTranslation(q.x, q.y - 0.014, q.z); f.kit.bulbs.setMatrixAt(j, _m); const on = f.done || j < f.lit; _col.setHex(cols[j % 4]); if (!on) _col.multiplyScalar(0.16); else if (f.done && Math.sin(f.t * 9 + j * 1.7) < -0.3) _col.multiplyScalar(0.45); f.kit.bulbs.setColorAt(j, _col); } }
      f.kit.bulbs.instanceMatrix.needsUpdate = true; f.kit.bulbs.instanceColor.needsUpdate = true; f.kit.bulbs.visible = true; f.kit.ribbon(f.kit.wire, P0, 0.006, f.eye(_e)); },
    press(f) { if (f.done) return; f.tug += 0.13; f.g.sfx('ratchet', null, 0.4); f.pulse(0.5, 40); },
    tap(f) { TASK.paul.press(f); return true; },
    line: (f) => f.done ? 'They work!' : f.k > 0.75 ? 'Nearly: bit more!' : 'Walk back, pull it tight', how: () => 'Walk backwards till the lights come on' },

  // CHARLI: she's got one end, you've got the other
  charli: { item: 'cracker', keeps: true, ask: 'Take the other end', near: 4, btn: '💥 PULL!',
    offer(f, it, G) { const y = f.c.rag.yaw; it.pos.set(G.x + Math.sin(y) * 0.1, G.y + 0.03, G.z + Math.cos(y) * 0.1); it.obj.rotation.set(0, y - Math.PI / 2, 0); },
    start(f) { f.tugs = 0; f.base = null; f.baseT = 0.5; const h = f.holder(), A = f.hand(f.c, _a), B = h ? h.pos : f.p.head, r = f.c.rag.root, dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz), mv = Math.min(l - 0.2, Math.hypot(f.p.head.x - r.x, f.p.head.z - r.z) - 0.78);      // (you took it from over there: she steps in with her end)
      if (mv > 0.06 && f.stand(r.x + dx / l * mv, r.z + dz / l * mv)) f.c.glide = { x0: r.x, z0: r.z, x: r.x + dx / l * mv, z: r.z + dz / l * mv, y0: f.c.rag.yaw, yaw: f.c.rag.yaw, t: 0, dur: 0.35 }; f.c.say(pick(['Ready? Three, two, one...', 'Go on, PULL!']), 5); },
    place(f, h) { const A = f.hand(f.c, _a), o = f.it.obj; _c.copy(h.pos); _b.subVectors(_c, A); const l = _b.length() || 1; if (f.shakeT > 0) _c.addScaledVector(_b, 0.03 * Math.sin(f.t * 60) / l); o.position.addVectors(A, _c).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(X, _b.divideScalar(l)); if (f.it.spawnScale >= 1) o.scale.set(clamp(l / 0.2, 0.9, 1.7), 1, 1); },
    update(f, dt) { f.shakeT = Math.max(0, (f.shakeT || 0) - dt); const g = f.gap(); if ((f.baseT -= dt) > 0) return; f.base = f.base == null ? g : Math.min(f.base, g); const pull = g - f.base; f.k = clamp(pull / (f.vr ? 0.2 : 0.5), 0, 1); if (f.k > 0.3 && (f.creakT = (f.creakT || 0) - dt) <= 0) { f.creakT = 0.12; f.g.sfx('tick', null, 0.3); f.pulse(0.2 + f.k * 0.6, 30); } if (f.k >= 1 || f.tugs >= 4) TASK.charli.bang(f); },
    bang(f) { const at = f.it.pos.clone(), g = f.g; g.sfx('popout', at, 1); g.sfx('crowd_laugh', null, 0.4); g.crumbs.burst(at, ['#ff3030', '#ffd400', '#30c060', '#ffffff'], 44, 2.4); g.words.show('BANG!', at.clone().add({ x: 0, y: 0.2, z: 0 }), '#ff3030', 0.2, 1.2); f.pulse(1, 160); const J = pick(g.jokes || ['What do snowmen eat for breakfast? Frosties.']); if (f.vr && g.vr) g.vr.say(J, 6); else g.hud.toast('🎉 ' + J, 6); f.win(); },
    press(f) { if (f.baseT > 0) return; f.tugs++; f.shakeT = 0.25; f.g.sfx('ratchet', null, 0.45); f.pulse(0.6, 50); },
    tap(f) { TASK.charli.press(f); return true; },
    line: () => 'Pull it!', how: (f) => (f.vr ? 'Pull your hand back, hard' : 'Tap PULL, or walk backwards') },

  // JIMMY: mash the triggers and the boss goes down
  jimmy: { item: 'fvpad', free: true, ask: 'Take his game', btn: '👊 HIT IT!', away: true,
    start(f) { f.kit.on(f.kit.padM, f.it, 0.0086); f.boss = pick(['👹', '🐉', '🤖', '👾', '🦖']); f.hp = f.full = pick([9, 11, 13]); f.hitT = 0; f.scrT = 0; TASK.jimmy.screen(f); f.c.say(pick(['Mash it! MASH IT!', 'Keep hitting him!']), 5); },
    place: (f, h, p) => f.up(h, p, 0.42, 0.075),
    screen(f) { f.kit.pad.draw((g, w, h) => { const hit = f.hitT > 0, t = f.t; g.fillStyle = hit ? '#5a1030' : '#141a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#26305e'; for (let i = 0; i < 6; i++) g.fillRect(i * 60 - (t * 30 % 60), 150, 44, 70); g.fillStyle = '#3a4a8a'; g.fillRect(0, 186, w, 40);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${hit ? 92 : 100}px serif`; g.fillText(f.boss, 222 + (hit ? 10 : 0), 118 + Math.sin(t * 5) * 6); g.font = '58px serif'; g.fillText(f.hp <= 0 ? '🏆' : '🤺', 84 + (hit ? 34 : 0), 150); if (hit) { g.font = '60px serif'; g.fillText('💥', 172, 116); }
      g.fillStyle = '#000'; g.fillRect(20, 16, w - 40, 26); g.fillStyle = f.hp > f.full / 2 ? '#ff4a4a' : '#ffb020'; g.fillRect(24, 20, (w - 48) * clamp(f.hp / f.full, 0, 1), 18); if (f.hp <= 0) { g.fillStyle = '#ffe14a'; fit(g, 'YOU WIN!', w / 2, 70, w - 40, 54); } }); },
    update(f, dt) { if (f.hp > 0) f.hp = Math.min(f.full, f.hp + dt * 0.3); f.hitT -= dt; if ((f.scrT -= dt) <= 0) { f.scrT = 0.1; TASK.jimmy.screen(f); } if (f.hp <= 0 && (f.wonT -= dt) <= 0) f.win(); },
    press(f) { if (f.hp <= 0) return; f.hp -= 1; f.hitT = 0.12; f.scrT = 0; f.g.sfx(f.hp > 0 ? pick(['punch', 'bonk']) : 'ko', null, 0.45); f.pulse(0.8, 40); if (f.hp <= 0) { f.wonT = 0.9; f.g.sfx('powerup', null, 0.7); f.hold('nh_cheer'); } },
    tap(f) { TASK.jimmy.press(f); return true; },
    line: (f) => f.hp <= 0 ? 'You did it!' : 'Mash it: beat the boss!', how: (f) => (f.vr ? 'Squeeze the triggers, fast' : 'Tap, tap, tap!') },

  // TOMMY: Nan's phone, and its pop-ups come out at you
  tommy: { item: 'fvphone', free: true, ask: "Take Nan's phone", btn: '👋 SWAT IT!', away: true,
    start(f) { const K = f.kit; K.on(K.phoneM, f.it, 0.0062); const up = !f.vr && f.p.camera.aspect < 0.8; f.yaw0 = f.look(); f.ads = K.ads.slice().sort(() => Math.random() - 0.5).slice(0, pick([4, 5, 6])).map((m, i) => { const c = up ? i % 2 : i % 3, r = up ? Math.floor(i / 2) : Math.floor(i / 3); return { m, az: up ? (c - 0.5) * 0.3 : (c - 1) * 0.42 + rnd(-0.05, 0.05), el: up ? 0.2 - r * 0.22 : 0.08 - r * 0.34, r: (up ? 0.66 : 0.72) + (i % 2) * 0.05, s: up ? 0.66 : 1, k: 0, on: true, w: -i * 0.12 }; }); TASK.tommy.screen(f); f.g.sfx('notify', null, 0.7); },
    screen(f) { const n = f.ads.filter(a => a.on).length; f.left = n; f.kit.phone.draw((g, w, h) => { g.fillStyle = n ? '#3a1030' : '#0f5a34'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '64px serif'; g.fillText(n ? '😵' : '😊', w / 2, 110); g.fillStyle = '#fff'; fit(g, n ? `${n} POP-UP${n > 1 ? 'S' : ''}` : 'ALL GONE', w / 2, 200, w - 20, 30); }); },
    place: (f, h, p) => f.up(h, p, 0.42, 0.13, 0.08),
    pos(f, a, out) { const y = f.yaw0 + a.az, c = Math.cos(a.el), e = f.eye(_e); return out.set(e.x + Math.sin(y) * c * a.r, e.y + Math.sin(a.el) * a.r - (f.vr ? 0.06 : 0) + Math.sin(f.t * 1.7 + a.az * 9) * 0.012, e.z + Math.cos(y) * c * a.r); },
    update(f, dt) { const d = wrap(f.look() - f.yaw0), lim = f.vr ? 0.75 : 0.12; if (Math.abs(d) > lim) f.yaw0 += (d - Math.sign(d) * lim) * Math.min(1, dt * 5); let left = 0;
      for (const a of f.ads) { if (!a.on) { if (a.k > 0) { a.k = Math.max(0, a.k - dt * 7); a.m.scale.setScalar(Math.max(0.001, a.k * a.s)); if (!a.k) a.m.visible = false; } continue; } left++; a.w += dt; const u = clamp(a.w / 0.35, 0, 1); TASK.tommy.pos(f, a, _a); _b.copy(f.it.pos).lerp(_a, u * (2 - u)); a.k = Math.max(0.01, u); a.m.visible = a.w > 0; a.m.position.copy(_b); a.m.scale.setScalar(a.k * a.s); a.m.lookAt(f.eye(_c));
        if (f.vr && u >= 1) for (const h of f.p.hands) if (h.tracked && h.held !== f.it && h.pos.distanceTo(_b) < 0.15) { TASK.tommy.pop(f, a); break; } }
      if (!left && (f.outT = (f.outT ?? 0.5) - dt) <= 0) f.win(); },
    pop(f, a) { if (!a.on) return; a.on = false; f.g.sfx('pop', a.m.position, 0.7); f.pulse(0.7, 45); f.g.crumbs.burst(a.m.position.clone(), ['#ffffff', '#ffd27a'], 8, 0.8); TASK.tommy.screen(f); },
    hit(f, o, d, tol) { let b = null, bs = tol; for (const a of f.ads) { if (!a.on || a.w < 0.3) continue; _c.subVectors(a.m.position, o); const l = _c.length(), s = _c.angleTo(d) * l / (a.s || 1); if (s < bs) { bs = s; b = a; } } if (b) TASK.tommy.pop(f, b); return !!b; },
    press(f, h) { if (h && h.ctrl) { h.ctrl.getWorldPosition(_a); _b.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)); TASK.tommy.hit(f, _a, _b, 0.16); } else { f.p.camera.getWorldPosition(_a); f.p.camera.getWorldDirection(_b); TASK.tommy.hit(f, _a, _b, 9); } },
    tap(f, ray) { TASK.tommy.hit(f, _a.copy(ray.origin), _b.copy(ray.direction), 0.13); return true; },
    line: (f) => `Swat the pop-ups: ${f.left} left`, how: (f) => (f.vr ? 'Swat them with your hand, or point and pull' : 'Tap them away') },

  // MICHAEL: two cards to hand to whoever's nearest
  michael: { item: 'fvcards', ask: 'Take the cards', btn: '✉️ HAND IT OVER', btnOn: (f) => f.near, max: 100, roam: true,
    can(M) { return TASK.michael.people(M).length >= 1; },
    people(M) { const g = M.g, p = g.player.head; return g.cast.filter(c => c.id !== 'michael' && c.id !== 'joan' && !c.down && c.rag.mode === 'anim' && c.rag.mesh && reachableNear(g.room, c.rag.root.x, c.rag.root.z, 0.9)).sort((a, b) => a.rag.root.distanceTo(p) - b.rag.root.distanceTo(p)).slice(0, pick([1, 2])).reverse(); },
    start(f) { f.to = TASK.michael.people(f.M); f.i = 0; if (!f.to.length) return f.never(pick(NEVER)); f.kit.on(f.kit.nameM, f.it, 0.0025); TASK.michael.write(f); },
    write(f) { const n = who(f.to[f.i].id); f.kit.name.draw((g, w, h) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c02a30'; g.fillRect(w - 62, 14, 46, 54); g.fillStyle = '#fff'; g.font = '34px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🎄', w - 39, 42); g.fillStyle = '#20264a'; let px = 74; do { g.font = `italic 700 ${px}px Georgia, serif`; } while (g.measureText(n).width > w - 50 && (px -= 3) > 20); g.fillText(n, w / 2, h * 0.62); }); },
    place: (f, h, p) => f.card(h, p),
    update(f, dt) { const c = f.to[f.i]; if (!c) return; const d = f.dist(c); if (c.down) { f.next = 0; TASK.michael.done(f, c, false); return; } if (d < 3.4) f.claim(c); if (f.claimed === c) f.faceMe(c, 'fv_offer'); f.near = d < 2; if (f.vr && f.claimed === c) { const h = f.holder(); if (h && (h.pos.distanceTo(f.hand(c, _a)) < 0.3 || h.pos.distanceTo(c.pos) < 0.45)) TASK.michael.done(f, c, true); } },
    done(f, c, ok) { if (ok) { f.g.sfx('page_flip', null, 0.7); f.g.sfx('ding', null, 0.5); f.pulse(0.8, 60); f.giver = c; c.say(pick(CARD_SAY), 5); } f.i++; if (f.i >= f.to.length) f.win(); else { f.unclaim(); TASK.michael.write(f); } },
    press(f) { const c = f.to[f.i]; if (c && f.dist(c) < 2.1) { f.claim(c); TASK.michael.done(f, c, true); } else if (c) f.hint(`Find ${who(c.id)} first`); },
    give(f, c) { if (c === f.to[f.i]) { TASK.michael.press(f); return true; } return false; },
    target(f) { const c = f.to && f.to[f.i]; if (!c) return null; const r = c.rag.root; return { x: r.x, y: c.headPos(_a).y, z: r.z, what: `✉️ ${who(c.id)}`, near: 1.8, c }; },
    line: (f) => { const c = f.to && f.to[f.i]; return c ? (f.near ? 'Hand over the card' : `A card for ${who(c.id)}`) : 'All delivered'; }, how: (f) => { const c = f.to && f.to[f.i]; return c ? `${f.i + 1} of ${f.to.length}: give it to ${who(c.id)}` : ''; } },

  // LISA: Teddy's off; clip his lead on, and he trots back with you
  lisa: { item: 'fvlead', ask: "Take Teddy's lead", btn: '🦮 CLIP IT ON', max: 110, roam: true,
    can(M) { return !!M.g.teddy && !M.g.teddy.carriedBy; },
    start(f) { const g = f.g, td = g.teddy, p = f.p.head, room = g.room, ok = (x, z) => (!g.life || g.life.allowed(x, z)) && !/road|street|green|drive|front|pool|prom/i.test(zoneAt(room, x, z) || ''), far = (a, b) => (s) => { const d = Math.hypot(s.x - p.x, s.y - p.z); return d > a && d < b && reachableNear(room, s.x, s.y, 0.4) && ok(s.x, s.y); };
      const L = td.spots || [], s = pick(L.filter(far(4.5, 11)).length ? L.filter(far(4.5, 11)) : L.filter(far(2.5, 17))); td.carriedBy = null; td.setMode('nhRun'); f.run = s ? { x: s.x, z: s.y } : { x: td.x, z: td.z }; f.stage = 'find'; g.sfx('bark', td.pos, 0.6); f.stT = 0; },
    update(f, dt) { const td = f.g.teddy, p = f.p.head, g = f.g; f.stT += dt; if (td.mode !== 'nhRun') { td.carriedBy = null; td.setMode('nhRun'); } const d = Math.hypot(td.x - p.x, td.z - p.z); f.dT = d;
      if (f.stage === 'find') { if (Math.hypot(td.x - f.run.x, td.z - f.run.z) > 0.45 && f.stT < 9 && !(f.stT > 2.5 && d < 2)) td.goTo(f.run.x, f.run.z, 2.8, 0.25); else { td.stop(); td.face = td.faceV.set(p.x, p.z); } const h = f.holder(); if (f.vr && h && f.stT > 0.8 && (h.pos.distanceTo(td.headPos(_a)) < 0.5 || (f.endV && f.endV.distanceTo(_a) < 0.3))) TASK.lisa.clip(f); if (d > 3 && Math.random() < dt * 0.35) g.sfx('bark', td.pos, 0.45); }
      else { const y = f.look(), bx = p.x - Math.sin(y) * 0.7 + Math.cos(y) * 0.35, bz = p.z - Math.cos(y) * 0.7 - Math.sin(y) * 0.35, e = Math.hypot(td.x - bx, td.z - bz); if (e > 0.4) td.goTo(bx, bz, e > 2 ? 2.6 : 1.5, 0.25); else { td.stop(); td.face = td.faceV.set(p.x, p.z); } if (d > 5) td.place(bx, bz); if (f.dist(f.c) < 1.9) f.win(); } },
    clip(f) { const td = f.g.teddy; if (f.stage !== 'find') return; f.stage = 'back'; f.g.sfx('unlock', td.pos, 0.7); f.g.sfx('bark', td.pos, 0.4); f.pulse(0.9, 80); td.headPos(_a); _a.y += 0.12; td.heart(_a); td.happyT = 3; f.g.words.show('CLICK!', _a.clone().add({ x: 0, y: 0.18, z: 0 }), '#ff5a8a', 0.14, 1); },
    draw(f) { const h = f.holder(); if (!h) return; const P0 = f.pts || (f.pts = Array.from({ length: LEADN }, () => new V3())), A = f.it.pos, td = f.g.teddy, fl = f.floor(); if (f.stage === 'back') { td.headPos(_d); _d.y -= 0.09; } else TASK.lisa.end1(f, h, A, fl); const d = A.distanceTo(_d), sag = f.stage === 'back' ? clamp(1.5 - d, 0, 0.9) * 0.4 : -0.012; for (let i = 0; i < LEADN; i++) { const u = i / (LEADN - 1), q = P0[i].lerpVectors(A, _d, u); q.y = Math.max(fl + 0.015, q.y - sag * 4 * u * (1 - u)); } f.kit.ribbon(f.kit.lead, P0, 0.011, f.eye(_e)); },
    // where its loose end is: out the way your hand's pointing (it swings round after your hand, and its weight takes the end down a little)
    end1(f, h, A, fl) { const p = f.p; if (p.flatMode) { p.camera.getWorldDirection(_b); _b.y -= 0.22; } else _b.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)); _b.normalize(); const v = f.aimV || (f.aimV = _b.clone()), now = f.t, k = 1 - Math.exp(-Math.min(0.1, Math.max(0, now - (f.aimT ?? now))) * 14); f.aimT = now; v.lerp(_b, k); if (v.lengthSq() < 0.01) v.copy(_b); v.normalize(); _d.copy(A).addScaledVector(v, 0.6); _d.y = Math.max(fl + 0.02, _d.y - 0.07 * Math.hypot(v.x, v.z)); (f.endV || (f.endV = new V3())).copy(_d); return _d; },
    press(f) { if (f.stage === 'find') { if (f.dT < 1.9) TASK.lisa.clip(f); else f.hint('Get closer to Teddy'); } },
    tap(f, ray) { if (f.stage === 'find' && f.g.teddy.rayHit(ray) < 3) { TASK.lisa.press(f); return true; } return false; },
    target(f) { const td = f.g.teddy; if (f.stage === 'find') return { x: td.x, y: floorY(f.g.room, td.x, td.z) + 0.3, z: td.z, what: '🐩 Teddy', near: 1.6 }; const r = f.c.rag.root; return { x: r.x, y: f.c.headPos(_a).y, z: r.z, what: '🛒 Lisa', near: 1.9, c: f.c }; },
    end(f) { const td = f.g.teddy; if (td && td.mode === 'nhRun') { td.setMode('follow'); if (f.ok) td.happyT = 4; } },
    btnOn: (f) => f.stage === 'find' && f.dT < 1.9, line: (f) => f.stage === 'back' ? 'Take him to Lisa' : f.dT < 1.9 ? 'Clip his lead on' : 'Find Teddy', how: (f) => f.stage === 'back' ? 'Lead him back to Lisa' : f.vr ? 'Hold the lead to his collar' : 'Clip his lead on' },

  // TEDDY: he drops his ball at your feet. You know what to do
  teddy: { self: true, emoji: '🐩', max: 30, bonus: 0.035, loose: true, btn: null, mouth: true, mark: (f) => f.stage === 'wait' || f.stage === 'show',
    can(M) { return !!M.g.teddy && !M.g.teddy.carriedBy; },
    start(f) { const td = f.g.teddy, p = f.p.head, s = f.clearSpot(1.5, f.wide()); if (!s) return false; f.M.puff(td.pos.clone().setY(td.pos.y + 0.25)); td.carriedBy = null; td.x = s.x; td.z = s.z; td.path = null; td.speed = 0; td.yaw = Math.atan2(p.x - s.x, p.z - s.z); td.setMode('nhPlay'); td.face = td.faceV.set(p.x, p.z); f.M.puff(new V3(s.x, floorY(f.g.room, s.x, s.z) + 0.25, s.z)); f.it = f.make('fvball', td.pos); f.stage = 'show'; f.stT = 0; f.throws = 0; f.want = pick([1, 2]); f.g.sfx('ph_poof', td.pos, 0.7); f.g.sfx('bark', td.pos, 0.7); return true; },
    update(f, dt) { const td = f.g.teddy, it = f.it, p = f.p.head, g = f.g; f.stT += dt; if (td.mode !== 'nhPlay') { td.carriedBy = null; td.setMode('nhPlay'); } const go = (s) => { f.stage = s; f.stT = 0; }, held = !!it.heldBy; td.happyT = Math.max(td.happyT || 0, 0.5);
      const mouth = () => { td.mouthPos(_a); it.heldBy = null; it.resting = true; it.vel.set(0, 0, 0); it.pos.copy(_a); it.prev.copy(_a); };
      if (f.stage === 'wait' || f.stage === 'fetch') f.pickUp(it); if (held && f.stage !== 'held') go('held');
      const toss = () => { it.resting = false; it.vel.set((p.x - td.x) * 0.4, 0.3, (p.z - td.z) * 0.4); it.spin.set(3, 0, 2); g.sfx('bounce', td.pos, 0.5); g.sfx('bark', td.pos, 0.5); td.idle = 'beg'; go('wait'); };
      if (f.stage === 'show') { mouth(); td.stop(); td.face = td.faceV.set(p.x, p.z); td.idle = 'up'; if (f.stT > 1.2) toss(); }      // (up on his back legs with it in his mouth, so you can't miss him; then he drops it at your feet)
      else if (f.stage === 'bring') { mouth(); const y = f.look(), w = f.vr ? 0.75 : 1.15, x = p.x + Math.sin(y) * w, z = p.z + Math.cos(y) * w, s = f.stand(x, z) ? { x, z } : { x: p.x, z: p.z }; const d = Math.hypot(td.x - s.x, td.z - s.z), dp = Math.hypot(td.x - p.x, td.z - p.z); if (d > 0.3 && dp > 0.6) td.goTo(s.x, s.z, 2, 0.22); else td.stop(); if (d <= 0.32 || dp <= 0.62 || f.stT > 6) toss(); }
      else if (f.stage === 'wait') { td.stop(); td.face = td.faceV.set(p.x, p.z); if (Math.random() < dt * 0.25) g.sfx('bark', td.pos, 0.35); if (f.stT > 3 && (it.pos.distanceTo(p) > 3.4 || f.stT > 14)) go('fetch'); }
      else if (f.stage === 'held') { td.face = td.faceV.set(p.x, p.z); if (Math.random() < dt * 0.5) g.sfx('bark', td.pos, 0.4); if (!held) { if (it.vel.length() > 0.8) { f.throws++; g.sfx('bark', td.pos, 0.6); td.face = null; go('fetch'); } else go('wait'); } }
      else if (f.stage === 'fetch') { const d = Math.hypot(td.x - it.pos.x, td.z - it.pos.z); td.goTo(it.pos.x, it.pos.z, 3.4, 0.2); if ((d < 0.42 && it.pos.y - floorY(g.room, it.pos.x, it.pos.z) < 0.4 && f.stT > 0.3) || f.stT > 5) { g.sfx('munch', td.pos, 0.4); mouth(); td.headPos(_b); _b.y += 0.14; td.heart(_b); if (f.throws >= f.want) { f.stage = 'done'; f.win(); } else go('bring'); } }
      else mouth(); },
    press(f) { if (f.stage === 'wait' && f.p.flatMode) f.take(f.p.flatHolder); },
    tap(f, ray) { if (f.stage === 'wait' && ray.distanceSqToPoint(f.it.pos) < 0.05) { f.take(f.p.flatHolder); return true; } return false; },
    throwing: (f) => f.stage === 'held',
    target(f) { const td = f.g.teddy; if (f.stage === 'wait') return { x: f.it.pos.x, y: f.it.pos.y + 0.05, z: f.it.pos.z, what: '🐩 His ball', near: 1.6 }; return { x: td.x, y: floorY(f.g.room, td.x, td.z) + 0.3, z: td.z, what: '🐩 Teddy', near: 2.5 }; },
    end(f) { const td = f.g.teddy; if (td && td.mode === 'nhPlay') { td.setMode('follow'); td.happyT = 3; } },
    btnFor: (f) => f.stage === 'wait' ? '🎾 PICK UP THE BALL' : f.stage === 'held' ? '🎾 THROW IT!' : null,
    line: (f) => f.stage === 'wait' ? 'Pick up his ball' : f.stage === 'held' ? 'Throw it!' : f.stage === 'fetch' ? 'Go on, Teddy!' : "He's brought his ball", how: (f) => f.throws && f.throws < f.want ? 'Once more!' : (f.vr ? 'Point at the ball and pull the trigger' : 'Throw it for him') },

  // NAN: the remote's somewhere near her
  joan: { self: true, trig: true, mark: (f) => f.stage === 'find', max: 45, bonus: 0.04, roam: true, btn: '🤲 GIVE IT TO NAN',
    // (up out of her seat and right in front of you to ask; back to it once she's got it)
    start(f) { if (!f.arrive()) return false; const lost = f.lost = pick(LOST), g = f.g, r = f.c.rag.root, room = g.room, me = f.p.head; let L = (room.spawns || []).filter(q => { const d = Math.hypot(q.x - r.x, q.z - r.z); return d > 1.2 && d < 7.5 && (!room.indoors || room.indoors(q.x, q.z) || !room.indoors(r.x, r.z)) && q.y - floorY(room, q.x, q.z) < 1.2 && sensibleSpot(room, q) && Math.abs(floorY(room, q.x, q.z) - floorY(room, r.x, r.z)) < 0.3 && !g.items.items.some(o => !o.dead && o.pos.distanceTo(q) < 0.2) && Math.hypot(q.x - me.x, q.z - me.z) > 1; }); const near = L.filter(q => Math.hypot(q.x - r.x, q.z - r.z) < 4.5); if (near.length) L = near;
      // (somewhere clear, that it stays put on; or else on the floor near her)
      const fine = (it) => it && !it.dead && Math.hypot(it.pos.x - r.x, it.pos.z - r.z) < 8; let it = null; for (const q of L.sort(() => Math.random() - 0.5).slice(0, 6)) { it = f.make(lost.item, q.clone(), false); if (fine(it)) break; if (!it.dead) g.items.remove(it); it = null; }
      for (let i = 0; i < 60 && !it && room.nav; i++) { const a = Math.random() * 6.283, d = rnd(1.5, 4), x = r.x + Math.sin(a) * d, z = r.z + Math.cos(a) * d, k = room.nav.idx(x, z); if (k >= 0 && room.nav.free[k] && reachableNear(room, x, z, 0.3)) it = f.make(lost.item, new V3(x, floorY(room, x, z) + 0.05, z)); } if (!it) { f.M.nan.back(); return false; }
      if (lost.item !== 'fvremote') it.obj.rotation.set(-Math.PI / 2, 0, rnd(0, 6.283)); f.it = it; f.stage = 'find'; return true; },
    update(f, dt) { const it = f.it; if (f.stage === 'find') f.pickUp(it); const h = f.holder(); if (f.stage === 'find' && h) { f.stage = 'bring'; it.stick = true; f.hold('fv_offer'); } if (f.stage === 'bring') { if (!h) { f.stage = 'find'; it.stick = false; return; } f.near = f.dist(f.c) < 2.6; if (f.vr && (h.pos.distanceTo(f.hand(f.c, _a)) < 0.32 || h.pos.distanceTo(f.c.headPos(_b)) < 0.5)) f.win(); } },
    press(f) { if (f.stage === 'bring' && f.near) f.win(); },
    give(f, c) { if (c === f.c && f.stage === 'bring') { if (f.near) f.win(); else f.hint('Get closer to Nan!'); return true; } return false; },
    target(f) { if (f.stage === 'bring') { const r = f.c.rag.root; return { x: r.x, y: f.c.headPos(_a).y, z: r.z, what: '🍫 Nan', near: 2.4, c: f.c }; } return { x: f.it.pos.x, y: f.it.pos.y, z: f.it.pos.z, what: `${f.lost.icon} ${f.lost.it[0].toUpperCase()}${f.lost.it.slice(1)}`, near: 1.4 }; },
    btnOn: (f) => f.stage === 'bring' && f.near, line: (f) => f.stage === 'bring' ? (f.near ? 'Hand it to Nan' : 'Take it to Nan') : `Find ${f.lost.it}`, how: (f) => f.lost.how },
};
export const FAVOURS = Object.keys(TASK); Object.assign(TASK, MORE); export const TASKS = Object.keys(TASK), whose = (key) => (TASK[key] && TASK[key].who) || key;      // (who asks; and everything they ask for)
// EVERYBODY HAS TWO, turn and turn about (the last one's remembered on the device, so it's the other next time you play as well): never the same thing from
// them twice running, unless the other can't be done just now (nobody to give a card to, no snowman)
const DONE = 'xm_favours', turns = () => { try { return JSON.parse(localStorage.getItem(DONE)) || {}; } catch (e) { return {}; } };
export function nextOf(M, id) { const two = id + '2', L = !TASK[two] ? [id] : (M.g.__fvTurns || (M.g.__fvTurns = turns()))[id] === two ? [id, two] : [two, id]; return L.find(k => Favour.can(M, k)) || null; }
export function didOne(M, key) { const T = M.g.__fvTurns || (M.g.__fvTurns = turns()); T[whose(key)] = key; try { localStorage.setItem(DONE, JSON.stringify(T)); } catch (e) { /* private browsing */ } }

// ---------------------------------------------------------------- one of them, start to finish
export class Favour {
  constructor(M, key) { const id = whose(key); this.M = M; this.g = M.g; this.kit = M.kit; this.id = id; this.key = key; this.T = TASK[key]; this.says = this.T.say || SAY[id]; this.on = 0; this.doneT = null; this.c = id === 'teddy' ? null : M.g.who(id); this.t = 0; this.pT = 0; this.phase = ''; this.ended = this.ok = false; this.it = this.treat = this.giver = this.claimed = null; this.moves = 0; this.farT = 0; this.lostT = 0; this.cardEl = null; }
  static can(M, key) { const id = whose(key), g = M.g, c = id === 'teddy' ? null : g.who(id); if (id !== 'teddy' && (!c || c.down || c.rag.mode !== 'anim' || !c.rag.mesh)) return false; if (g.carrier && c && g.carrier.who === c) return false; const T = TASK[key]; return !T.can || !!T.can(M); }
  get vr() { return this.g.renderer.xr.isPresenting; }
  get p() { return this.g.player; }
  // ---- where things are
  floor() { const h = this.p.head; return floorY(this.g.room, h.x, h.z); }
  eye(out) { return this.vr ? out.copy(this.p.head) : this.p.camera.getWorldPosition(out); }
  look() { const f = this.p.fwd; return Math.atan2(f.x, f.z); }
  dist(c) { const r = c.rag.root, h = this.p.head; return Math.hypot(r.x - h.x, r.z - h.z); }
  hand(c, out) { return c.rag.grip(leftOut(c) ? 'lArmL' : 'lArmR', out); }
  holder() { const h = this.it && this.it.heldBy; if (h && !h.pos) h.pos = this.it.pos.clone(); return h || null; }      // (your hand that's got it)
  gap() { const h = this.holder(); return h ? h.pos.distanceTo(this.hand(this.c, _a)) : 0; }
  stand(x, z) { const nav = this.g.room.nav, h = this.p.head; if (!nav) return true; const k = nav.idx(x, z); return k >= 0 && !!nav.free[k] && nav.clear(_2a.set(h.x, h.z), _2b.set(x, z)); }
  // how far to either side of the middle of your view counts as right in front of you
  half() { if (this.vr) return 0.6; const c = this.p.camera; return clamp(Math.atan(Math.tan(c.fov * Math.PI / 360) * c.aspect) * 0.72, 0.18, 0.6); }
  // a clear bit of floor right in front of you, about `want` metres off: the nearest there is to the middle of your view. Never in a wall, the furniture or
  // something on the floor, never behind a door, never where somebody's sat; whoever's stood there can be asked to move (not: the ones who can't).
  // wide: this far round to the side will do too (radians)
  // (nose to a wall: after a second or so, just off to the side; nowhere there either, and only then, anywhere round you)
  wide() { const w = this.M.dzWait; return this.phase ? 1.35 : w > 3 ? 3.14 : w > 1.2 ? 1.35 : 0; }
  spot(want, wide = 0, not = null, bad = null) {
    const g = this.g, W = this.M.ways, h = this.p.head, y0 = this.look(), fl = this.floor(), lim = Math.max(this.half(), wide), go = this.M.going, td = this.id !== 'teddy' && this.id !== 'lisa' ? g.teddy : null, A = W.made ? W.about(h.x, h.z, 2.4) : null; let best = null, bs = 1e9;
    const ox = h.x + go.x, oz = h.z + go.y;      // (you're walking: a step or so further on)
    for (let i = 0; i < 80; i++) { const a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.08; if (Math.abs(a) > lim) break; const sa = Math.sin(y0 + a), ca = Math.cos(y0 + a);
      for (let n = 0; n < 23; n++) { const d = want + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.1; if (d < 0.8 || d > 2) continue; let s = Math.abs(a) * 1.5 + Math.abs(d - want) * 0.5 + Math.max(0, 1.1 - d) * 3 + Math.max(0, d - 1.5) * 0.9; if (s >= bs) continue;
        const x = ox + sa * d, z = oz + ca * d; if (A) { const q = W.free(x, z); if (!q) continue; if (q < 2) s += 0.2; if (s >= bs) continue; const v = W.sees(A, h.x, h.z, x, z); if (!v) continue; if (v < 2) s += 0.4; } else if (!this.stand(x, z)) continue;
        if (s >= bs || Math.abs(floorY(g.room, x, z) - fl) > 0.35 || (bad && bad.some(o => Math.hypot(o.x - x, o.z - z) < 0.12))) continue; if (td && Math.hypot(td.x - x, td.z - z) < 0.4) s += 0.3;
        for (const o of g.cast) { if (o === this.c || !this.inWay(o, h, x, z)) continue; s += (not && not.has(o)) || !this.canMove(o) ? 99 : 0.45; if (s >= bs) break; } if (s >= Math.min(bs, 90)) continue;
        bs = s; best = { x, z, a, d }; } }
    return best; }
  // somebody's stood there already, or between you and there
  inWay(o, h, x, z) { const r = o.rag.root, dx = x - h.x, dz = z - h.z, u = clamp(((r.x - h.x) * dx + (r.z - h.z) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(r.x - x, r.z - z) < 0.56 || Math.hypot(r.x - h.x - dx * u, r.z - h.z - dz * u) < 0.32; }
  canMove(o) { return o.id !== 'joan' && !o.seated && !o.down && !o.glide && o.rag.mode === 'anim' && !this.talks(o); }
  // they step aside, there and then (a quick slide to the nearest clear floor that isn't in the way). False: there isn't any
  aside(o, s) {
    const g = this.g, W = this.M.ways, h = this.p.head, q = o.rag.root; if (!W.made) return true; let b = null, bd = 9;
    for (let i = 0; i < 16; i++) for (const d of [0.6, 0.85, 1.1, 1.5, 2]) { if (d >= bd) break; const x = q.x + Math.sin(i * 0.3927) * d, z = q.z + Math.cos(i * 0.3927) * d; if (!W.free(x, z) || Math.hypot(x - h.x, z - h.z) < 0.55 || Math.hypot(x - s.x, z - s.z) < 0.62 || W.walled(q.x, q.z, x, z) || Math.abs(floorY(g.room, x, z) - floorY(g.room, q.x, q.z)) > 0.3) continue; const dx = s.x - h.x, dz = s.z - h.z, u = clamp(((x - h.x) * dx + (z - h.z) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - h.x - dx * u, z - h.z - dz * u) < 0.42 || g.cast.some(e => e !== o && Math.hypot(e.rag.root.x - x, e.rag.root.z - z) < 0.45)) continue; bd = d; b = { x, z }; }
    if (!b) return false; if (this.M.H) this.M.H.stop(o); if (g.life) g.life.release(o); o.state = 'idle'; o.stateT = 0; o.path = o.chase = o.walkGoal = null; o.life = { k: 'none', until: (g.life ? g.life.t : 0) + 5 }; o.nextMove = 5; o.glide = { x0: q.x, z0: q.z, x: b.x, z: b.z, y0: o.rag.yaw, yaw: o.rag.yaw, t: 0, dur: 0.22 + bd * 0.12 }; return true; }
  // the spot, with anybody who was in it moved out of it
  clearSpot(want, wide) { const not = new Set(), bad = [];
    for (let n = 0; n < 7; n++) { const s = this.spot(want, wide, not, bad); if (!s) break; if (this.brushes(s)) { bad.push(s); continue; } const L = this.g.cast.filter(o => o !== this.c && this.inWay(o, this.p.head, s.x, s.z)), no = L.find(o => !this.aside(o, s)); if (!no) return s; not.add(no); }
    return null; }
  // stood there, they'd be touching something: the back of a chair, a cupboard's corner (gone by the house's real shapes)
  brushes(s) { const S = globalThis.XM && globalThis.XM.solid; if (!S || !S.hits) return false; const y0 = floorY(this.g.room, s.x, s.z), H = this.id === 'teddy' ? [0.2] : [0.45, 0.9, 1.3]; for (const y of H) for (let i = 0; i < 8; i++) { _a.set(s.x, y0 + y, s.z); _b.set(s.x + Math.sin(i * 0.7854) * 0.18, y0 + y, s.z + Math.cos(i * 0.7854) * 0.18); if (S.hits(_a, _b, 0.18) || S.hits(_b, _a, 0.18)) return true; } return false; }
  make(type, at, loose = true) { const g = this.g; g.__nhNoGuard = loose; let it; try { it = g.items.spawn(type, at); } finally { g.__nhNoGuard = false; } it.temp = false; it.stick = false; it.onPlace = null; if (loose) it.resting = true; return it; }
  pulse(a, ms) { const h = this.holder(); if (h && h.pulse) h.pulse(a, ms); }
  hint(t) { if (this.vr) { if (this.g.vr && !(this.hintT > this.t)) { this.hintT = this.t + 3; this.g.vr.say(t, 2.2); } } else this.g.touch && this.g.touch.hint(t); }
  hold(kind, o = {}) { const H = this.M.H, c = this.c; this.pose = kind; this.poseO = o; if (H && c) { H.stop(c); H.start(c, kind, o); } }
  // ---- how a thing sits in your hand: held up in front of you, facing you (a phone, a game); or a card, up from your fingers
  up(h, p, far, low, side = 0, up = 0.085) { const o = this.it.obj; if (p.flatMode) { p.camera.getWorldPosition(_a); p.camera.getWorldQuaternion(_q); const s = p.camera.aspect < 0.8 ? side * 0.6 : side; o.position.copy(_b.set(s, -low, -far).applyQuaternion(_q)).add(_a); o.quaternion.copy(_q); return; }
    h.ctrl.getWorldQuaternion(_q); _b.set(0, 1, 0).applyQuaternion(_q); _c.set(0, 0, -1).applyQuaternion(_q); o.position.copy(h.pos).addScaledVector(_b, up).addScaledVector(_c, 0.03); o.up.copy(_b.y > 0.2 ? _b : Y); o.lookAt(this.eye(_a)); }
  card(h, p) { const o = this.it.obj; if (p.flatMode) { p.camera.getWorldQuaternion(_q); o.position.copy(h.pos).add(_b.set(-0.02, 0.055, 0).applyQuaternion(_q)); o.quaternion.copy(_q); } else this.up(h, p, 0, 0); }

  // ---- they turn up
  begin() {
    const T = this.T, g = this.g, c = this.c; this.kit.hide(); for (const o of g.cast) o._fvAside = 0;
    if (T.self) { if (T.start(this) === false) { this.drop(); return false; } this.go('do'); if (c) c.say(pick(this.lost ? this.lost.ask : this.says.ask), 5); g.sfx('notify', null, 0.6); return true; }
    if (!this.arrive()) return false;
    this.it = this.make(T.item, this.hand(c, new V3())); c.say(pick(this.says.ask), 5); this.go('offer'); if (T.come) T.come(this); return true;
  }
  go(ph) { this.phase = ph; this.pT = 0; this.farT = 0; this.on = 0; if (ph !== 'thank') this.doneT = null; }
  // right in front of you, facing you, that very moment. (No room there: not yet; it's tried again a moment later, and before long anywhere round you will do)
  arrive() {
    const g = this.g, c = this.c, H = this.M.H, s = this.clearSpot(this.vr ? 1.25 : 1.4, this.wide()); if (!s) return false;
    const from = c.headPos(new V3()); if (H) H.stop(c); if (g.life) g.life.release(c); if (c.rag.mode !== 'anim') c.rag.setMode('anim', 0); if (c.id === 'joan') this.M.nan.up = true;
    c.seated = false; c.glide = null; c.state = 'idle'; c.stateT = 0; c.path = c.chase = c.walkGoal = null; c.active = false; c.stoopK = 0;
    const yaw = Math.atan2(this.p.head.x - s.x, this.p.head.z - s.z); c.rag.placeAt(s.x, s.z, yaw); c.faceYaw = yaw; const to = new V3(s.x, floorY(g.room, s.x, s.z) + 0.5, s.z);
    this.M.puff(from); this.M.puff(to); g.sfx('ph_poof', to, 0.8); g.sfx('notify', null, 0.6); this.hold(c.id === 'joan' && this.T.self ? 'nh_plead' : 'fv_offer'); this.M.castNow(); return true;
  }
  // someone else in on it (a card for them): they stop, and turn to you
  claim(c) { if (this.claimed === c) return; this.unclaim(); this.claimed = c; const H = this.M.H, g = this.g; if (H) H.stop(c); if (!c.seated) { if (g.life) g.life.release(c); c.glide = null; c.state = 'idle'; c.stateT = 0; c.path = c.chase = c.walkGoal = null; } c.active = false; this.M.castNow(); }
  unclaim() { const c = this.claimed; if (!c) return; this.claimed = null; this.free(c); this.M.castNow(); }
  free(c) { const H = this.M.H; if (H && c.habit && /^(fv_|nh_)/.test(c.habit.kind)) H.stop(c); c.habitT = rnd(5, 10); if (c.id === 'joan') return; if (!c.seated) c.faceYaw = null; c.active = true; if (!c.seated) c.life = { k: 'none', until: 0 }; c.nextMove = rnd(2, 5); }
  // (sat with their back to you, a card for them: up they get, or their hand's held out to the other side of the table)
  faceMe(c, pose) { const h = this.p.head, r = c.rag.root, H = this.M.H, L = this.g.life; if (c.seated && c === this.claimed && c.life && c.life.k === 'sit' && L && this.dist(c) < 2.6 && Math.abs(wrap(Math.atan2(h.x - r.x, h.z - r.z) - c.rag.yaw)) > 1.2) { if (H) H.stop(c); L.release(c); c.state = 'idle'; c.stateT = 0; c.path = c.chase = c.walkGoal = null; }
    if (!c.seated) c.faceYaw = Math.atan2(h.x - r.x, h.z - r.z); c.habitT = 99; if (pose && H && !c.glide && (!c.habit || c.habit.kind !== pose) && !((c._fvT = (c._fvT || 0) - 0.016) > 0)) { c._fvT = 0.25; H.start(c, pose, c === this.c ? this.poseO : {}); } }
  // nobody else stands between you and them: whoever's in the way walks off to one side
  makeRoom(w) {
    const g = this.g, h = this.p.head, r = w.rag.root, dx = r.x - h.x, dz = r.z - h.z, L = dx * dx + dz * dz, nav = g.room.nav; if (L > 16 || !nav) return; const off = (x, z) => { const u = clamp(((x - h.x) * dx + (z - h.z) * dz) / (L || 1), 0, 1); return Math.hypot(x - h.x - dx * u, z - h.z - dz * u); };
    for (const o of g.cast) { if (this.talks(o) || o.id === 'joan' || o.seated || o.down || o.glide || o.rag.mode !== 'anim' || (o._fvAside || 0) > this.t) continue; const q = o.rag.root; if (off(q.x, q.z) > 0.55) continue;
      let b = null, bs = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; for (const d of [0.9, 1.4, 2]) { const x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d, k = nav.idx(x, z), e = off(x, z); if (k < 0 || !nav.free[k] || e < 0.95 || !nav.clear(_2a.set(q.x, q.z), _2b.set(x, z))) continue; const s = d - Math.min(e, 1.4); if (s < bs) { bs = s; b = { x, z }; } } }
      o._fvAside = this.t + 1.6; if (!b) continue; if (this.M.H) this.M.H.stop(o); if (g.life) g.life.release(o); o.state = 'idle'; o.life = { k: 'none', until: (g.life ? g.life.t : 0) + 6 }; o.goTo(b.x, b.z, 1.15); o.nextMove = 6; }
  }
  talks(c) { return c === this.c || c === this.claimed || c === this.giver; }
  busy(c) { return !!c && (c === this.c || c === this.claimed); }

  // ---- taking it from them
  take(h, it = this.it) {
    const p = this.p, g = this.g; if (!h || !it || it.dead || it.heldBy) return false;
    if (h === p.flatHolder) { if (h.held && h.held.stick) return false; if (h.held && h.held.type === this.M.want && it !== this.treat) { this.hint(`Give Nan her ${nm(this.M.want)} first!`); return true; } if (g.loose && g.loose.held) g.loose.drop(); if (g.carrier && g.carrier.who) g.carrier.drop(); p.flatGrab(it); return true; }
    if (h.held || h.heldPart || h.extra || h.remoteGrab) return false; it.heldBy = h; h.held = it; it.resting = false; it.vel.set(0, 0, 0); h.offPos.set(0, 0, 0); h.offQuat.identity(); h.pulse(0.5, 40); p.onGrab && p.onGrab(it, h); return true;
  }
  // (in the headset: a hand on it, or a trigger pulled pointing at it or at them)
  reach(it, c) {
    if (!this.vr || it.heldBy) return; this.hand(c, _d);
    for (const h of this.p.hands) { if (!h.tracked || h.held || h.heldPart || h.extra) continue; if (h.pos.distanceTo(_d) < 0.15 || h.pos.distanceTo(it.pos) < 0.13 || (it === this.it && this.T.by && this.T.by(this, h.pos) < 0.13)) { this.take(h, it); return; }
      if (!h.fvNew) continue; h.ctrl.getWorldPosition(_a); _b.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)); for (const q of [_d, c.pos, c.headPos(_e)]) { _c.subVectors(q, _a); const al = _c.dot(_b); if (al > 0 && al < 5 && Math.sqrt(Math.max(0, _c.lengthSq() - al * al)) < 0.24 + al * 0.05) { this.take(h, it); return; } } }
  }
  // (in the headset: something lying about: a hand on it, or pointed at, not fussy, and the trigger or grip pulled)
  pickUp(it) {
    if (!this.vr || !it || it.heldBy || it.dead) return; for (const h of this.p.hands) { if (!h.fvNew || !h.tracked || h.held || h.heldPart || h.extra || h.remoteGrab) continue; if (h.pos.distanceTo(it.pos) < 0.24) { this.take(h, it); return; }
      h.ctrl.getWorldPosition(_a); _b.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)); _c.subVectors(it.pos, _a); const al = _c.dot(_b); if (al > 0 && al < 4 && Math.sqrt(Math.max(0, _c.lengthSq() - al * al)) < 0.12 + al * 0.07 && (!this.p.canReach || this.p.canReach(it.pos))) { this.take(h, it); return; } }
  }
  inHand(it, c) { const G = this.hand(c, _d); it.heldBy = null; it.resting = true; it.vel.set(0, 0, 0); if (it === this.it && this.T.offer) this.T.offer(this, it, G); else { it.pos.set(G.x, G.y + 0.055 + (it.def.drink ? 0.03 : 0), G.z); it.obj.rotation.set(0, c.rag.yaw, 0); } it.prev.copy(it.pos); }
  // ---- buttons: a trigger or a grip in the headset; the big button, THROW or a tap on a screen
  presses() { let n = null; for (const h of this.p.hands) { const b = h.source && h.source.gamepad && h.source.gamepad.buttons, m = b && h.tracked ? (b[0] && b[0].pressed ? 1 : 0) | (b[1] && b[1].pressed ? 2 : 0) : 0; h.fvNew = !!(m & ~(h.fvM ?? 3)); h.fvM = m; if (h.fvNew) n = h; } return n; }
  act() {
    const T = this.T, f = this.p.flatHolder; if (this.phase === 'offer') return this.take(f); if (this.phase === 'thank') return this.treat ? this.take(f, this.treat) : false;
    if (this.phase !== 'do') return false; if (T.throwing && T.throwing(this)) { this.g.grabOrThrow(); return true; } T.press && T.press(this, null); return true;
  }
  onThrow() { if (this.phase === 'do' && (this.T.loose || !this.holder())) return false; if (this.phase !== 'do' && this.p.flatHolder && this.p.flatHolder.held) return false; return this.act() !== false; }
  tapRay(ray) {
    if (this.phase === 'offer' || this.phase === 'thank') { const it = this.phase === 'offer' ? this.it : this.treat, c = this.phase === 'offer' ? this.c : this.giver; if (!it || it.heldBy) return false; for (const [q, r] of [[this.hand(c, _d), 0.16], [c.pos, 0.26], [c.headPos(_e), 0.2]]) { _c.subVectors(q, ray.origin); if (_c.dot(ray.direction) > 0 && _c.length() < 4.5 && ray.distanceSqToPoint(q) < r * r) { this.take(this.p.flatHolder, it); return true; } } return false; }
    return this.phase === 'do' && this.T.tap ? !!this.T.tap(this, ray) : false;
  }
  tap(c) { if (this.phase === 'offer' && c === this.c) return this.take(this.p.flatHolder) || true; if (this.phase === 'thank' && c === this.giver && this.treat) return this.take(this.p.flatHolder, this.treat) || true; return this.phase === 'do' && this.T.give ? this.T.give(this, c) : false; }

  // ---- every frame
  // (wantedHeld: you've got Nan's food in your hand. nanNow: and it's her the signs are about)
  update(dt, wantedHeld, nanNow = wantedHeld) {
    this.t += dt; this.pT += dt; const T = this.T, c = this.c, p = this.p, k = this.kit; this.wantedHeld = nanNow; const pr = this.presses();
    if (c) { if (c.down || c.rag.mode !== 'anim') { this.never(''); return; } if (this.phase !== 'over') this.faceMe(c, this.pose); }
    if (T.away && this.phase === 'do' && p.flatMode) this.away = p.handAway = true;      // (the hand on the screen's down out of the way, under it)
    if (this.phase === 'offer') {
      if (this.it.heldBy) this.taken(); else { this.inHand(this.it, c); this.reach(this.it, c); if (this.it.heldBy) this.taken();
        // walked off? they come after you, twice at the most. On your way to Nan with her treat: they leave you to it
        else if (this.dist(c) > (this.vr ? 3.6 : 4.5)) { if (wantedHeld) { if ((this.farT += dt) > 3) { this.never(pick(NEVER)); return; } } else if ((this.farT += dt) > 0.8 && this.moves < 2) { if (this.arrive()) { if (T.come) T.come(this); this.farT = 0; this.moves++; } else this.farT = 0.5; } else if (this.farT > 3) { this.never(pick(NEVER)); return; } } else this.farT = 0;
        if (this.phase === 'offer' && this.pT > 22) { this.never(pick(NEVER)); return; } }
    } else if (this.phase === 'do') {
      if (T.item && !this.holder()) { if ((this.lostT += dt) > 0.3) { this.lostT = 0; this.kit.hide(); this.it.stick = false; this.it.onPlace = null; if (this.dist(c) > 3.5 && !this.arrive()) { this.never(''); return; } this.hold('fv_offer'); this.go('offer'); return; } }      // (it's got out of your hand somehow: they hold it out again)
      else { this.lostT = 0; if (pr && this.pT > 0.35 && T.press && !T.self) T.press(this, pr); else if (pr && T.self && T.trig) T.press(this, pr); if (this.phase === 'do') T.update(this, dt); if (this.phase === 'do' && T.draw) T.draw(this); }
      if (this.phase === 'do' && ((T.near && this.dist(c) > T.near) || this.pT > (T.max || 60) + (this.holder() ? 30 : 0))) { this.never(pick(NEVER)); return; }
    } else if (this.phase === 'thank') {
      const tr = this.treat, G = this.giver; if (T.after) T.after(this, dt); if (T.mouth && this.it) { const it = this.it; this.g.teddy.mouthPos(it.pos); it.resting = true; it.vel.set(0, 0, 0); it.prev.copy(it.pos); }
      if (!tr) { if (this.pT > 1.7) this.cleanup(); return; }
      if (G !== c) this.faceMe(G, 'fv_offer'); if (tr.dead || tr.heldBy || tr.type !== this.M.want) { this.treat = null; tr.nhIn = null; this.pT = Math.max(this.pT, 0.9); return; }
      this.inHand(tr, G); this.reach(tr, G); if (this.pT > 9 || this.dist(G) > 5) { if (this.dist(G) < 3 && p.flatMode && !p.flatHolder.held) this.take(p.flatHolder, tr); if (!tr.heldBy) { tr.nhIn = null; this.treat = null; this.g.items.remove(tr); this.M.putOut(this.M.want); } this.cleanup(); return; }
    }
    if ((this.roomT = (this.roomT || 0) - dt) <= 0) { this.roomT = 0.3; const w = this.phase === 'do' ? this.claimed || (T.roam || (T.self && !T.side) ? (this.t < 4 ? c : null) : c) : this.phase === 'offer' ? c : this.treat ? this.giver : null; if (w) { this.makeRoom(w); if (!w.glide && !w.seated) { w.lookAt = (w._fvLook || (w._fvLook = new V3())).copy(p.head); w.lookUntil = this.g.life.t + 1; w.lookPri = 3; } } }
    this.arrows(dt);
  }
  taken() { const T = this.T, it = this.it; this.go('do'); this.g.sfx('pickup', null, 0.6); it.stick = true; it.onPlace = T.place ? (h, p) => T.place(this, h, p) : null; for (const h of this.p.hands) h.fvM = 3; if (!T.keeps) { this.pose = null; if (this.M.H) this.M.H.stop(this.c); } T.start(this); if (this.phase === 'do') T.update(this, 0); }
  // ---- done: a thank you, and here's what Nan wants
  win() {
    if (this.phase !== 'do') return; const g = this.g, M = this.M, T = this.T, h = M.hunger; this.ok = true; this.giver = this.giver || this.c; g.sfx('ding', null, 0.8); g.sfx('coin', null, 0.5); if (T.end) T.end(this); this.kit.hide(); if (this.away) this.away = this.p.handAway = false;
    if (!T.mouth) this.drop(); this.go('thank'); if (this.c) this.hold(this.giver === this.c && !T.bonus ? 'fv_offer' : 'nh_cheer');
    if (T.bonus) { h.v = Math.max(0.02, h.v - T.bonus); const j = M.joan; if (this.id === 'joan') j.say(pick(this.says.ok), 5); else if (j) { this.giver = j; j.say(pick(["Ooh, look at him go! He's lovely.", 'Oh, bless him! That cheered me up.']), 5); } g.words.show('NAN\'S CHEERED UP!', (j || this.c).headPos(new V3()).add({ x: 0, y: 0.35, z: 0 }), '#ffd400', 0.16, 1.4); return; }
    if (this.giver === this.c) this.c.say(pick(this.says.ok), 5);
    for (const it of g.items.items) if (!it.dead && it.heldBy && it.type === M.want) return;      // (you've got one already)
    let tr = M.wantItem; if (!tr || tr.dead || tr.heldBy || tr.type !== M.want) tr = M.putOut(M.want); if (!tr) return; this.treat = M.gift = tr; const n = who(this.giver.id); tr.nhIn = { room: n.toUpperCase(), text: `is holding ${aName(M.want)} out for you`, door: null };
  }
  never(say) { if (this.phase === 'over' || this.ended) return; if (say && this.c) this.c.say(say, 5); this.cleanup(); }
  drop() { const it = this.it, p = this.p; if (!it) return; this.it = null; for (const o of this.kit.all) if (o.parent === it.obj) { this.kit.root.add(o); o.visible = false; } for (const h of p.hands) if (h.held === it) h.held = null; if (p.flatHolder && p.flatHolder.held === it) { p.flatHolder.held = null; p.lowerHand && p.lowerHand(); } it.stick = false; it.onPlace = null; it.heldBy = null; it.obj.up.set(0, 1, 0); if (!it.dead) this.g.items.remove(it); }
  cleanup() {
    if (this.ended) return; this.ended = true; this.g.offered = this.g.offeredBy = null; const M = this.M, ui = M.ui, T = this.T, tr = this.treat; if (!this.ok && T.end) T.end(this); this.phase = 'over'; if (this.away) this.away = this.p.handAway = false; if (ui) { ui.action(null); ui.banner(null); }
    this.drop(); this.kit.hide(); if (tr) { this.treat = null; tr.nhIn = null; if (!tr.dead && !tr.heldBy) { this.g.items.remove(tr); if (!M.ended) M.putOut(M.want); } }
    const cl = this.claimed; this.claimed = null; if (cl) this.free(cl); if (this.c) this.free(this.c); if (M.nan && M.nan.up) M.nan.back(); M.dzEnded(this); M.castNow();
  }

  // ---- what to look at: a gold arrow over it, and one at the edge of your view if they're not in it
  arrows(dt) {
    const k = this.kit, it = this.phase === 'offer' ? this.it : this.phase === 'thank' ? this.treat : this.phase === 'do' && this.T.mark && this.T.mark(this) ? this.it : null, on = !!it && !it.heldBy, e = this.eye(_e); this.g.offered = on ? it : null; this.g.offeredBy = on ? (this.phase === 'offer' ? this.c : this.phase === 'thank' ? this.giver : null) : null;      // (reach.js: pointing at it, or at whoever's holding it out, gets it)
   
    k.mark.visible = on; if (on) { if (it === this.it && this.T.offer && this.c) this.hand(this.c, _a); else _a.copy(it.pos); if (this.stage === 'show') _a.y += 0.15; const d = _a.distanceTo(e), s = clamp(0.55 + d * 0.22, 0.5, 1.4); k.mark.position.set(_a.x, _a.y + 0.16 * s + 0.05 + Math.abs(Math.sin(this.t * 4)) * 0.035, _a.z); k.mark.scale.setScalar(s * 0.75); k.mark.rotation.set(0, Math.atan2(e.x - _a.x, e.z - _a.z), -Math.PI / 2, 'YXZ'); }
    const w = this.phase === 'do' ? (this.T.free || this.T.roam || (this.T.self && !this.T.side) ? null : this.c) : this.phase === 'offer' ? this.c : this.phase === 'thank' && this.treat ? this.giver : null; let side = 0;
    if (w && !this.wantedHeld) { const r = w.rag.root, a = wrap(this.look() - Math.atan2(r.x - e.x, r.z - e.z)), cam = this.p.camera, half = this.vr ? 0.7 : Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) * 0.95; if (Math.abs(a) > half) side = a > 0 ? 1 : -1; }
    k.side.visible = !!side; if (side) { const b = Math.sin(this.t * 7) * 0.012; if (this.vr) { const y = this.look() - side * 0.36, d = 0.95; _a.set(e.x + Math.sin(y) * d, e.y - 0.1, e.z + Math.cos(y) * d); k.side.position.copy(_a); k.side.rotation.set(0, Math.atan2(e.x - _a.x, e.z - _a.z), 0, 'YXZ'); k.side.scale.set(side * (1 + b * 6), 1, 1); }
      else { const cam = this.p.camera, d = 0.5, hh = d * Math.tan(cam.fov * Math.PI / 360), hw = hh * cam.aspect; cam.getWorldQuaternion(_q); k.side.quaternion.copy(_q); k.side.position.copy(_a.set(side * (hw - 0.075 * Math.min(1, hw * 4) + b), 0.03, -d).applyQuaternion(_q)).add(e); const s = Math.min(0.75, hw * 3); k.side.scale.set(side * s, s, s); } }
  }
  // ---- what the signs say. target: where the lights go
  target() { const T = this.T; if (this.phase === 'do') return T.target ? T.target(this) : null; const c = this.phase === 'offer' ? this.c : this.phase === 'thank' && this.treat ? this.giver : null; if (!c) return null; const r = c.rag.root; return { x: r.x, y: c.headPos(_a).y, z: r.z, what: this.phase === 'offer' ? who(c.id) : `${EMOJI[this.M.want] || '🍫'} ${who(c.id)}`, near: 2, c }; }
  words() {
    const T = this.T, w = this.M.want; if (this.phase === 'offer') return { line: T.ask, how: this.vr ? 'Reach out for it, or point and pull the trigger' : 'Tap it, or the button', btn: `✋ ${T.ask.toUpperCase()}` };
    if (this.phase === 'thank') return this.treat ? { line: `${nm(w)[0].toUpperCase() + nm(w).slice(1)}, for Nan!`, how: 'Take it and give it to Nan', btn: `✋ TAKE THE ${nm(w).toUpperCase()}` } : { line: this.T.bonus ? "Nan's cheered up!" : 'Thank you!', how: '', btn: null };
    return { line: T.line(this), how: this.doneT != null ? '' : T.how(this), btn: this.doneT != null ? null : T.btnFor ? T.btnFor(this) : T.btnOn ? (T.btnOn(this) ? T.btn : null) : T.btn };
  }
  who() { return this.phase === 'thank' && this.treat && this.giver ? this.giver.id : this.id; }
}
