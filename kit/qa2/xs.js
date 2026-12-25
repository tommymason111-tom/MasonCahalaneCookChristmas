// cross-sections of the legs/dress standing: env IDS, FR (fractions of height)
const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa2/';
const IDS = (process.env.IDS || 'sophie').split(','), OUT = Q + 'shots/xs/'; fs.mkdirSync(OUT, { recursive: true });
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.renderer.localClippingEnabled = true; });
for (const id of IDS) {
  await ev((id) => { QA.solo(id, 0, 0, 0); for (let i = 0; i < 60; i++) XM.sim(1 / 30); }, id);
  for (const f of (process.env.FR || '0.25,0.35,0.42,0.48').split(',').map(Number)) {
    await ev(([id, f]) => { const c = QA.C(id), r = c.rag, m = r.mesh, y = f * r.height; const pl = new XM.THREE.Plane(new XM.THREE.Vector3(0, -1, 0), y);
      const mats = Array.isArray(m.material) ? m.material : [m.material]; for (const mt of mats) { mt.clippingPlanes = [pl]; mt.side = 2; mt.needsUpdate = true; }
      QA.aim(id, [0.001, 1, 0.001], [r.root.x, y, r.root.z], 1.2, 30); QA.draw(id, false); }, [id, f]);
    await shot(`${OUT}${id}_${f}`);
  }
}
