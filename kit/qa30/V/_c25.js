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
await sim(2);
const r = await ev(() => { const T = XM.THREE, R = XM.room, rc = new T.Raycaster(); rc.camera = XM.camera; const n = R.nav, out = [];
  const targets = []; XM.scene.traverse(o => { if (o.isMesh && o.visible && !o.isSkinnedMesh && !(o.material && o.material.transparent && o.material.opacity < 0.5)) targets.push(o); });
  const items = new Set(); for (const e of R.loose) e.mesh && e.mesh.traverse(o => items.add(o));
  const L = []; (R.spawns || []).forEach((s, i) => L.push(['spawn' + i, s])); (R.fixedSpawns || []).forEach((s, i) => L.push(['fixed' + i, s])); if (R.startFood) [].concat(R.startFood).forEach((s, i) => L.push(['startFood' + i, s]));
  if (R.stash) { const st = Array.isArray(R.stash) ? R.stash : [R.stash]; st.forEach((s, i) => L.push(['stash' + i, s])); }
  for (const [k, s] of L) { const p = s.pos || s.p || s; const x = p.x, y = p.y ?? p.h ?? null, z = p.z; if (!Number.isFinite(x)) { out.push([k, 'nopos', JSON.stringify(Object.keys(s))]); continue; }
    rc.set(new T.Vector3(x, (y ?? 1) + 0.4, z), new T.Vector3(0, -1, 0)); rc.far = 3; const h = rc.intersectObjects(targets, false).find(i => !items.has(i.object));
    const c = n.nearestFree(x, z), cc = n.center(c), reach = Math.hypot(cc.x - x, cc.y - z), path = n.path(R.start.x, R.start.z - 0.4, cc.x, cc.y);
    out.push([k, +x.toFixed(2), y == null ? null : +y.toFixed(2), +z.toFixed(2), 'surf', h ? +h.point.y.toFixed(2) : null, h ? (h.object.name || '') : '', 'standDist', +reach.toFixed(2), 'path', !!path]); }
  return out; });
for (const l of r) console.log('C25', JSON.stringify(l));
// 26: dev teleports
const pl = await ev(() => { const R = XM.room, Z = R.zones, o = []; for (const [k, z] of Object.entries(Z)) o.push([k, z.spot ? z.spot.x : (z.x0 + z.x1) / 2, z.spot ? z.spot.z : (z.z0 + z.z1) / 2]); o.unshift(['start', R.start.x, R.start.z]); o.push(['gstart', R.gardenStart.x, R.gardenStart.z]); return o; });
for (const [k, x, z] of pl) { const r = await ev(([x, z]) => { const R = XM.room, p = XM.player; p.rig.position.x = x; p.rig.position.z = z; p.resetHandHistory && p.resetHandHistory(); p.flatYaw = 0;
    for (let i = 0; i < 20; i++) XM.sim(1 / 30); const h = p.head, f = R.floorAt(h.x, h.z) || 0; let inside = null;
    for (const c of R.colliders) if (h.x > c.min.x && h.x < c.max.x && h.z > c.min.z && h.z < c.max.z && c.max.y > f + 0.3 && c.min.y < f + 1.7) { inside = [+c.min.x.toFixed(2), +c.min.z.toFixed(2), +c.max.x.toFixed(2), +c.max.z.toFixed(2), +c.min.y.toFixed(2), +c.max.y.toFixed(2)]; break; }
    const blk = R.blockers.find(b => !b.soft && h.x > b.x0 && h.x < b.x1 && h.z > b.z0 && h.z < b.z1);
    const free = R.nav.free[R.nav.idx(h.x, h.z)] || 0; return { moved: +Math.hypot(h.x - x, h.z - z).toFixed(2), at: [+h.x.toFixed(2), +h.z.toFixed(2)], y: +p.rig.position.y.toFixed(2), floor: +f.toFixed(2), inside, blk: blk ? [blk.x0, blk.z0, blk.x1, blk.z1].map(v => +v.toFixed(2)) : null, free }; }, [x, z]);
  console.log('C26', k, JSON.stringify(r));
  for (const [v, a] of [[1, 0], [2, 2.1], [3, -2.1]]) { await ev(([a]) => { const p = XM.player; p.flatYaw = a; p.flatPitch = -0.15; XM.sim(1 / 30); XM.look.render(XM.scene, XM.camera); }, [a]); await shot(`/c26_${k}_${v}`); MAN.push({ check: 'c26', file: `c26_${k}_${v}.png`, label: `teleport ${k} view${v}` }); } }
saveMan('c26');
