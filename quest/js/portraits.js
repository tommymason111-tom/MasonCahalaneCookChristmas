// Family photos taken of the characters themselves: each photo slot is a canvas texture in the level; once the
// models have loaded, the people (the game's own skinned bodies) are POSED together, photographed offscreen, and
// printed onto the canvas over a painted backdrop with a caption (see paintPhotos).
import * as THREE from 'three';
import { letGo } from './letgo.js';
import { ver, drawKept, keep } from './piccache.js';
import { quality } from './quality.js';
import { onLeave } from './pace.js';
// (FASTER LOADING, perf agent: each photo, once taken, is kept on the device (piccache.js) and simply drawn back the next
// time, so the photo shoot (and loading your own model just for it) only happens the first time. The key is everything a
// photo depends on: who's in it, the backdrop, the caption, the pose, its size, the quality tier, and the fingerprints of
// the code that skins and poses the family)
const PHOTO_V = () => ver('js/portraits.js', 'js/ragdoll.js', 'js/xmas/family.js', 'js/squad.js', 'js/quality.js', 'js/hands.js', 'js/xmas/grips.js') + '|' + quality.buildTier;
const photoKey = (s) => { const grp = ['photo', s.who.join('+'), s.bg, s.caption, s.pose || '', s.canvas.width + 'x' + s.canvas.height].join('|'); return [grp, grp + '|' + PHOTO_V()]; };

const BACKDROPS = {
  studio: (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h / 2, w * 0.8); gr.addColorStop(0, '#9aa8b8'); gr.addColorStop(1, '#3a4656'); g.fillStyle = gr; g.fillRect(0, 0, w, h); },
  beach: (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#5aa8e8'); s.addColorStop(0.55, '#bfe4fa'); s.addColorStop(0.56, '#2a7ab8'); s.addColorStop(0.7, '#3a9ad0'); s.addColorStop(0.71, '#f0d8a0'); s.addColorStop(1, '#e0c080'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(w * 0.85, h * 0.15, 18, 0, 7); g.fill(); },
  xmas: (g, w, h) => { g.fillStyle = '#5a1a1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e5a2a'; g.beginPath(); g.moveTo(w * 0.85, h * 0.1); g.lineTo(w * 1.05, h * 0.8); g.lineTo(w * 0.65, h * 0.8); g.fill(); for (let i = 0; i < 40; i++) { g.fillStyle = ['#ffd400', '#ff5252', '#80d8ff', '#fff'][i % 4]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h * 0.6, 2.5, 0, 7); g.fill(); } },
  gym: (g, w, h) => { g.fillStyle = '#2a2a2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#444'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 3, h); g.fillStyle = '#c62828'; g.fillRect(0, h * 0.12, w, 10); g.fillStyle = '#111'; for (const x of [w * 0.12, w * 0.88]) { g.beginPath(); g.arc(x, h * 0.55, 26, 0, 7); g.fill(); } },
  lake: (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#a8c8e0'); s.addColorStop(0.45, '#e0eef6'); s.addColorStop(0.46, '#4a6a3a'); s.addColorStop(0.55, '#3a6a8a'); s.addColorStop(1, '#2a5a7a'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#2e4a2a'; for (let x = 0; x < w; x += 14) { g.beginPath(); g.moveTo(x, h * 0.46); g.lineTo(x + 7, h * 0.3 - (x % 3) * 6); g.lineTo(x + 14, h * 0.46); g.fill(); } },
};
// draw a placeholder straight away (so the frame never looks empty) and return a slot
// poses: every photo is a moment, not a line-up. huddle (squeezed in, leaning together), cheers (glasses raised), hats
// (Santa hats, tipped), selfie (tilted, close, everyone leaning in), antlers (reindeer headbands), crowns (cracker hats,
// heads at silly angles). Nan always has a chocolate. A slot can ask for one ({ pose }); otherwise one's picked from it.
export const POSES = ['huddle', 'cheers', 'hats', 'selfie', 'antlers', 'crowns'];
export function photoSlot(w, h, { who, bg = 'studio', caption = '', pose = null }) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  (BACKDROPS[bg] || BACKDROPS.studio)(g, w, h); g.fillStyle = '#f4f2ec'; g.fillRect(0, h - 26, w, 26);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas: c, tex, who, bg, caption, pose };
}

// THE PHOTOS ARE TAKEN OF THE GAME'S OWN CHARACTERS: each person is the same skinned body the family walk about as (a
// Ragdoll with their model skinned on it the game's own way, so a photo always matches them in the game), stood in a
// little studio and POSED with the ragdoll's own pose API (rag.aim on every limb, set relative to the body). Arms that
// reach for something (a shoulder, a hip, a glass held up, a chocolate held in front) are placed with a two-bone solve,
// so hands land where they should and no arm goes through anybody. Every photo is rendered once, at load, then the
// studio's thrown away: nothing runs per frame.
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
// the elbow for an arm from S to a hand at T (lengths L1, L2), bending toward pole
function elbowFor(S, T, L1, L2, pole, out) {
  const D = _a.subVectors(T, S), dist = Math.min(D.length(), (L1 + L2) * 0.995), dir = D.normalize();
  const x = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
  const side = _b.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
  return out.copy(S).addScaledVector(dir, x).addScaledVector(side, h);
}
// the world position of a part's joint (def.a) and its end (def.b), from the ragdoll's forward kinematics
const jointOf = (rag, name, end, out) => { const i = rag.defs.findIndex(d => d.name === name), d = rag.defs[i], f = rag._fk[i]; return out.copy(end ? d.b : d.a).sub(d.center).applyQuaternion(f.q).add(f.p); };
// reach a hand (side 'L' / 'R') to a world point T, the elbow toward pole (a direction)
function reach(rag, side, T, pole) {
  rag.computeFK(rag._fk);
  const u = rag.defs.find(d => d.name === 'uArm' + side), l = rag.defs.find(d => d.name === 'lArm' + side), L1 = u.a.distanceTo(u.b), L2 = l.a.distanceTo(l.b);
  const S = jointOf(rag, 'uArm' + side, false, new THREE.Vector3()), E = elbowFor(S, T, L1, L2, pole, new THREE.Vector3());
  const d1 = _c.subVectors(E, S), d2 = _d.subVectors(T, E); rag.aim('uArm' + side, d1.x, d1.y, d1.z); rag.aim('lArm' + side, d2.x, d2.y, d2.z);
}
const curl = (rag, side, k) => { const hp = rag.handPose && rag.handPose['lArm' + side]; if (hp) { hp.curl = k; hp.mid = k; } };
// an arm left loose by the side, a little bent
function relaxed(rag, side, j = 0) { const s = side === 'L' ? 1 : -1; rag.aim('uArm' + side, s * (0.12 + j * 0.05), -1, 0.04); rag.aim('lArm' + side, s * 0.06, -1, 0.2 + j * 0.1); curl(rag, side, 0.25); }

