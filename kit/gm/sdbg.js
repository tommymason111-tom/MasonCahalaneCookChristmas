await sim(1);
const out = await ev(() => { const r = XM.cast.find(x => x.id === 'sophie').rag, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name)); return JSON.stringify({ names: names.map((n, i) => i + ':' + n).join(' '), ax: Object.fromEntries(Object.entries(r.footAxes).map(([k, a]) => [k, [a.ankle.x.toFixed(3), a.ankle.y.toFixed(3), a.ankle.z.toFixed(3)]])), c: r._dbgC }); });
console.log('DBG', out);
