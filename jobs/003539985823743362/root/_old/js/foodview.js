// ONLY THE FOOD THAT COULD BE IN VIEW IS DRAWN (a headset). Every bit of food with the same shape goes in one draw (foods.js ItemManager), and the lot of them were drawn whichever way you faced:
// 46 draws a picture with the whole kitchen behind you. Now each is held up against the view everything else is (both eyes'), with over a metre to spare all round.
//   Never till a batch has been drawn whole a few times: so nothing's made or sent to the chip as you turn. And there's always room in it for all of them, seen or not, for the same reason
//   Never for a mirror, or a camera: that can be drawn halfway through the headset's own picture, and sees other food
//   items.every = true: leave nothing out. The phone's in your hand, and its camera draws what's in the batches as they are, whichever way it's pointing (extras/phone.js)
// (It's a file of its own, not in foods.js, because everybody's ready-made grips are checked against that one, letter for letter: habits.js FITVER)
//   import './foodview.js'      once, before the first picture (main.js)
import * as THREE from 'three';
import { ItemManager } from './foods.js';
const P = ItemManager.prototype, { syncDraw, inBatch, growBatch } = P, view = new THREE.Frustum(), m4 = new THREE.Matrix4(), near = new THREE.Sphere(new THREE.Vector3(), 1.2);
P.syncDraw = function (camera) {
  const F = this.inView = camera.isArrayCamera && !this.every ? view.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)) : null;
  for (const b of this.batches.values()) b.all = 0; syncDraw.call(this, camera); if (F) for (const b of this.batches.values()) if (b.whole > 0) b.whole--; };
P.inBatch = function (m) {
  const b = this.batches.get(m.geometry); if (!b) { inBatch.call(this, m); this.batches.get(m.geometry).all = 1; return; }
  if (b.all >= b.cap) this.growBatch(b, m.geometry, Math.max(8, b.cap * 2)); b.all++;
  if (this.inView && !b.whole) { near.center.setFromMatrixPosition(m.matrixWorld); if (!this.inView.intersectsSphere(near)) { m.layers.set(31); return; } } inBatch.call(this, m); };
P.growBatch = function (b, geo, cap) { growBatch.call(this, b, geo, cap); b.whole = 4; };