// opts.rags: { model url: a Ragdoll that's already loaded } (main.js lends the family's own, so nobody's model is skinned a
// second time just for the photos: that used to be a second full load of everyone, in the first seconds of play). Each one
// lent is stood in the studio for its photos, then put back exactly where and how it was. opts.pause: awaited between photos
export async function paintPhotos(renderer, slots, opts = {}) {
  const lent = opts.rags || {}, borrowed = new Map(), pause = opts.pause || (() => new Promise(r => setTimeout(r, 0)));
  // (FASTER LOADING: keptOnly puts up just the photos kept from last time, straight away, and hands back the ones still to
  // be taken: main.js takes those once everyone's arrived, while you're already playing)
  const keptOnly = !!opts.keptOnly, left = [];
  const [{ Ragdoll, FLOOR }, { SQUAD }, CANNON] = await Promise.all([import('./ragdoll.js'), import('./squad.js'), import('cannon-es')]);
  const physics = { world: new CANNON.World(), STEP: 1 / 60 };
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 2.1)); const key = new THREE.DirectionalLight(0xfff4e8, 1.7); key.position.set(-1.5, 2.5, 4); scene.add(key); const rim = new THREE.DirectionalLight(0xdde8ff, 0.6); rim.position.set(2, 2, -2); scene.add(rim);
  const props = new THREE.Group(); scene.add(props);
  const defOf = (url) => Object.values(SQUAD).find(d => d.model === url);
  const borrow = (r) => { if (borrowed.has(r)) return r; const hp = {}; for (const sd of ['L', 'R']) { const h = r.handPose && r.handPose['lArm' + sd]; if (h) hp[sd] = { curl: h.curl, mid: h.mid }; }
    borrowed.set(r, { parent: r.group.parent, visible: r.group.visible, root: r.root.clone(), yaw: r.yaw, bob: r.bob, shiftZ: r.shiftZ, swayX: r.swayX, mode: r.mode, hp,
      pose: Object.fromEntries(Object.entries(r.pose).map(([k, q]) => [k, q.clone()])), constrain: r.constrain, legIK: r.legIK, fc: r.mesh ? r.mesh.frustumCulled : false });
    r.constrain = null; r.legIK = null;      // (no walls or planted feet in the studio)
    if (r.mode !== 'anim') r.setMode('anim'); r.animate(0);      // (stood on the studio's floor, not the house's: otherwise what they're holding is put where their hands would've been there)
    scene.add(r.group); r.group.visible = false; return r; };
  const giveBack = (r, b) => { for (const k in b.pose) r.pose[k].copy(b.pose[k]); for (const sd in b.hp) { const h = r.handPose['lArm' + sd]; h.curl = b.hp[sd].curl; h.mid = b.hp[sd].mid; }
    r.constrain = b.constrain; r.legIK = b.legIK; r.bob = b.bob; r.shiftZ = b.shiftZ; r.swayX = b.swayX; if (r.mesh) r.mesh.frustumCulled = b.fc;
    if (b.parent) b.parent.add(r.group); r.group.visible = b.visible; r.placeAt(b.root.x, b.root.z, b.yaw); r.sync(); };
  const rags = {}, getRag = (url) => rags[url] || (rags[url] = (async () => { if (lent[url] && lent[url].modelLoaded) return borrow(lent[url]);
    const def = defOf(url); if (!def) return null; const r = new Ragdoll(scene, physics, def.modelBody); await r.loadModel(def.model); if (def.shoes) r.wearShoes(def.shoes); r.animate(0); r.group.visible = false; return r; })().catch(() => null));
  try { await paintPortraits(renderer, keptOnly); } catch (e) { console.warn('portraits', e); }      // (Grandad's, from his model)
  const floorWas = FLOOR.at; FLOOR.at = null;
  try {
    for (const s of slots) {
      if (opts.stop && opts.stop()) break;      // (you've left this house: the rest are taken next time)
      const [pgrp, pkey] = photoKey(s);
      if (drawKept(pkey, s.canvas)) { s.tex.needsUpdate = true; if (s.onPaint) s.onPaint(s); continue; }      // (taken last time: no photo shoot)
      if (keptOnly) { left.push(s); continue; }
      const list = []; for (const u of s.who) { const r = await getRag(u); if (r) list.push({ u, r, joan: /joan/.test(u) }); }
      if (!list.length) continue;
      let hsh = 0; for (const ch of s.who.join() + s.caption + s.bg) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
      const rnd = () => (hsh = (hsh * 1103515245 + 12345) >>> 0) / 4294967296;
      const n = list.length, scene0 = s.pose || (n === 1 ? ['wave', 'glass', 'thumbs', 'hips', 'smile', 'selfie'][Math.floor(rnd() * 6)] : ['hug', 'hug', 'cheers', 'cracker', 'mixed'][Math.floor(rnd() * 5)]);
      // stand them in a row facing the camera (+z), shoulder to shoulder, the middle ones a touch further back
      let x = 0; const gap = scene0 === 'hug' ? 0.46 : 0.55;
      list.forEach((p, i) => { const k = p.r.height / 1.68; p.x = x; x += gap * Math.max(0.9, k); });
      const mid = x - gap; list.forEach((p, i) => { p.x -= mid / 2; p.z = -Math.abs(i - (n - 1) / 2) * 0.06; });
      while (props.children.length) props.remove(props.children[0]);
      const prop = (g, col, pos, rot = [0, 0, 0]) => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: col })); m.position.copy(pos); m.rotation.set(...rot); props.add(m); return m; };
      const flute = () => new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.004, 0.01], [0.004, 0.09], [0.022, 0.12], [0.026, 0.22], [0, 0.22]].map(([a, b]) => new THREE.Vector2(a, b)), 14);
      for (const p of list) { const r = p.r; for (const nm in r.pose) r.pose[nm].identity(); for (const sd of ['L', 'R']) curl(r, sd, 0);
        r.yaw = 0; r.root.set(p.x, 0, p.z); r.bob = 0; r.shiftZ = 0; r.swayX = 0;
        r.aim('uLegL', 0.03, -1, 0); r.aim('lLegL', 0.02, -1, 0.02); r.aim('uLegR', -0.03, -1, 0); r.aim('lLegR', -0.02, -1, 0.02);
        r.group.visible = true; }
      const at = (p, name, end) => { p.r.computeFK(p.r._fk); return jointOf(p.r, name, end, new THREE.Vector3()); };
      const handT = (p, sd) => { p.r.computeFK(p.r._fk); return jointOf(p.r, 'lArm' + sd, true, new THREE.Vector3()); };
      const solo = (p, kind, side = rnd() < 0.5 ? 'L' : 'R') => { const r = p.r, o = side === 'L' ? 'R' : 'L', sg = side === 'L' ? 1 : -1, ch = at(p, 'chest', true), pel = at(p, 'pelvis', false), k = r.height / 1.68;
        if (p.joan) kind = 'choc';
        switch (kind) {
          case 'wave': r.aim('uArm' + side, sg * 0.55, 0.6, 0.15); r.aim('lArm' + side, sg * 0.1, 1, 0.12); relaxed(r, o); break;
          case 'glass': reach(r, side, ch.clone().add(new THREE.Vector3(sg * 0.2 * k, 0.12 * k, 0.3 * k)), new THREE.Vector3(sg, -1, 0)); curl(r, side, 0.8); relaxed(r, o); prop(flute(), 0xe8d27a, handT(p, side).add(new THREE.Vector3(0, -0.06, 0.02))); break;
          case 'thumbs': reach(r, side, ch.clone().add(new THREE.Vector3(sg * 0.24 * k, -0.12 * k, 0.32 * k)), new THREE.Vector3(sg, -1, -0.2)); curl(r, side, 1); relaxed(r, o);
            prop(new THREE.CapsuleGeometry(0.012 * k, 0.035 * k, 4, 8), 0xd8a888, handT(p, side).add(new THREE.Vector3(0, 0.05 * k, 0.02))); break;
          case 'hips': for (const sd of ['L', 'R']) { const g = sd === 'L' ? 1 : -1; reach(r, sd, pel.clone().add(new THREE.Vector3(g * 0.2 * k, 0.04 * k, 0.03)), new THREE.Vector3(g, 0.1, -0.4)); curl(r, sd, 0.5); } break;
          case 'selfie': reach(r, side, at(p, 'head', true).add(new THREE.Vector3(sg * 0.3 * k, -0.02, 0.5 * k)), new THREE.Vector3(sg, -1, 0)); curl(r, side, 0.7); relaxed(r, o);
            prop(new THREE.BoxGeometry(0.075, 0.15, 0.01), 0x1a1a1c, handT(p, side).add(new THREE.Vector3(0, 0.04, 0.02))); break;
          case 'cheers': reach(r, side, at(p, 'head', true).add(new THREE.Vector3(-p.x * 0.35 + sg * 0.05, 0.05, 0.3 * k)), new THREE.Vector3(sg, -0.6, 0)); curl(r, side, 0.8); relaxed(r, o); prop(flute(), rnd() < 0.5 ? 0xe8d27a : 0xf6e7a8, handT(p, side).add(new THREE.Vector3(0, -0.07, 0.02)), [0, 0, -sg * 0.2]); break;
          case 'choc': { const T = ch.clone().add(new THREE.Vector3(0, -0.2 * k, 0.28 * k)); for (const sd of ['L', 'R']) { const g = sd === 'L' ? 1 : -1; reach(r, sd, T.clone().add(new THREE.Vector3(g * 0.09, 0, 0)), new THREE.Vector3(g, -1, -0.3)); curl(r, sd, 0.6); }
            prop(new THREE.BoxGeometry(0.2, 0.07, 0.03), 0x5a1a8a, T.clone().add(new THREE.Vector3(0, 0.02, 0.03))); prop(new THREE.BoxGeometry(0.08, 0.072, 0.032), 0x6a3a1a, T.clone().add(new THREE.Vector3(0.05, 0.02, 0.031))); break; }
          default: relaxed(r, 'L', rnd()); relaxed(r, 'R', rnd());
        } };
      // a little life in everyone: a turn toward the middle, the head tipped, the weight on one side
      for (const p of list) { const c = n > 1 ? -Math.sign(p.x) * Math.min(0.25, Math.abs(p.x) * 0.4) : (rnd() - 0.5) * 0.3;
        p.r.pose.chest.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.06, c, (rnd() - 0.5) * 0.08)); p.r.pose.head.setFromEuler(new THREE.Euler((rnd() - 0.6) * 0.15, c * 1.3, (rnd() - 0.5) * 0.25 - (n > 1 ? Math.sign(p.x) * 0.08 : 0)));
        p.r.pose.pelvis.setFromEuler(new THREE.Euler(0, c * 0.5, (rnd() - 0.5) * 0.04)); }
      if (n === 1) solo(list[0], scene0);
      else if (scene0 === 'cheers') list.forEach((p, i) => solo(p, 'cheers', p.x < 0 ? 'L' : 'R'));
      else if (scene0 === 'cracker') { for (let i = 0; i < n; i++) { const p = list[i]; if (p.joan) { solo(p, 'choc'); continue; } const q = list[i % 2 ? i - 1 : i + 1];
          if (!q || q.joan) { solo(p, ['wave', 'glass'][i % 2]); continue; } const mid2 = at(p, 'chest', true).add(at(q, 'chest', true)).multiplyScalar(0.5).add(new THREE.Vector3(0, -0.12, 0.35)), sd = q.x > p.x ? 'L' : 'R', g = sd === 'L' ? 1 : -1;
          reach(p.r, sd, mid2.clone().add(new THREE.Vector3(-g * 0.12, 0, 0)), new THREE.Vector3(-g * 0.3, -1, 0)); curl(p.r, sd, 0.9); relaxed(p.r, sd === 'L' ? 'R' : 'L');
          if (i % 2 === 0) { const c2 = prop(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 12), 0xc8102e, mid2, [0, 0, Math.PI / 2]); for (const e of [-1, 1]) prop(new THREE.CylinderGeometry(0.02, 0.03, 0.06, 12), 0xd4af37, mid2.clone().add(new THREE.Vector3(e * 0.15, 0, 0)), [0, 0, Math.PI / 2]); void c2; } } }
      else {      // the hug: arms over the shoulders (or round the waist) of the one beside; the outer arms free
        for (let i = 0; i < n; i++) { const p = list[i]; if (p.joan) { solo(p, 'choc'); continue; }
          const used = {};
          for (const [q, sd] of [[list[i + 1], 'L'], [list[i - 1], 'R']]) { if (!q) continue; const g = sd === 'L' ? 1 : -1, k = q.r.height / 1.68;
            if (sd === 'L' || q.joan) { const shq = at(q, 'uArm' + (sd === 'L' ? 'R' : 'L'), false), top = shq.add(new THREE.Vector3(g * 0.04, 0.06 * k, -0.07 * k)); reach(p.r, sd, top, new THREE.Vector3(0, 0.3, -1)); curl(p.r, sd, 0.4); }
            else { const wq = at(q, 'pelvis', false).add(new THREE.Vector3(Math.sign(p.x - q.x) * 0.1 * k, 0.16 * k, -0.13 * k));      /* (round the near side of their waist, just behind) */ reach(p.r, sd, wq, new THREE.Vector3(0, -0.4, -1)); curl(p.r, sd, 0.3); }
            used[sd] = 1; }
          for (const sd of ['L', 'R']) if (!used[sd]) { const r = p.r, g = sd === 'L' ? 1 : -1, pick = scene0 === 'mixed' ? ['wave', 'glass', 'thumbs', 'hips'][Math.floor(rnd() * 4)] : ['hips', 'side', 'glass', 'wave'][Math.floor(rnd() * 4)];
            if (pick === 'hips') { reach(r, sd, at(p, 'pelvis', false).add(new THREE.Vector3(g * 0.2 * r.height / 1.68, 0.04, 0.03)), new THREE.Vector3(g, 0.1, -0.4)); curl(r, sd, 0.5); }
            else if (pick === 'wave') { r.aim('uArm' + sd, g * 0.55, 0.6, 0.15); r.aim('lArm' + sd, g * 0.1, 1, 0.12); }
            else if (pick === 'glass' || pick === 'thumbs') { const ch = at(p, 'chest', true); reach(r, sd, ch.add(new THREE.Vector3(g * 0.22, pick === 'glass' ? 0.1 : -0.12, 0.3)), new THREE.Vector3(g, -1, 0)); curl(r, sd, 0.9); if (pick === 'glass') prop(flute(), 0xe8d27a, handT(p, sd).add(new THREE.Vector3(0, -0.06, 0.02))); }
            else relaxed(r, sd); } } }
      // (the older scans (arms held against the body, or up, when they were scanned) can't take an arm right up over the head:
      // the elbow is kept down below the shoulder, the forearm still up for a wave or a glass)
      for (const p of list) if (/(karen|charli|tommy|paul)\.glb/.test(p.u)) for (const sd of ['L', 'R']) { const r = p.r, n = 'uArm' + sd, d = _c.copy(r.parts[n].def.dir).applyQuaternion(r.pose[n]);
        if (d.y > -0.1) { const g = sd === 'L' ? 1 : -1, ln = 'lArm' + sd, f = _d.copy(r.parts[ln].def.dir).applyQuaternion(r.pose[ln]); const h0 = handT(p, sd).clone();
          r.aim(n, g * 0.22, -0.9, 0.38); if (f.y > -0.2) r.aim(ln, g * 0.12, 0.85, 0.5);
          const h1 = handT(p, sd); for (const m of props.children) if (m.position.distanceTo(h0) < 0.3) m.position.add(_a.subVectors(h1, h0)); } }      // (whatever was in that hand comes down with it)      // (an elbow-down wave, a glass held up from the elbow)
      for (const p of list) { p.r.animate(0); p.r.sync(); if (p.r.mesh) p.r.mesh.frustumCulled = false; }
      // frame them: from just over the tallest head down to the hips (or the knees for one person), wide enough for everyone
      let top = 0, x0 = Infinity, x1 = -Infinity, hipY = Infinity; for (const p of list) { top = Math.max(top, at(p, 'head', true).y); hipY = Math.min(hipY, at(p, 'pelvis', false).y); x0 = Math.min(x0, p.x - 0.3); x1 = Math.max(x1, p.x + 0.3);
        for (const sd of ['L', 'R']) { const h = at(p, 'lArm' + sd, true); top = Math.max(top, h.y + 0.06); x0 = Math.min(x0, h.x - 0.08); x1 = Math.max(x1, h.x + 0.08); } }      // (hands and all: a wave's never cut off)
      for (const m of props.children) top = Math.max(top, m.position.y + 0.12);
      const W = s.canvas.width, Hh = s.canvas.height, ph = Hh - 26, aspect = W / ph, yTop = top + 0.08, yBot = n === 1 ? hipY * 0.6 : hipY * 0.92;
      const fh = yTop - yBot, fw = Math.max(fh * aspect, (x1 - x0) + 0.15), fhh = fw / aspect, cam = new THREE.OrthographicCamera(-fw / 2, fw / 2, fhh / 2, -fhh / 2, 0.01, 30), cy = yTop - fhh / 2;
      cam.position.set((x0 + x1) / 2, cy, 6); cam.lookAt((x0 + x1) / 2, cy, 0); cam.updateProjectionMatrix();
      const rt = new THREE.WebGLRenderTarget(W, ph); rt.texture.colorSpace = THREE.SRGBColorSpace;
      const prevRT = renderer.getRenderTarget(), prevXR = renderer.xr.enabled, prevC = new THREE.Color(), prevA = renderer.getClearAlpha(); renderer.getClearColor(prevC);
      renderer.xr.enabled = false; renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
      renderer.setRenderTarget(prevRT); renderer.setClearColor(prevC, prevA); renderer.xr.enabled = prevXR;
      for (const p of list) p.r.group.visible = false;
      // read back without stalling: the graphics chip finishes the photo while the page carries on (a plain read waits for it)
      const px = new Uint8Array(W * ph * 4);
      try { await renderer.readRenderTargetPixelsAsync(rt, 0, 0, W, ph, px); } catch (e) { renderer.readRenderTargetPixels(rt, 0, 0, W, ph, px); }
      rt.dispose();
      const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = ph; const tg = tmp.getContext('2d'), img = tg.createImageData(W, ph);
      for (let y = 0; y < ph; y++) img.data.set(px.subarray((ph - 1 - y) * W * 4, (ph - y) * W * 4), y * W * 4);   // (flip it the right way up)
      tg.putImageData(img, 0, 0);
      const g = s.canvas.getContext('2d');
      (BACKDROPS[s.bg] || BACKDROPS.studio)(g, W, Hh); g.drawImage(tmp, 0, 0); letGo(tmp);
      g.fillStyle = 'rgba(255,230,190,0.08)'; g.fillRect(0, 0, W, ph);                           // a warm old-photo tint
      g.fillStyle = '#f4f2ec'; g.fillRect(0, ph, W, 26); g.fillStyle = '#3a3a3a'; g.font = 'italic 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.caption, W / 2, Hh - 13, W - 10);
      s.tex.needsUpdate = true; if (s.onPaint) s.onPaint(s); keep(pkey, pgrp, s.canvas);
      await pause();      // (one photo at a time: the loading screen keeps moving)
    }
  } finally {
    FLOOR.at = floorWas;
    for (const k of Object.keys(rags)) { const r = await rags[k]; if (!r) continue; const b = borrowed.get(r);
      if (b) { try { giveBack(r, b); } catch (e) { console.warn('photos: give back', e); } continue; }      // (one of the family's own: back where they were)
      r.dispose(); if (r.mesh) { r.mesh.geometry.dispose(); } }
    while (props.children.length) { const m = props.children[0]; m.geometry.dispose(); m.material.dispose(); props.remove(m); }
  }
  return left;
}

