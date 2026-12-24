import * as THREE from 'three';
export const fingerTip = (side, o) => { const t = globalThis.TIP && globalThis.TIP[side]; if (!t) return false; o.copy(t); return o; };
export const fxBus = () => null, musicBus = () => null, audioCtx = () => null, hushCarols = () => {}, sfx = () => {};
export const HABITS = {}, aimMix = () => {}, chestTurn = () => {}, smA = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, fingersTo = () => {};
export const one = () => new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.1), new THREE.MeshBasicMaterial()), has = () => true, size = () => [0.16, 0.06, 0.1];
export const fist = (h, out) => (out ? out.set(0, 0, 0).applyMatrix4(h.grip.matrixWorld) : { at: new THREE.Vector3(), a: new THREE.Vector3(0, 1, 0), n: new THREE.Vector3(1, 0, 0), f: new THREE.Vector3(0, 0, 1) }), thumb = () => {};
export const V = { RED: '#a00', TITLE: 'serif', fit: () => {} };
export class Panel { constructor(o) { this.root = new THREE.Group(); this.things = o.buttons.map(b => { const q = new THREE.Group(); q.position.set((b.x + b.w / 2) / 1000 - o.w / 2, o.h / 2 - (b.y + b.h / 2) / 1000, 0.004); this.root.add(q); return { o: q, w: b.w / 1000, h: b.h / 1000, fn: b.fn, isOn: b.isOn }; }); } marks() {} point() {} dispose() {} }
export class Pointer { constructor() { this.root = new THREE.Group(); this.down = {}; } hide() {} update(t) { return globalThis.PT ? globalThis.PT(t) : { hot: -1, pressed: null }; } }
