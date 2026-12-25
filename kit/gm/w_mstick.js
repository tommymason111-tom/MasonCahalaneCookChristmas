for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const n = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length); if (n >= 8) break; }
await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
await ev(() => { const p = XM.room.gardenStart, c = XM.cast.find(x => x.id === 'michael'); for (const o of XM.cast) if (o !== c) o.rag.placeAt(p.x + 30, p.z + 20, 0); if (c.stick.mode !== 'hand') c.stick.mode = 'hand'; c.rag.placeAt(p.x + 2.2, p.z, -Math.PI / 2 + 0.9); });
await sim(1);
await ev(() => { const c = XM.cast.find(x => x.id === 'michael'); c.knockOut('hit'); for (const p of c.rag.list) p.body.velocity.set(0, 0.5, 1.0); });
await sim(2.2);
console.log(await ev(() => { const c = XM.cast.find(x => x.id === 'michael'); return 'landed ' + c.landed + ' stick ' + c.stick.mode; }));
for (let k = 0; k < 6; k++) { await ev(() => { const c = XM.cast.find(x => x.id === 'michael'), b = c.rag.parts.pelvis.body.position, P = XM.player; P.rig.position.set(b.x - 2.2, 0, b.z); P.flatYaw = -Math.PI / 2; const e = new XM.THREE.Vector3(); XM.camera.getWorldPosition(e); P.flatPitch = Math.atan2(0.55 - e.y, 2.2); }); await sim(0.02); await shot('ms' + k); await sim(0.42); }
console.log(await ev(() => { const c = XM.cast.find(x => x.id === 'michael'); return 'end state ' + c.state + ' stick ' + c.stick.mode; }));
