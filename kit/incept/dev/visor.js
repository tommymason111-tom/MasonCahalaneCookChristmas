if (window.__draw) window.__draw.on = true;
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { visor, controllers, sheet, EYE, LENS, LENSZ } from './js/xmas/extras/headset_shapes.js';
const W = 760, H = 560, r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.toneMapping = THREE.ACESFilmicToneMapping; const s = new THREE.Scene(); s.background = new THREE.Color(0x6a6f74); const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment()).texture; s.environmentIntensity = 0.55; const L = new THREE.DirectionalLight(0xffffff, 1.6); L.position.set(0.6, 1.2, -0.8); s.add(L); window.OUT = [];
const T = new THREE.CanvasTexture(sheet()); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: T, roughness: 0.46, metalness: 0.02 }); const m = new THREE.Mesh(await visor(), mat); s.add(m); const [a, b] = await controllers(); const A = new THREE.Mesh(a, mat), Bm = new THREE.Mesh(b, mat); A.position.set(0.15, -0.05, 0.03); Bm.position.set(-0.152, -0.05, 0.052); A.rotation.y = -0.35; Bm.rotation.y = 0.55; s.add(A, Bm);
console.log('#tris ' + [m, A, Bm].map(q => q.geometry.index.count / 3)); const cam = new THREE.PerspectiveCamera(32, W / H, 0.01, 20), shot = (x, y, z, a = 0, b = 0, c = 0) => { cam.position.set(x, y, z); cam.lookAt(a, b, c); r.render(s, cam); OUT.push(r.domElement.toDataURL('image/jpeg', 0.92)); };
let P = []; for (const x of [-EYE, EYE]) P.push(x);
shot(-0.1, 0.07, -0.55); shot(0.42, 0.18, -0.36); shot(0.02, 0.10, 0.52); shot(-0.32, 0.42, 0.22); shot(0.30, 0.30, 0.2, 0.15, -0.04, 0.03); shot(0.0, 0.38, -0.34);
