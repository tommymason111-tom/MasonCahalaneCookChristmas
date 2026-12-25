// the ovens drop DOWN: tapped open and shut, pulled by hand, pictures. args: place outfolder
const K = require('./wl_kit.js'), fs = require('fs'), path = require('path');
module.exports = async (o) => { const { log, args } = o, place = args[0] || 'tewkes', S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad', OUT = `${S}/tspic/${args[1] || 'oven'}`; fs.mkdirSync(OUT, { recursive: true });
  const errs = []; const pg = await K.open(o, place); pg.on('pageerror', e => errs.push(e.message));
  await pg.evaluate(() => { const S = new Set(); XM.scene.traverse(m => { for (const q of [].concat(m.material || [])) if (q && q.envMap && q.envMap.mapping === XM.THREE.EquirectangularReflectionMapping) S.add(q.envMap); }); for (const t of S) t.dispose(); });
  const r = await pg.evaluate(async () => { if (window.__hi) await window.__hi; const T = XM.THREE, out = [], V = (x, y, z) => new T.Vector3(x, y, z);
    for (const c of XM.cast) { c.rag.group.visible = false; if (c.rag.mesh) c.rag.mesh.visible = false; }
    const ds = XM.room.doors.filter(d => /oven/i.test(d.name) && !/cupboard|drawer/i.test(d.name)); window.__ov = ds;
    for (const d of ds) { d.group.updateMatrixWorld(true); const m = d.group, box = () => { const b = new T.Box3(); m.updateMatrixWorld(true); m.traverse(q => { if (q.isMesh) { q.geometry.computeBoundingBox(); b.union(q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld)); } }); return b; };
      const f = (v) => [v.x, v.y, v.z].map(n => +n.toFixed(3)), b0 = box(), c0 = b0.getCenter(V()), k = b0.getSize(V()), ax = k.x < k.z ? 'x' : 'z', h0 = d.handle();
      // straight at it from both sides of its thin way: whichever taps it
      let tapped = false, n = null; for (const s of [1, -1]) { const from = c0.clone(); from[ax] += s * 1.1; from.y = c0.y + 0.5; const ray = new T.Ray(from, c0.clone().sub(from).normalize()); if (d.rayHit(ray) < 2 && !tapped) { const inR = XM.room.floorAt ? true : true; if (inR && XM.room.zones && Object.values(XM.room.zones).some(z => from.x > z.x0 && from.x < z.x1 && from.z > z.z0 && from.z < z.z1)) { n = s; tapped = XM.room.doorTap(ray, 3); } } }
      for (let i = 0; i < 60; i++) XM.sim(1 / 30); const b1 = box(), h1 = d.handle();
      out.push(`${d.name}: tapped ${tapped} open ${d.isOpen}; shut box ${f(b0.min)} > ${f(b0.max)}; open box ${f(b1.min)} > ${f(b1.max)}; handle ${f(h0)} > ${f(h1)}`);
      const sz = b1.getSize(V()); out.push(`   ${sz.y < 0.16 && b1.max.y < b0.max.y - 0.3 ? 'DROPPED DOWN flat' : 'NOT dropped down'}: ${sz.y.toFixed(3)} thick, sticks out ${Math.max(Math.abs(b1.max[ax] - b0.max[ax]), Math.abs(b1.min[ax] - b0.min[ax])).toFixed(2)} m`);
      const from = b1.getCenter(V()); from.y += 1; const up = new T.Ray(from, V(0, -1, 0)); out.push(`   tapped again from above: ${XM.room.doorTap(up, 3)}`); for (let i = 0; i < 90; i++) XM.sim(1 / 30); const b2 = box(); out.push(`   ${!d.isOpen && b2.max.distanceTo(b0.max) < 0.01 ? 'shut again, back where it was' : 'NOT shut'}`);
      if (d.follow && d.drops) { const par = d.group.parent, L = (p) => par ? par.worldToLocal(p.clone()) : p; const res = []; for (const u of [0.25, 0.5, 0.9]) { d.t = u; d.turn(); const p = d.handle(); d.t = 0; d.turn(); d.follow(L(p)); res.push(+(d.t).toFixed(2)); } d.t = d.target = 0; d.turn(); out.push('   by hand to 0.25 0.5 0.9: ' + res.join(' ')); }
      window.__at = window.__at || []; __at.push({ c: f(c0), n, ax, box: [f(b0.min), f(b0.max)] }); }
    return out; });
  for (const l of r) log(l);
  const at = await pg.evaluate(() => window.__at); let i = 0;
  for (const A of at) { if (!A.n) { i++; continue; } for (const [nm, u, side] of [['shut', 0, 0.35], ['half', 0.5, 0.75], ['open', 1, 0.75], ['front', 1, 0.05]]) { const u8 = await pg.evaluate(([i, u, A, side]) => { const d = __ov[i]; if ('t' in d) { d.t = d.target = u; if (d.turn) d.turn(); else { d.group.quaternion.slerpQuaternions(d.q0, d.q1, u); d.sync && d.sync(); } } const eye = A.c.slice(), k = A.ax === 'x' ? 0 : 2, j = 2 - k; eye[k] += A.n * 1.25; eye[j] += side; eye[1] = Math.max(1.6, A.c[1] + 0.45); W.go(eye[0], eye[2], A.c[0], A.c[2]); if (window.__draw) __draw.on = true; d.group.updateMatrixWorld(true); d.group.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); return W.pic(900, 760, eye, [A.c[0], A.c[1] - 0.1, A.c[2]], 62); }, [i, u, A, side]); fs.writeFileSync(path.join(OUT, `${place}${i}_${nm}.jpg`), Buffer.from(u8.split(',')[1], 'base64')); } i++; }
  log('errors', errs.length, errs[0] || ''); };
