await sim(1);
console.log('P9', JSON.stringify(await ev(() => XM.room.blockers.filter(b => b.x1 > -8.4 && b.x0 < -5.3 && b.z1 > -7 && b.z0 < -3.5).map(b => [b.x0, b.z0, b.x1, b.z1, b.y1].map(v => +(+v).toFixed(2)).concat([b.soft ? 's' : '', b.hard ? 'h' : '', b.pocket ? 'p' : '', b.name || b.what || ''])))));
