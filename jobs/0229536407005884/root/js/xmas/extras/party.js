// THE PARTY BUTTON: a little red one, tucked away on the wall in the corner by the Christmas tree, and it says PARTY BUTTON. Press it (tap it, click it, or push it with your finger) and the lights go
// down, a mirror ball comes down on its chain, there's a disco record of "Jingle Bells" (party_music.js: all synthesised) and everybody comes in and dances (disco.js, moves.js).
// Fifty seconds, one go through of the record. Press it again and it stops. In Nan's Hangry nobody's called away from anything: whoever's free has a dance where they are.
//   Both houses; not in Fling the Family (everybody's queueing up outside, and it'd be going on to an empty room).
//   Everything goes back as it was: the lamps' colours, how bright it is, the music box, who was doing what.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DECK, STEPS } from './disco.js';
import { Song, BEAT, BAR, LONG } from './party_music.js';
import { Press } from './press.js';
import { picture } from '../../pace.js';

// where, in each house: the button [its middle, and which way it faces]; the ball (under which bit of ceiling (top), and how low it hangs (y)); the part of the room they dance in; and
// the inside of the room as flat faces [nx, ny, nz, how far along that way] (each spot of light lands on whichever its beam gets to first)
const AT = {
  // (Nan's new house: on the end wall, on the bare strip between the tree and the curtain; the ball's under the big beam along the top of the roof)
  'Sandy Bay': { btn: [8.974, 1.93, -3.9, -Math.PI / 2], ball: { x: 6.55, y: 3.07, z: -1.1, top: 3.955 }, room: { x0: 4.14, x1: 8.98, z0: -4.92, z1: 2.72 },
    planes: [[0, -1, 0, -0.67], [1, 0, 0, 8.97], [-1, 0, 0, -4.145], [0, 0, 1, 2.715], [0, 0, -1, 4.915], [0, 3.865, 1.2, 3.865 * 4.14 - 1.2 * 1.1], [0, 3.865, -1.2, 3.865 * 4.14 + 1.2 * 1.1]] },
  // (Tewkes Road: on the wall just to the right of the tree, under the end of the string of cards; the ball's over the coffee table, clear of the paper chains)
  'Tewkes Road': { btn: [-5.218, 1.28, -1.6, Math.PI / 2], ball: { x: -3.19, y: 2.05, z: -3.05, top: 2.396 }, room: { x0: -5.3, x1: -0.51, z0: -6.93, z1: -0.58 },
    planes: [[0, -1, 0, -0.02], [1, 0, 0, -0.515], [-1, 0, 0, 5.295], [0, 0, 1, -0.585], [0, 0, -1, 6.925], [0, 1, 0, 2.395]] },
};
const BIG = 0.62;      // (how much of its drawn size it is: 12 cm across, about a doorbell's. It's meant to be come across)
const SPOTS = 96, TAU = Math.PI * 2, DISCO = [0xff2f9e, 0x2fa8ff, 0xffb52a, 0x9b4dff, 0x2fe07a, 0xff4a3a].map(c => new THREE.Color(c)), WHITE = new THREE.Color(1, 1, 1), clamp = THREE.MathUtils.clamp, ease = (x) => x * x * (3 - 2 * x), rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _c = new THREE.Color(), _v2 = new THREE.Vector2();
const SAY = { joan: ['Oh, I love this one!', 'Come on, darlings, everybody up!'], sophie: ['TUNE!', 'Oh my God, yes!'], jimmy: ["Right, who's put this on? Legend."], charli: ['This is my song!'], lisa: ['Ooh, turn it up!'], karen: ['Mind the carpet, everyone!'], paul: ['Watch and learn.'], tommy: ['Here we go!'], michael: ["Now that's what I call a party."] };

export default class Party {
  constructor(E) { this.E = E; this.g = E.g; this.at = E.g.modeId === 'fling' ? null : AT[E.g.room.name]; this.going = false; this.k = 0; this.t = 0; this.b = 0; this.a = 0; this.in = 1; this.nt = 0; this.bt = 0; this.step = 0; this.beat = -1; this.ending = 1; this.who = []; this.lamps = []; this.dim = []; }

