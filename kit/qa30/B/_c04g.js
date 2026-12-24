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
const IND = ['lounge', 'hall', 'dining', 'kitchen', 'bed', 'ensuite', 'bed2', 'bath', 'study', 'utility', 'gardenroom'];
const DOORWAYS = await ev(async () => { const P = await import('/js/levels/tewkes_plan.js'), S = XM.room.scale, out = [];
  const D = { ...P.D, gardenroomDeck: { ax: 'z', c: P.XDK, a0: -15.5, a1: -14.4 }, grandadsGate: { ax: 'x', c: -15.75, a0: -3.93, a1: -2.13 }, sideGate: { ax: 'x', c: P.GATEZ, a0: P.E + 0.13, a1: P.MSHED.x0 }, frontPath: { ax: 'x', c: P.ZPAVE, a0: -0.6, a1: 0.6 } };
  for (const [k, d] of Object.entries(D)) { const m = (d.a0 + d.a1) / 2 * S, e = d.c * S; out.push({ a: k, b: '', ax: d.ax === 'x' ? 'z' : 'x', e, m, w: (d.a1 - d.a0) * S, sa: 1, x: d.ax === 'x' ? m : e, z: d.ax === 'x' ? e : m }); }
  return out; });
const inner = async (k) => ev(([k]) => { const R = XM.room, q = R.zones[k], n = R.nav, c0 = n.center(n.nearestFree((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2)), f = R.floorAt(c0.x, c0.y) || 0, T = XM.THREE;
  if (!window.__tg) { window.__tg = []; XM.scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.visible && !(o.material && (o.material.transparent || Array.isArray(o.material)))) __tg.push(o); }); }
  const rc = new T.Raycaster(); rc.camera = XM.camera; const hit = (dx, dz) => { let best = 9; for (const y of [2.28, 2.2]) { rc.set(new T.Vector3(c0.x, f + y, c0.y), new T.Vector3(dx, 0, dz)); rc.far = 9; const h = rc.intersectObjects(__tg, false)[0]; if (h && h.distance < best) best = h.distance; } return best; };
  return { x0: c0.x - hit(-1, 0), x1: c0.x + hit(1, 0), z0: c0.y - hit(0, -1), z1: c0.y + hit(0, 1), f, cx: c0.x, cz: c0.y }; }, [k]);
for (const k of IND) { const z = await inner(k), f = z.f, i = 0.1; console.log('INNER', k, JSON.stringify(z));
  const walls = [['x0', [z.x0 + i, z.z0 + 0.15], [z.x0 + i, z.z1 - 0.15]], ['x1', [z.x1 - i, z.z1 - 0.15], [z.x1 - i, z.z0 + 0.15]], ['z0', [z.x1 - 0.15, z.z0 + i], [z.x0 + 0.15, z.z0 + i]], ['z1', [z.x0 + 0.15, z.z1 - i], [z.x1 - 0.15, z.z1 - i]]];
  for (const [wn, a, b] of walls) for (const h of [0.22, 1.4, 2.15]) await snap('c04', `${k}_${wn}_${h}`, [a[0], f + h, a[1]], [b[0], f + h, b[1]], { fov: 75, holes: true, label: `${k} wall ${wn} h${h}` }); }
