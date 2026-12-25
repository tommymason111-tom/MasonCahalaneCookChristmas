const c = await ev(() => { const L = XM.room.__nhClean; const z = {}; for (const s of XM.room.spawns) { const k = (XM.room.zones && Object.keys(XM.room.zones).filter(n => { const q = XM.room.zones[n]; return s.x > q.x0 && s.x < q.x1 && s.z > q.z0 && s.z < q.z1; }).sort((a, b) => { const A = XM.room.zones[a], B = XM.room.zones[b]; return (A.x1 - A.x0) * (A.z1 - A.z0) - (B.x1 - B.x0) * (B.z1 - B.z0); })[0]) || '?'; z[k] = (z[k] || 0) + 1; } return { kept: L.kept, dropped: L.dropped, zones: z }; });
log(JSON.stringify(c));
for (let i = 0; i < 6; i++) { log('want', await ev(() => { XM.mode.pickWant(true); return XM.mode.want + ' :: ' + XM.mode.wantWhere; })); }
await ev(() => { XM.mode.want = 'j20'; XM.mode.supply(true); }); await sim(1); await pg.waitForTimeout(300);
log('gps', await ev(() => document.getElementById('nh-gps').innerText.replace(/\n/g, ' | '))); await shot('gps');
