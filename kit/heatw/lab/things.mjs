import * as THREE from 'three';
const M = new THREE.MeshLambertMaterial(), G = new Map(); export const extra = async () => {}, has = () => true, drop = () => {}, sharpen = async () => {};
export const parts = (id) => { if (!G.has(id)) { const g = new THREE.BoxGeometry(1, 1, 1); G.set(id, [[g, M], [g.clone(), M]]); } return G.get(id); };
