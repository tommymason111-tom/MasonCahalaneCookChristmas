const T = XM.THREE, R = { p: {} }, run = (n) => { for (let i = 0; i < n; i++) XM.sim(1 / 30); }, V = () => new T.Vector3();
run(60); for (const c of XM.cast) { c.rag.group.visible = false; if (c.rag.mesh) c.rag.mesh.visible = false; }
R.doors = XM.room.doors.map(d => d.name).filter(n => /fridge|freezer|oven/i.test(n || '')); let lo = 0; const L = XM.loose || (XM.room && XM.room.loose); R.loose = L && (L.list || L.items || L).length;
const near = (n, d, a, b, fov) => { const P = d.group.getWorldPosition(V()); R.p[n] = W.pic(640, 512, [P.x + a[0], P.y + a[1], P.z + a[2]], [P.x + b[0], P.y + b[1], P.z + b[2]], fov); };
const sh = XM.room.doors.find(d => /drink/i.test(d.name || '') || (d.group && Math.abs(d.group.position.x) > 9 && /fridge/i.test(d.name || ''))); R.shed = sh && [sh.name, ...sh.group.getWorldPosition(V()).toArray().map(v => +v.toFixed(2))];
const kf = XM.room.doors.filter(d => /^the (fridge|freezer)'s door$/.test(d.name || '')); 
if (sh) { near('shedShut', sh, [1.3, 0.35, 0.5], [0, 0.0, 0.25], 60); sh.toggle(); run(60); near('shedOpen', sh, [1.3, 0.35, 0.5], [0, 0.0, 0.25], 60); }
R.p.note = W.pic(640, 512, [0.6, 1.7, -0.2], [-0.05, 1.35, -1.39], 60); R.p.noteSide = W.pic(640, 512, [1.7, 1.5, -1.6], [0.35, 1.3, -1.6], 60);
const m = new T.Matrix4(), B = []; XM.scene.updateMatrixWorld(true); XM.scene.traverse(o => { if (o.name === 'birds') for (let i = 0; i < o.instanceCount; i++) if (o.getVisibleAt(i)) { o.getMatrixAt(i, m); const e = m.elements; B.push([e[12], e[13], e[14], o.getGeometryIdAt(i)]); } });
R.birds = B.map(b => b.map(v => +v.toFixed(1)).join()); const u = B.filter(b => b[1] < 9)[0], g = B.filter(b => b[1] > 9)[0]; if (u) R.p.low = W.pic(640, 512, [u[0] + 0.3, u[1] + 0.15, u[2] + 0.3], [u[0], u[1] + 0.03, u[2]], 40); if (g) R.p.high = W.pic(640, 512, [g[0] - 2, g[1] - 1, g[2] - 2], [g[0], g[1], g[2]], 50);
return R;
