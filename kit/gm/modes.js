await sim(1);
for (let i = 0; i < 4; i++) await sim(10);
console.log(await ev(() => XM.cast.map(c => c.id + ':' + (c.life ? c.life.k : '-') + (c.habit ? '/' + c.habit.kind : '') + (c.seated ? '[sat]' : '') + (c.active ? '' : '(off)')).join(' ')));
await shot('m');
