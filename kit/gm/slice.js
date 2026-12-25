await sim(0.2);
console.log(await ev(() => { const out = []; for (const id of ['charli', 'karen']) { const c = XM.cast.find(x => x.id === id), g = c.rag.mesh.geometry, P = g.attributes.position;
  out.push(id); for (let y = 0.9; y <= 1.42; y += 0.04) { const row = []; for (const sx of [1, -1]) { let xs = []; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - y) < 0.01 && P.getX(i) * sx > 0.08) xs.push([P.getX(i) * sx, P.getZ(i)]);
      xs.sort((a, b) => a[0] - b[0]); const segs = []; let st = null, pr = null; for (const p of xs) { if (!st) st = p; else if (p[0] - pr[0] > 0.012) { segs.push([st[0], pr[0]]); st = p; } pr = p; } if (st) segs.push([st[0], pr[0]]);
      const zr = xs.filter(p => p[0] > 0.16); const z0 = Math.min(...zr.map(p => p[1])), z1 = Math.max(...zr.map(p => p[1]));
      row.push(segs.map(s => s[0].toFixed(3) + '-' + s[1].toFixed(3)).join(' ') + ' z(x>.16) ' + (zr.length ? z0.toFixed(2) + '..' + z1.toFixed(2) : '-')); }
    out.push(y.toFixed(2) + ' L: ' + row[0] + ' | R: ' + row[1]); } } return out.join('\n'); }));