  async load() {
    if (!this.at) return; const g = this.g, A = this.at; this.song = new Song(this.E.o.carols);
    for (const _ of this.button()) { await picture(); if (this.gone) return; } await this.E.ready(this.btn); if (this.gone) return; for (const _ of this.makingBall()) { await picture(); if (this.gone) return; } await new Promise(r => setTimeout(r, 30)); if (this.gone) return; this.makeSpots(); await picture(); if (this.gone) return;
    for (const o of [this.rig, this.spots]) { o.visible = true; const p = this.E.ready(o); o.visible = false; await p; if (this.gone) return; }
    const Z = A.room, lights = (g.room.kitLights && g.room.kitLights.lights) || []; this.lounge = lights.filter(L => { const p = L.l.position; return !L.flicker && !L.only && p.x > Z.x0 - 0.3 && p.x < Z.x1 + 0.3 && p.z > Z.z0 - 0.3 && p.z < Z.z1 + 0.3; }); this.amb = g.scene.children.find(o => o.isAmbientLight);
    this.press = new Press(g.room, { at: new THREE.Vector3(A.btn[0], A.btn[1], A.btn[2]).addScaledVector(this.out, 0.012 * BIG), out: this.out, r: 0.078 * BIG, deep: 0.036 * BIG, reach: 4, tap: 0.12, player: g.player, live: () => !this.E.calm, on: () => this.hit() });
  }

