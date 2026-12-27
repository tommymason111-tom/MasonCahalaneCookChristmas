// THE WHOLE OF TEWKES ROAD, for anybody in a suit (body.js: on when one goes on, off when it comes off). On foot, in his jumper, you're kept to the middle of the road, and that's all there is of the map. In a suit he's got the
// street, both rows of houses and both rows of gardens (room.outer), whoever he is: flying, jumping, swinging, and for whatever's come down after him.
//   on(), off()      where he may go; and he's put back on the road if he's somewhere you can't be without a suit
//   see(up)          once a picture: how far up his feet are
// And from up there you can see over the roofs, where there wasn't anything: the ground stopped, in a straight line, and there was blue sky under it. So there's the rest of the town, for as long as the suit's on: the two roads behind,
// their houses, drives and garden walls, the ground on past where you can see for the haze, and the haze itself along the bottom of the sky. All made of the street's own cheap houses and its own ground (levels/tewkes_street.js), in the
// same materials: seven more things to draw, and nothing new to fetch
import * as THREE from 'three'; import { spotOf } from '../../lightout.js';
export const FLY = { easy: 12, fast: 38, flat: 56 };      // (m/s: setting off, one fist, both. Over the park: body.js)
const OUT = { x: 47, z0: -32, z1: 45 }, SC = 1.1, ROAD = 12.5, END = 122, GAP = 15.5, clamp = THREE.MathUtils.clamp;      // (OUT: as far as he may go, m, and everything in it's solid. SC: how much bigger than its plan the place is made: tewkes.js. From here on it's all in the plan's metres. END: far enough that it's all haze)
const V = `varying float vUp; void main() { vUp = normalize( position ).y; gl_Position = projectionMatrix * vec4( mat3( viewMatrix ) * position, 1.0 ); }`;      // (all round your eye, wherever that is)
const F = `uniform vec3 fogColor; uniform float uK; varying float vUp; void main() { float a = 1.0 - smoothstep( - 0.03, 0.17, vUp ); gl_FragColor = vec4( fogColor, a * uK ); }`;

export class Street {
  constructor(H) { this.H = H; this.all = null; this.outer = null; this.walls = []; this.ok = false; this.turf = new Set(); }
  get room() { return this.H.g.room; }
  on() {
    const R = this.room, B = R.bounds; if (R.park || R.outer || !B) return; R.outer = this.outer = { x0: Math.min(B.x0, -OUT.x), x1: Math.max(B.x1, OUT.x), z0: Math.min(B.z0, OUT.z0), z1: Math.max(B.z1, OUT.z1) };
    try { if (!this.all) this.build(); } catch (e) { console.warn('the rest of the street', e); }
    if (R.blockers) R.blockers.push(...this.walls); const A = this.all; this.sink(true); if (!A) return; this.H.g.scene.add(A); this.haze.visible = false; A.visible = this.ok; if (!this.ok && this.H.ready) this.H.ready(A).then(() => { this.ok = A.visible = true; }).catch(() => {}); }
  off() {
    const R = this.room, o = this.outer, B = this.H.body, b = R.bounds; if (!o) return; this.outer = null; if (R.outer === o) delete R.outer; if (R.blockers) for (const w of this.walls) { const i = R.blockers.indexOf(w); if (i >= 0) R.blockers.splice(i, 1); } if (this.all) this.all.removeFromParent(); this.sink(false);
    B.stood(); const P = B.pos; if (P.x > b.x0 + 0.3 && P.x < b.x1 - 0.3 && P.z > b.z0 + 0.3 && P.z < b.z1 - 0.3) return; const x = clamp(P.x, b.x0 + 1, b.x1 - 1); B.place(x, B.floor(x, ROAD), ROAD); }
  // (the grass is only half a centimetre under the road: from forty metres up that's too near to tell which is on top, and there were stripes of it across the tarmac. It's drawn as if it were a bit further off)
  sink(on) { for (const m of this.turf) { if (on && !m.userData.sunk) m.userData.sunk = [m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits]; const w = m.userData.sunk; if (!w) continue; [m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits] = on ? [true, 0, 14] : w; if (!on) delete m.userData.sunk; } }
  see(up) { const h = this.haze; if (!h || !this.outer) return; const k = clamp((up - 1.2) / 5, 0, 1); this.k.value = k * k * (3 - 2 * k); h.visible = this.ok && k > 0; }
  dispose() { this.off(); if (this.own) for (const o of this.own) o.dispose(); this.own = this.all = this.haze = null; }

