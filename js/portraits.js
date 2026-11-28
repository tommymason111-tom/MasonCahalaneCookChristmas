// Family photos made from the characters' own 3D scans: each photo slot is a canvas texture in the level; once
// the models have loaded, the people are posed side by side, photographed (rendered offscreen, head and
// shoulders), and printed onto the canvas over a painted backdrop with a caption.
import * as THREE from 'three';
import { fetchModel, skinOf, toFloat } from './ragdoll.js';

async function personMesh(url) {
  const gltf = await fetchModel(url);
  let src = null; gltf.scene.traverse(o => { if (o.isMesh && !src) src = o; });
  src.updateWorldMatrix(true, false);
  const geo = toFloat(src.geometry.clone()); geo.applyMatrix4(src.matrixWorld); if (!geo.attributes.normal) geo.computeVertexNormals();      // (compressed scans: plain floats first)
  const old = src.material, skin = skinOf(gltf, old), vcol = !skin.map && !!geo.attributes.color, mat = new THREE.MeshLambertMaterial({ map: skin.map, color: 0xffffff, emissive: vcol ? 0x111111 : 0x2a2a2a, emissiveMap: skin.map, vertexColors: vcol });      // (the made-up people: colours on the vertices)
  if (old.aoMap) { mat.alphaMap = skin.alphaMap; mat.alphaTest = 0.5; mat.side = THREE.DoubleSide; }
  return new THREE.Mesh(geo, mat);
}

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

