await sim(3);
const r = await ev(() => { const T = XM.THREE, R = XM.room, out = {};
  out.doors = R.doors.filter(d => /door/.test(d.name) && !/oven|microwave|fridge/.test(d.name)).map(d => [d.name, +(d.w || 0).toFixed(2), +(d.h || 0).toFixed(2)]);
  out.people = XM.cast.map(c => { const b = new T.Box3().setFromObject(c.rag.mesh); return [c.id, +(b.max.y - b.min.y).toFixed(2)]; });
  out.seats = R.seats.map((s, i) => [i, +(s.h ?? s.y).toFixed(2)]);
  // material sets by kind of loose
  const kinds = {}; for (const e of R.loose) { const m = e.mesh; const mats = new Set(); m.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(q => mats.add((q.color ? q.color.getHexString() : '') + (q.map ? '+tex' : ''))); }); (kinds[e.name] = kinds[e.name] || new Set()); kinds[e.name].add([...mats].sort().join(',')); }
  out.mixed = Object.entries(kinds).filter(([k, v]) => v.size > 1).map(([k, v]) => [k, v.size]);
  return out; });
console.log('C30', JSON.stringify(r));