  build() {
    // what the street's made of
    const got = {}, inst = []; let lit = false; this.H.g.scene.traverse(o => { if (o.isInstancedMesh) { if (o.userData.keep && o.count > 12) inst.push(o); return; } if (!o.isMesh) return; for (const m of [].concat(o.material)) { const n = m && m.userData && m.userData.surf; if (n !== 'frost' && n !== 'road' && n !== 'tarmac' && n !== 'drive') continue; if (!got[n]) got[n] = m; if (n === 'frost') { this.turf.add(m); if (o.geometry.attributes.xmLm) lit = true; } } });
    const n = (o) => o.geometry.attributes.position.count, win = inst.find(o => n(o) === 4 && inst.filter(q => q.count * 2 === o.count).length >= 2), pair = win ? inst.filter(o => o.count * 2 === win.count) : [], body = pair.find(o => n(o) === 24), roof = pair.find(o => o !== body);
    const all = this.all = new THREE.Group(), own = this.own = []; all.name = 'the rest of the town'; all.scale.set(SC, 1, SC); const add = (m, name) => { m.name = name; m.userData.live = m.userData.keep = true; m.raycast = () => {}; m.castShadow = false; all.add(m); return m; };
    // the ground, the roads and what's paved. [x0, z0, x1, z1]
    // (the light on the ground's in pictures made beforehand, lightout.js, that stop not far past the last of the houses, and past there it's whatever their edges are. To the south that's the shade of the far row, which ran on down over
    // the next road in long dark beams: so what's down there is in the light of a bit of open grass, all of it. The first number's kept above nought: that's a spot with the sun on it, so it goes dark when the sun's gone)
    const sunny = lit && spotOf(8, 45), open = sunny ? [Math.round(sunny[0] * 16383.5), Math.round(-sunny[1] * 16383.5)] : null, M = lit ? [] : null;
    const flat = (L, y, tile, mat, name) => { if (!mat) return; const P = new Float32Array(L.length * 12), N = new Float32Array(L.length * 12), U = new Float32Array(L.length * 8), I = []; if (M) M.length = 0; L.forEach(([x0, z0, x1, z1, y1 = y], i) => { if (M) for (let j = 0; j < 4; j++) M.push(...(open && z0 + z1 > 86 ? open : [-32767, -32767])); [[x0, z0], [x0, z1], [x1, z1], [x1, z0]].forEach(([x, z], j) => { const k = i * 4 + j; P.set([x, y1, z], k * 3); N[k * 3 + 1] = 1; U[k * 2] = x / tile; U[k * 2 + 1] = -z / tile; }); const k = i * 4; I.push(k, k + 1, k + 2, k, k + 2, k + 3); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (lit) g.setAttribute('xmLm', new THREE.BufferAttribute(new Int16Array(M), 2, true)); g.setIndex(I); own.push(g);      // (xmLm: it's in the same light as the ground it carries on from: lightout.js)
      const m = add(new THREE.Mesh(g, mat), name); m.receiveShadow = false; };
    const E = END, W = [-49.5, -39.5], S = [44.5, 54.5], bricks = [], slabs = [], tops = [], panes = [], drives = [];      // (W, S: where the two side roads come out, pavements and all)
    flat([[-E, -E, E, -70], [-E, 70, E, E], [-E, -70, -70, 70], [70, -70, E, 70], ...(open ? [[-E, 43.5, S[0], 70, 0.012], [S[1], 43.5, E, 70, 0.012], [S[0], 60, S[1], 70, 0.012]] : [])], -0.004, 2.2, got.frost, 'the rest of the ground');
    flat([[-E, -46, E, -40], [-E, 60, E, 66], [-E, 8, -90, 14], [90, 8, E, 14]], 0.03, 2, got.road || got.tarmac, 'the roads behind');
    // the houses: along a road, one every GAP. zf: their fronts; way: which way those face; kerb: where the pavement starts; deep: how much garden's behind; skip(x): there's one already
    const row = (x0, zf, way, kerb, deep, skip) => { for (let x = x0; x < E - 6; x += GAP) { const zc = zf - way * 4.7, zb = zf - way * 9.4, j = Math.round(x * 7) & 3; drives.push([x + 4.7, Math.min(kerb, zc), x + 7.3, Math.max(kerb, zc)]);
        slabs.push([x + 9.2, 0, (kerb + zb - way * deep) / 2, 0.16, 1.1, Math.abs(kerb - (zb - way * deep))]); if (deep) slabs.push([x + 1.5, 0, zb - way * deep, GAP, 1.5, 0.16]); slabs.push([x - 1.8, 0, kerb, 12.6, 0.7, 0.2]);      // (the wall down the side, the fence at the back, the one along the front)
        if (skip && skip(x)) continue; bricks.push([x, 0, zc, 8.8 + (j & 1) * 0.3, 2.5, 9.4]); tops.push([x, 2.5, zc, 9.6, 1.6 + j * 0.08, 10.1]); bricks.push([x + (j - 1.5) * 1.1, 2.6, zc + 0.5, 0.6, 2.0, 0.9]); for (const o of [-2.5, 2.1]) panes.push([x + o, 1.45, zf + way * 0.02, way], [x + o, 1.45, zb - way * 0.02, -way]); } };
    row(-106.5, -30.5, -1, -38.2, 0, (x) => x > -61 && x < 60); row(-109, -53.5, 1, -47.8, 8); row(-104, -88.4, -1, -94, 0);
    row(-102.5, 43.4, 1, 58.2, 0, (x) => x > -57 && x < 55); row(-108, 72, -1, 67.8, 8); row(-103, 107, 1, 112, 0);
    for (const x of [-103.5, 98, 113.5]) for (const [q, zf, way] of [[x, 0.3, 1], [x + 6, 21.4, -1]]) { bricks.push([q, 0, zf - way * 4.7, 8.8, 2.5, 9.4]); tops.push([q, 2.5, zf - way * 4.7, 9.5, 1.6, 10.1]); }      // (and on along his own)
    flat([[-E, -40, W[0], -38.2], [W[1], -40, E, -38.2], [-E, -47.8, E, -46], [-E, 58.2, S[0], 60], [S[1], 58.2, E, 60], [-E, 66, E, 67.8], [-E, 6.2, -90, 8], [90, 6.2, E, 8], [-E, 14, -90, 15.8], [90, 14, E, 15.8], ...drives.filter(([a, z0, b, z1]) => !(z1 < 0 && z0 > -46 && b > W[0] && a < W[1]) && !(z0 > 40 && z1 < 66 && b > S[0] && a < S[1]))], 0.04, 2.2, got.drive, 'the pavements and the drives');
    if (body && roof) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), side = slabs.filter(([x, , z, w]) => !(z < 0 && z > -46 && x + w / 2 > W[0] && x - w / 2 < W[1]) && !(z > 40 && z < 66 && x + w / 2 > S[0] && x - w / 2 < S[1]));
      const lots = (src, L, name, k = 1) => { const m = add(new THREE.InstancedMesh(src.geometry, src.material, L.length), name); L.forEach(([x, y, z, w, h, d], i) => m.setMatrixAt(i, m4.compose(v.set(x, y, z), q, s.set(w * k, h, d * k)))); m.receiveShadow = src.receiveShadow; m.layers.mask = src.layers.mask; own.push(m); return m; };
      lots(body, [...bricks, ...side], 'the houses behind'); lots(roof, tops, 'their roofs', 1.41); 
      const p = add(new THREE.InstancedMesh(win.geometry, win.material, panes.length), 'their windows'); panes.forEach(([x, y, z, way], i) => p.setMatrixAt(i, m4.compose(v.set(x, y, z), q.setFromAxisAngle(Y, way > 0 ? 0 : Math.PI), s.set(1, 1, 1)))); p.layers.mask = win.layers.mask; own.push(p);
      // (the street's own cheap houses are only there to be looked at from the road: in a suit he can get to a few of them, and they're to be walked round. From above they're solid already: solid.js)
      const O = this.outer, wm = new THREE.Matrix4(); body.updateWorldMatrix(true, false); for (let i = 0; i < body.count; i++) { body.getMatrixAt(i, m4); const e = wm.multiplyMatrices(body.matrixWorld, m4).elements, w = Math.abs(e[0]) / 2, d = Math.abs(e[10]) / 2, x = e[12], z = e[14]; if (x + w > O.x0 && x - w < O.x1 && z + d > O.z0 && z - d < O.z1) this.walls.push({ x0: x - w, x1: x + w, z0: z - d, z1: z + d, y1: 2.5, hard: true, block: true }); } }
    // the haze along the bottom of the sky, and all of what's under it: the ground goes into it and it goes into the sky, day or night. (Drawn at the back of everything, a hundred metres off: by then the ground's all haze)
    const g = new THREE.SphereGeometry(100, 32, 14, 0, Math.PI * 2, Math.PI / 2 - 0.2, 1.1), m = new THREE.ShaderMaterial({ name: 'the haze', uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uK: this.k = { value: 0 } }, vertexShader: V, fragmentShader: F, fog: true, transparent: true, depthWrite: false, side: THREE.BackSide, toneMapped: false }); own.push(g, m);
    const h = this.haze = add(new THREE.Mesh(g, m), 'the haze along the sky'); h.frustumCulled = false; h.renderOrder = -90; h.scale.set(1 / SC, 1, 1 / SC); }
}