  // ---------------------------------------------------------------- the button
  // (a piece to a picture: all of it at once was one late picture just after you'd come in)
  *button() {
    const A = this.at, B = this.btn = new THREE.Group(); B.position.set(A.btn[0], A.btn[1], A.btn[2]); B.rotation.y = A.btn[3]; B.scale.setScalar(BIG); this.out = new THREE.Vector3(Math.sin(A.btn[3]), 0, Math.cos(A.btn[3]));
    const tint = (geo, c) => { const n = geo.attributes.position.count, a = new Float32Array(n * 3), q = new THREE.Color(c); for (let i = 0; i < n; i++) q.toArray(a, i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); geo.deleteAttribute('uv'); return geo.index ? geo.toNonIndexed() : geo; };
    // the plate: brushed gold with round corners and a bevel, a black well in the middle of it, a chrome ring, and a screw in each corner
    const S = 0.098, R = 0.022, s = new THREE.Shape(); s.moveTo(-S + R, -S); s.lineTo(S - R, -S); s.absarc(S - R, -S + R, R, -Math.PI / 2, 0); s.lineTo(S, S - R); s.absarc(S - R, S - R, R, 0, Math.PI / 2); s.lineTo(-S + R, S); s.absarc(-S + R, S - R, R, Math.PI / 2, Math.PI); s.lineTo(-S, -S + R); s.absarc(-S + R, -S + R, R, Math.PI, Math.PI * 1.5);
    const plate = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 8 }); plate.translate(0, 0, 0.004); yield;
    const parts = [tint(plate, 0xd8a63e)], round = (P, n) => { const q = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), n); q.rotateX(Math.PI / 2); return q; };
    parts.push(tint(round([[0.0865, 0.0155], [0.084, 0.024], [0.079, 0.0275], [0.0745, 0.024], [0.0715, 0.014]], 48), 0xf2f2f6), tint(round([[0.072, 0.0165], [0.0001, 0.0165]], 32), 0x1a0508)); yield;
    for (const x of [-1, 1]) for (const y of [-1, 1]) { const q = round([[0.0062, 0], [0.004, 0.003], [0.0001, 0.0035]], 14); q.translate(x * 0.083, y * 0.083, 0.0158); parts.push(tint(q, 0xf4e2b0)); const c = new THREE.BoxGeometry(0.009, 0.0014, 0.0008); c.rotateZ(x * y * 0.7); c.translate(x * 0.083, y * 0.083, 0.0195); parts.push(tint(c, 0x6a4a14)); }
    B.add(new THREE.Mesh(mergeGeometries(parts), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x8a7a5a }))); yield;
    // the dome: red plastic with a lamp behind it, and what it is written on it
    const P = [[0.0705, -0.012], [0.0705, 0.006], [0.0685, 0.0115]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; P.push([0.0675 * Math.cos(a) + 0.0001, 0.0125 + 0.0125 * Math.sin(a)]); } const dome = round(P, 48); { const p = dome.attributes.position, u = dome.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) / 0.142, 0.5 + p.getY(i) / 0.142); } yield;
    const c = document.createElement('canvas'); c.width = c.height = 512; { const g = c.getContext('2d'); g.scale(2, 2); this.face(g); } const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; yield;
    this.domeM = new THREE.MeshPhongMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, shininess: 120, specular: 0x9a8080 }); this.dome = new THREE.Mesh(dome, this.domeM); this.dome.position.z = 0.018; B.add(this.dome);
    // little bulbs all the way round it, chasing each other when you're near
    const n = 16, I = this.bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0046, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), n), m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = i / n * TAU + TAU / 32, e = 0.0915; m.makeTranslation(Math.cos(a) * e, Math.sin(a) * e, 0.0165); I.setMatrixAt(i, m); I.setColorAt(i, _c.setHex(0x6a4a20)); } I.computeBoundingSphere(); B.add(I);
    B.traverse(o => { o.userData.live = true; }); this.g.scene.add(B); }
  face(g) {
    const r = g.createRadialGradient(108, 92, 10, 128, 128, 132); r.addColorStop(0, '#ff7a6a'); r.addColorStop(0.35, '#f0202c'); r.addColorStop(1, '#8e0614'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,220,190,0.55)'; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 109, 0, 7); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const F = '"Arial Rounded MT Bold", "Arial Black", Arial, sans-serif', word = (t, y, px, most) => { g.font = `900 ${px}px ${F}`; const w = g.measureText(t).width; if (w > most) { px *= most / w; g.font = `900 ${px}px ${F}`; } g.strokeStyle = 'rgba(90,0,10,0.75)'; g.lineWidth = px * 0.17; g.strokeText(t, 128, y); g.fillStyle = '#fff6e0'; g.fillText(t, 128, y); }; word('PARTY', 110, 66, 196); word('BUTTON', 163, 42, 156);
    g.fillStyle = '#ffe9a8'; for (const [x, y, s] of [[128, 58, 11], [98, 66, 7], [158, 66, 7], [128, 201, 8]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } }

  // ---------------------------------------------------------------- the mirror ball: hundreds of little flat mirrors, each a hair out of true, all with the same few lamps to look at
  // (a few hundredths of a second in one go, so it's in pieces: load())
  * makingBall() {
    const A = this.at.ball, G = this.rig = new THREE.Group(), R = this.R = 0.19, pos = [], nor = [], U = new THREE.Vector3(), V = new THREE.Vector3(), N = new THREE.Vector3(), J = new THREE.Vector3(); G.position.set(A.x, A.y, A.z); let seed = 5; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
    const rows = 17, tile = Math.PI * R / rows; for (let j = 0; j < rows; j++) { if (j % 4 === 3) yield; const th = (j + 0.5) / rows * Math.PI, y = Math.cos(th), q = Math.sin(th), n = Math.max(4, Math.round(TAU * q * R / tile)); for (let i = 0; i < n; i++) { const a = (i + (j % 2) * 0.5) / n * TAU; N.set(q * Math.cos(a), y, q * Math.sin(a)); U.set(Math.sin(a), 0, -Math.cos(a)); V.crossVectors(N, U); const hu = Math.min(tile, TAU * q * R / n) * 0.455, hv = tile * 0.455; J.set(N.x + r() * 0.13, N.y + r() * 0.13, N.z + r() * 0.13).normalize();
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(N.x * R + U.x * hu * su + V.x * hv * sv, N.y * R + U.y * hu * su + V.y * hv * sv, N.z * R + U.z * hu * su + V.z * hv * sv); nor.push(J.x, J.y, J.z); } } }      // (U × V = N: they all face outwards)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    // what they've got to look at: a silvery room with a few coloured lamps and a lot of little bright ones in it
    yield; const sides = [], L = ['#ff4fae', '#4fb4ff', '#ffc24a', '#b070ff', '#ffffff', '#ff6a5a'], u = () => (r() + 0.5) * 64; for (let f = 0; f < 6; f++) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const bg = x.createLinearGradient(u(), 0, u(), 64); bg.addColorStop(0, '#c3c8dc'); bg.addColorStop(0.45, '#7c7f9a'); bg.addColorStop(1, '#4a4763'); x.fillStyle = bg; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 6; i++) { const px = u(), py = u(), q = 8 + u() * 0.2, gr = x.createRadialGradient(px, py, 0, px, py, q); gr.addColorStop(0, L[(i + f) % 6]); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); } x.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(u(), u(), 1.3 + u() * 0.035, 0, 7); x.fill(); } sides.push(c); }
    yield; const cube = this.cube = new THREE.CubeTexture(sides); cube.colorSpace = THREE.SRGBColorSpace; cube.needsUpdate = true;
    const B = this.ball = new THREE.Group(); B.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, envMap: cube, reflectivity: 1 })), new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 24, 16), new THREE.MeshPhongMaterial({ color: 0x17151c, shininess: 20 }))); G.add(B);
    // its cap, the chain it's on, and the plate in the ceiling it comes out of
    yield; const metal = new THREE.MeshPhongMaterial({ color: 0xc9ccd4, shininess: 90, specular: 0x888888 }), cap = new THREE.CylinderGeometry(0.03, 0.042, 0.03, 18); cap.translate(0, R + 0.008, 0); const eye = new THREE.TorusGeometry(0.012, 0.0028, 6, 14); eye.translate(0, R + 0.034, 0); B.add(new THREE.Mesh(mergeGeometries([cap, eye]), metal));
    const D = this.long = A.top - A.y - R - 0.04, link = new THREE.TorusGeometry(0.0085, 0.0021, 5, 10); link.scale(0.72, 1, 1); const links = []; for (let i = 0; i < Math.ceil((D + 0.02) / 0.0135); i++) { const q = link.clone(); if (i % 2) q.rotateY(Math.PI / 2); q.translate(0, i * 0.0135, 0); links.push(q); } this.chain = new THREE.Mesh(mergeGeometries(links), metal); G.add(this.chain);
    yield; const rose = new THREE.LatheGeometry([[0.001, -0.012], [R + 0.03, -0.012], [R + 0.055, -0.006], [R + 0.06, 0.002]].map(p => new THREE.Vector2(p[0], p[1])), 40); this.rose = new THREE.Mesh(rose, new THREE.MeshPhongMaterial({ color: 0x1c1a22, shininess: 60, specular: 0x555555, side: THREE.DoubleSide })); this.rose.position.y = A.top - A.y; if (A.tilt) this.rose.rotation.set(...A.tilt); G.add(this.rose);
    // glints: a few little stars that come and go on it
    yield; const gl = document.createElement('canvas'); gl.width = gl.height = 64; { const x = gl.getContext('2d'), spot = (q0, a, w, h) => { const q = x.createRadialGradient(32, 32, 0, 32, 32, q0); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.beginPath(); x.ellipse(32, 32, w, h, 0, 0, 7); x.fill(); }; spot(12, 1, 12, 12); spot(30, 0.95, 30, 1.6); spot(30, 0.95, 1.6, 30); } const gt = this.gt = new THREE.CanvasTexture(gl); gt.colorSpace = THREE.SRGBColorSpace;
    const gp = new THREE.BufferGeometry(); this.gl = [0, 1, 2, 3, 4].map(i => ({ t: i * 0.13, d: 0.4 })); gp.setAttribute('position', new THREE.BufferAttribute(new Float32Array(15), 3)); gp.setAttribute('color', new THREE.BufferAttribute(new Float32Array(15), 3)); gp.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0.4); this.glints = new THREE.Points(gp, new THREE.PointsMaterial({ size: 0.13, map: gt, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); G.add(this.glints);
    G.traverse(o => { o.userData.live = true; }); G.visible = false; this.g.scene.add(G); }

  // ---------------------------------------------------------------- the spots of light it throws round the room: soft discs laid on the walls, the ceiling and the floor
  makeSpots() {
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.55, 'rgba(255,255,255,0.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); const t = this.st = new THREE.CanvasTexture(c);
    const I = this.spots = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }), SPOTS); I.frustumCulled = false; I.userData.live = true; I.renderOrder = 2; I.visible = false;
    this.rays = new Float32Array(SPOTS * 3); for (let i = 0; i < SPOTS; i++) { const y = 0.86 - 1.78 * (i + 0.5) / SPOTS, r = Math.sqrt(1 - y * y), a = i * 2.39996; this.rays[i * 3] = r * Math.cos(a); this.rays[i * 3 + 1] = y; this.rays[i * 3 + 2] = r * Math.sin(a); I.setColorAt(i, _c.copy(DISCO[i % 6]).lerp(WHITE, i % 3 === 0 ? 0.75 : 0.25)); }
    this.planes = this.at.planes.map(([a, b, d, e]) => { const l = Math.hypot(a, b, d); return { x: a / l, y: b / l, z: d / l, e: e / l }; }); this.g.scene.add(I); }
  shine(a, y) {      // (a: how far round it's turned; y: how high the ball is)
    const I = this.spots.instanceMatrix.array, B = this.at.ball, ca = Math.cos(a), sa = Math.sin(a), Q = this.rays;
    for (let i = 0; i < SPOTS; i++) { const rx = Q[i * 3], dy = Q[i * 3 + 1], rz = Q[i * 3 + 2], dx = rx * ca + rz * sa, dz = rz * ca - rx * sa, j = i * 16; let t = 1e9, n = null;
      for (const p of this.planes) { const k = p.x * dx + p.y * dy + p.z * dz; if (k < 1e-4) continue; const q = (p.e - (p.x * B.x + p.y * y + p.z * B.z)) / k; if (q > 0 && q < t) { t = q; n = p; } }
      if (!n || t > 7.5) { I[j] = I[j + 1] = I[j + 2] = I[j + 4] = I[j + 5] = I[j + 6] = 0; continue; } const c = n.x * dx + n.y * dy + n.z * dz, k = Math.max(0.34, c), s = (0.055 + 0.026 * t) * clamp((7.5 - t) / 2, 0, 1); t -= 0.02 / k;
      // (a slanting beam makes a long spot: drawn out the way it's going)
      let ax = dx - n.x * c, ay = dy - n.y * c, az = dz - n.z * c; const al = Math.hypot(ax, ay, az); if (al > 0.02) { ax /= al; ay /= al; az /= al; } else { const up = Math.abs(n.y) > 0.6; ax = up ? 1 : 0; ay = up ? 0 : 1; az = 0; } const bx = n.y * az - n.z * ay, by = n.z * ax - n.x * az, bz = n.x * ay - n.y * ax, L = s / k;
      I[j] = ax * L; I[j + 1] = ay * L; I[j + 2] = az * L; I[j + 4] = -bx * s; I[j + 5] = -by * s; I[j + 6] = -bz * s; I[j + 8] = -n.x; I[j + 9] = -n.y; I[j + 10] = -n.z; I[j + 12] = B.x + dx * t; I[j + 13] = y + dy * t; I[j + 14] = B.z + dz * t; I[j + 15] = 1; }
    this.spots.instanceMatrix.needsUpdate = true; }

  // ---------------------------------------------------------------- on, and off again
  hit() {
    const E = this.E; this.g.sfx('click', this.btn.position, 1);
    if (this.going) { E.stop(this); E.tell('🪩', 'Party over!', 'Press it again for another go.', 2.6); return; } if (E.calm) return;
    this.song.ready(); this.going = true; this.t = 0; this.k = 0; this.b = 0; this.beat = -1; this.wait = 2.5; this.playing = false; this.ending = 1;
    // (how it all was)
    this.dim = [this.g.room.hemi, this.amb].filter(Boolean).map(l => ({ l, was: l.intensity, k: l.isAmbientLight ? 0.45 : 0.62 })); this.lamps = this.lounge.map((L, i) => ({ l: L.l, c: L.l.color.clone(), was: L.l.intensity, i }));
    this.rig.visible = this.spots.visible = true; this.pose(0); this.call();
    E.run(this, LONG + 3, { icon: '🪩', title: 'Party time!', line: 'Everybody dance! Press the button again to stop.', secs: 4.5, fade: 2.5 }); }

  // who's coming, and where they'll stand: spread out round the ball, clear of the furniture and of you
  free(c) { const m = this.g.mode, dz = m && m.dz; return !!(c.rag && c.rag.mesh) && !c.down && c.rag.mode === 'anim' && !(this.g.carrier && this.g.carrier.who === c) && !(dz && dz.busy && dz.busy(c)) && !c.birdPair && !c.emote && !(c.life && c.life.k === 'fight') && !c.wrapped; }      // (nor anybody in a food fight or wrapping paper: they come back to it after)
  call() {
    const g = this.g, roam = g.modeId === 'roam', L = g.cast.filter(c => this.free(c)), A = this.at, S = [], h = g.player.head, away = (c) => Math.hypot(c.rag.root.x - A.ball.x, c.rag.root.z - A.ball.z); this.who = []; if (!g.life) return;
    if (roam) { const nav = g.room.nav, Z = A.room, X = nav.nx, ok = (k) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!nav.free[k + b * X + a]) return false; return true; }, C = []; for (let k = 0; k < nav.free.length; k++) { if (!nav.free[k]) continue; nav.center(k, _v2); if (_v2.x < Z.x0 + 0.4 || _v2.x > Z.x1 - 0.4 || _v2.y < Z.z0 + 0.4 || _v2.y > Z.z1 - 0.4 || !ok(k)) continue; C.push([_v2.x, _v2.y]); }
      const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), me = [h.x, h.z], B = [A.ball.x, A.ball.z]; for (let n = 0; n < L.length; n++) { let b = null, bd = -9; for (const p of C) { const m = far(p, me); if (m < 1) continue; let d = m - 0.3; for (const s of S) d = Math.min(d, far(p, s)); if (d < 0.72) continue; d = Math.min(d, 1.3) - Math.max(0, far(p, B) - 1.6) * 0.16; if (d > bd) { bd = d; b = p; } } if (!b) break; S.push(b); } }
    // (the nearest place to each, more or less; and if there's no room left, they've a dance where they are)
    L.sort((a, b) => away(a) - away(b)); for (const c of L) { const i = this.who.length, p = c.rag.root, r = { c, st: 'wait', t: 0.3 + i * 0.28, n: i, steps: STEPS[c.id] || STEPS.lisa, tries: 0, x: null, z: null, said: i % 2 === 1, habitT: c.habitT };
      if (S.length) { let b = 0, bd = 1e9; S.forEach((s, k) => { const d = Math.hypot(s[0] - p.x, s[1] - p.z); if (d < bd) { bd = d; b = k; } }); const s = S.splice(b, 1)[0]; r.x = s[0]; r.z = s[1]; } else if (Math.hypot(h.x - p.x, h.z - p.z) > 16) continue; this.who.push(r); } }
  // theirs again, to do as they like with. (gone: something else has got hold of them: just leave go)
  letGo(r, gone) {
    const c = r.c, H = this.g.life && this.g.life.habits; if (c.habit && c.habit.party) { if (H) H.stop(c); else c.habit = null; } if (r.st === 'wait' || r.st === 'gone') return;
    if (c.life && c.life.k === 'party') { c.life = { k: 'none', until: 0 }; if (!gone) { if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.curSp = 0; } c.faceYaw = null; } c.nextMove = rnd(0.5, 4); c.habitT = rnd(4, 12); } else c.habitT = r.habitT; }
  dancers(dt, bar) {
    const g = this.g, H = g.life.habits, B = this.at.ball;
    for (const r of this.who) { const c = r.c;
      if (r.st === 'gone') { if ((r.t -= dt) > 0) continue; r.t = 1; if (this.free(c) && c.state === 'idle' && !c.glide && this.ending === 1) { r.st = 'wait'; r.t = 0; } continue; }      // (been knocked over, or carried off, or asked for something: back in when they can)
      if (!this.free(c)) { this.letGo(r, true); r.st = 'gone'; r.t = 2; continue; }
      if (r.st === 'wait') { if ((r.t -= dt) > 0 || c.glide) continue; if (r.x != null) { H.stop(c); g.life.release(c); c.life = { k: 'party', until: 1e12 }; r.st = 'up'; r.t = 0; } else r.st = 'dance'; }
      const mine = !!c.life && c.life.k === 'party'; if (mine) c.nextMove = 1e6; else if (r.x != null) { r.st = 'gone'; r.t = 3; continue; } c.habitT = 1e6;
      if (r.st === 'up') { if (c.glide || (r.t += dt) < 0.1) continue; if (c.seated) { r.st = 'dance'; continue; } c.state = 'idle'; c.faceYaw = null; c.goTo(r.x, r.z, c.id === 'joan' || c.id === 'michael' ? 1.15 : 1.55 + (r.n % 3) * 0.12); r.st = 'go'; r.t = 0; continue; }
      if (r.st === 'go') { r.t += dt; if (c.state === 'walk' && r.t < 25) continue; const d = Math.hypot(c.rag.root.x - r.x, c.rag.root.z - r.z); if (d > 0.9 && r.tries++ < 2) { r.st = 'up'; r.t = 0; continue; } if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.curSp = 0; } r.st = 'dance'; if (!r.said && SAY[c.id]) { r.said = true; c.say(pick(SAY[c.id]), 2); } }
      // there: facing in, more or less, and away on the next bar
      if (mine && !c.seated && c.faceYaw == null) { const x = B.x - c.rag.root.x, z = B.z - c.rag.root.z; c.faceYaw = Math.hypot(x, z) < 0.5 ? c.rag.yaw : Math.atan2(x, z) + (r.n % 2 ? 0.25 : -0.25); }
      if (this.ending < 1 || c.habit || !bar || c.state !== 'idle' || c.glide) continue; const [k, dur] = c.seated ? (c.id === 'joan' ? ['conduct', 4.8] : ['dSway', 8]) : r.steps[(r.k = (r.k ?? r.n) + 1) % r.steps.length]; if (H.start(c, k, { dur, said: true }) && c.habit) c.habit.party = true; } }

  // how far down the ball is: k from 0 (nothing) to 1 (in full swing)
  pose(k) { const A = this.at.ball, d = ease(clamp((k - 0.12) / 0.88, 0, 1)), y = (this.long + 0.42) * (1 - d); this.ball.position.y = y; this.chain.position.y = this.R + 0.05 + y; this.chain.visible = this.ball.visible = d > 0.01; this.rose.scale.setScalar(Math.max(0.001, ease(clamp(k / 0.14, 0, 1)))); this.ballY = A.y + y; }

  update(dt) {
    if (!this.press) return; const g = this.g, h = g.player.head, P = this.btn.position, xr = this.E.o.renderer.xr.isPresenting, d = Math.hypot(h.x - P.x, h.z - P.z);
    if (d < 5 || this.press.in > 0) { this.press.update(dt, g.player.hands, xr); this.dome.position.z = 0.018 - 0.013 * this.press.in; }
    if (d < 7 && !this.song.asked) this.song.ready();      // (the record, got ready on a helper thread the first time you're anywhere near)
    // its lamp and its bulbs: dozing till you're near, and on the beat when it's going
    if (d < 9) {
      if ((this.nt -= dt) <= 0) { this.nt = this.going ? 0.125 : 0.16; const n = this.step = (this.step + 1) % 48, near = this.going || d < 1.6; if (near || !this.asleep) { for (let i = 0; i < 16; i++) this.bulbs.setColorAt(i, this.going ? _c.copy(DISCO[((i >> 1) + n) % 6]).multiplyScalar((i + n) % 2 ? 1.2 : 0.35) : _c.setHex(near && !((i + n) % 4) ? 0xffe9a8 : 0x7a5420)); this.bulbs.instanceColor.needsUpdate = true; this.asleep = !near; } }
      this.bt = (this.bt + dt) % (TAU * 20); this.domeM.emissiveIntensity = this.press.in > 0.3 ? 1.1 : this.going ? 0.35 + 0.65 * (1 - this.b % 1) : d < 1.6 ? 0.34 + 0.14 * Math.sin(this.bt * 3) : 0.12; }
    if (!this.going) return; if (this.E.calm) { this.E.stop(this); return; }
    // the record: from the moment it's ready (and if there's no sound at all, they'll dance to nothing, bless them)
    if (!this.playing) { if (this.song.made || (this.wait -= dt) <= 0) { this.playing = true; this.song.start(); } } else this.t += dt; const at = this.song.at; if (at != null && Math.abs(at - this.t) > 0.06) this.t = at;
    const t = this.t, b = this.b = Math.max(0, (t - BAR) / BEAT), was = this.beat; DECK.b = (t - BAR) / BEAT; this.beat = Math.floor(t / BEAT); const bar = this.playing && this.beat !== was && this.beat % 2 === 0;
    if (t > LONG - 0.2 || this.ending < 1) { this.ending = Math.max(0, this.ending - dt / 2.4); if (!this.ending) { this.E.stop(this); return; } }
    const k = this.k = this.ending < 1 ? Math.min(this.k, this.ending) : Math.min(1, this.k + dt / 1.7), A = this.at.ball, my = Math.hypot(h.x - A.x, h.z - A.z), inside = !g.room.indoors || g.room.indoors(h.x, h.z), lit = ease(clamp(k * 1.6, 0, 1)), thump = Math.exp(-(b % 1) * 3.2); this.pose(k);
    this.song.near(clamp(1.15 - my / (inside ? 13 : 9), inside ? 0.12 : 0.04, 1), document.body.classList.contains('paused'));
    // the lights. (only how bright they are and what colour: nothing's built again)
    this.in = clamp(this.in + (my < 8.5 ? dt : -dt) * 1.5, 0, 1); for (const q of this.dim) q.l.intensity = q.was * (1 - q.k * lit * this.in); for (const q of this.lamps) { const n = Math.floor(b / 2) + q.i * 2, u = ease(clamp((b / 2 % 1) * 4, 0, 1)); _c.copy(DISCO[(n + 5) % 6]).lerp(DISCO[n % 6], u); q.l.color.copy(q.c).lerp(_c, lit); q.l.intensity = q.was * (1 + lit * (0.15 + 0.75 * thump)); }
    // the ball and what it throws about (slower in the headset: nothing sweeps past you)
    this.a = (this.a + dt * (xr ? 0.09 : 0.2)) % TAU; this.ball.rotation.y = this.a; if (my < 14) { this.spots.visible = true; this.shine(this.a, this.ballY); this.spots.material.opacity = 0.5 * ease(clamp((k - 0.55) / 0.45, 0, 1)) * (0.8 + 0.2 * thump); this.twinkle(dt, k); } else this.spots.visible = false;
    if (g.life) this.dancers(dt, bar); }
  twinkle(dt, k) {
    this.glints.visible = k > 0.5; if (!this.glints.visible) return; const P = this.glints.geometry.attributes.position, C = this.glints.geometry.attributes.color, h = this.g.player.head, B = this.at.ball; _v.set(h.x - B.x, h.y - this.ballY, h.z - B.z).normalize();
    for (let i = 0; i < 5; i++) { const s = this.gl[i]; if ((s.t += dt) > s.d) { s.t = 0; s.d = rnd(0.25, 0.6); _w.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).addScaledVector(_v, 1.1).normalize().multiplyScalar(this.R * 1.03); P.setXYZ(i, _w.x, _w.y + this.ball.position.y, _w.z); P.needsUpdate = true; } const q = Math.sin(Math.PI * s.t / s.d) * 0.9; C.setXYZ(i, q, q, q * 0.95); } C.needsUpdate = true; }

  off() {
    if (!this.going) return; this.going = false; this.song.stop(this.ending < 1 ? 0.2 : 0.6); for (const q of this.dim) q.l.intensity = q.was; for (const q of this.lamps) { q.l.color.copy(q.c); q.l.intensity = q.was; } this.dim = []; this.lamps = [];
    for (const r of this.who) this.letGo(r, !this.free(r.c)); this.who = []; this.rig.visible = this.spots.visible = false; this.spots.material.opacity = 0; this.k = this.b = this.nt = 0; }
  dispose() { this.gone = true; if (this.press) this.press.dispose(); if (this.song) this.song.dispose(); for (const o of [this.btn, this.rig, this.spots]) if (o) { o.removeFromParent(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); } for (const t of [this.tex, this.cube, this.gt, this.st]) if (t) t.dispose(); }
}
