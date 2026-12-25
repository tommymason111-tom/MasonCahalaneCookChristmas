await sim(0.3);
log(await ev(() => { const M = XM.mode; M.place(new XM.THREE.Vector3(0, 1, 0)); const C = M.cont; return 'marks: ' + C.marks.map(m => m.name).join(',') + '\n' + C.list.map(e => { const p = e.c.clone().addScaledVector(new XM.THREE.Vector3(e.out.x, 0, e.out.z), -0.2); const q = M.place(p); return q.room + ' · ' + q.text; }).join('\n'); }));
