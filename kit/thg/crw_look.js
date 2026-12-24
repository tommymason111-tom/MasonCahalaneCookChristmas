// crw_look.js place: what's about a car: the park's kinds of thing, the blockers near Tewkes' road, car parts
module.exports = async ({ fresh, url, log, args }) => { const place = args[0], pg = await require('../floorw/kit2.js').open({ fresh, url, place });
  log(JSON.stringify(await pg.evaluate(() => { const X = XM, D = X.driving, P = X.room.park, o = {}; o.cars = D.cars.map(c => [c.id, +c.x.toFixed(2), +c.z.toFixed(2), +c.ry.toFixed(2)]); o.roads = D.roads; o.ends = D.ends; o.solid = D.solid().length;
    if (P) { const n = {}; for (const s of P.sq.values()) for (const t of s.things) n[t.id] = (n[t.id] || 0) + 1; o.things = n; o.sq = P.sq.size; o.sol = [...P.sq.values()].reduce((a, s) => a + s.sol.length, 0); o.solEx = [...P.sq.values()][0].sol.slice(0, 6); o.verts = [...P.sq.values()].map(s => [s.i, s.j, s.mesh.geometry.attributes.position.count, s.mesh.geometry.index.count]); o.carsN = P.cars && P.cars.length; }
    else { o.near = D.solid().map(b => [b.x0, b.x1, b.z0, b.z1, b.y1].map(v => v === undefined ? null : +v.toFixed(2)).join(',')).slice(0, 80); }
    const kids = []; X.scene.children.forEach(c => kids.push(c.name || c.type)); const u = {}; kids.forEach(k => u[k] = (u[k] || 0) + 1); o.kids = u;
    o.carKids = []; D.cars[0].group.traverse(q => q.isMesh && o.carKids.push([q.parent.name, q.name, q.geometry.attributes.position.count, q.geometry.index && q.geometry.index.count, q.material.name, q.geometry.userData.keep, q.isInstancedMesh]));
    return o; }))); };