// THE FAMILY'S DOGS, remembered fondly: a painted photo of each (the same two dogs in both of Nan's houses).
// dogPhotoTex('max') : the Masons' little cream-and-brown Shih Tzu, big funny eyes and a topknot with a bow
// dogPhotoTex('archie'): the Cahalanes' black dog, asleep in a patch of sun on the grass
// Returns a CanvasTexture (320 x 250, a caption strip along the bottom, like the wall photos)
export function dogPhotoTex(name, { w = 320, h = 250 } = {}) {
  let sd = name === 'max' ? 11 : 23; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;      // (seeded: the same dog every time)
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), ph = h - 30;
  const heart = (x, y, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + s * 0.3); g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s); g.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); g.fill(); };
  const fur = (x, y, rx, ry, cols, n = 260, len = 7) => { for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()); const px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r; g.strokeStyle = cols[i % cols.length]; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * len * 0.6, py + Math.sin(a) * len + 2); g.stroke(); } };
  if (name === 'max') {
    const bg = g.createRadialGradient(w / 2, ph * 0.4, 10, w / 2, ph / 2, w * 0.7); bg.addColorStop(0, '#f2e6d4'); bg.addColorStop(1, '#b89a7a'); g.fillStyle = bg; g.fillRect(0, 0, w, ph);
    g.fillStyle = '#8a6a8a'; g.fillRect(0, ph * 0.78, w, ph * 0.22);                                                // the cushion he's sat on
    const cx = w / 2, cy = ph * 0.52;
    g.fillStyle = '#e8d8bc'; g.beginPath(); g.ellipse(cx, cy + 50, 70, 52, 0, 0, 7); g.fill(); fur(cx, cy + 50, 68, 50, ['#efe2c8', '#d8c4a0', '#f6ecd8']);      // the body (long cream fur)
    for (const s of [-1, 1]) { g.fillStyle = '#8a5a32'; g.beginPath(); g.ellipse(cx + s * 52, cy + 6, 22, 42, s * 0.25, 0, 7); g.fill(); fur(cx + s * 52, cy + 10, 20, 40, ['#9a6a3a', '#7a4a22', '#b07a44'], 140, 9); }   // the brown ears
    g.fillStyle = '#efe2c8'; g.beginPath(); g.ellipse(cx, cy, 50, 44, 0, 0, 7); g.fill(); fur(cx, cy, 48, 42, ['#f6ecd8', '#e2d0b0', '#d4b48a']);
    g.fillStyle = '#a87444'; g.beginPath(); g.ellipse(cx, cy - 18, 26, 14, 0, 0, 7); g.fill();                     // the brown patch over his eyes
    for (const s of [-1, 1]) { g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(cx + s * 19, cy - 6, 11, 12, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s * 19 - 3, cy - 10, 3.5, 0, 7); g.fill(); g.beginPath(); g.arc(cx + s * 19 + 4, cy - 3, 1.5, 0, 7); g.fill(); }   // BIG FUNNY EYES
    g.fillStyle = '#2a1a14'; g.beginPath(); g.ellipse(cx, cy + 12, 8, 6, 0, 0, 7); g.fill();                       // the nose
    g.strokeStyle = '#6a4a3a'; g.lineWidth = 2; g.beginPath(); g.arc(cx - 5, cy + 20, 5, 0.2, Math.PI - 0.2); g.arc(cx + 5, cy + 20, 5, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#e86a8a'; g.beginPath(); g.ellipse(cx + 2, cy + 28, 5, 7, 0, 0, 7); g.fill();                    // a little tongue
    g.fillStyle = '#efe2c8'; g.beginPath(); g.ellipse(cx, cy - 52, 14, 18, 0, 0, 7); g.fill(); fur(cx, cy - 56, 12, 16, ['#f6ecd8', '#d8c4a0'], 60, 6);   // the topknot...
    g.fillStyle = '#d0304a'; g.beginPath(); g.moveTo(cx, cy - 42); g.lineTo(cx - 16, cy - 50); g.lineTo(cx - 16, cy - 34); g.closePath(); g.fill(); g.beginPath(); g.moveTo(cx, cy - 42); g.lineTo(cx + 16, cy - 50); g.lineTo(cx + 16, cy - 34); g.closePath(); g.fill(); g.beginPath(); g.arc(cx, cy - 42, 4, 0, 7); g.fill();   // ...with its bow
  } else {
    const sky = g.createLinearGradient(0, 0, 0, ph); sky.addColorStop(0, '#8ec0e8'); sky.addColorStop(0.35, '#d8ecf6'); sky.addColorStop(0.36, '#6aa04a'); sky.addColorStop(1, '#4a8a34'); g.fillStyle = sky; g.fillRect(0, 0, w, ph);
    for (let i = 0; i < 900; i++) { g.strokeStyle = rnd() < 0.5 ? '#3a7a2a' : '#7ab45a'; g.lineWidth = 1.2; const x = rnd() * w, y = ph * 0.36 + rnd() * ph * 0.64; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 4, y - 6); g.stroke(); }
    const sun = g.createRadialGradient(w * 0.55, ph * 0.72, 10, w * 0.55, ph * 0.72, 150); sun.addColorStop(0, 'rgba(255,240,170,0.55)'); sun.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = sun; g.fillRect(0, 0, w, ph);   // his patch of sun
    const cx = w * 0.52, cy = ph * 0.72;
    g.fillStyle = '#141414'; g.beginPath(); g.ellipse(cx, cy, 92, 34, -0.05, 0, 7); g.fill(); fur(cx, cy, 90, 32, ['#1a1a1a', '#2a2a2a', '#0e0e0e', '#3a3a38'], 400, 6);      // curled up asleep
    g.beginPath(); g.ellipse(cx - 84, cy + 4, 34, 26, 0.2, 0, 7); g.fill(); fur(cx - 84, cy + 4, 32, 24, ['#1a1a1a', '#2e2e2e'], 160, 5);                                  // the head, resting on his paws
    g.fillStyle = '#0a0a0a'; g.beginPath(); g.ellipse(cx - 74, cy - 14, 16, 10, -0.6, 0, 7); g.fill();                                                                   // a floppy ear
    g.beginPath(); g.ellipse(cx - 112, cy + 10, 16, 11, 0.1, 0, 7); g.fill(); g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(cx - 124, cy + 8, 4, 0, 7); g.fill();          // the muzzle, the nose
    g.strokeStyle = '#5a5a5a'; g.lineWidth = 2; g.beginPath(); g.arc(cx - 92, cy, 6, 0.2, Math.PI - 0.2); g.stroke();                                                       // eyes shut, content
    for (const dx of [-64, -44]) { g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(cx + dx, cy + 26, 16, 8, 0, 0, 7); g.fill(); }
    g.strokeStyle = '#141414'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx + 84, cy + 6); g.quadraticCurveTo(cx + 110, cy + 30, cx + 70, cy + 32); g.stroke();             // the tail curled round
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.font = 'italic 16px Georgia, serif'; g.fillText('z', cx - 70, cy - 40); g.font = 'italic 12px Georgia, serif'; g.fillText('z', cx - 58, cy - 52);
  }
  g.fillStyle = 'rgba(255,230,190,0.1)'; g.fillRect(0, 0, w, ph);
  g.fillStyle = '#f4f2ec'; g.fillRect(0, ph, w, 30); g.fillStyle = '#3a3a3a'; g.font = 'italic 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const cap = name === 'max' ? 'Max — barked at everything' : 'Archie — sunbathing champion', tw = g.measureText(cap).width;
  g.fillText(cap, w / 2 - 8, ph + 15); heart(w / 2 + tw / 2 + 2, ph + 8, 13, '#c8304a');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  // ...and then THE REAL PHOTO the family sent (assets/photos/<name>.jpg), cropped to the frame round his face, the same
  // caption under it; the painted one stays if the photo can't be loaded
  realPhoto(c, tex, 'assets/photos/' + name + '.jpg', DOG_FACE[name] || [0.5, 0.45], ph, () => { g.fillStyle = '#f4f2ec'; g.fillRect(0, ph, w, h - ph); g.fillStyle = '#3a3a3a'; g.font = 'italic 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cap, w / 2 - 8, ph + (h - ph) / 2); heart(w / 2 + tw / 2 + 2, ph + (h - ph) / 2 - 7, 13, '#c8304a'); });
  return tex;
}
// where each dog's face is in his photo (0..1 across, down): the crop centres there
const DOG_FACE = { max: [0.5, 0.47], archie: [0.42, 0.4] };
// draw an image file into the top ph pixels of a canvas, cover-cropped round (fx, fy), then the caption (cap()), and
// refresh its texture
function realPhoto(c, tex, url, [fx, fy], ph, cap) {
  if (typeof Image === 'undefined') return;
  const img = new Image(); img.decoding = 'async';
  img.onload = () => { try { const g = c.getContext('2d'), W = c.width, s = Math.max(W / img.width, ph / img.height), sw = W / s, sh = ph / s;
    const sx = Math.max(0, Math.min(img.width - sw, img.width * fx - sw / 2)), sy = Math.max(0, Math.min(img.height - sh, img.height * fy - sh / 2));
    g.drawImage(img, sx, sy, sw, sh, 0, 0, W, ph); g.fillStyle = 'rgba(255,230,190,0.06)'; g.fillRect(0, 0, W, ph); cap(); tex.needsUpdate = true; } catch (e) { console.warn('photo', url, e); } };
  img.onerror = () => console.warn('photo: kept the painted one', url);
  img.src = url;
}

// GRANDAD: a framed portrait of Robert Cook, Nan's husband, remembered with love (kept on the sideboard with Max and
// Archie, at both of Nan's homes). A kind, painted likeness in the same style as the dogs' photos: an older gentleman in a
// warm cardigan over a shirt and tie, silver hair, a gentle smile, soft light; the caption under it. (Portrait: w x h.)
export function grandadPhotoTex({ w = 250, h = 320 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), ph = h - 32;
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const heart = (x, y, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + s * 0.3); g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s); g.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); g.fill(); };
  // a soft summer garden behind him, out of focus
  const bg = g.createLinearGradient(0, 0, 0, ph); bg.addColorStop(0, '#cfe0c4'); bg.addColorStop(0.6, '#9ab88a'); bg.addColorStop(1, '#6f8f62'); g.fillStyle = bg; g.fillRect(0, 0, w, ph);
  for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * ph * 0.7, r = 6 + rnd() * 16; const b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, rnd() < 0.3 ? 'rgba(255,240,200,0.5)' : 'rgba(230,245,215,0.35)'); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const cx = w / 2, hy = ph * 0.4;
  // shoulders: a warm brown cardigan, a pale blue shirt, a navy tie
  g.fillStyle = '#7a5a3e'; g.beginPath(); g.moveTo(cx - 112, ph); g.quadraticCurveTo(cx - 104, hy + 72, cx - 40, hy + 66); g.lineTo(cx + 40, hy + 66); g.quadraticCurveTo(cx + 104, hy + 72, cx + 112, ph); g.closePath(); g.fill();
  for (let i = 0; i < 240; i++) { const x = cx - 105 + rnd() * 210, y = hy + 72 + rnd() * (ph - hy - 72); g.fillStyle = rnd() < 0.5 ? 'rgba(90,64,44,0.35)' : 'rgba(150,112,80,0.25)'; g.fillRect(x, y, 2, 3); }   // its knit
  g.fillStyle = '#cfe0f0'; g.beginPath(); g.moveTo(cx - 34, hy + 62); g.lineTo(cx + 34, hy + 62); g.lineTo(cx + 14, ph); g.lineTo(cx - 14, ph); g.closePath(); g.fill();
  g.fillStyle = '#26365a'; g.beginPath(); g.moveTo(cx - 7, hy + 70); g.lineTo(cx + 7, hy + 70); g.lineTo(cx + 11, ph); g.lineTo(cx - 11, ph); g.closePath(); g.fill(); g.fillStyle = '#1e2c4a'; g.beginPath(); g.moveTo(cx - 9, hy + 62); g.lineTo(cx + 9, hy + 62); g.lineTo(cx + 6, hy + 74); g.lineTo(cx - 6, hy + 74); g.closePath(); g.fill();
  for (const s of [-1, 1]) { g.fillStyle = '#e6eef6'; g.beginPath(); g.moveTo(cx, hy + 64); g.lineTo(cx + s * 34, hy + 60); g.lineTo(cx + s * 20, hy + 80); g.closePath(); g.fill(); }        // the collar
  for (const y of [hy + 110, hy + 140]) { g.fillStyle = '#4a3424'; g.beginPath(); g.arc(cx + 30, y, 3.5, 0, 7); g.fill(); }                                                           // the cardigan's buttons
  // his neck, his face
  g.fillStyle = '#e2b496'; g.fillRect(cx - 22, hy + 34, 44, 32);
  const sk = g.createRadialGradient(cx - 10, hy - 10, 8, cx, hy, 62); sk.addColorStop(0, '#f2c8aa'); sk.addColorStop(1, '#d9a585'); g.fillStyle = sk; g.beginPath(); g.ellipse(cx, hy, 48, 58, 0, 0, 7); g.fill();
  for (const s of [-1, 1]) { g.fillStyle = '#dca88a'; g.beginPath(); g.ellipse(cx + s * 48, hy + 4, 9, 15, 0, 0, 7); g.fill(); }                                                      // his ears
  // silver hair, neatly combed, a little thin on top
  g.fillStyle = '#d8d8d6'; g.beginPath(); g.ellipse(cx, hy - 44, 46, 20, 0, Math.PI, 0); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 42, hy - 20, 10, 26, s * 0.15, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { const a = Math.PI + rnd() * Math.PI, r = 40 + rnd() * 6; g.strokeStyle = rnd() < 0.5 ? '#c4c4c2' : '#eeeeec'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx + Math.cos(a) * r, hy - 40 + Math.sin(a) * 16); g.lineTo(cx + Math.cos(a) * (r - 8), hy - 36 + Math.sin(a) * 12); g.stroke(); }
  // kind eyes (smiling, a few laughter lines), glasses, eyebrows, a gentle smile
  for (const s of [-1, 1]) { const ex = cx + s * 18, ey = hy - 6;
    g.strokeStyle = '#3a2a22'; g.lineWidth = 2.5; g.beginPath(); g.arc(ex, ey + 2, 6, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.strokeStyle = 'rgba(140,90,70,0.5)'; g.lineWidth = 1; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(ex + s * 10, ey + i * 4); g.lineTo(ex + s * 16, ey - 2 + i * 6); g.stroke(); }
    g.strokeStyle = '#8a8a8a'; g.lineWidth = 3; g.beginPath(); g.moveTo(ex - 9, ey - 13); g.quadraticCurveTo(ex, ey - 17, ex + 9, ey - 13); g.stroke();
    g.strokeStyle = '#4a4440'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(ex, ey, 12, 9, 0, 0, 7); g.stroke(); }
  g.beginPath(); g.moveTo(cx - 6, hy - 6); g.lineTo(cx + 6, hy - 6); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 30, hy - 7); g.lineTo(cx + s * 46, hy - 10); g.stroke(); }
  g.strokeStyle = '#b8846a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 3, hy + 2); g.quadraticCurveTo(cx - 6, hy + 16, cx, hy + 18); g.stroke();                                       // his nose
  g.strokeStyle = '#8a4a3a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(cx - 17, hy + 28); g.quadraticCurveTo(cx, hy + 40, cx + 17, hy + 28); g.stroke();                                   // the smile
  g.fillStyle = 'rgba(230,120,110,0.18)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 26, hy + 16, 10, 7, 0, 0, 7); g.fill(); }
  // warm light over it all, the caption
  g.fillStyle = 'rgba(255,230,190,0.12)'; g.fillRect(0, 0, w, ph);
  g.fillStyle = '#f4f2ec'; g.fillRect(0, ph, w, 32); g.fillStyle = '#3a3a3a'; g.font = 'italic 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const cap = 'Grandad · Robert Cook', tw = g.measureText(cap).width; g.fillText(cap, w / 2 - 8, ph + 16); heart(w / 2 + tw / 2 + 2, ph + 9, 13, '#c8304a');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  // (the real portrait: photographed from his own 3D model when the photos are taken, on the loading screen)
  PORTRAITS.push({ canvas: c, tex, ph, url: 'assets/photos/rob.glb', cap: () => { g.fillStyle = '#f4f2ec'; g.fillRect(0, ph, w, h - ph); g.fillStyle = '#3a3a3a'; g.font = 'italic 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cap, w / 2 - 8, ph + 16); heart(w / 2 + tw / 2 + 2, ph + 9, 13, '#c8304a'); } });
  return tex;
}
// PORTRAITS FROM A MODEL (Grandad's): his model, head and shoulders, softly lit against a warm studio backdrop, rendered
// once with the game's renderer, then printed into the frame's canvas over the painted stand-in
const PORTRAITS = [];
onLeave(() => { PORTRAITS.length = 0; });
async function paintPortraits(renderer, keptOnly = false) {
  if (!PORTRAITS.length) return; const left = [];
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')]);
  const models = new Map();
  for (const job of PORTRAITS.splice(0)) {
    const grp = ['portrait', job.url, job.canvas.width + 'x' + job.canvas.height].join('|'), key = grp + '|' + ver('js/portraits.js');
    if (drawKept(key, job.canvas)) { job.tex.needsUpdate = true; continue; }      // (kept from last time: his model isn't even downloaded)
    if (keptOnly) { left.push(job); continue; }      // (taken later: main.js)
    try {
      if (!models.has(job.url)) { const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder); models.set(job.url, ld.loadAsync(job.url)); }
      const gl = await models.get(job.url), model = gl.scene, scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xfff6ea, 0x6a5a4a, 1.6)); const front = new THREE.DirectionalLight(0xfff0dc, 2.2); front.position.set(-1.2, 1.8, 2.5); scene.add(front);      // (not 'key': that's what the finished picture's kept under)
      const fill = new THREE.DirectionalLight(0xe8eeff, 0.7); fill.position.set(1.5, 1.0, 2); scene.add(fill); const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(0.5, 2, -2); scene.add(rim);
      scene.add(model); model.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(model), H = bb.max.y - bb.min.y, W = job.canvas.width, ph = job.ph, aspect = W / ph;
      const yTop = bb.max.y + H * 0.03, fh = H * 0.46, fw = fh * aspect, cx = (bb.min.x + bb.max.x) / 2, cy = yTop - fh / 2;      // (head and shoulders)
      const cam = new THREE.OrthographicCamera(-fw / 2, fw / 2, fh / 2, -fh / 2, 0.01, 50); cam.position.set(cx, cy, bb.max.z + 5); cam.lookAt(cx, cy, 0); cam.updateProjectionMatrix();
      const S2 = 2, rt = new THREE.WebGLRenderTarget(W * S2, ph * S2); rt.texture.colorSpace = THREE.SRGBColorSpace;
      const prevRT = renderer.getRenderTarget(), prevXR = renderer.xr.enabled, prevC = new THREE.Color(), prevA = renderer.getClearAlpha(); renderer.getClearColor(prevC);
      renderer.xr.enabled = false; renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
      renderer.setRenderTarget(prevRT); renderer.setClearColor(prevC, prevA); renderer.xr.enabled = prevXR;
      const px = new Uint8Array(W * S2 * ph * S2 * 4); try { await renderer.readRenderTargetPixelsAsync(rt, 0, 0, W * S2, ph * S2, px); } catch (e) { renderer.readRenderTargetPixels(rt, 0, 0, W * S2, ph * S2, px); }
      rt.dispose();
      const tmp = document.createElement('canvas'); tmp.width = W * S2; tmp.height = ph * S2; const tg = tmp.getContext('2d'), img = tg.createImageData(W * S2, ph * S2);
      for (let y = 0; y < ph * S2; y++) img.data.set(px.subarray((ph * S2 - 1 - y) * W * S2 * 4, (ph * S2 - y) * W * S2 * 4), y * W * S2 * 4);
      tg.putImageData(img, 0, 0);
      const g = job.canvas.getContext('2d'), bg = g.createRadialGradient(W * 0.5, ph * 0.38, 8, W * 0.5, ph * 0.5, W * 0.85); bg.addColorStop(0, '#efe2cc'); bg.addColorStop(0.6, '#c9b08e'); bg.addColorStop(1, '#8a7258');
      g.fillStyle = bg; g.fillRect(0, 0, W, ph); g.drawImage(tmp, 0, 0, W, ph); g.fillStyle = 'rgba(255,228,190,0.08)'; g.fillRect(0, 0, W, ph);
      job.cap(); job.tex.needsUpdate = true; keep(key, grp, job.canvas);
      scene.remove(model);
    } catch (e) { console.warn('portrait: kept the painted one', job.url, e); }
  }
  PORTRAITS.push(...left);
  for (const m of models.values()) { try { const gl = await m; gl.scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const mt of [].concat(o.material)) { for (const k in mt) if (mt[k] && mt[k].isTexture) { const im = mt[k].image; mt[k].dispose(); try { im && im.close && im.close(); } catch (e) {} } mt.dispose(); } } }); } catch (e) {} }
}
