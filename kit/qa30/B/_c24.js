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
await sim(8);
const seats = await ev(() => XM.room.seats.map((s, i) => [i, s.x, s.z, s.yaw, s.h ?? s.y]));
const ids = await ev(() => XM.cast.map(c => c.id));
let k = 0;
for (const [i, sx, sz, syaw, sh] of seats) { const id = ids[k++ % ids.length];
  const r = await ev(([i, id]) => { const R = XM.room, s = R.seats[i], c = XM.cast.find(q => q.id === id); if (!c || c.down) return { skip: 1 };
    for (const o of XM.cast) if (o.life && o.life.seat === s) { o.life = { k: 'none' }; }
    if (c.seated && c.standUp) c.standUp(); for (let j = 0; j < 30; j++) XM.sim(1 / 30);
    c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.75, s.z + Math.cos(s.yaw) * 0.75, s.yaw); c.life = { k: 'none' }; c.habit = null; c.nextMove = 1e9; for (let j = 0; j < 40; j++) XM.sim(1 / 30); const st0 = c.state; s.who = c; c.habit = null; c.life = { k: 'sit', seat: s, go: 0, sat: false, until: 1e9 }; c.nextMove = 1e9;
    let t = 0; c.life = { k: 'none' }; c.habit = null; c.nextMove = 1e9; c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.4, s.z + Math.cos(s.yaw) * 0.4, s.yaw); c.state = 'idle'; c.path = null; c.target = null; c.glide = null; c.seated = false; c.backTries = 0; c.backTo(s.x, s.z, s.yaw, true); c.life = { k: 'sit', seat: s, go: 0, sat: false, until: 1e9 }; while (t < 6 && !(c.life && c.life.sat)) { for (let j = 0; j < 15; j++) XM.sim(1 / 30); t += 0.5; c.nextMove = 1e9; }
    for (let j = 0; j < 45; j++) XM.sim(1 / 30);
    const pel = c.rag.parts.pelvis.body.position, T = XM.THREE, b = new T.Box3().setFromObject(c.rag.mesh);
    const f = R.floorAt(s.x, s.z) || 0;
    const rt = c.rag.root; return { st0, rootOff: +Math.hypot(rt.x - s.x, rt.z - s.z).toFixed(2), sat: !!(c.life && c.life.sat), seated: !!c.seated, t, pelvisOff: [+(pel.x - s.x).toFixed(2), +(pel.y - f - s.h).toFixed(2), +(pel.z - s.z).toFixed(2)], meshMinY: +(b.min.y - f).toFixed(2), yawErr: +Math.atan2(Math.sin(c.rag.yaw - s.yaw), Math.cos(c.rag.yaw - s.yaw)).toFixed(2) }; }, [i, id]);
  console.log('C24', i, id, sx.toFixed(2), sz.toFixed(2), 'h' + sh, JSON.stringify(r));
  const f = await FL(sx, sz), fx = Math.sin(syaw), fz = Math.cos(syaw);
  for (const [v, a, d] of [[1, 0, 1.6], [2, 0.7, 1.5], [3, -0.9, 1.4]]) { const ax = Math.sin(syaw + a), az = Math.cos(syaw + a); const dd = await ev(([x, y, z, ax, az, d]) => { const T = XM.THREE, rc = new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(ax, 0, az), 0.3, d); if (!window.__rcl) { window.__rcl = []; XM.scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position) window.__rcl.push(o); }); } let h = null; try { h = rc.intersectObjects(window.__rcl, false).find(q => q.object.visible && !(q.object.material && q.object.material.transparent)); } catch (e) {} return h ? Math.max(0.5, h.distance - 0.12) : d; }, [sx, f + 1.1, sz, ax, az, d]);
    await snap('c24', `s${i}_${v}`, [sx + ax * dd, f + 1.1, sz + az * dd], [sx, f + sh + 0.15, sz], { fov: 60, label: `seat${i} ${id} v${v}`, px: sx + ax * 3, pz: sz + az * 3 }); } }
saveMan('c24');
