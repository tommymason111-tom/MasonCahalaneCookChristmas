// THE FOUR SUITS (hero.js H.suit). SUITS' file: this is only its shape, with plain stand-ins, so the others can call it
import * as THREE from 'three';
import { WHO, ORDER } from './who.js';
export default class Suit {
  constructor(H) { this.H = H; }
  async load(id) {}
  on(id) {}
  off() {}
  update(dt) {}
  glow(k) {}
  pose(name) {}
  dispose() {}
}
// (plain pictures: his colours, and what he's known by)
function plain(n, id, word) { const c = document.createElement('canvas'), g = c.getContext('2d'), W = WHO[id]; c.width = c.height = n; g.fillStyle = W.colours[0]; g.beginPath(); g.arc(n / 2, n / 2, n * 0.48, 0, 7); g.fill(); g.lineWidth = n * 0.05; g.strokeStyle = W.colours[1]; g.beginPath(); g.arc(n / 2, n / 2, n * 0.42, 0, 7); g.stroke(); g.fillStyle = W.colours[1]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${n * (word.length > 2 ? 0.2 : 0.46)}px Fredoka, sans-serif`; g.fillText(word, n / 2, n * 0.53); return c; }
export const badge = (id) => plain(256, id, WHO[id].icon);
export const pic = (id, move) => plain(128, id, String(move).slice(0, 5));
export async function trunk(H) {
  const obj = new THREE.Group(), M = (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), box = (w, h, d, m, y, to = obj) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.y = y; to.add(q); return q; }, wood = M('#5a3b28'), steel = M('#8d8478', 0.4);
  box(0.9, 0.42, 0.5, wood, 0.21); const lid = new THREE.Group(); lid.position.set(0, 0.42, -0.25); const l = box(0.92, 0.1, 0.52, wood, 0.05, lid); l.position.z = 0.25; obj.add(lid); const rail = new THREE.Group(); obj.add(rail); box(0.86, 0.025, 0.025, steel, 0, rail);
  const suits = ORDER.map((id, i) => { const g = new THREE.Group(), W = WHO[id]; const a = box(0.17, 0.5, 0.1, M(W.colours[0]), -0.3, g), b = box(0.175, 0.07, 0.105, M(W.colours[1]), -0.24, g); g.position.x = (i - 1.5) * 0.21; g.userData.hero = id; rail.add(g); return g; });
  const open = (k) => { lid.rotation.x = -1.9 * k; rail.position.y = 0.36 + 0.95 * k; rail.scale.setScalar(0.35 + 0.65 * k); rail.visible = k > 0.02; }; open(0); return { obj, open, suits }; }
