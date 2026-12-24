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
const T0 = await ev(() => { const R = XM.room; return { tree: R.tree ? [R.tree.x, R.tree.z] : null, table: R.dinner && R.dinner.table ? [R.dinner.table.x ?? R.dinner.table.cx, R.dinner.table.z ?? R.dinner.table.cz] : null }; });
console.log('T0', JSON.stringify(T0));
const tr = T0.tree || [-4.86, -1.08];
const throws = [
  ['lounge wall', [-2.9, -3.5], [-1, 0.25, 0]], ['lounge window', [-2.9, -2.0], [0, 0.3, 1]], ['the tree', [tr[0] + 1.6, tr[1] - 0.6], [-1, 0.25, 0.37]], ['lounge ceiling', [-2.9, -3.8], [0.05, 1.6, 0]],
  ['sofa', [-2.0, -3.0], [-0.3, 0.25, 1]], ['dining table', [-6.4, -9.9], [0, 0.35, -1]], ['conservatory glass', [-6.4, -12.0], [-1, 0.3, 0]], ['kitchen units', [-2.9, -9.0], [1, 0.3, 0]],
  ['hall wall', [0.0, -1.2], [1, 0.25, 0]], ['bedroom wardrobe', [2.5, -9.0], [1, 0.25, 0]], ['spare room window', [2.5, -4.5], [1, 0.3, 0]], ['bathroom', [3.0, -1.2], [1, 0.3, 0.2]],
  ['garden fence E', [7.5, -14.0], [1, 0.3, 0]], ['garden fence S', [5.0, -15.5], [0, 0.3, -1]], ['shed', [6.0, -13.4], [0.4, 0.3, -1]], ['Grandads gate', [-2.0, -15.0], [-0.3, 0.3, -1]],
  ['garden room', [-6.0, -16.0], [-1, 0.3, 0]], ['side fence', [7.0, -6.0], [1, 0.3, 0]], ['front to street', [2.0, 3.0], [0, 0.35, 1]], ['house front wall', [2.0, 2.5], [0, 0.3, -1]],
  ['street far side', [0, 12.0], [0, 0.35, 1]], ['neighbour fence W', [-7.5, 3.0], [-1, 0.3, 0]]];
const ids = await ev(() => XM.cast.map(c => c.id)); let k = 0; const bad = [];
for (const [n, p, d] of throws) { const id = ids[k++ % ids.length];
  const r = await ev(([id, p, d]) => { const R = XM.room, c = XM.cast.find(q => q.id === id); if (c.seated && c.standUp) c.standUp(); XM.sim(1 / 30);
    c.rag.placeAt(p[0], p[1], 0); for (let i = 0; i < 10; i++) XM.sim(1 / 30);
    c.knockOut('launched'); for (const pt of c.rag.list) pt.body.velocity.set(d[0] * 10, d[1] * 10 + 3, d[2] * 10);
    const L = { inside: 0, under: 0, out: 0, where: null };
    const chk = () => { for (const pt of c.rag.list) { const q = pt.body.position, f = R.floorAt(q.x, q.z) || 0;
        if (q.y < f - 0.15) { L.under++; L.where = ['under', +q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2)]; }
        const B = R.bounds; if (q.x < B.x0 - 0.5 || q.x > B.x1 + 0.5 || q.z < B.z0 - 0.5 || q.z > B.z1 + 0.5) L.out++;
        for (const cb of R.colliders) if (q.x > cb.min.x + 0.05 && q.x < cb.max.x - 0.05 && q.z > cb.min.z + 0.05 && q.z < cb.max.z - 0.05 && q.y > cb.min.y + 0.05 && q.y < cb.max.y - 0.05) { L.inside++; L.where = ['inside', +q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2), +cb.min.x.toFixed(2), +cb.min.y.toFixed(2), +cb.min.z.toFixed(2), +cb.max.x.toFixed(2), +cb.max.y.toFixed(2), +cb.max.z.toFixed(2)]; break; } } };
    for (let i = 0; i < 45; i++) { XM.sim(1 / 30); if (i % 3 === 0) chk(); }
    const pel = c.rag.parts.pelvis.body.position; L.mid = [+pel.x.toFixed(2), +pel.y.toFixed(2), +pel.z.toFixed(2)]; return L; }, [id, p, d]);
  // picture at the moment after impact
  const pel = r.mid; await snap('c28', `t${k}`, [p[0] - d[0] * 1.2 + 0.3, 1.7 + (await FL(p[0], p[1])), p[1] - d[2] * 1.2 + 0.3], [pel[0], Math.max(0.3, pel[1]), pel[2]], { fov: 75, label: `${n} (${id})` });
  const r2 = await ev(([id]) => { const R = XM.room, c = XM.cast.find(q => q.id === id); let inside = 0, wh = null; for (let i = 0; i < 120; i++) { XM.sim(1 / 30); }
    for (const pt of c.rag.list) { const q = pt.body.position; for (const cb of R.colliders) if (q.x > cb.min.x + 0.05 && q.x < cb.max.x - 0.05 && q.z > cb.min.z + 0.05 && q.z < cb.max.z - 0.05 && q.y > cb.min.y + 0.05 && q.y < cb.max.y - 0.05) { inside++; wh = [+q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2)]; } }
    return { inside, wh, down: !!c.down, mode: c.rag.mode, root: [+c.rag.root.x.toFixed(2), +c.rag.root.z.toFixed(2)] }; }, [id]);
  console.log('C28', n, id, JSON.stringify(r), 'after', JSON.stringify(r2)); }
saveMan('c28');