export async function paintPhotos(renderer, slots) {
  const people = {};
  for (const s of slots) for (const u of s.who) if (!people[u]) people[u] = personMesh(u).catch(() => null);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 2.2)); const key = new THREE.DirectionalLight(0xfff4e8, 1.6); key.position.set(-1, 2, 3); scene.add(key);
  for (const s of slots) {
    const meshes = (await Promise.all(s.who.map(u => people[u]))).filter(Boolean);
    if (!meshes.length) continue;
    const { canvas: c } = s, W = c.width, Hh = c.height, g = c.getContext('2d');
    // stand them side by side, shoulder to shoulder, heads lined up roughly
    const grp = new THREE.Group(); let x = 0, top = 0, minTop = Infinity;
    let hsh = 0; for (const ch of s.who.join() + s.caption + s.bg) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
    const pose = s.pose || POSES[hsh % POSES.length], tight = pose === 'huddle' || pose === 'selfie' ? 0.42 : 0.47;
    const placed = meshes.map(m => { const mm = m.clone(); mm.material = m.material.clone(); m.geometry.computeBoundingBox(); const b0 = m.geometry.boundingBox, sc = 1.8 / (b0.max.y - b0.min.y); mm.scale.setScalar(sc); const bb = b0.clone(); bb.min.multiplyScalar(sc); bb.max.multiplyScalar(sc); const P = m.geometry.attributes.position, cx0 = (b0.min.x + b0.max.x) / 2, thr = (b0.max.y - b0.min.y) * 0.04; let ht = -Infinity;      // (the top of the head: the highest point near the middle, not a raised hand)
      if (m.userData.head == null) { for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - cx0) < thr && P.getY(i) > ht) ht = P.getY(i); m.userData.head = ht > -Infinity ? ht : b0.max.y; }
      return { mm, bb, wd: meshes.length > 1 ? tight : 0.5, head: (m.userData.head - b0.min.y) * sc }; });   // (scaled to a person's height)
    const totalW = placed.reduce((a, p) => a + p.wd, 0);
    // (each person's arms are trimmed off at the shoulders by two clipping planes)
    for (const p of placed) { p.mm.position.set(x - totalW / 2 + p.wd / 2 - (p.bb.min.x + p.bb.max.x) / 2, -p.bb.min.y, -(p.bb.min.z + p.bb.max.z) / 2); const cx = x - totalW / 2 + p.wd / 2; p.mm.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), cx + 0.235), new THREE.Plane(new THREE.Vector3(1, 0, 0), -(cx - 0.235))]; x += p.wd; grp.add(p.mm); top = Math.max(top, p.bb.max.y - p.bb.min.y); minTop = Math.min(minTop, p.bb.max.y - p.bb.min.y); }
    // THE POSE: lean in together, turn a little, props in hand and on heads
    const props = new THREE.Group(); grp.add(props); const n = placed.length, R = (i, k) => (((hsh >> (i * 3 + k)) & 7) / 7 - 0.5);
    placed.forEach((p, i) => { const off = n > 1 ? i - (n - 1) / 2 : 0, cx = p.mm.position.x + (p.bb.min.x + p.bb.max.x) / 2;
      const lean = (n > 1 ? -Math.sign(off) * (pose === 'selfie' ? 0.1 : 0.05 + 0.03 * Math.min(2, Math.abs(off))) : 0) + (pose === 'crowns' ? R(i, 0) * 0.22 : R(i, 1) * 0.06);
      p.mm.rotation.z = lean; p.mm.rotation.y = off * -0.12 + R(i, 2) * 0.15; p.mm.position.z += (pose === 'selfie' && i === 0 ? 0.15 : 0);
      const hx = cx - Math.sin(lean) * p.head * 0.95, hy = p.head * Math.cos(lean), M = (col) => new THREE.MeshLambertMaterial({ color: col }), add = (g, col, x, y, z, rz = 0) => { const m = new THREE.Mesh(g, M(col)); m.position.set(x, y, z); m.rotation.z = rz; props.add(m); };
      if (pose === 'hats') { add(new THREE.ConeGeometry(0.11, 0.26, 16), 0xc8102e, hx + 0.03, hy + 0.1, 0.02, lean - 0.35); add(new THREE.TorusGeometry(0.1, 0.03, 8, 20).rotateX(Math.PI / 2), 0xffffff, hx, hy - 0.02, 0.02, lean); add(new THREE.SphereGeometry(0.035, 10, 8), 0xffffff, hx + 0.12, hy + 0.18, 0.02); }
      if (pose === 'antlers') for (const sd of [-1, 1]) { add(new THREE.CylinderGeometry(0.012, 0.015, 0.2, 6), 0x7a4a22, hx + sd * 0.07, hy + 0.08, 0, lean + sd * 0.35); add(new THREE.CylinderGeometry(0.01, 0.012, 0.09, 6), 0x7a4a22, hx + sd * 0.12, hy + 0.13, 0, lean + sd * 1.1); }
      if (pose === 'crowns') { const g = new THREE.CylinderGeometry(0.1, 0.1, 0.08, 10, 1, true); const pz = g.attributes.position; for (let j = 0; j < pz.count; j++) if (pz.getY(j) > 0) pz.setY(j, pz.getY(j) + (j % 2 ? 0.03 : -0.01)); add(g, [0xffd84a, 0xc8102e, 0x2a8a4a, 0x1e88e5][i % 4], hx, hy - 0.01, 0, lean); }
      if (pose === 'cheers' || pose === 'selfie') { const flute = new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.004, 0.01], [0.004, 0.09], [0.022, 0.12], [0.026, 0.22], [0, 0.22]].map(([a, b]) => new THREE.Vector2(a, b)), 14);
        if (pose === 'cheers' || i === n - 1) add(flute, pose === 'cheers' && i % 2 ? 0xf6e7a8 : 0xe8d27a, cx - off * 0.12, p.head * 0.68 + (pose === 'cheers' ? 0.12 : 0), 0.35, -off * 0.25); }
      if (pose === 'selfie' && i === 0) { add(new THREE.BoxGeometry(0.08, 0.15, 0.012), 0x1a1a1c, cx - 0.18, p.head * 0.85, 0.45, 0.2); }
      if (/joan/.test(s.who[i] || '')) { add(new THREE.BoxGeometry(0.16, 0.05, 0.02), 0x5a1a8a, hx + 0.1, hy - 0.32, 0.3, 0.5); add(new THREE.BoxGeometry(0.06, 0.052, 0.022), 0x6a3a1a, hx + 0.15, hy - 0.29, 0.3, 0.5); }
    });
    if (pose === 'selfie') grp.rotation.z = 0.09;
    scene.add(grp);
    // head and shoulders: from a bit above the tallest head down to mid chest
    const yTop = top + (pose === 'hats' || pose === 'antlers' ? 0.22 : 0.08), yBot = minTop * (pose === 'selfie' ? 0.7 : 0.62), cam = new THREE.OrthographicCamera(), aspect = W / (Hh - 26);
    const fh = yTop - yBot, fw = Math.max(fh * aspect, totalW * 1.05);
    const fhh = fw / aspect; cam.left = -fw / 2; cam.right = fw / 2; cam.top = fhh / 2; cam.bottom = -fhh / 2; cam.near = 0.01; cam.far = 20;
    cam.position.set(0, yTop - fhh / 2, 5); cam.lookAt(0, yTop - fhh / 2, 0); cam.updateProjectionMatrix();
    const rt = new THREE.WebGLRenderTarget(W, Hh - 26); rt.texture.colorSpace = THREE.SRGBColorSpace;
    const prevRT = renderer.getRenderTarget(), prevXR = renderer.xr.enabled, prevC = new THREE.Color(), prevA = renderer.getClearAlpha(); renderer.getClearColor(prevC);
    const prevClip = renderer.localClippingEnabled; renderer.localClippingEnabled = true; renderer.xr.enabled = false; renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
    const px = new Uint8Array(W * (Hh - 26) * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, Hh - 26, px);
    renderer.setRenderTarget(prevRT); renderer.setClearColor(prevC, prevA); renderer.xr.enabled = prevXR; renderer.localClippingEnabled = prevClip; rt.dispose(); scene.remove(grp);
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = Hh - 26; const tg = tmp.getContext('2d'), img = tg.createImageData(W, Hh - 26);
    for (let y = 0; y < Hh - 26; y++) img.data.set(px.subarray((Hh - 27 - y) * W * 4, (Hh - 26 - y) * W * 4), y * W * 4);   // (flip it the right way up)
    tg.putImageData(img, 0, 0);
    (BACKDROPS[s.bg] || BACKDROPS.studio)(g, W, Hh); g.drawImage(tmp, 0, 0);
    g.fillStyle = 'rgba(255,230,190,0.08)'; g.fillRect(0, 0, W, Hh - 26);                           // a warm old-photo tint
    g.fillStyle = '#f4f2ec'; g.fillRect(0, Hh - 26, W, 26); g.fillStyle = '#3a3a3a'; g.font = 'italic 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.caption, W / 2, Hh - 13, W - 10);
    s.tex.needsUpdate = true; if (s.onPaint) s.onPaint(s);
  }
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
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
