// LITTLE DETAILS: A HUNDRED MORE, part two: things that move, glow, tick and can be tapped (M41 to M70)
//  M41 a candle flickering (tap to blow it out: a thread of smoke; it's lit again later, a match struck)
//  M42 a table lamp you can switch on and off   M43 Christmas cards stood on the side (tap one: it opens)   M44 a snow globe (tap: the snow swirls, then settles)
//  M45 the kettle boiling now and then (the rumble, the click, the steam: tap its switch too)   M46 a toaster (tap: down it goes, the slots glow, POP)
//  M47 the kitchen tap running (tap it)   M48 baubles that swing and tinkle when someone brushes past the tree   M49 doors creaking as they swing
//  M50 what's left of a cracker after it's pulled (the two ends, the hat, the joke)   M51 a musical card (tap: it plays)   M52 a dancing Santa (tap: he dances)
//  M53 a board game with dice (tap: roll)   M54 dust motes drifting in the sunbeam   M55 the sun's warm patch on the floor, moving round with the day (Archie's spot)
//  M56 the TV's light flickering on the room   M57 the tree's lights glowing on the wall behind it   M58 the kitchen timer (TURKEY RESTING) going off
//  M59 the boiler firing up   M60 the radiators ticking as they warm (and the air shimmering over them)   M61 the dishwasher / washing machine on
//  M62 the doorbell: a neighbour with a card   M63 the Christmas pudding (tap: the brandy lit, a blue flame)   M64 muddy footprints in from the garden
//  M65 party popper streamers on the table   M66 a jigsaw half done on a tray   M67 a game of rummy half played   M68 a Santa hat on the lamp
//  M69 Christmas socks and a jumper drying on the airer   M70 the biscuit tin (that's Nan's sewing kit, obviously)
import * as THREE from 'three';
import * as things from '../things.js';
import { TOASTER_LEVER, TOASTER_DOWN, LAMP_SHADE } from '../levels/stand.js';
import { later } from '../pace.js';      // (a timer that's forgotten if you leave this house first)
import { TAU, rng, clamp, smooth, ownTex } from './details_core.js';
import { looseBy, worldPos, coffeeTable, wallsAround, inZone, anchorsOf } from './details_find.js';
import { floorY, put, obj, toast, who, print, textCard, pick, blobGlow, paperUV } from './details_25.js';
import { anchors, spot } from './details_more1.js';
import { cardArt, cardInside } from './details_25b.js';
import { steamer } from './details_fx.js';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ map: blobGlow(), color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const flameTex = (() => { let t = null; return () => t || (t = ownTex(32, 64, (g, w, h) => { const gr = g.createRadialGradient(16, 44, 1, 16, 38, 22); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(0.3, 'rgba(255,200,80,0.95)'); gr.addColorStop(0.7, 'rgba(255,120,20,0.5)'); gr.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(16, 2); g.quadraticCurveTo(30, 40, 16, 62); g.quadraticCurveTo(2, 40, 16, 2); g.fill(); })); })();
function flame(scale = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.set(0.014 * scale, 0.032 * scale, 1); s.userData.details = true; return s; }

