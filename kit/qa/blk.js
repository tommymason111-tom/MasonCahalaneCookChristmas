for (let k = 0; k < 60; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 500)); if (await ev(() => !!(XM.room && XM.room.blockers))) break; }
console.log('BLK', await ev(() => { const R = XM.room, hit = (b, x0, z0, x1, z1) => b.x0 < x1 && b.x1 > x0 && b.z0 < z1 && b.z1 > z0; const out = [];
  for (const [nm, bx] of [['front', [-1.26, -0.14, -0.52, 0.14]], ['study', [-8.24, -4.21, -7.74, -3.6]], ['ensuite', [-1.28, -9.9, -0.77, -9.24]]]) {
    out.push(nm + ': blockers ' + JSON.stringify((R.blockers || []).filter(b => hit(b, ...bx)).map(b => ({ x0: +b.x0.toFixed(2), z0: +b.z0.toFixed(2), x1: +b.x1.toFixed(2), z1: +b.z1.toFixed(2), y1: b.y1, soft: !!b.soft, door: !!b.door }))) + ' doors ' + JSON.stringify((R.doors || []).filter(d => d.blk && hit(d.blk, ...bx)).map(d => [d.name, d.open ?? d.isOpen]))); }
  return out.join(' | '); }));
