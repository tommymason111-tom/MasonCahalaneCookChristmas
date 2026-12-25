await sim(0.3);
console.log('LOD', await ev(() => XM.cast.map(c => { const q = c.rag.qlod; return c.id + ' ' + (q ? q.tier + ' levels ' + q.levels.map(l => l.kind + '@' + l.far + ':' + (l.geo.index.count / 3)).join(',') + ' base ' + q.base.index.count / 3 + ' cur ' + q.cur + ' meshTris ' + c.rag.mesh.geometry.index.count / 3 : 'none'); }).join('\n')));
