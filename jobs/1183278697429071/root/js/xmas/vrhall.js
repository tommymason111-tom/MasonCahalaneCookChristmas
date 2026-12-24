// NAN'S HALLWAY, for the headset: where you stand while you pick who you are, which house and what to play, and while the
// house is being got ready. A little set of its own (a couple of dozen draw calls), so it's there in a moment and always
// smooth, made to match her real hall at Sandy Bay: the herringbone floor, the same paint, white doors and skirting.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex } from '../textures.js';
import { herringTex, HERRING_M } from '../levels/sandybay_tex.js';

export const HALL = { x0: -1.75, x1: 1.75, z0: -2.7, z1: 1.7, h: 2.42 };
let _s = 7; const R = () => (_s = (_s * 16807) % 2147483647) / 2147483647;
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _sc = new THREE.Vector3();
// a shape with its own colour, put in place (merged into one draw below)
export function put(list, geo, color, pos, rot = [0, 0, 0], scale = [1, 1, 1]) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  g.applyMatrix4(_m.compose(_p.set(...pos), _q.setFromEuler(_e.set(...rot)), _sc.set(...scale)));
  _c.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); list.push(g); return g;
}
export const box = (l, w, h, d, x, y, z, c, r) => put(l, new THREE.BoxGeometry(w, h, d), c, [x, y, z], r);
export const merged = (list, mat) => { const m = new THREE.Mesh(mergeGeometries(list), mat); for (const g of list) g.dispose(); m.matrixAutoUpdate = false; return m; };

// the light in the room is painted into the walls (warm under the fairy lights, darker into the corners): no lamps to work out
function wallPic(w, h, { glow = [], door = null } = {}) {
  const K = 256; return canvasTex(Math.round(w * K), Math.round(h * K), (g, W, H) => {
    g.fillStyle = '#cfc7b9'; g.fillRect(0, 0, W, H);
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,226,170,0.55)'); gr.addColorStop(0.25, 'rgba(255,220,170,0.16)'); gr.addColorStop(0.7, 'rgba(60,40,30,0.10)'); gr.addColorStop(1, 'rgba(40,26,20,0.42)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (const [s, a] of [[0, 1], [W, -1]]) { gr = g.createLinearGradient(s, 0, s + a * K * 0.55, 0); gr.addColorStop(0, 'rgba(50,32,24,0.42)'); gr.addColorStop(1, 'rgba(50,32,24,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    for (const [x, y, r, c, a] of glow) { gr = g.createRadialGradient(x * K, H - y * K, 0, x * K, H - y * K, r * K); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    for (let i = 0; i < W * H / 90; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.03)'; g.fillRect(R() * W, R() * H, 1 + R() * 2, 1 + R() * 2); }
  });
}
// a sprig of fir, for the garland, the wreath and the tree
function sprigPic() { return canvasTex(256, 256, (g) => { g.translate(128, 250); const twig = (len, w, dir) => { g.save(); g.rotate(dir); for (let i = 0; i < len; i += 3) for (const s of [-1, 1]) { const L = (34 - i * 0.1) * (0.75 + R() * 0.5) * w; g.strokeStyle = `hsl(${128 + R() * 26},${34 + R() * 22}%,${17 + R() * 21}%)`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -i); g.lineTo(s * L * 0.72, -i - L * 0.66); g.stroke(); } g.strokeStyle = '#4a3522'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -len); g.stroke(); g.restore(); };
  twig(200, 1, 0); g.translate(0, -50); twig(95, 0.8, 0.75); twig(95, 0.8, -0.75); }); }
