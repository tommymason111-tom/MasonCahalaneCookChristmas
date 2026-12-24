// shared helpers (world coords). OUT dir + MANIFEST of shots for tile.py
const OUTD = process.env.OUTD; const fs = require('fs'); fs.mkdirSync(OUTD, { recursive: true });
const MAN = []; const W = +(process.env.W || 1280), H = +(process.env.H || 720);
await ev(([W, H]) => { const T = XM.THREE, R = XM.room;
  window.__qa = { cam: new T.PerspectiveCamera(70, W / H, 0.02, 400), rt: new T.WebGLRenderTarget(320, 180), green: new T.MeshBasicMaterial({ color: 0x00ff00 }), mag: new T.Color(0xff00ff) };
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
  const f = `${check}_${name}`; fs.writeFileSync(OUTD + '/' + f + '.jpg', Buffer.from(r.img.split(',')[1], 'base64')); let hh = null; if (r.h) { const hp = OUTD + '/' + f + '_h.png'; fs.writeFileSync(hp, Buffer.from(r.h.split(',')[1], 'base64')); hh = f + '_h.png'; } MAN.push({ check, file: f + '.jpg', label: o.label || name, hmask: hh }); return hh; };
const saveMan = (tag) => fs.writeFileSync(OUTD + '/man_' + tag + '.json', JSON.stringify(MAN));
const Z = await ev(() => { const o = {}; for (const [k, z] of Object.entries(XM.room.zones)) o[k] = { x0: z.x0, x1: z.x1, z0: z.z0, z1: z.z1, cx: (z.x0 + z.x1) / 2, cz: (z.z0 + z.z1) / 2 }; return o; });
console.log('PROBE2', JSON.stringify(await ev(() => { const R = XM.room, A = R.anchors || {}, r2 = v => Math.round(v * 100) / 100, T = XM.THREE;
 const sm = (v) => Array.isArray(v) ? v.slice(0, 3).map(x => typeof x === 'object' ? Object.fromEntries(Object.entries(x).slice(0, 8).map(([k, y]) => [k, typeof y === 'number' ? r2(y) : (y && y.isVector3 ? [r2(y.x), r2(y.y), r2(y.z)] : typeof y)])) : x) : (v && typeof v === 'object' ? Object.keys(v) : v);
 const an = {}; for (const [k, v] of Object.entries(A)) an[k] = [Array.isArray(v) ? v.length : '-', sm(v)];
 const doors = R.doors.map(d => { const b = new T.Box3(); const m = d.mesh || d.group || d.pivot || d.obj; if (m) b.setFromObject(m); return [d.name || d.constructor.name, d.constructor.name, b.isEmpty() ? null : [r2(b.min.x), r2(b.min.y), r2(b.min.z), r2(b.max.x), r2(b.max.y), r2(b.max.z)], Object.keys(d).slice(0, 14).join(',')]; });
 return { an, nd: doors.length, doors, seat0: R.seats[0], spawns0: R.spawns.slice(0, 3), fixed: (R.fixedSpawns || []).slice(0, 2), stash: R.stash }; })));
console.log('RAY', JSON.stringify(await ev(() => { const T = XM.THREE, rc = new T.Raycaster(); const out = [];
 for (const [n, o, d] of [['dinUp', [-6.4, 1.6, -11.8], [0, 1, 0]], ['dinUp2', [-6.4, 1.6, -11.8], [0.5, 0.6, 0]], ['loungeWinTop', [-2.9, 1.6, -3.5], [0, 0.2, 1]], ['loungeWin', [-2.9, 1.6, -3.5], [0, 0.05, 1]]]) {
  rc.set(new T.Vector3(...o), new T.Vector3(...d).normalize()); rc.far = 30;
  const h = rc.intersectObjects(XM.scene.children, true).slice(0, 5).map(i => { const m = Array.isArray(i.object.material) ? i.object.material[0] : i.object.material; return [i.object.type, i.object.name || '', +i.distance.toFixed(2), i.object.visible, m && m.type, m && m.transparent, m && m.opacity, m && m.side, m && m.visible, i.object.layers.mask, i.object.userData.auditSite || '']; });
  out.push([n, h]); } return out; })));
