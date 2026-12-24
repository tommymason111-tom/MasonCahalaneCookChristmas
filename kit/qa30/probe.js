await sim(0.5);
console.log('PROBE', JSON.stringify(await ev(() => { const R = XM.room, S = R.scale; const r2 = v => Math.round(v * 100) / 100;
 const zones = {}; for (const [k, z] of Object.entries(R.zones)) zones[k] = [r2(z.x0), r2(z.x1), r2(z.z0), r2(z.z1), z.label || z.name || ''];
 return { S, keys: Object.keys(R), zones, start: R.start, gardenStart: R.gardenStart, bounds: R.bounds,
  seats: (R.seats || []).map(s => [s.id || s.seatId || '', r2(s.x), r2(s.y ?? s.h ?? 0), r2(s.z)]).slice(0, 80),
  spawns: (R.spawns || []).length, stash: R.stash && R.stash.length, quiz: R.quiz && { host: R.quiz.host, seats: (R.quiz.seats||[]).length },
  dinner: R.dinner && Object.keys(R.dinner), places: (window.__devPlaces || null) }; })));
