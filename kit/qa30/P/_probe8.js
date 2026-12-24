// shared helpers (world coords). OUT dir + MANIFEST of shots for tile.py
const OUTD = process.env.OUTD; const fs = require('fs'); fs.mkdirSync(OUTD, { recursive: true });
const MAN = []; const W = +(process.env.W || 1280), H = +(process.env.H || 720);
await ev(([W, H]) => { const T = XM.THREE, R = XM.room;
  window.__qa = { cam: new T.PerspectiveCamera(70, W / H, 0.02, 400), rt: new T.WebGLRenderTarget(320, 180), green: new T.MeshBasicMaterial({ color: 0x00ff00, side: T.DoubleSide }), mag: new T.Color(0xff00ff) };
  window.__qa.put = (x, y, z, lx, ly, lz, fov) => { const c = __qa.cam; c.fov = fov || 70; c.near = 0.02; c.updateProjectionMatrix(); c.position.set(x, y, z); c.up.set(0, 1, 0); if (Math.abs(lx - x) < 1e-4 && Math.abs(lz - z) < 1e-4) c.up.set(0, 0, -1); c.lookAt(lx, ly, lz); c.updateMatrixWorld(); };
  window.__qa.go = (x, z) => { const p = XM.player; if (Number.isFinite(x)) { p.rig.position.x = x; p.rig.position.z = z; } };
  window.__qa.draw = () => { const R = XM.room, c = __qa.cam, pr = XM.player.rig.visible; XM.player.rig.visible = false; R.camera = c; R.signLOD && R.signLOD(); if (R.updateLightPool) for (let i = 0; i < 5; i++) R.updateLightPool(0.21);
    try { if (XM.look && XM.look.render) XM.look.render(XM.scene, c); else XM.renderer.render(XM.scene, c); } finally { XM.player.rig.visible = pr; R.camera = XM.camera; } return XM.renderer.domElement.toDataURL('image/jpeg', 0.88); };
  // hole pass: background magenta, glass green, sky hidden; returns magenta pixel count at 320x180
  window.__qa.holes = () => { const S = XM.scene, sw = [], R = XM.room, bg = S.background, fog = S.fog, hid = [];
    S.traverse(o => { if (o.isMesh && o.visible) { const m = o.material; const t = Array.isArray(m) ? m.some(q => q.transparent || q.opacity < 0.99 || q.alphaTest > 0 && false) : (m && (m.transparent || m.opacity < 0.99)); if (t) { sw.push([o, m]); o.material = __qa.green; } } });
    if (R.skyRefs) for (const k of ['sky', 'sunSprite', 'clouds']) { const o = R.skyRefs[k]; if (o && o.visible) { o.visible = false; hid.push(o); } }
    S.background = __qa.mag; S.fog = null; const r = XM.renderer, c = __qa.cam, pr = XM.player.rig.visible; XM.player.rig.visible = false;
    r.render(S, c); const img = r.domElement.toDataURL('image/png');
    XM.player.rig.visible = pr; for (const [o, m] of sw) o.material = m; for (const o of hid) o.visible = true; S.background = bg; S.fog = fog;
    return img; };
}, [W, H]);
const FL = (x, z) => ev(([x, z]) => XM.room.floorAt ? (XM.room.floorAt(x, z) || 0) : 0, [x, z]);
// snap(name, cam[x,y,z], look[x,y,z], {fov, label, check, holes})
const snap = async (check, name, c, l, o = {}) => {
  const r = await ev(([c, l, o]) => { __qa.go(o.px ?? c[0], o.pz ?? c[2]); __qa.put(c[0], c[1], c[2], l[0], l[1], l[2], o.fov); const img = __qa.draw(); return { img, h: o.holes ? __qa.holes() : null }; }, [c, l, o]);
  const f = `${check}_${name}`; fs.writeFileSync(OUTD + '/' + f + '.jpg', Buffer.from(r.img.split(',')[1], 'base64')); let hh = null; if (r.h) { const hp = OUTD + '/' + f + '_h.png'; fs.writeFileSync(hp, Buffer.from(r.h.split(',')[1], 'base64')); hh = f + '_h.png'; } MAN.push({ check, file: f + '.jpg', label: o.label || name, hmask: hh }); fs.writeFileSync(OUTD + '/man_' + (process.env.TAG || check) + '.json', JSON.stringify(MAN)); return hh; };
const saveMan = (tag) => fs.writeFileSync(OUTD + '/man_' + tag + '.json', JSON.stringify(MAN));
const Z = await ev(() => { const o = {}; for (const [k, z] of Object.entries(XM.room.zones)) o[k] = { x0: z.x0, x1: z.x1, z0: z.z0, z1: z.z1, cx: (z.x0 + z.x1) / 2, cz: (z.z0 + z.z1) / 2 }; return o; });
await sim(1);
console.log('P8', await ev(() => { const R = XM.room, n = R.nav; let s = '';
  const seen = new Uint8Array(n.free.length), s0 = n.nearestFree(R.start.x, R.start.z - 0.3), st = [s0]; seen[s0] = 1;
  while (st.length) { const c = st.pop(), i = c % n.nx, j = Math.floor(c / n.nx); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n.nx || b >= n.nz) continue; const m = b * n.nx + a; if (n.free[m] && !seen[m]) { seen[m] = 1; st.push(m); } } }
  const un = {}; for (let m = 0; m < n.free.length; m++) if (n.free[m] && !seen[m]) { const c = n.center(m); let z = 'out'; for (const [k, q] of Object.entries(R.zones)) if (c.x >= q.x0 && c.x <= q.x1 && c.y >= q.z0 && c.y <= q.z1) { z = k; break; } un[z] = (un[z] || 0) + 1; }
  s += 'unreach4 ' + JSON.stringify(un) + '\n';
  const i0 = Math.floor((-9 - n.x0) / n.cell), i1 = Math.floor((-2 - n.x0) / n.cell), j0 = Math.floor((-8.5 - n.z0) / n.cell), j1 = Math.floor((-2.5 - n.z0) / n.cell);
  for (let j = j0; j <= j1; j++) { let row = (n.center(j * n.nx + i0).y.toFixed(2) + '      ').slice(0, 7); for (let i = i0; i <= i1; i++) { const m = j * n.nx + i; row += !n.free[m] ? '#' : seen[m] ? '.' : 'X'; } s += row + '\n'; }
  s += 'x0 ' + n.center(j0 * n.nx + i0).x.toFixed(2);
  return s; }));
