// what's drawn at a spot, from above and below, by name. args: place x,y,z
const kit = require('./kit2.js');
module.exports = async (o) => { const { log, args } = o, pg = await kit.open({ ...o, place: args[0], mode: 'roam' }); await kit.floor(pg, 0.05);
  const r = await pg.evaluate((PP) => { const T = XM.THREE, V = T.Vector3, out = []; const name = (o) => { const n = []; for (let q = o; q && n.length < 5; q = q.parent) n.push(q.name || q.type); return n.join('<'); };
    for (const [x, y, z] of PP) { out.push(`== ${x},${y},${z}`); for (const [dx, dz] of [[0, 0], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]]) { const ray = new T.Raycaster(new V(x + dx, y + 0.3, z + dz), new V(0, -1, 0), 0, 3); ray.camera = XM.camera || XM.player.camera; out.push(`${dx},${dz}: drawnOn ${XM.room.drawnOn(x + dx, z + dz, y + 0.02, 0.4)}  ` + ray.intersectObjects(XM.scene.children, true).slice(0, 4).map(h => `${h.point.y.toFixed(3)} ${name(h.object)}`).join(' | ')); }
 }
    return out; }, args[1].split(';').map(q => q.split(',').map(Number))); for (const l of r) log(l); };
