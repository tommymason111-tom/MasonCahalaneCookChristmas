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
await ev(() => { window.__w = {}; const R = XM.room;
  __w.solid = (x, z, y0) => { for (const c of R.colliders) if (x > c.min.x + 0.03 && x < c.max.x - 0.03 && z > c.min.z + 0.03 && z < c.max.z - 0.03 && c.max.y > y0 + 0.5 && c.min.y < y0 + 1.5 && (c.max.y - c.min.y) > 0.6) return c; return null; };
  __w.feet = (c) => { const r = c.rag, out = []; for (const k of ['footL', 'footR', 'lfoot', 'rfoot', 'shinL', 'shinR']) { const p = r.parts[k]; if (p) out.push(p.body.position.y); } return out; };
});
const cast = await ev(() => XM.cast.map(c => c.id + ':' + Object.keys(c.rag.parts).join('/')));
console.log('CAST', JSON.stringify(cast).slice(0, 600));
const zs = await ev(() => Object.entries(XM.room.zones).map(([k, z]) => { const n = XM.room.nav, c = n.nearestFree((z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2), cc = n.center(c); return [k, cc.x, cc.y]; }));
const ids = await ev(() => XM.cast.map(c => c.id));
const out = [];
for (const id of ids) { const res = await ev(([id, zs]) => { const R = XM.room, c = XM.cast.find(q => q.id === id), o = [];
    for (const [k, x, z] of zs) { if (c.down || c.rag.mode !== 'anim') { o.push([k, 'down']); continue; }
      if (c.seated && c.standUp) c.standUp(); c.life = { k: 'follow', until: 1e9 }; c.habit = null; c.nextMove = 1e9; c.goTo(x, z, 0.9);
      let t = 0, inWall = 0, minFoot = 9, maxFoot = -9, stuck = 0, last = [c.rag.root.x, c.rag.root.z], wallAt = null;
      while (t < 40) { for (let i = 0; i < 15; i++) XM.sim(1 / 30); t += 0.5; c.life = { k: 'follow', until: 1e9 }; c.nextMove = 1e9;
        const rx = c.rag.root.x, rz = c.rag.root.z, f = R.floorAt(rx, rz) || 0; const w = __w.solid(rx, rz, f); if (w) { inWall++; wallAt = [+rx.toFixed(2), +rz.toFixed(2)]; }
        if (c.rag.mesh) { const T = XM.THREE, b = new T.Box3().setFromObject(c.rag.mesh); const g = b.min.y - f; if (c.state !== 'walk') { minFoot = Math.min(minFoot, g); maxFoot = Math.max(maxFoot, g); } }
        if (Math.hypot(rx - last[0], rz - last[1]) < 0.05 && c.state === 'walk') stuck += 0.5; else stuck = 0; last = [rx, rz];
        if (c.state !== 'walk' && Math.hypot(rx - x, rz - z) < 0.8) break; if (stuck > 4) break; }
      const d = Math.hypot(c.rag.root.x - x, c.rag.root.z - z);
      if (d > 0.9 || inWall || stuck > 4 || minFoot < -0.08 || maxFoot > 0.12) o.push([k, { d: +d.toFixed(2), t, inWall, wallAt, stuck, at: [+c.rag.root.x.toFixed(2), +c.rag.root.z.toFixed(2)], feet: [+minFoot.toFixed(2), +maxFoot.toFixed(2)], st: c.state }]); }
    return o; }, [id, zs]);
  out.push([id, res]); console.log('C23', id, JSON.stringify(res)); }
