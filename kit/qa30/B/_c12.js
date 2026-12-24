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
await sim(3);
const r = await ev(() => { const T = XM.THREE, R = XM.room, rc = new T.Raycaster(); rc.camera = XM.camera; const res = [], skipNames = /door|drawer|cupboard|wardrobe/i;
  const targets = []; XM.scene.traverse(o => { if (o.isMesh && o.visible && !o.isSkinnedMesh && !(o.material && o.material.transparent && o.material.opacity < 0.5)) targets.push(o); });
  for (const e of R.loose) { const m = e.mesh; if (!m || !m.parent) continue; m.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m); if (b.isEmpty()) continue;
    const self = new Set(); m.traverse(o => self.add(o)); const c = b.getCenter(new T.Vector3()); let worst = null;
    // cast at centre and 4 inner points of the footprint
    const pts = [[c.x, c.z]], sx = (b.max.x - b.min.x) * 0.3, sz = (b.max.z - b.min.z) * 0.3; pts.push([c.x + sx, c.z + sz], [c.x - sx, c.z - sz], [c.x + sx, c.z - sz], [c.x - sx, c.z + sz]);
    let minGap = 9, hitAbove = 0;
    for (const [x, z] of pts) { rc.set(new T.Vector3(x, b.min.y + 0.03, z), new T.Vector3(0, -1, 0)); rc.far = 3; const h = rc.intersectObjects(targets, false).find(i => !self.has(i.object)); if (h) minGap = Math.min(minGap, h.point.y - b.min.y < 0 ? b.min.y - h.point.y : b.min.y - h.point.y); }
    // anything solid just above the bottom inside the footprint (sunk)?
    rc.set(new T.Vector3(c.x, b.min.y + Math.min(0.15, (b.max.y - b.min.y) * 0.5), c.z), new T.Vector3(0, -1, 0)); rc.far = Math.min(0.15, (b.max.y - b.min.y) * 0.5) - 0.012; const s2 = rc.intersectObjects(targets, false).find(i => !self.has(i.object));
    const sunk = s2 ? +(s2.point.y - b.min.y).toFixed(3) : 0;
    if (minGap > 0.015 || sunk > 0.012) res.push([e.name, +c.x.toFixed(2), +b.min.y.toFixed(2), +c.z.toFixed(2), 'gap', +minGap.toFixed(3), 'sunk', sunk, s2 ? (s2.object.name || s2.object.userData.auditSite || '') : '']); }
  return { n: R.loose.length, bad: res }; });
console.log('C12 loose', r.n, 'bad', r.bad.length); for (const b of r.bad) console.log('C12', JSON.stringify(b));
