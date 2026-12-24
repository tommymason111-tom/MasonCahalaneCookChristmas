for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const ok = await ev(() => (XM.cast || []).some(c => c.id === 'charli' && c.rag.modelLoaded)); if (ok) break; }
const L = await ev(() => globalThis.__asd); console.log('N', L.length);
const by = {}; for (const r of L) { const k = 'z' + r[3] + ' h' + r[6] + ' dm' + (Math.round(r[4] * 50) / 50) + ' nx' + Math.round(r[5] * 2) / 2 + ' y' + Math.round(r[1] * 20) / 20; by[k] = (by[k] || 0) + 1; }
console.log(JSON.stringify(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 50)));