let FIR = null; const firMat = () => FIR || (FIR = new THREE.MeshStandardMaterial({ map: sprigPic(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 }));
const sprigGeo = () => { const g = new THREE.PlaneGeometry(1, 1, 1, 3); g.translate(0, 0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getY(i) * p.getY(i) * 0.22); g.computeVertexNormals(); return g; };
export function sprigs(list) { const m = new THREE.InstancedMesh(sprigGeo(), firMat(), list.length); list.forEach(([p, q, s], i) => { m.setMatrixAt(i, _m.compose(p, q, _sc.setScalar(s))); m.setColorAt(i, _c.setHSL(0.36, 0.1, 0.62 + R() * 0.38)); }); m.frustumCulled = false; return m; }
let HALO = null; const haloPic = () => HALO || (HALO = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,0.75)'); r.addColorStop(0.5, 'rgba(255,255,255,0.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
// fairy lights: little bulbs, and a soft halo round each (one draw each for the lot)
export function fairy(pts, size = 0.011) {
  const grp = new THREE.Group(), n = pts.length; const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); pts.forEach(([x, y, z, c = '#ffd9a0'], i) => { bulbs.setMatrixAt(i, _m.makeTranslation(x, y, z)); _c.set(c); bulbs.setColorAt(i, _c.clone().lerp(new THREE.Color(1, 1, 1), 0.35)); pos.set([x, y, z], i * 3); col.set([_c.r, _c.g, _c.b], i * 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const halo = new THREE.Points(g, new THREE.PointsMaterial({ map: haloPic(), size: size * 10, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8, toneMapped: false })); bulbs.frustumCulled = halo.frustumCulled = false; grp.add(bulbs, halo); grp.halo = halo; return grp;
}
const up = new THREE.Vector3(0, 1, 0);
// a ribbon bow: two soft loops, a knot, two tails with a notch cut in their ends
function strip(pts, wid, notch = 0) { const P = [], I = [], n = pts.length; pts.forEach(([x, y, z], i) => { const w = wid(i / (n - 1)) / 2; P.push(x, y, z - w, x, y + (notch && i === n - 1 ? notch : 0), z, x, y, z + w); if (i) { const a = i * 3 - 3; for (const k of [0, 1]) I.push(a + k, a + k + 1, a + k + 3, a + k + 1, a + k + 4, a + k + 3); } }); const m = I.length / 3, J = I.slice(); for (let t = 0; t < m; t++) J.push(I[t * 3], I[t * 3 + 2], I[t * 3 + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(J); const q = g.toNonIndexed(); q.computeVertexNormals(); return q; }
export function bow(list, x, y, z, s, c = 0xb3142a) {
  const sheen = new THREE.Color(c).multiplyScalar(0.72).getHex(); for (const a of [-1, 1]) {
    const loop = []; for (let i = 0; i <= 22; i++) { const u = i / 22 * Math.PI * 2, d = (1 - Math.cos(u)) / 2; loop.push([a * d * 0.098, 0.022 * d + Math.sin(u) * 0.034 * Math.pow(d, 0.6), Math.sin(u) * 0.004]); }
    put(list, strip(loop, (t) => 0.012 + 0.034 * Math.sin(t * Math.PI) ** 0.7), c, [x, y, z + 0.012 * s], [0.75, a * 0.12, 0], [s, s, s]);
    const tail = []; for (let i = 0; i <= 9; i++) { const t = i / 9; tail.push([a * (0.006 + 0.062 * t + 0.006 * Math.sin(t * 6)), -0.165 * t, 0.004 * Math.sin(t * 7 + a)]); }
    put(list, strip(tail.map(([X, Y, Z]) => [0, Y, 0]), (t) => 0.014 + 0.022 * t, 0.014), sheen, [x + a * 0.004 * s, y - 0.004 * s, z + 0.004 * s], [0, Math.PI / 2, a * 0.36], [s, s, s]); }
  put(list, new THREE.SphereGeometry(0.0165, 14, 12), c, [x, y, z + 0.013 * s], [0, 0, 0], [s * 0.92, s * 1.12, s * 0.8]); }

export class Hall {
  constructor({ env = null, table = true } = {}) {
    const S = this.scene = new THREE.Scene(); S.background = new THREE.Color(0x1a1210); this.t = 0; S.environment = env; S.environmentIntensity = 0.55; _s = 7;
    const { x0, x1, z0, z1, h } = HALL, W = x1 - x0, D = z1 - z0;
    S.add(new THREE.HemisphereLight(0xffecd6, 0xa88468, 1.75)); const key = new THREE.DirectionalLight(0xfff0dc, 1.5); key.position.set(0.6, 2.2, 1.6); S.add(key); const rim = new THREE.PointLight(0xffb060, 0.35, 5, 2); rim.position.set(0, 1.9, -1.1); S.add(rim);
    // ---- the shell
    const fl = herringTex(); fl.repeat.set(W / HERRING_M, D / HERRING_M); const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: fl, roughness: 0.42, color: 0xe6d6c6, envMapIntensity: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); S.add(floor);
    const wall = (w, x, z, ry, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: wallPic(w, h, o) })); m.position.set(x, h / 2, z); m.rotation.y = ry; S.add(m); return m; };
    const amber = '255,190,110';
    wall(W, 0, z0, 0, { glow: [[W / 2, 1.1, 1.5, amber, 0.34], [0.35, 1.3, 0.9, amber, 0.4]] }); wall(D, x0, (z0 + z1) / 2, Math.PI / 2, { glow: [[D * 0.3, 1.5, 1.1, amber, 0.25]] }); wall(D, x1, (z0 + z1) / 2, -Math.PI / 2, { glow: [[D - 1.3, 1.35, 0.95, amber, 0.5]] }); wall(W, 0, z1, Math.PI, {});
    { const c = canvasTex(256, 256, (g) => { g.fillStyle = '#f0e6d8'; g.fillRect(0, 0, 256, 256); const r = g.createRadialGradient(128, 120, 20, 128, 128, 190); r.addColorStop(0, 'rgba(255,240,210,0.7)'); r.addColorStop(1, 'rgba(96,66,48,0.5)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ map: c })); m.rotation.x = Math.PI / 2; m.position.set(0, h, (z0 + z1) / 2); S.add(m); }
    const solid = [], gloss = [];
    const white = 0xf4efe6; for (const [w, d, x, z] of [[W, 0.03, 0, z0 + 0.015], [W, 0.03, 0, z1 - 0.015], [0.03, D, x0 + 0.015, (z0 + z1) / 2], [0.03, D, x1 - 0.015, (z0 + z1) / 2]]) { box(solid, w, 0.13, d, x, 0.065, z, white); }
    { const cove = [], len = [W, W, D, D]; [[0, z0, 0], [0, z1, Math.PI], [x0, (z0 + z1) / 2, Math.PI / 2], [x1, (z0 + z1) / 2, -Math.PI / 2]].forEach(([x, z, ry], i) => { const L = len[i], P = [], I = [], C = [], n = 7; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI / 2, yy = h - 0.085 + 0.085 * (1 - Math.cos(a)), zz = 0.085 * Math.sin(a) ; const sh = 0.80 + 0.17 * Math.sin(a * 2); for (const s of [-1, 1]) { P.push(s * L / 2, yy, zz); C.push(sh, sh * 0.955, sh * 0.88); } if (k) { const b = k * 2 - 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.rotateY(ry); g.translate(x, 0, z); cove.push(g); }); const m = new THREE.Mesh(mergeGeometries(cove), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); S.add(m); }
    // ---- the door to the living room: white, four panels, warm light round its edges
    const dw = 0.86, dh = 2.04, dz = z0 + 0.03; for (const a of [-1, 1]) box(solid, 0.1, dh + 0.1, 0.05, a * (dw / 2 + 0.05), (dh + 0.1) / 2, dz, white); box(solid, dw + 0.2, 0.1, 0.05, 0, dh + 0.05, dz, white);
    { const beyond = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ color: 0xffdc9a })); beyond.position.set(0, dh / 2, dz - 0.02); S.add(beyond); this.beyond = beyond; }
    const door = this.door = new THREE.Group(); door.position.set(-dw / 2 + 0.004, 0, dz + 0.012); S.add(door); { const l = []; const W2 = dw - 0.012, mx = W2 / 2; box(l, W2, dh - 0.012, 0.036, mx, dh / 2, 0, 0xf6f2ea); for (const [px, py, pw, ph] of [[0.27, 1.45, 0.27, 0.86], [0.73, 1.45, 0.27, 0.86], [0.27, 0.52, 0.27, 0.62], [0.73, 0.52, 0.27, 0.62]]) { const X = px * W2; box(l, pw + 0.05, ph + 0.05, 0.012, X, py, 0.017, 0xe0d8ca); box(l, pw, ph, 0.014, X, py, 0.02, 0xfaf6ee); }
      door.add(merged(l, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }))); const g = []; put(g, new THREE.CylinderGeometry(0.028, 0.028, 0.012, 20), 0xc9a45c, [W2 - 0.07, 1.0, 0.026], [Math.PI / 2, 0, 0]); put(g, new THREE.SphereGeometry(0.03, 18, 14), 0xd8b46a, [W2 - 0.07, 1.0, 0.07]); put(g, new THREE.CylinderGeometry(0.011, 0.011, 0.05, 12), 0xc9a45c, [W2 - 0.07, 1.0, 0.045], [Math.PI / 2, 0, 0]); door.add(merged(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.9 })));
      // the wreath
      const list = [], cx = mx, cy = 1.56, r = 0.19; for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, off = (i % 3 - 1) * 0.035; const p = new THREE.Vector3(cx + Math.cos(a) * (r + off), cy + Math.sin(a) * (r + off), 0.04 + R() * 0.03), dir = new THREE.Vector3(-Math.sin(a) + Math.cos(a) * (R() - 0.35) * 1.3, Math.cos(a) + Math.sin(a) * (R() - 0.35) * 1.3, 0.25 + R() * 0.4).normalize(); list.push([p, new THREE.Quaternion().setFromUnitVectors(up, dir), 0.115 + R() * 0.03]); } door.add(sprigs(list));
      const b = []; for (let i = 0; i < 22; i++) { const a = R() * 6.28, rr = r + (R() - 0.5) * 0.08; put(b, new THREE.SphereGeometry(0.0095 + R() * 0.004, 10, 8), 0xc81428, [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 0.085 + R() * 0.02]); } bow(b, cx, cy - r - 0.01, 0.1, 1.25); door.add(merged(b, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }))); }
    // ---- a garland over the door and along the coving, with fairy lights in it
    { const list = [], pts = [], run = (ax, ay, az, bx, by, bz, sag, n) => { for (let i = 0; i <= n; i++) { const t = i / n, y = ay + (by - ay) * t - Math.sin(t * Math.PI) * sag, p = new THREE.Vector3(ax + (bx - ax) * t, y, az + (bz - az) * t); for (let k = 0; k < 2; k++) { const d = new THREE.Vector3((bx - ax), 0, (bz - az)).normalize().multiplyScalar(R() < 0.5 ? 1 : -1).add(new THREE.Vector3((R() - 0.5) * 0.9, (R() - 0.65) * 1.2, (R() - 0.3) * 0.9)).normalize(); list.push([p, new THREE.Quaternion().setFromUnitVectors(up, d), 0.14 + R() * 0.05]); } if (i % 2 === 0) pts.push([p.x + (R() - 0.5) * 0.05, p.y - 0.02 + (R() - 0.5) * 0.05, p.z + 0.045, i % 8 === 0 ? '#ff8a6a' : '#ffd08a']); } };
      run(-0.62, 2.16, z0 + 0.07, 0.62, 2.16, z0 + 0.07, 0.03, 30); run(-0.62, 2.16, z0 + 0.07, -0.66, 1.2, z0 + 0.07, 0, 20); run(0.62, 2.16, z0 + 0.07, 0.66, 1.2, z0 + 0.07, 0, 20);
      S.add(sprigs(list)); const b = []; bow(b, 0, 2.17, z0 + 0.16, 1.7); for (const s of [-1, 1]) bow(b, s * 0.64, 2.12, z0 + 0.15, 1.1); for (let i = 0; i < 14; i++) put(b, new THREE.SphereGeometry(0.022 + R() * 0.012, 14, 10), [0xc81428, 0xd8b46a, 0xf0e8dc][i % 3], [-0.55 + i / 13 * 1.1, 2.1 + (R() - 0.5) * 0.05, z0 + 0.13]); S.add(merged(b, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.15 })));
      for (const x of [x0 + 0.05, x1 - 0.05]) for (let k = 0; k < 5; k++) for (let i = 0; i < 9; i++) { const t = i / 9; pts.push([x, h - 0.13 - Math.sin(t * Math.PI) * 0.11, z0 + 0.1 + (k + t) * (D - 0.2) / 5, ['#ffd08a', '#ffd08a', '#ff9a7a', '#ffe6b0'][i % 4]]); }
      for (let k = 0; k < 3; k++) for (let i = 0; i < 10; i++) { const t = i / 10; pts.push([x0 + 0.1 + (k + t) * (W - 0.2) / 3, h - 0.1 - Math.sin(t * Math.PI) * 0.08, z0 + 0.06]); }
      S.add(this.lights = fairy(pts)); }
    // ---- the little Christmas tree in its pot, left of the door
    { const list = [], tx = x0 + 0.42, tz = z0 + 0.48, H = 1.62, y0 = 0.3; for (let i = 0; i < 300; i++) { const t = Math.pow(i / 300, 0.85), y = y0 + t * H, r = (1 - t) * 0.34 + 0.03, a = i * 2.399963 + R() * 0.3; list.push([new THREE.Vector3(tx + Math.cos(a) * r * 0.45, y, tz + Math.sin(a) * r * 0.45), new THREE.Quaternion().setFromUnitVectors(up, new THREE.Vector3(Math.cos(a), 0.15 + t * 1.2, Math.sin(a)).normalize()), 0.13 + (1 - t) * 0.17]); } S.add(sprigs(list));
      const b = [], pts = []; for (let i = 0; i < 46; i++) { const t = Math.pow(i / 46, 0.9), r = (1 - t) * 0.36 + 0.035, a = i * 2.399963 + 0.6, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r, y = y0 + 0.02 + t * H * 0.96; if (i % 2) pts.push([x, y, z, ['#ffd08a', '#ff7a6a', '#8ad0ff', '#9affa0'][i % 4 === 1 ? 0 : (i >> 1) % 4]]); else put(b, new THREE.SphereGeometry(0.024 + (1 - t) * 0.012, 16, 12), [0xc81428, 0xd8b46a, 0x7a2a9a, 0xe8e0d4][(i >> 1) % 4], [x, y, z]); }
      put(b, new THREE.OctahedronGeometry(0.055), 0xffd46a, [tx, y0 + H + 0.1, tz], [0, 0.4, 0], [0.6, 1.4, 0.6]); put(b, new THREE.CylinderGeometry(0.17, 0.13, 0.28, 28), 0xb3142a, [tx, 0.14, tz]); put(b, new THREE.TorusGeometry(0.17, 0.014, 10, 32), 0xd8b46a, [tx, 0.275, tz], [Math.PI / 2, 0, 0]); S.add(merged(b, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.25 }))); S.add(fairy(pts, 0.009)); }
    // ---- the hall table with a lamp and presents, on the right
    { const tx = x1 - 0.2, tz = -1.35, oak = 0xa97a48; box(solid, 0.34, 0.035, 1.1, tx, 0.8, tz, oak); box(solid, 0.3, 0.09, 1.02, tx, 0.74, tz, 0x986c3e); for (const a of [-1, 1]) for (const b of [-1, 1]) box(solid, 0.035, 0.7, 0.035, tx + a * 0.13, 0.35, tz + b * 0.48, oak);
      put(gloss, new THREE.CylinderGeometry(0.05, 0.075, 0.035, 24), 0xc9a45c, [tx, 0.835, tz - 0.35]); put(gloss, new THREE.CylinderGeometry(0.012, 0.012, 0.24, 12), 0xc9a45c, [tx, 0.96, tz - 0.35]);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.13, 0.17, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe2b0, side: THREE.DoubleSide })); sh.position.set(tx, 1.13, tz - 0.35); S.add(sh);
      const wrap = (x, z, w, hh, d, c, r, y = 0) => { const ry = R() * 0.5 - 0.25; box(solid, w, hh, d, x, y + hh / 2, z, c, [0, ry, 0]); box(solid, w + 0.004, hh + 0.004, 0.028, x, y + hh / 2, z, r, [0, ry, 0]); box(solid, 0.028, hh + 0.004, d + 0.004, x, y + hh / 2, z, r, [0, ry, 0]); bow(solid, x, y + hh + 0.03, z, 0.62, r); };
      wrap(tx - 0.02, tz + 0.05, 0.2, 0.13, 0.24, 0x1f6a4a, 0xd8b46a, 0.818); wrap(tx, tz + 0.36, 0.17, 0.19, 0.17, 0xb3142a, 0xf4efe6, 0.818); wrap(tx - 0.05, tz + 0.2, 0.3, 0.26, 0.34, 0x2a3f7a, 0xe8e0d4); wrap(tx - 0.1, tz - 0.25, 0.28, 0.2, 0.3, 0xe8dcc6, 0xb3142a); wrap(x0 + 0.85, z0 + 0.3, 0.26, 0.24, 0.26, 0xb3142a, 0xd8b46a); }
    // ---- a runner down the hall
    { const c = canvasTex(256, 768, (g, w, hh) => { g.fillStyle = '#7a1622'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#d8b46a'; g.lineWidth = 7; g.strokeRect(16, 16, w - 32, hh - 32); g.lineWidth = 2; g.strokeRect(28, 28, w - 56, hh - 56); g.fillStyle = '#e8d2a0'; for (let y = 80; y < hh - 40; y += 96) for (let k = 0; k < 6; k++) { g.save(); g.translate(w / 2, y); g.rotate(k * Math.PI / 3); g.fillRect(-2, -34, 4, 34); g.fillRect(-11, -26, 22, 3); g.fillRect(-7, -17, 14, 3); g.restore(); } for (let i = 0; i < 9000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,220,200,0.05)'; g.fillRect(R() * w, R() * hh, 2, 2); } }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 3.4), new THREE.MeshStandardMaterial({ map: c, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.006, -0.75); S.add(m); }
    S.add(merged(solid, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }))); S.add(merged(gloss, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.85 })));
    S.traverse(o => { if (o.isMesh || o.isPoints) o.matrixWorldNeedsUpdate = true; });
  }
  // open: 0 shut .. 1 wide open on to the living room
  setDoor(k) { this.door.rotation.y = -k * 1.5; }
  update(dt) { this.t += dt; if (this.lights) this.lights.halo.material.opacity = 0.72 + Math.sin(this.t * 1.7) * 0.1; }
}
