await sim(1);
const out = await ev(() => { const r = XM.cast.find(x => x.id === 'lisa').rag; return JSON.stringify({ fr: r._shoeFrames, ax: Object.fromEntries(Object.entries(r.footAxes).map(([k, a]) => [k, [a.ankle.x, a.ankle.y, a.ankle.z, a.heel, a.toe, a.sole]])), h: r.height, fills: r.shoeFills, teeth: r.shoeTeeth, dbg: r._dbgFeet, hem: r._dbgHem }); });
console.log('DBG', out);