export function buildMore2(D, run) {
  const A = anchors(D), side = [A.lounge && [...A.lounge, 2.6], A.ct, A.kc], lounge = [A.ct, A.lounge && [...A.lounge, 2.4]];
  const hand = (fn) => (b, s) => fn(b, s);

  run('M41', 'a candle flickering (tap to blow it out)', () => { const s = spot(D, [A.table, ...side], 0.12, 0.12, 0.3, { lo: 0.4, hi: 1.3 }); if (!s) return 'no room';
    const b = D.builder(); if (!b.thing('xd-candle')) { b.cyl(0.055, 0.06, 0.012, 0, 0.006, 0, 0xd4af37, 18); b.cyl(0.035, 0.035, 0.13, 0, 0.077, 0, 0xb01020, 16); b.cyl(0.034, 0.035, 0.006, 0, 0.142, 0, 0xc82030, 16); b.geo(new THREE.CylinderGeometry(0.0015, 0.0015, 0.012, 4), 0x1a1a1a, [0, 0.15, 0]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.geo(new THREE.SphereGeometry(0.014, 6, 4), 0x1e5a2a, [Math.cos(a) * 0.045, 0.02, Math.sin(a) * 0.045], [0, -a, 0], [1.5, 0.45, 0.7]); if (i % 3 === 0) b.sph(0.006, Math.cos(a + 0.3) * 0.045, 0.026, Math.sin(a + 0.3) * 0.045, 0xd01818); }
    for (let i = 0; i < 3; i++) b.geo(new THREE.SphereGeometry(0.006, 6, 4), 0xc82030, [0.033, 0.13 - i * 0.02, 0.005 * i], [0, 0, 0], [0.6, 1.6, 0.6]); }      // drips of wax
    const g = obj(D, b, s.x, s.y, s.z, s.ry), f = flame(); f.position.set(0, 0.17, 0); g.add(f); const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), glowMat(0xffb060, 0.5)); halo.position.set(0, 0.17, 0); g.add(halo);
    let lit = true, off = 0; const top = new THREE.Vector3(s.x, s.y + 0.16, s.z);
    D.tick((dt) => { halo.quaternion.copy(D.game.camera.quaternion); if (lit) { const k = 1 + Math.sin(D.t * 13) * 0.08 + Math.sin(D.t * 29) * 0.05 + (Math.random() - 0.5) * 0.06; f.scale.set(0.014 * k, 0.032 * k * (1 + Math.sin(D.t * 7) * 0.06), 1); f.position.x = Math.sin(D.t * 5) * 0.0015; halo.material.opacity = 0.45 * k; }
      else { if (off < 2.5 && Math.random() < dt * 14) D.puffs.emit(top.x, top.y - 0.005, top.z, { vy: 0.12, rise: 0.02, drag: 0.4, life: 2.2, s0: 0.004, s1: 0.03, a: 0.3 * (1 - off / 2.5), color: 0xb0b0b0, wob: 0.02 }); if ((off += dt) > 25) { lit = true; f.visible = halo.visible = true; D.snd('match', top, 0.5); } } }, top, 10);
    D.taps.add({ pos: top, r: 0.08, onTap: () => { if (!lit) return; lit = false; off = 0; f.visible = halo.visible = false; D.snd('blow', top, 0.6); toast(D, '🕯️ Phoo. (Nan will light it again.)', 2); } }); return true; });
  let lampTop = null;
  run('M42', 'a table lamp you can switch on and off', () => { const real = things.has('lamp-base') && things.has('lamp-shade'), w0 = real ? 0.34 : 0.24, s = spot(D, side, w0, w0, 0.6, { lo: 0.4, hi: 1.1, hard: true }); if (!s) return 'no room';
    const b = D.builder(); b.cyl(0.07, 0.08, 0.025, 0, 0.0125, 0, 0xd4af37, 18); b.geo(new THREE.SphereGeometry(0.07, 16, 12), 0x2a5a8a, [0, 0.11, 0], [0, 0, 0], [1, 1.2, 1]); b.cyl(0.008, 0.008, 0.16, 0, 0.27, 0, 0xd4af37, 8);
    const shade = new THREE.CylinderGeometry(0.08, 0.13, 0.17, 24, 1, true); b.geo(shade, 0xf2e8d4, [0, 0.4, 0]); b.cyl(0.081, 0.081, 0.006, 0, 0.485, 0, 0xd4af37, 24); b.cyl(0.131, 0.131, 0.006, 0, 0.315, 0, 0xd4af37, 24);
    let g; if (real) { g = new THREE.Group(); g.position.set(s.x, s.y, s.z); g.rotation.y = s.ry; D.scene.add(g); g.add(things.build('lamp-base')); const sh = things.build('lamp-shade'); sh.position.y = LAMP_SHADE; g.add(sh); g.traverse(o => { o.userData.details = true; }); }
    else { g = obj(D, b, s.x, s.y, s.z, s.ry); g.children[0].material = g.children[0].material.clone(); g.children[0].material.side = THREE.DoubleSide; }
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c8 })); bulb.position.y = real ? 0.332 : 0.38; g.add(bulb);
    const inner = new THREE.Mesh((real ? new THREE.CylinderGeometry(0.066, 0.152, 0.205, 24, 1, true) : new THREE.CylinderGeometry(0.079, 0.129, 0.168, 24, 1, true)), new THREE.MeshBasicMaterial({ color: 0xffd890, side: THREE.BackSide, transparent: true, opacity: 0.85 })); inner.position.y = real ? LAMP_SHADE + 0.108 : 0.4; g.add(inner);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), glowMat(0xffc070, 0.32)); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.004; g.add(pool);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), glowMat(0xffd090, 0.35)); halo.position.y = 0.4; g.add(halo);
    let on = true; const P = new THREE.Vector3(s.x, s.y + 0.3, s.z);
    const set = () => { bulb.visible = inner.visible = pool.visible = halo.visible = on; };
    D.tick(() => { halo.quaternion.copy(D.game.camera.quaternion); }, P, 12);
    D.taps.add({ pos: P, r: 0.16, onTap: () => { on = !on; set(); D.snd('click', P, 0.6); } }); lampTop = { g, y: real ? LAMP_SHADE + 0.216 : 0.488 }; return true; });
  run('M43', 'Christmas cards stood on the side (tap to open)', () => { const s = spot(D, [A.lounge && [...A.lounge, 2.8], ...side], 0.4, 0.12, 0.2, { lo: 0.5, hi: 1.4, hard: true }); if (!s) return 'no room';
    const grp = new THREE.Group(); grp.position.set(s.x, s.y, s.z); grp.rotation.y = s.ry; D.scene.add(grp); const cards = [];
    for (let i = 0; i < 3; i++) { const k = 3 + i * 2, w = 0.1, h = 0.13, front = cardArt(D, k), ins = cardInside(D, k);
      const c = new THREE.Group(); c.position.set(-0.13 + i * 0.13, 0, (i % 2) * 0.02); c.rotation.y = (i - 1) * 0.15; grp.add(c);
      const back = new THREE.Group(); back.rotation.y = 0.45; c.add(back); const bb = D.builder(); bb.print(ins, w, h, [-w / 2, h / 2, 0.0006], [0, 0, 0]); bb.box(w, h, 0.001, -w / 2, h / 2, 0, 0xfbf8f0); back.add(bb.mesh(D.atlas));
      const fr = new THREE.Group(); fr.rotation.y = -0.45; c.add(fr); const fb = D.builder(); fb.print(front, w, h, [w / 2, h / 2, 0.0006], [0, 0, 0]); fb.print(ins, w, h, [w / 2, h / 2, -0.0006], [0, Math.PI, 0]); fr.add(fb.mesh(D.atlas));
      cards.push({ c, fr, back, open: 0, want: 0, k });
      D.taps.add({ pos: () => c.getWorldPosition(_v).add(_w.set(0, 0.07, 0)), r: 0.06, onTap: () => { const cd = cards[i]; cd.want = cd.want ? 0 : 1; D.snd('rustle', grp.position, 0.3); if (cd.want) toast(D, '💌 "' + ['To Joan, Merry Christmas! Love Pat & Ron xx', 'Joanie! Bingo Weds. Bring your dabber. Maureen x', 'To Nan, love you lots, Charli xx (from Lanzarote!)', 'Merry Christmas Joan, from all at the clubhouse', 'Dear Joan, thank you for the leaflets! Val x', 'To Mum, love Karen & Paul xx', 'To Mum, love Lisa, Michael, Sophie, Jimmy (and Teddy) xx', 'Joan, see you at the club do! Big Sue', 'To Nan, best Nan ever. Tommy x', 'Season\'s greetings from Brenda (80 this year!)'][k % 10] + '"', 3.5); } }); }
    grp.traverse(o => { o.userData.details = true; });
    D.tick((dt) => { for (const cd of cards) { cd.open += (cd.want - cd.open) * Math.min(1, dt * 5); cd.fr.rotation.y = -0.45 - cd.open * 1.9; cd.back.rotation.y = 0.45 + cd.open * 0.4; } }, grp.position, 8); return true; });
  run('M44', 'a snow globe (tap: snow swirls)', () => { const s = spot(D, side, 0.12, 0.12, 0.16, { lo: 0.4, hi: 1.4 }); if (!s) return 'no room';
    const gl = things.size('snow-globe'), b = D.builder(); if (!gl) { b.cyl(0.05, 0.058, 0.035, 0, 0.0175, 0, 0x5a2a1a, 20); b.cyl(0.04, 0.04, 0.004, 0, 0.037, 0, 0xffffff, 20); const lab = textCard(D, 'CANVEY ISLAND', { w: 128, h: 24, bg: '#5a2a1a', fg: '#d4af37', font: 'bold 16px Georgia' }); b.print(lab, 0.06, 0.012, [0, 0.018, 0.0545], [-0.2, 0, 0]);
    b.box(0.03, 0.016, 0.02, -0.006, 0.047, 0, 0xf4efe0); b.geo(new THREE.ConeGeometry(0.023, 0.012, 4), 0xc04030, [-0.006, 0.061, 0], [0, Math.PI / 4, 0], [1, 1, 0.68]); b.geo(new THREE.ConeGeometry(0.009, 0.03, 8), 0x1e5a2a, [0.02, 0.054, 0.008]); b.box(0.006, 0.006, 0.001, -0.006, 0.047, 0.0105, 0xffe080); }
    const g = obj(D, b, s.x, s.y, s.z, s.ry); if (gl) g.add(things.build('snow-globe', { k: 0.12 / gl[1] }));      // (its own glass: only the snow's ours)
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshPhongMaterial({ color: 0xdfefff, transparent: true, opacity: 0.22, shininess: 120, specular: 0xffffff, depthWrite: false })); glass.position.y = 0.075; if (!gl) g.add(glass);
    const N = 70, geo = new THREE.BufferGeometry(), P = new Float32Array(N * 3), V = new Float32Array(N * 3); const R = rng(4);
    for (let i = 0; i < N; i++) { P[i * 3] = (R() - 0.5) * 0.05; P[i * 3 + 1] = 0.042 + R() * 0.004; P[i * 3 + 2] = (R() - 0.5) * 0.05; } geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.0035, sizeAttenuation: true })); g.add(pts); g.traverse(o => { o.userData.details = true; });
    let swirl = 0; const C = new THREE.Vector3(s.x, s.y + 0.075, s.z), GL = D.game.globe = { g, C, mid: () => g.localToWorld(C.set(0, 0.075, 0)), shake() { swirl = 2.5; for (let i = 0; i < N * 3; i++) V[i] += (Math.random() - 0.5) * 0.15; D.snd('tinkle', C, 0.3); }, shaken: null };      // (shaken: what else happens when it is: extras/globe.js)
    D.tick((dt) => { if (swirl <= 0 && Math.max(...V) < 0.001) return; swirl = Math.max(0, swirl - dt);
      for (let i = 0; i < N; i++) { const o = i * 3; let x = P[o], y = P[o + 1] - 0.075, z = P[o + 2]; if (swirl > 0) { V[o] += (-z * 3 + (Math.random() - 0.5)) * dt * 0.6 * swirl; V[o + 2] += (x * 3 + (Math.random() - 0.5)) * dt * 0.6 * swirl; V[o + 1] += (Math.random() - 0.4) * dt * 0.5 * swirl; }
        V[o + 1] -= 0.012 * dt; for (const k of [0, 1, 2]) V[o + k] *= Math.exp(-dt * 1.5); x += V[o] * dt; y += V[o + 1] * dt; z += V[o + 2] * dt;
        const r = Math.hypot(x, y, z); if (r > 0.04) { x *= 0.04 / r; y *= 0.04 / r; z *= 0.04 / r; } if (y < -0.033) { y = -0.033; V[o + 1] = 0; V[o] *= 0.5; V[o + 2] *= 0.5; }
        P[o] = x; P[o + 1] = y + 0.075; P[o + 2] = z; }
      geo.attributes.position.needsUpdate = true; }, C, 6);
    D.taps.add({ pos: GL.mid, r: 0.07, onTap: () => { GL.shake(); if (GL.shaken) GL.shaken(); } }); return true; });
  run('M45', 'the kettle boiling now and then', () => { const k = looseBy(D.room, /kettle/i)[0]; if (!k) return 'no kettle'; const m = k.mesh; const wb = new THREE.Box3().setFromObject(m), wp = worldPos(m, new THREE.Vector3()), bb = { min: wb.min.clone().sub(wp), max: wb.max.clone().sub(wp) };
    const rumble = D.loop('kettle'); let st = 'idle', t = 0, next = 60 + Math.random() * 90; const P = new THREE.Vector3();
    const em = steamer(D.puffs, (v) => worldPos(m, v).add(_w.set(bb.max.x * 0.6, bb.max.y + 0.01, 0)), { rate: 16, size: 2.2, spread: 0.02, life: 2.6, alpha: 0.22, hot: () => st === 'boil' ? smooth(12, 20, t) + 0.15 : st === 'done' ? Math.max(0, 1 - t / 6) : 0 });
    const boil = () => { if (st !== 'idle') return; st = 'boil'; t = 0; D.snd('click', worldPos(m, P), 0.6); const kr = who(D, 'karen'), j = who(D, 'joan'); const c = Math.random() < 0.5 ? kr : j; if (c && c.distToPlayer < 12) c.say(pick(['Who wants a tea?', 'Kettle\'s on!', 'Tea, anyone? Michael, I know you do.']), 2); };
    D.tick((dt) => { t += dt; worldPos(m, P); D.kettleSteam = st === 'boil' ? smooth(5, 20, t) : st === 'done' ? Math.max(0, 1 - t / 30) : 0;
      if (st === 'idle') { rumble.set(0, P); if ((next -= dt) < 0) { next = 150 + Math.random() * 120; boil(); } }
      else if (st === 'boil') { rumble.pitch = 300 + t * 60; rumble.set(clamp(t / 6, 0.05, 1) * 0.35 * clamp(3 / Math.max(1, D.cam.distanceTo(P)), 0, 1), P); if (t > 22) { st = 'done'; t = 0; D.snd('kettleClick', P, 0.9); rumble.set(0, P); } }
      else if (st === 'done') { rumble.set(0, P); if (t > 30) st = 'idle'; }
      em(dt, true); }, worldPos(m, new THREE.Vector3()), 14);
    D.taps.add({ pos: () => worldPos(m, _v).add(_w.set(0, bb.min.y + 0.02, 0)), r: 0.05, onTap: boil }); D.boilKettle = boil; return true; });
  run('M46', 'a toaster (tap: POP)', () => { const s = spot(D, [A.kc, A.island], 0.3, 0.18, 0.32, { anywhere: false, lo: 0.8, hi: 1.1, hard: true }); if (!s) return 'no room on the side';
    const b = D.builder(); b.geo(new THREE.CapsuleGeometry(0.075, 0.13, 4, 12), 0xe8e0c8, [0, 0.09, 0], [0, 0, Math.PI / 2], [1, 1.15, 0.95]); b.box(0.27, 0.012, 0.15, 0, 0.006, 0, 0x2a2a2a);
    for (const z of [-0.025, 0.025]) b.box(0.15, 0.004, 0.022, 0, 0.176, z, 0x111111); b.box(0.02, 0.06, 0.006, 0.12, 0.1, 0.075, 0x666666); b.cyl(0.012, 0.012, 0.012, -0.11, 0.06, 0.078, 0x222222, 10, [Math.PI / 2, 0, 0]);
    const real = things.has('toaster') && things.has('toaster-lever'), UP = real ? TOASTER_LEVER[1] : 0.14, DOWN = real ? TOASTER_DOWN : 0.06, g = real ? new THREE.Group() : obj(D, b, s.x, s.y, s.z, s.ry);
    if (real) { g.position.set(s.x, s.y, s.z); g.rotation.y = s.ry; D.scene.add(g); g.add(things.build('toaster')); }
    const lever = real ? things.build('toaster-lever') : new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.025), new THREE.MeshLambertMaterial({ color: 0x1a1a1a })); lever.position.set(...(real ? TOASTER_LEVER : [0.12, UP, 0.085])); g.add(lever);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.003, 0.05), new THREE.MeshBasicMaterial({ color: 0xff5010, toneMapped: false })); glow.position.y = 0.175; glow.visible = false; g.add(glow);
    if (real) { glow.geometry.dispose(); glow.geometry = new THREE.BoxGeometry(0.16, 0.003, 0.02); glow.position.set(-0.014, 0.15, -0.025); const g2 = new THREE.Mesh(glow.geometry, glow.material); g2.position.z = 0.05; glow.add(g2); }
    const IN = real ? 0.085 : 0.06, OUT = real ? 0.15 : 0.13;
    const toast2 = []; for (const z of [-0.025, 0.025]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.012), new THREE.MeshLambertMaterial({ color: 0xe8c890 })); t.position.set(real ? -0.014 : 0, real ? OUT : 0.11, z); g.add(t); toast2.push(t); }
    g.traverse(o => { o.userData.details = true; });
    let st = 'idle', t = 0; const P = new THREE.Vector3(s.x, s.y + 0.15, s.z);
    D.tick((dt) => { t += dt;
      if (st === 'down') { glow.visible = true; glow.material.color.setRGB(1, 0.3 + 0.1 * Math.sin(t * 6), 0.05); for (const tt of toast2) { tt.position.y = IN; tt.material.color.lerp(_v.set(0.72, 0.48, 0.22), dt * 0.08); } if (t > 7) { st = 'pop'; t = 0; D.snd('toasterPop', P, 0.9); glow.visible = false; lever.position.y = UP; } }
      else if (st === 'pop') { const k = Math.min(1, t / 0.35), y = IN + Math.sin(k * Math.PI) * 0.12 + k * (OUT - IN); for (const tt of toast2) tt.position.y = Math.max(OUT, y); if (t > 0.35) st = 'idle'; } }, P, 8);
    D.taps.add({ pos: P, r: 0.12, onTap: () => { if (st !== 'idle') return; st = 'down'; t = 0; lever.position.y = DOWN; for (const tt of toast2) { tt.position.y = IN; tt.material.color.setHex(0xe8c890); } D.snd('toasterDown', P, 0.7); } }); return true; });
  run('M47', 'the kitchen tap running (tap it)', () => { const s = A.sink; if (!s || !s.spout) return 'no tap'; const sp = s.spout, top = sp.y - 0.006, bot = sp.floorY + 0.003, L = top - bot;
    const tex = ownTex(16, 64, (g, w, h) => { for (let y = 0; y < h; y++) { g.fillStyle = `rgba(220,240,255,${0.35 + 0.35 * Math.abs(Math.sin(y * 0.6))})`; g.fillRect(0, y, w, 1); } }); tex.wrapT = THREE.RepeatWrapping;
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0055, L, 8, 1, true), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.8, depthWrite: false })); stream.position.set(sp.x, bot + L / 2, sp.z); stream.visible = false; stream.userData.details = true; D.scene.add(stream);
    const loop = D.loop('tap'); let on = 0; const P = new THREE.Vector3(sp.x, bot, sp.z);
    D.tick((dt) => { if (on > 0) { on -= dt; stream.visible = true; tex.offset.y -= dt * 3; loop.set(0.25, P); if (Math.random() < dt * 30) D.puffs.emit(sp.x + (Math.random() - 0.5) * 0.04, bot + 0.01, sp.z + (Math.random() - 0.5) * 0.04, { vy: 0.15, life: 0.3, s0: 0.006, s1: 0.012, a: 0.4, color: 0xe8f4ff }); if (on <= 0) stream.visible = false; } else loop.set(0, P); }, P, 8);
    D.taps.add({ pos: new THREE.Vector3(sp.x, (top + bot) / 2, sp.z), r: 0.12, onTap: () => { on = on > 0 ? 0 : 6; if (on) toast(D, '🚰 The tap runs. (Paul: "Don\'t force it!")', 2); } }); return true; });
  run('M48', 'baubles that swing and tinkle', () => { const T = D.room.tree; if (!T) return 'no tree'; const fy = floorY(D, T.x, T.z), list = [], tIn = D.room.indoors(T.x, T.z);
    // hung on the outside of the tree: each found by walking in from outside to the first branch; all seven in one draw
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.4, y = fy + 0.7 + (i % 3) * 0.35; let r = null; for (let d = 1.1; d > 0.12; d -= 0.02) { const i2 = D.map.idx(T.x + Math.cos(a) * d, T.z + Math.sin(a) * d); if (i2 >= 0 && D.map.top[i2] > y - 0.05 && D.map.top[i2] < y + 1.5 && !D.map.isFloor(i2)) { r = d; break; } }
      if (r == null) continue; const px = T.x + Math.cos(a) * (r + 0.02), pz = T.z + Math.sin(a) * (r + 0.02); if (D.room.indoors(px, pz) !== tIn) continue;
      list.push({ p: new THREE.Vector3(px, y + 0.05, pz), col: [0xc8102e, 0xd4af37, 0xc0c8d0, 0x1e4ea8][i % 4], a: 0, v: 0, cool: 0 }); }
    if (!list.length) return 'no branches to hang them on';
    const parts = [new THREE.SphereGeometry(0.03, 14, 10).translate(0, -0.06, 0), new THREE.CylinderGeometry(0.007, 0.007, 0.01, 6).translate(0, -0.028, 0), new THREE.CylinderGeometry(0.0007, 0.0007, 0.025, 3).translate(0, -0.0115, 0)].map(g => g.toNonIndexed());
    const geo = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) { let n = 0; for (const g of parts) n += g.attributes[k].array.length; const A2 = new Float32Array(n); let o = 0; for (const g of parts) { A2.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } geo.setAttribute(k, new THREE.BufferAttribute(A2, 3)); }
    const real = things.parts('xd-bauble');      // (a pale bauble on its thread: each one's coloured as before)
    const im = new THREE.InstancedMesh(real ? real[0][0] : geo, real ? real[0][1] : new THREE.MeshPhongMaterial({ shininess: 120, specular: 0xffffff }), list.length); im.userData.details = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); D.scene.add(im);
    list.forEach((b, k) => im.setColorAt(k, new THREE.Color(b.col)));
    const o = new THREE.Object3D();
    D.tick((dt) => { const ps = [D.player.head, ...(D.game.cast || []).map(c => c.rag.root)]; const td = D.game.teddy; if (td) ps.push({ x: td.x, z: td.z });
      list.forEach((b, k) => { b.cool -= dt; for (const p of ps) { const d = Math.hypot(p.x - b.p.x, p.z - b.p.z); if (d < 0.45 && b.cool <= 0) { b.v += 3; b.cool = 1.2; D.snd('tinkle', b.p, 0.4); } }
        b.v += -b.a * 30 * dt; b.v *= Math.exp(-dt * 1.4); b.a += b.v * dt; o.position.copy(b.p); o.rotation.set(b.a * 0.5, 0, b.a); o.updateMatrix(); im.setMatrixAt(k, o.matrix); });
      im.instanceMatrix.needsUpdate = true; }, new THREE.Vector3(T.x, fy + 1, T.z), 10); return true; });
  run('M49', 'doors creaking as they swing', () => { const ds = (D.room.doors || []).filter(d => (d.h || 2) > 1.5 && d.group && !/fridge/i.test(d.name || '')); if (!ds.length) return 'no doors';
    const last = new Map(), cool = new Map(); D.tick((dt) => { for (const d of ds) { const a = d.angle ?? 0, p = last.get(d) ?? a; last.set(d, a); const v = Math.abs(a - p) / Math.max(dt, 1e-3); const c = (cool.get(d) || 0) - dt; cool.set(d, c);
      if (v > 0.6 && c <= 0) { cool.set(d, 1.1); D.snd('creak', worldPos(d.group, _v), /grandad|shed|garden/i.test(d.name || '') ? 0.6 : 0.35); } } }); return true; });
  run('M50', "what's left after a cracker's pulled", () => { const hud = D.game.hud; if (!hud || !hud.toast) return 'no hud'; const base = hud.toast.bind(hud);
    hud.toast = (msg, s) => { const r = base(msg, s); try { if (typeof msg === 'string' && msg.startsWith('🎉 ') && !msg.includes('Only the')) remains(msg.slice(3)); } catch (e) {} return r; };
    const remains = (joke) => { const p = D.player.head, f = D.player.fwd; if (!D.room.indoors(p.x, p.z)) return;      // (no litter left outside)
      const sp = D.map.place(p.x + f.x * 0.6, p.z + f.z * 0.6, 0.3, 0.16, 0.05, { rad: 0.9, ry: Math.random() * TAU }); if (!sp) return;
      const b = D.builder(), col = pick([0xc8102e, 0x1e5a2a, 0xd4af37, 0x1e3a8a]); if (!b.thing('cracker-pulled')) for (const s of [-1, 1]) { b.cyl(0.02, 0.02, 0.08, s * 0.1, 0.02, 0, col, 12, [0, 0, Math.PI / 2]); b.cyl(0.016, 0.022, 0.03, s * 0.045, 0.02, 0, col, 12, [0, 0, Math.PI / 2]); }
      { const h = Math.floor(Math.random() * 3); if (!b.thing('xd-hat-' + ['yellow', 'green', 'red'][h], [0, 0.0005, 0.035], [0, 0.2, 0], 0.72)) b.geo(new THREE.CylinderGeometry(0.06, 0.06, 0.004, 12), [0xf0d020, 0x2ab04a, 0xe8302a][h], [0, 0.003, 0.05], [0, 0, 0], [1, 1, 0.6]); }
      const uv = textCard(D, joke, { w: 256, h: 96, bg: '#fffef6', fg: '#202020', font: '20px Georgia' }); b.flat(uv, 0.1, 0.038, 0.02, 0.0015, -0.05, 0.2);
      put(D, b, sp.x, sp.y, sp.z, sp.ry); D.statics.build(); };
    return true; });
  run('M51', 'a musical card (tap: it plays)', () => { const s = spot(D, lounge, 0.2, 0.14, 0.15, { lo: 0.3, hi: 1.1 }); if (!s) return 'no room';
    const grp = new THREE.Group(); grp.position.set(s.x, s.y, s.z); grp.rotation.y = s.ry; D.scene.add(grp); const art = cardArt(D, 8), ins = textCard(D, '♪ We wish you a merry Christmas ♪ love from Brenda x', { w: 96, h: 128, bg: '#fff', fg: '#c8102e', hand: true, font: 'bold 18px x' });
    const bb = D.builder(); bb.box(0.1, 0.002, 0.13, 0, 0.001, 0, 0xffffff); bb.flat(ins, 0.098, 0.128, 0, 0.0022, 0, 0); bb.cyl(0.012, 0.012, 0.003, 0.03, 0.003, 0.04, 0x888888, 12); grp.add(bb.mesh(D.atlas));
    const lid = new THREE.Group(); lid.position.set(-0.05, 0.003, 0); grp.add(lid); const lb = D.builder(); lb.print(art, 0.1, 0.13, [0.05, 0.0006, 0], [-Math.PI / 2, 0, 0, 'YXZ']); lb.print(ins, 0.1, 0.13, [0.05, -0.0006, 0], [Math.PI / 2, 0, 0, 'YXZ']); lid.add(lb.mesh(D.atlas));
    grp.traverse(o => { o.userData.details = true; }); let open = 0, want = 0; const P = new THREE.Vector3(s.x, s.y + 0.01, s.z);
    D.tick((dt) => { open += (want - open) * Math.min(1, dt * 4); lid.rotation.z = open * 2.4; if (want && open > 0.98 && Math.random() < dt * 0.05) want = 0; }, P, 6);
    D.taps.add({ pos: P, r: 0.09, onTap: () => { want = want ? 0 : 1; if (want) { D.snd('tune', P, 0.5); toast(D, '🎵 It plays a tinny tune. It will now play forever.', 2.5); } } }); return true; });
  run('M52', 'a dancing Santa (tap: he dances)', () => { const s = spot(D, [A.tree, ...side], 0.14, 0.14, 0.34, { lo: 0.3, hi: 1.2, hard: true }) || spot(D, [A.tree], 0.14, 0.14, 0.34, { floor: true }); if (!s) return 'no room';
    const base = D.builder(), ds = things.build('dancing-santa'); base.cyl(0.06, 0.065, 0.03, 0, 0.015, 0, 0x1a1a1a, 32); const lab = textCard(D, 'PRESS ME', { w: 96, h: 32, bg: '#1a1a1a', fg: '#ffd400', font: 'bold 20px Arial' }); base.print(lab, 0.05, 0.016, [0, 0.015, 0.0652]);
    const g = obj(D, base, s.x, s.y, s.z, s.ry); const body = new THREE.Group(); body.position.y = 0.03; g.add(body); const sb = D.builder(); if (ds) body.add(ds); else {
    sb.geo(new THREE.CylinderGeometry(0.035, 0.05, 0.12, 12), 0xc8102e, [0, 0.06, 0]); sb.box(0.1, 0.012, 0.012, 0, 0.065, 0.0, 0x1a1a1a); sb.sph(0.03, 0, 0.145, 0, 0xf1c3a5); sb.geo(new THREE.SphereGeometry(0.032, 10, 8, 0, TAU, Math.PI / 2, Math.PI / 2), 0xffffff, [0, 0.14, 0.008]); sb.geo(new THREE.ConeGeometry(0.03, 0.06, 10), 0xc8102e, [0, 0.19, 0], [0, 0, -0.3]); sb.sph(0.009, 0.015, 0.215, 0, 0xffffff);
    for (const x of [-0.045, 0.045]) sb.geo(new THREE.CapsuleGeometry(0.012, 0.05, 3, 6), 0xc8102e, [x, 0.08, 0], [0, 0, x > 0 ? -0.5 : 0.5]);
    body.add(sb.mesh(D.atlas)); } g.traverse(o => { o.userData.details = true; }); let t = 0; const P = new THREE.Vector3(s.x, s.y + 0.1, s.z);
    D.tick((dt) => { if (t <= 0) return; t -= dt; body.rotation.z = Math.sin(t * 14) * 0.25; body.rotation.y = Math.sin(t * 5) * 0.6; body.position.y = 0.03 + Math.abs(Math.sin(t * 14)) * 0.01; if (t <= 0) body.rotation.set(0, 0, 0); }, P, 8);
    D.taps.add({ pos: P, r: 0.1, onTap: () => { if (t > 0) return; t = 4.4; D.snd('tune', P, 0.55); } }); return true; });
  run('M53', 'a board game with dice (tap: roll)', () => { const s = spot(D, [A.table, A.ct, ...side], 0.42, 0.42, 0.06, { lo: 0.35, hi: 1.0 }); if (!s) return 'no room';
    const board = print(D, 256, 256, (g, w, h) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); const C = ['#c8102e', '#2a8a3a', '#e8c020', '#1e5ac8']; const q = w / 15;
      [[0, 0], [9, 0], [9, 9], [0, 9]].forEach(([x, y], i) => { g.fillStyle = C[i]; g.fillRect(x * q, y * q, 6 * q, 6 * q); g.fillStyle = '#fff'; g.fillRect((x + 1) * q, (y + 1) * q, 4 * q, 4 * q); });
      g.strokeStyle = '#555'; for (let i = 0; i < 15; i++) for (let j = 6; j < 9; j++) { g.strokeRect(i * q, j * q, q, q); g.strokeRect(j * q, i * q, q, q); } g.fillStyle = '#1a1a1a'; g.font = 'bold 18px Georgia'; g.textAlign = 'center'; g.fillText('LUDO', w / 2, h / 2 + 6); });
    const mono = things.size('monopoly'), b = D.builder(); if (mono) b.thing('monopoly', [0, 0, 0], [0, 0, 0], 0.41 / Math.max(mono[0], mono[2])); else { b.box(0.4, 0.008, 0.4, 0, 0.004, 0, 0x8a5a32); b.flat(board, 0.39, 0.39, 0, 0.0085, 0, 0); const R = rng(8);
    for (let i = 0; i < 8; i++) { const c = [0xc8102e, 0x2a8a3a, 0xe8c020, 0x1e5ac8][i % 4]; b.cyl(0.008, 0.01, 0.022, -0.17 + R() * 0.34, 0.019, -0.17 + R() * 0.34, c, 10); b.sph(0.007, 0, 0, 0, c); } }
    put(D, b, s.x, s.y, s.z, s.ry);
    const pip = print(D, 384, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 384, 64); g.fillStyle = '#111'; const L = [[[32, 32]], [[16, 16], [48, 48]], [[16, 16], [32, 32], [48, 48]], [[16, 16], [48, 16], [16, 48], [48, 48]], [[16, 16], [48, 16], [32, 32], [16, 48], [48, 48]], [[16, 16], [48, 16], [16, 32], [48, 32], [16, 48], [48, 48]]];
      L.forEach((p, i) => { g.strokeStyle = '#ccc'; g.strokeRect(i * 64 + 1, 1, 62, 62); for (const [x, y] of p) { g.beginPath(); g.arc(i * 64 + x, y, 6, 0, TAU); g.fill(); } }); });
    const rd = things.parts('xd-die'), dg = new THREE.BoxGeometry(0.022, 0.022, 0.022), uv = dg.attributes.uv, faces = [0, 5, 1, 4, 2, 3];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k, u = uv.getX(i), v = uv.getY(i); uv.setXY(i, pip[0] + (pip[2] - pip[0]) * (faces[f] + u) / 6, pip[1] + (pip[3] - pip[1]) * v); }
    const die = rd ? new THREE.Mesh(...rd[0]) : new THREE.Mesh(dg, D.atlas.mat); die.position.set(s.x + 0.12, s.y + 0.0143, s.z + 0.12); die.userData.details = true; D.scene.add(die);
    let t = 0, v = new THREE.Vector3(); const rest = die.position.clone();
    D.tick((dt) => { if (t <= 0) return; t -= dt; v.y -= 9.8 * dt; die.position.addScaledVector(v, dt); if (die.position.y < rest.y) { die.position.y = rest.y; v.y *= -0.35; v.x *= 0.6; v.z *= 0.6; D.snd('dice', die.position, 0.3); } die.rotation.x += v.length() * dt * 30; die.rotation.z += v.length() * dt * 22;
      die.position.x = clamp(die.position.x, s.x - 0.17, s.x + 0.17); die.position.z = clamp(die.position.z, s.z - 0.17, s.z + 0.17);
      if (t <= 0) { const n = 1 + Math.floor(Math.random() * 6), R2 = [[0, 0, 0], [0, 0, Math.PI / 2], [-Math.PI / 2, 0, 0], [Math.PI / 2, 0, 0], [0, 0, -Math.PI / 2], [Math.PI, 0, 0]]; die.rotation.set(...[[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2], [0, 0, -Math.PI / 2], [-Math.PI / 2, 0, 0], [Math.PI, 0, 0]][n - 1]); die.position.y = rest.y; toast(D, '🎲 You rolled a ' + n + (n === 6 ? '! Out you come.' : '.'), 2); } }, rest, 6);
    D.taps.add({ pos: () => die.position, r: 0.1, onTap: () => { if (t > 0) return; t = 1.3; v.set((Math.random() - 0.5) * 0.4, 0.9, (Math.random() - 0.5) * 0.4); } });
    return true; });
  // THE SUN: the window facing it most (a pane that's indoors on one side, the sun on the other)
  const sun = D.room.sun ? D.room.sun.position.clone().sub(D.room.sun.target ? worldPos(D.room.sun.target, new THREE.Vector3()) : new THREE.Vector3()).normalize() : new THREE.Vector3(-0.5, 0.6, 0.6).normalize();
  let _sunny; const sunnyOf = () => _sunny !== undefined ? _sunny : (_sunny = (D.panes || []).map(p => ({ p, k: -p.n.x * sun.x - p.n.z * sun.z })).filter(o => o.k > 0.15 && o.p.c.y - floorY(D, o.p.c.x, o.p.c.z) < 1.8).sort((a, b) => b.k * b.p.w * b.p.h - a.k * a.p.w * a.p.h)[0] || null);
  run('M54', 'dust motes drifting in the sunbeam', () => { const sunny = sunnyOf(); if (!sunny) return 'no window facing the sun'; const p = sunny.p, P = p.c.clone().addScaledVector(p.n, 0.6); P.y -= 0.2; let acc = 0;
    D.tick((dt) => { acc += dt * 9; while (acc > 1) { acc--; const u = (Math.random() - 0.5) * p.w, d = 0.1 + Math.random() * 1.1; D.motes.emit(p.c.x + p.u.x * u + p.n.x * d, p.c.y + (Math.random() - 0.5) * p.h - d * 0.5 * sun.y, p.c.z + p.u.z * u + p.n.z * d, { vx: (Math.random() - 0.5) * 0.02, vy: (Math.random() - 0.5) * 0.015, vz: (Math.random() - 0.5) * 0.02, drag: 0.1, life: 7, s0: 0.006, s1: 0.006, a: 0.5, color: 0xfff0c0, wob: 0.006, fadeIn: 0.3 }); } }, P, 7);
    // and the beam itself: a faint warm shaft from the window to the floor
    const fy = floorY(D, p.c.x + p.n.x, p.c.z + p.n.z), len = Math.max(0.6, (p.c.y - fy) / Math.max(0.3, sun.y));
    const g = new THREE.PlaneGeometry(p.w * 0.95, len); g.translate(0, -len / 2, 0); const tex = ownTex(16, 64, (gg, w, h) => { const gr = gg.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,200,0.35)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, w, h); });
    const beam = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.copy(p.c).addScaledVector(p.n, 0.02); beam.position.y += p.h / 2;
    beam.lookAt(beam.position.clone().add(new THREE.Vector3(p.n.z, 0, -p.n.x))); beam.rotateY(Math.PI / 2); beam.rotateX(Math.atan2(Math.hypot(sun.x, sun.z), sun.y) * 0.9); beam.userData.details = true; D.scene.add(beam); return true; });
  run('M55', "the sun's warm patch on the floor (Archie's spot)", () => { const sunny = sunnyOf(); if (!sunny) return 'no window facing the sun'; const p = sunny.p, fy = floorY(D, p.c.x + p.n.x * 0.5, p.c.z + p.n.z * 0.5);
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(p.w * 0.9, Math.min(1.6, p.h * 0.9)), new THREE.MeshBasicMaterial({ map: blobGlow(), color: 0xffd8a0, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false })); patch.rotation.x = -Math.PI / 2; patch.userData.details = true; D.scene.add(patch);
    let told = false;
    D.tick(() => { const h = clamp(D.hour(), 8, 16), sw = (h - 12) / 4; const dist = 0.5 + (p.c.y - p.h / 2 - fy) / Math.max(0.25, sun.y) * 0.6 + Math.abs(sw) * 0.4; const x = p.c.x + p.n.x * dist + p.u.x * sw * p.w * 0.7, z = p.c.z + p.n.z * dist + p.u.z * sw * p.w * 0.7;
      const i = D.map.idx(x, z); if (i < 0) return; patch.position.set(x, D.map.top[i] + 0.004, z); patch.rotation.z = Math.atan2(p.u.x, p.u.z) + sw * 0.3; patch.material.opacity = 0.28 + 0.04 * Math.sin(D.t * 0.3);
      const me = D.player.head; if (!told && Math.hypot(me.x - x, me.z - z) < 0.5) { told = true; toast(D, '☀️ A warm patch of sun. Archie would have followed it round the room all afternoon.', 4); } }, p.c, 12); return true; });
  run('M56', "the TV's light flickering on the room", () => { const tv = D.room.quiz && D.room.quiz.tv; if (!tv) return 'no TV'; const ry = tv.ry || 0, nx = Math.sin(ry), nz = Math.cos(ry);
    const fy = floorY(D, tv.x + nx, tv.z + nz), glow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), glowMat(0x88aaff, 0.2)); glow.rotation.x = -Math.PI / 2; glow.position.set(tv.x + nx * 1.4, fy + 0.006, tv.z + nz * 1.4); D.scene.add(glow);
    const C = [0x88aaff, 0xffc890, 0xa0ffb0, 0xffffff, 0xff9090]; let t = 0, c = new THREE.Color(0x88aaff);
    D.tick((dt) => { glow.visible = D.tvOn !== false; if ((t -= dt) < 0) { t = 0.4 + Math.random() * 1.6; c.setHex(pick(C)); } glow.material.color.lerp(c, dt * 4); glow.material.opacity = 0.14 + Math.random() * 0.03; }, glow.position, 9); return true; });
  run('M57', "the tree's lights glowing on the wall behind", () => { const T = D.room.tree; if (!T) return 'no tree'; const fy = floorY(D, T.x, T.z); const ws = wallsAround(D, T.x, fy + 1.1, T.z, 1.6).filter(w => w.d < 1.4); if (!ws.length) return 'no wall behind the tree';
    const ms = ws.slice(0, 2).map((w, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), glowMat([0xffb060, 0xff7090][i], 0.22)); m.position.set(w.x + w.nx * 0.01, fy + 1.1, w.z + w.nz * 0.01); m.lookAt(m.position.clone().add(new THREE.Vector3(w.nx, 0, w.nz))); D.scene.add(m); return m; });
    D.tick(() => { const k = D.treeGlow ?? 1; ms.forEach((m, i) => { m.material.opacity = 0.05 + 0.2 * k * (0.85 + 0.15 * Math.sin(D.t * (2 + i))); }); }, new THREE.Vector3(T.x, fy + 1, T.z), 12); return true; });
  run('M58', 'the kitchen timer (TURKEY RESTING)', () => { const s = spot(D, [A.kc, A.island], 0.1, 0.1, 0.1, { anywhere: false, lo: 0.8, hi: 1.1 }); if (!s) return 'no room';
    const b = D.builder(); if (!b.thing('kitchen-timer')) { b.geo(new THREE.SphereGeometry(0.035, 14, 10), 0xf6f2e8, [0, 0.036, 0], [0, 0, 0], [1, 1.15, 1]); b.geo(new THREE.SphereGeometry(0.0355, 14, 6, 0, TAU, 0, 0.8), 0xc8102e, [0, 0.036, 0], [0, 0, 0], [1, 1.15, 1]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.box(0.002, 0.008, 0.002, Math.cos(a) * 0.0355, 0.03, Math.sin(a) * 0.0355, 0x222222, [0, -a, 0]); } }
    const lab = textCard(D, 'TURKEY RESTING', { w: 128, h: 32, bg: '#fff7a8', fg: '#c8102e', font: 'bold 18px Arial' }); b.box(0.07, 0.004, 0.02, 0, 0.002, 0.06, 0xfff7a8); b.flat(lab, 0.068, 0.017, 0, 0.0045, 0.06, 0);
    const g = obj(D, b, s.x, s.y, s.z, s.ry); let next = 120 + Math.random() * 120, ring = 0; const P = new THREE.Vector3(s.x, s.y + 0.04, s.z);
    D.tick((dt) => { if ((next -= dt) < 0) { next = 240 + Math.random() * 120; ring = 1.2; D.snd('timer', P, 0.6); const k = who(D, 'karen'); if (k && k.distToPlayer < 12) later(() => k.say(pick(['That\'s the turkey resting. Nobody touch it.', 'Timer! Lisa, sprouts on.', 'Right, gravy. Where\'s the gravy boat?']), 3), 900); }
      if (ring > 0) { ring -= dt; g.rotation.z = Math.sin(ring * 60) * 0.06; g.position.x = s.x + Math.sin(ring * 70) * 0.002; } else g.rotation.z = 0; }, P, 14); return true; });
  run('M59', 'the boiler firing up', () => { const k = A.kitchen || A.util; if (!k) return 'no kitchen'; const P = new THREE.Vector3(k[0], floorY(D, k[0], k[1]) + 1.8, k[1]); let next = 30 + Math.random() * 60;
    D.tick((dt) => { if ((next -= dt) < 0) { next = 150 + Math.random() * 150; D.snd('boiler', P, 0.45); D.radTick = 25; } }, P, 14); return true; });
  run('M60', 'the radiators ticking as they warm', () => { const M = D.map, rads = []; const AR = anchorsOf(D) && anchorsOf(D).radiators;
    if (AR && AR.length) for (const r of AR) rads.push({ x: r.x, z: r.z, y: r.top, n: new THREE.Vector3(r.nx, 0, r.nz), w: r.w });
    if (!rads.length) for (const p of D.panes || []) { const fy = floorY(D, p.c.x + p.n.x * 0.3, p.c.z + p.n.z * 0.3); const x = p.c.x + p.n.x * 0.09, z = p.c.z + p.n.z * 0.09, i = M.idx(x, z); if (i < 0) continue; const h = M.top[i] - fy; if (h > 0.4 && h < 0.9 && !M.isFloor(i)) { const j = M.idx(p.c.x + p.n.x * 0.3, p.c.z + p.n.z * 0.3); if (j >= 0 && M.isFloor(j)) rads.push({ x, z, y: M.top[i], n: p.n, w: p.w }); } }
    if (!rads.length) return 'no radiators found under the windows';
    for (const r of rads.slice(0, 4)) { const P = new THREE.Vector3(r.x, r.y, r.z); let acc = 0;
      D.tick((dt) => { if ((D.radTick || 0) > 0) { D.radTick -= dt / rads.length; if (Math.random() < dt * 1.2) D.snd('tick', P, 0.25); }
        acc += dt * 5; while (acc > 1) { acc--; D.puffs.emit(r.x + (Math.random() - 0.5) * r.w * 0.6 * Math.abs(r.n.z) + r.n.x * 0.02, r.y + 0.02, r.z + (Math.random() - 0.5) * r.w * 0.6 * Math.abs(r.n.x) + r.n.z * 0.02, { vy: 0.2, life: 1.2, s0: 0.03, s1: 0.08, a: 0.035, color: 0xffffff, wob: 0.05 }); } }, P, 4); }
    D.radTick = 30; return true; });
  run('M61', 'the dishwasher (or washing machine) on', () => { const k = A.util || A.kitchen; if (!k) return 'no room'; const P = new THREE.Vector3(k[0], floorY(D, k[0], k[1]) + 0.4, k[1]), l = D.loop('washer'); let t = 0;
    D.tick((dt) => { t += dt; const on = (t % 600) < 420; l.set(on ? clamp(2 / Math.max(1, D.cam.distanceTo(P)), 0, 1) * 0.1 : 0, P); }, P, 8); return true; });
  run('M62', 'the doorbell: a neighbour with a card', () => { const fd = A.fd; if (!fd) return 'no front door'; const P = new THREE.Vector3(fd.x + fd.inX * 1.5, fd.y + 2, fd.z + fd.inZ * 1.5); let next = 200 + Math.random() * 200;
    D.tick((dt) => { if ((next -= dt) < 0) { next = 300 + Math.random() * 300; D.snd('doorbell', P, 0.8); const who2 = pick(['Val from number 9', 'Maureen', 'Pat and Ron', 'Big Sue', 'the Johnsons']); later(() => { toast(D, '🔔 Ding dong! Just ' + who2 + ' dropping a card round. Merry Christmas!', 4); if (D.post) D.post(); const n = who(D, 'joan'); if (n) n.say(pick(['That\'ll be for me.', 'Ooh, who\'s that? Tell them to come in!', 'Everyone on the park knows I\'m in today.']), 3); }, 1500); } }); return true; });
  run('M63', 'the Christmas pudding (tap: light the brandy)', () => { const s = spot(D, [A.table, A.kc, A.island], 0.2, 0.2, 0.2, { anywhere: false, lo: 0.7, hi: 1.1 }); if (!s) return 'no room';
    const b = D.builder(); if (!b.thing('xd-xmas-plate')) b.cyl(0.1, 0.09, 0.012, 0, 0.006, 0, 0xf6f4ee, 40); if (!b.thing('pudding', [0, 0.012, 0], [0, 0, 0], 1.15)) { b.geo(new THREE.SphereGeometry(0.07, 16, 10, 0, TAU, 0, Math.PI / 2), 0x4a2210, [0, 0.012, 0], [0, 0, 0], [1, 1.05, 1]); const R = rng(6); for (let i = 0; i < 20; i++) { const a = R() * TAU, e = R() * 1.3; b.sph(0.005, Math.cos(a) * Math.cos(e) * 0.07, 0.012 + Math.sin(e) * 0.07, Math.sin(a) * Math.cos(e) * 0.07, 0x2a1008); }
    const cust = new THREE.SphereGeometry(0.072, 16, 6, 0, TAU, 0, 0.6); b.geo(cust, 0xfaf3dc, [0, 0.012, 0], [0, 0, 0], [1, 1.05, 1]); for (const k of [-1, 1]) b.geo(new THREE.SphereGeometry(0.02, 6, 4), 0x2a6a2a, [k * 0.015, 0.088, 0], [0, 0, k * 0.5], [1.4, 0.3, 0.6]); for (let i = 0; i < 3; i++) b.sph(0.006, -0.006 + i * 0.006, 0.09, 0.008, 0xd01818); }
    const g = obj(D, b, s.x, s.y, s.z, s.ry); const fl = []; for (let i = 0; i < 6; i++) { const f = flame(2.2); f.material = f.material.clone(); f.material.color.setHex(0x6080ff); const a = i / 6 * TAU; f.position.set(Math.cos(a) * 0.04, 0.07, Math.sin(a) * 0.04); f.visible = false; g.add(f); fl.push(f); }
    let t = 0; const P = new THREE.Vector3(s.x, s.y + 0.07, s.z);
    D.tick((dt) => { if (t <= 0) return; t -= dt; for (const [i, f] of fl.entries()) { f.visible = t > 0; const k = 0.8 + Math.sin(D.t * 11 + i) * 0.2; f.scale.set(0.03 * k, 0.07 * k * Math.min(1, t / 2), 1); } }, P, 8);
    D.taps.add({ pos: P, r: 0.1, onTap: () => { if (t > 0) return; t = 9; D.snd('match', P, 0.6); later(() => D.snd('sizzle', P, 0.4), 300); toast(D, '🔥 Brandy\'s lit! (Nan\'s turned the big light off for it.)', 3); } }); return true; });
  run('M64', 'muddy footprints in from the garden', () => { const M = D.map, tex = ownTex(64, 128, (g) => { g.fillStyle = 'rgba(80,55,30,0.9)'; g.beginPath(); g.ellipse(32, 40, 15, 24, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(32, 98, 12, 15, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,0)'; });
    const N = 40, list = []; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.22), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.visible = false; m.userData.details = true; D.scene.add(m); list.push({ m, a: 0 }); }
    let k = 0, mud = 0, last = null, side = 1, d = 0, fade = 0;
    D.tick((dt) => { const p = D.player.head, ins = D.room.indoors(p.x, p.z);
      if (!ins) { const i = M.idx(p.x, p.z); if (i >= 0 && M.floor[i] < 0.05 && Math.abs(M.top[i] - M.floor[i]) < 0.03) mud = Math.min(10, mud + dt * 2); }
      if (last) { const dd = Math.hypot(p.x - last.x, p.z - last.z); if (ins && mud > 0 && dd > 0.001) { d += dd; if (d > 0.62) { d = 0; side = -side; mud -= 1; const a = Math.atan2(p.x - last.x, p.z - last.z), x = p.x + Math.cos(a) * 0.09 * side, z = p.z - Math.sin(a) * 0.09 * side, i = M.idx(x, z);
        if (i >= 0 && M.isFloor(i)) { const f = list[k]; k = (k + 1) % N; f.m.visible = true; f.m.position.set(x, M.top[i] + 0.003, z); f.m.rotation.z = a + Math.PI; f.a = 0.55; f.m.material.opacity = 0.55; if (Math.random() < 0.2) { const kr = who(D, 'karen'); if (kr && kr.distToPlayer < 9) kr.say(pick(['SHOES! Off! Now!', 'I\'ve just done that floor!', 'Were you born in a barn?']), 3); } } } } }
      last = { x: p.x, z: p.z };
      if ((fade += dt) > 2) { fade = 0; for (const f of list) if (f.a > 0) { f.a -= 0.012; f.m.material.opacity = Math.max(0, f.a); if (f.a <= 0) f.m.visible = false; } } }); return true; });
  P2('M65', 'party popper streamers on the table', [A.table, A.ct], 0.4, 0.3, 0.04, { lo: 0.35, hi: 1.0 }, (b) => { const R = rng(12);
    for (let k = 0; k < 7; k++) { const pts = []; let x = (R() - 0.5) * 0.2, z = (R() - 0.5) * 0.15; for (let i = 0; i <= 14; i++) { x += (R() - 0.5) * 0.05; z += (R() - 0.5) * 0.05; pts.push(new THREE.Vector3(clamp(x, -0.18, 0.18), 0.003 + R() * 0.006, clamp(z, -0.13, 0.13))); } b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.0018, 3), [0xff3060, 0x30c0ff, 0xffd030, 0x60e060, 0xff8030, 0xc060ff, 0xffffff][k], [0, 0, 0], [0, 0, 0], [1, 0.5, 1]); }
    b.cyl(0.012, 0.004, 0.05, 0.12, 0.012, 0.08, 0xd4af37, 10, [0, 0, Math.PI / 2]); });
  function P2(id, name, list, w, d, h, o, model) { run(id, name, () => { const s = spot(D, list, w, d, h, o); if (!s) return 'no clear surface for it'; const b = D.builder(); model(b, s); put(D, b, s.x, s.y, s.z, s.ry); return true; }); }
  P2('M66', 'a jigsaw half done on a tray', [A.table, A.ct, A.spare], 0.5, 0.36, 0.04, { lo: 0.35, hi: 1.0 }, (b) => {
    if (b.thing('jigsaw')) return;
    const pic = print(D, 256, 180, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a5a'); gr.addColorStop(1, '#6a8ac8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f4f4'; g.fillRect(0, h * 0.7, w, h * 0.3); g.fillStyle = '#c8402a'; g.fillRect(70, 80, 110, 60); g.beginPath(); g.moveTo(60, 80); g.lineTo(125, 40); g.lineTo(190, 80); g.fill(); g.fillStyle = '#ffd860'; g.fillRect(90, 100, 18, 18); g.fillRect(145, 100, 18, 18);
      g.fillStyle = '#e8dcc0'; for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) if ((i + j * 3) % 5 > 2 && j > 1) g.fillRect(i * 32, j * 30, 32, 30); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); } for (let j = 0; j <= 6; j++) { g.beginPath(); g.moveTo(0, j * 30); g.lineTo(w, j * 30); g.stroke(); } });
    b.box(0.48, 0.012, 0.34, 0, 0.006, 0, 0x8a5a32); for (const s of [-1, 1]) { b.box(0.48, 0.02, 0.01, 0, 0.016, s * 0.165, 0x7a4a22); b.box(0.01, 0.02, 0.34, s * 0.235, 0.016, 0, 0x7a4a22); } b.flat(pic, 0.4, 0.28, 0, 0.0125, 0, 0);
    const R = rng(21); for (let i = 0; i < 14; i++) b.box(0.03, 0.002, 0.026, (R() - 0.5) * 0.4, 0.0135, (R() - 0.5) * 0.26, [0x1a2a5a, 0xf4f4f4, 0xc8402a, 0x6a8ac8][i % 4], [0, R() * 3, 0]); });
  P2('M67', 'a game of rummy half played', [A.table, A.ct], 0.36, 0.26, 0.03, { lo: 0.35, hi: 1.0 }, (b) => {
    if (b.thing('playing-cards')) return;
    const back = print(D, 64, 96, (g, w, h) => { g.fillStyle = '#b01828'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 14); g.lineTo(w, i * 14 + 20); g.stroke(); } });
    const face = (t, red) => print(D, 64, 96, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = red ? '#c8102e' : '#111'; g.font = 'bold 22px Georgia'; g.fillText(t, 6, 24); g.font = '40px Georgia'; g.textAlign = 'center'; g.fillText(red ? '♥' : '♠', w / 2, h / 2 + 18); });
    for (let i = 0; i < 6; i++) b.box(0.063, 0.0012 * (i + 1), 0.089, -0.12, 0.0006 * (i + 1), 0, 0xb01828); b.flat(back, 0.062, 0.088, -0.12, 0.0075, 0, 0);
    [['7', 1], ['8', 1], ['9', 1], ['K', 0], ['K', 0], ['K', 1]].forEach(([t, r], i) => b.flat(face(t, r), 0.062, 0.088, 0.0 + (i % 3) * 0.025 + Math.floor(i / 3) * 0.1, 0.0012 + i * 0.0003, -0.04 + Math.floor(i / 3) * 0.02, 0.1 - Math.floor(i / 3) * 0.2)); });
  // THE LEVEL'S OWN LAMPS (room.anchors.lamps): tap one and it goes off (its bulb, its glow), tap again and it's on
  const AL = (D.room.anchors && D.room.anchors.lamps) || [];
  if (AL.length) run('M42b', "the house's lamps switch on and off", () => {
    const M4 = new THREE.Matrix4(), V = new THREE.Vector3(); let n = 0;
    for (const L of AL) { const b = L.bulb || { x: L.x, y: L.y - 0.1, z: L.z }, B = new THREE.Vector3(b.x, b.y, b.z), hit = [];
      D.scene.traverse(o => { if (o.isInstancedMesh && !o.userData.details && o.count < 400) { o.updateWorldMatrix(true, false); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M4); V.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld); if (V.distanceTo(B) < 0.12) { const c = new THREE.Color(); if (o.instanceColor) o.getColorAt(i, c); hit.push({ o, i, m: M4.clone(), c }); } } }
        const g = o.geometry; if (o.isMesh && g && g.isInstancedBufferGeometry && g.attributes.iPos && g.attributes.iColor) { o.updateWorldMatrix(true, false); const P = g.attributes.iPos, C = g.attributes.iColor; for (let i = 0; i < g.instanceCount; i++) { V.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(o.matrixWorld); if (V.distanceTo(B) < 0.35) hit.push({ g, i, c: [C.getX(i), C.getY(i), C.getZ(i)] }); } } });
      let on = true; const set = () => { for (const h of hit) { if (h.o) { if (h.o.instanceColor && !h.o.userData.lampBalls) { h.o.setColorAt(h.i, on ? h.c : new THREE.Color(0x3a3020)); h.o.instanceColor.needsUpdate = true; } else { h.o.setMatrixAt(h.i, on ? h.m : M4.makeScale(0, 0, 0)); h.o.instanceMatrix.needsUpdate = true; } } else { h.g.attributes.iColor.setXYZ(h.i, ...(on ? h.c : [0, 0, 0])); h.g.attributes.iColor.needsUpdate = true; } } };
      D.taps.add({ pos: B, r: Math.max(0.14, (L.shadeR || 0.14) + 0.04), onTap: () => { on = !on; set(); D.snd('click', B, 0.6); } }); n++; }
    D.lastPos = [AL[0].x, AL[0].y, AL[0].z]; return n ? true : 'no lamps'; });
  run('M68', 'a Santa hat on the lamp', () => {
    const tl = AL.find(l => l.kind === 'table') || AL[0];
    if (!lampTop && tl) { const b = D.builder(), y = 0; if (b.thing('xd-santa-hat', [0, -0.012, 0])) { put(D, b, tl.x, tl.y, tl.z, Math.random() * TAU); return true; } b.geo(new THREE.ConeGeometry(0.08, 0.17, 16), 0xc8102e, [0.02, y + 0.07, 0], [0, 0, -0.45]); b.geo(new THREE.TorusGeometry(0.075, 0.016, 8, 18), 0xffffff, [0, y, 0], [Math.PI / 2, 0, 0]); b.sph(0.022, 0.1, y + 0.12, 0, 0xffffff); put(D, b, tl.x, tl.y, tl.z, Math.random() * TAU); return true; }
    if (!lampTop) return 'no lamp for it'; const g = lampTop.g, b = D.builder();
    if (!b.thing('xd-santa-hat', [0, lampTop.y - 0.012, 0])) { b.geo(new THREE.ConeGeometry(0.08, 0.17, 16), 0xc8102e, [0.02, lampTop.y + 0.07, 0], [0, 0, -0.45]); b.geo(new THREE.TorusGeometry(0.075, 0.016, 8, 18), 0xffffff, [0, lampTop.y + 0.0, 0], [Math.PI / 2, 0, 0]); b.sph(0.022, 0.1, lampTop.y + 0.12, 0, 0xffffff); }
    g.add(b.mesh(D.atlas)); return true; });
  P2('M69', 'Christmas socks and a jumper drying on the airer', [A.util, A.spare, A.bed], 0.7, 0.5, 1.0, { floor: true }, (b) => {
    for (const s of [-1, 1]) { b.box(0.012, 0.9, 0.012, s * 0.32, 0.45, 0.2, 0xe8e8e8, [0.25, 0, 0]); b.box(0.012, 0.9, 0.012, s * 0.32, 0.45, -0.2, 0xe8e8e8, [-0.25, 0, 0]); }
    for (let i = 0; i < 5; i++) b.cyl(0.004, 0.004, 0.64, 0, 0.84, -0.14 + i * 0.07, 0xe8e8e8, 6, [0, 0, Math.PI / 2]);
    b.box(0.5, 0.004, 0.36, 0, 0.6, 0, 0x1e5a2a, [0, 0, 0]); for (let k = 0; k < 2; k++) { b.box(0.5, 0.3, 0.004, 0, 0.7, -0.14 + k * 0.28, 0x1e5a2a); } for (let i = 0; i < 6; i++) b.box(0.06, 0.06, 0.006, -0.2 + i * 0.08, 0.72, 0.143, [0xffffff, 0xc8102e][i % 2]);      // the Christmas jumper draped over
    for (let i = 0; i < 4; i++) { const x = -0.25 + i * 0.16, c = [0xc8102e, 0x2a8a3a, 0xf0d020, 0x8a1aa0][i]; b.box(0.05, 0.14, 0.008, x, 0.77, -0.0, c); b.box(0.05, 0.03, 0.06, x, 0.69, 0.025, c); b.box(0.052, 0.02, 0.009, x, 0.82, 0, 0xffffff); }
  });
  P2('M70', "the biscuit tin (that's Nan's sewing kit)", [A.spare, A.lounge && [...A.lounge, 2.4], A.bed], 0.32, 0.24, 0.1, { lo: 0.3, hi: 1.2 }, (b) => {
    b.cyl(0.1, 0.1, 0.06, -0.05, 0.03, 0, 0x1e3a8a, 26); b.cyl(0.092, 0.092, 0.003, -0.05, 0.058, 0, 0xd8d0c0, 26); const R = rng(14);
    for (let i = 0; i < 9; i++) b.cyl(0.012, 0.012, 0.03, -0.05 + Math.cos(i * 0.7) * (0.02 + i * 0.006), 0.073, Math.sin(i * 0.7) * (0.02 + i * 0.006), [0xc8102e, 0x2a8a3a, 0xf0d020, 0x1e5ac8, 0xffffff, 0x1a1a1a][i % 6], 10);
    b.box(0.07, 0.004, 0.012, -0.03, 0.062, 0.05, 0xc0c4c8, [0, 0.3, 0]); b.geo(new THREE.SphereGeometry(0.02, 10, 6, 0, TAU, 0, Math.PI / 2), 0xd01818, [-0.1, 0.06, -0.04]);      // scissors, the pin cushion
    b.cyl(0.105, 0.105, 0.014, 0.12, 0.007, 0.02, 0x1e3a8a, 26); const lid = print(D, 128, 128, (g, w, h) => { g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#d4af37'; g.font = 'italic bold 18px Georgia'; g.textAlign = 'center'; g.fillText('Butter', w / 2, 52); g.fillText('Cookies', w / 2, 74); g.strokeStyle = '#d4af37'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, 54, 0, TAU); g.stroke(); });
    b.flat(lid, 0.19, 0.19, 0.12, 0.0145, 0.02, 0);
    return; });
}
