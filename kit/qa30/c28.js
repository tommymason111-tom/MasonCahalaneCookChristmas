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
