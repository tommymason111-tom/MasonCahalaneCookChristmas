await sim(1);
const st = () => ev(() => XM.cast.map(c => c.id + ':' + (c.life ? c.life.k : '-') + (c.habit ? '/' + c.habit.kind : '') + (c.seated ? '[sat]' : '') + ' ' + c.state + ' ' + c.rag.root.x.toFixed(1) + ',' + c.rag.root.z.toFixed(1)).join(' | '));
for (let i = 0; i < 6; i++) { await sim(10); console.log('t' + (i + 1) * 10, await st()); }
console.log(await ev(() => 'stick ' + (XM.cast.find(c => c.id === 'michael') || {}).stick?.mode));
await ev(() => { const P = XM.player, s = XM.room.start; P.rig.position.set(s.x, 0, s.z); P.flatPitch = -0.35; });
await shot('over');
