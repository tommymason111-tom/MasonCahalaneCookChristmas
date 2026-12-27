// Juice: crumb bursts (one instanced draw call), comic impact words, and a
// full-view colour tint (Mango Loco orange / veg-gag green).
import * as THREE from 'three';
import { canvasTex } from './textures.js';
import { paintWord, paintAside, blankTex, dropAside } from './paintaside.js';

const MAX_CRUMBS = 160;

export class Crumbs {
  constructor(scene) {
    const geo = new THREE.BoxGeometry(0.012, 0.012, 0.012);
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial(), MAX_CRUMBS);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.p = new Float32Array(MAX_CRUMBS * 3);
    this.v = new Float32Array(MAX_CRUMBS * 3);
    this.life = new Float32Array(MAX_CRUMBS);
    this.size = new Float32Array(MAX_CRUMBS);
    this.next = 0;
    this.active = 0; this.floor = null;
    this._m = new THREE.Matrix4(); this._c = new THREE.Color();
    for (let i = 0; i < MAX_CRUMBS; i++) { this.mesh.setColorAt(i, this._c.set(0xffffff)); }
    this._m.makeScale(0, 0, 0);
    for (let i = 0; i < MAX_CRUMBS; i++) this.mesh.setMatrixAt(i, this._m);
    scene.add(this.mesh);
  }

  burst(pos, colors, count = 22, speed = 1.6, dir = null) {
    const C = this._cs || (this._cs = []), nc = colors.length; for (let k = 0; k < nc && k < count; k++) (C[k] || (C[k] = new THREE.Color())).set(colors[k]);      // (each colour's name read once, not once a crumb)
    for (let k = 0; k < count; k++) {
      const i = this.next; this.next = (this.next + 1) % MAX_CRUMBS;
      this.p[i * 3] = pos.x; this.p[i * 3 + 1] = pos.y; this.p[i * 3 + 2] = pos.z;
      let vx = (Math.random() - 0.5) * 2, vy = Math.random() * 1.2, vz = (Math.random() - 0.5) * 2;
      if (dir) { vx += dir.x * 1.5; vy += dir.y * 1.5; vz += dir.z * 1.5; }
      const s = speed * (0.4 + Math.random() * 0.8);
      this.v[i * 3] = vx * s; this.v[i * 3 + 1] = vy * s; this.v[i * 3 + 2] = vz * s;
      this.life[i] = 0.9 + Math.random() * 0.8;
      this.size[i] = 0.5 + Math.random() * 1.2;
      this.mesh.setColorAt(i, C[k % nc]);
    }
    this.mesh.instanceColor.needsUpdate = true;
    this.active = 2.0;
  }

  update(dt) {
    if (this.active <= 0) return;
    this.active -= dt;
    const m = this._m;
    for (let i = 0; i < MAX_CRUMBS; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const j = i * 3;
      this.v[j + 1] -= 9.8 * dt;
      this.p[j] += this.v[j] * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt;
      const f = (this.floor ? this.floor(this.p[j], this.p[j + 2]) : 0) + 0.006;      // (the floor you see: floortop.js)
      if (this.p[j + 1] < f) { this.p[j + 1] = f; this.v[j + 1] *= -0.25; this.v[j] *= 0.5; this.v[j + 2] *= 0.5; }
      const s = this.life[i] > 0 ? this.size[i] * Math.min(1, this.life[i] * 3) : 0;
      m.makeScale(s, s, s); m.setPosition(this.p[j], this.p[j + 1], this.p[j + 2]);
      this.mesh.setMatrixAt(i, m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// Comic-book words that pop up and float away: CHOMP! THWACK! SPLAT!
const wordTexCache = new Map();
function wordTex(word, color) {
  const key = word + color;
  if (wordTexCache.has(key)) { const t = wordTexCache.get(key); wordTexCache.delete(key); wordTexCache.set(key, t); return t; }      // (most recently used last)
  // (in a headset: painted to one side, and shown once it's on the chip (paintaside.js))
  let t = blankTex(512, 192); t.userData.wait = true;
  if (!paintAside('word', { word, color }, 512, 192, t, key, () => { t.userData.wait = false; }, () => { t.userData.wait = false; t.userData.no = true; wordTexCache.delete(key); })) { t.dispose(); t = canvasTex(512, 192, (g) => paintWord(g, { word, color }), { mips: false }); }
  wordTexCache.set(key, t);
  // (a long game says a lot of different words: only the last 150 are kept ready; older ones are let go)
  if (wordTexCache.size > 48) {      // (each is a 512x192 picture: 150 of them was 60MB on a phone)
    const [k0, t0] = wordTexCache.entries().next().value; wordTexCache.delete(k0); dropAside(k0); t0.dispose(); }
  return t;
}

// (they each have a picture from the start, with nothing on it: with none at all, the first word on each of the six had three.js work its shader out again there and then)
const BLANK = new THREE.DataTexture(new Uint8Array(4), 1, 1); BLANK.colorSpace = THREE.SRGBColorSpace; BLANK.needsUpdate = true;
const _wv = new THREE.Vector3(), _wc = new THREE.Vector3();
export class Words {
  constructor(scene) {
    this.pool = [];
    this.live = [];
    this.scene = scene;
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: BLANK, transparent: true, depthTest: false, depthWrite: false }));
      s.renderOrder = 10; s.visible = false; scene.add(s); this.pool.push(s);
    }
  }
  // (painted before it's wanted: the food fight's, foodfight.js; a phone's first few, main.js)
  ready(word, color = '#ffd400') { return wordTex(word, color); }
  // slot: words of the same kind (the snack word, the +N, a combo) replace each other: the old one goes quickly. And no
  // word lands on top of another still showing: it's moved up, in screen terms, until it's clear (eating fast used to
  // stack the snack word, the +N and the combo all on top of each other). Needs this.camera for that (set by main.js)
  show(word, pos, color = '#ffd400', size = 0.35, life = 1.0, slot = null) {
    if (slot) for (const w of this.live) if (w.slot === slot && w.life - w.t > 0.12) { w.life = w.t + 0.12; w.slot = null; }
    const s = this.pool.pop() || this.live.shift()?.s;
    if (!s) return;
    s.material.map = wordTex(word, color);
    s.material.opacity = 1;
    s.position.copy(pos);
    s.visible = !s.material.map.userData.wait;
    // (a long line is squeezed into the same picture, so its letters come out small: make the whole thing bigger to match)
    const k = word.length > 12 ? Math.min(1.7, 0.55 + word.length / 26) : 1;
    const w = { s, t: 0, life, size: size * k, vy: 0.35, slot, of: [word, color] };
    this.clear(w); this.keep(w);
    this.live.push(w);
  }
  // (a phone or a computer: all of it on the screen, and under the words along the top. this.under: hud.js's, null in the headset)
  keep(w) {
    const top = this.under ? this.under() : null; if (top == null || !this.camera) return; this.camera.updateMatrixWorld(); const r = this.rect(w); if (!r) return;
    const lim = Math.max(0, 0.98 - r.hw), rise = 0.35 * 0.5 / r.half, x = Math.max(-lim, Math.min(lim, r.x)), y = Math.min(r.y, top - r.hh - Math.min(0.12, rise));      // (it drifts up as it goes: room for that too)
    if (x === r.x && y === r.y) return; _wv.copy(w.s.position).project(this.camera); _wv.x = x; _wv.y = y; w.s.position.copy(_wv.unproject(this.camera));
  }
  // (on screen: the box a word takes up, at its biggest)
  rect(w, at) {
    const c = this.camera; if (!c) return null;
    _wv.copy(at || w.s.position).project(c); if (_wv.z > 1 || _wv.z < -1) return null;
    // (how far in front of you, not how far off: off to the side those aren't the same, and it was counted smaller than it's drawn and ran off a phone's edge)
    const d = Math.max(0.05, -_wc.copy(at || w.s.position).applyMatrix4(c.matrixWorldInverse).z), half = Math.tan((c.fov || 70) * Math.PI / 360) * d;
    const h = w.size * 1.25 / half, ww = h * 2.67 / (c.aspect || 1);
    return { x: _wv.x, y: _wv.y, hw: ww / 2, hh: h / 2, half };
  }
  clear(w) {
    if (!this.camera || !this.live.length) return;
    this.camera.updateMatrixWorld();
    for (let tries = 0; tries < 6; tries++) {
      const r = this.rect(w); if (!r) return; let push = 0;
      for (const o of this.live) { if (o.t / o.life > 0.85) continue; const q = this.rect(o); if (!q) continue;
        if (Math.abs(r.x - q.x) < r.hw + q.hw && Math.abs(r.y - q.y) < r.hh + q.hh) push = Math.max(push, (q.y + q.hh + r.hh + 0.01) - r.y); }
      if (push <= 0) return;
      w.s.position.y += push * r.half;      // (screen height to metres at its distance)
    }
  }
  update(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const w = this.live[i], m = w.s.material.map.userData;
      if (m.no) { w.s.material.map = wordTex(...w.of); w.s.visible = !w.s.material.map.userData.wait; } else if (m.wait) continue; else w.s.visible = true;      // (still being painted: its moment starts when it's ready)
      w.t += dt;
      const k = w.t / w.life;
      const pop = k < 0.15 ? k / 0.15 * 1.25 : 1.25 - Math.min(0.25, (k - 0.15) * 2);
      w.s.scale.set(w.size * 2.67 * pop, w.size * pop, 1);
      w.s.position.y += w.vy * dt;
      w.s.material.opacity = k > 0.7 ? Math.max(0, 1 - (k - 0.7) / 0.3) : 1;
      if (k >= 1) { w.s.visible = false; this.live.splice(i, 1); this.pool.push(w.s); }
    }
  }
}

// A small sphere around the head, drawn last, tinting the whole view.
export class Tint {
  constructor(camera) {
    this.mat = new THREE.MeshBasicMaterial({ color: 0xff8800, transparent: true, opacity: 0, side: THREE.BackSide, depthTest: false, depthWrite: false });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), this.mat);
    this.mesh.renderOrder = 20;
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    camera.add(this.mesh);
    this.target = 0; this.color = new THREE.Color(0xff8800);
  }
  set(colorHex, opacity) { this.color.set(colorHex); this.target = opacity; }
  update(dt) {
    const o = this.mat.opacity + (this.target - this.mat.opacity) * Math.min(1, dt * 6);
    this.mat.opacity = o < 0.003 && this.target === 0 ? 0 : o;
    this.mat.color.lerp(this.color, Math.min(1, dt * 8));
    this.mesh.visible = this.mat.opacity > 0;
  }
}
