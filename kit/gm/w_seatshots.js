for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const n = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length); if (n >= 8) break; }
await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); });
const n = await ev(() => XM.game.life.seats.length);
for (let si = 0; si < n; si += Math.max(1, Math.floor(n / 8))) {
  const ok = await ev((si) => { const L = XM.game.life, s = L.seats[si], c = XM.cast.find(x => x.id === 'karen'); for (const o of XM.cast) { o.active = false; o.unseat && o.unseat(); o.life = { k: 'none' }; if (o !== c) o.rag.placeAt(o.rag.root.x + 40, o.rag.root.z, 0); }
    s.who = null; c.state = 'idle'; c.rag.setMode('anim', 0); c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.7, s.z + Math.cos(s.yaw) * 0.7, s.yaw); c.active = true; L.goSit(c);
    for (let i = 0; i < 400; i++) { L.tick(c, 1 / 30); XM.sim(1 / 30); if (c.seated && !c.glide) break; } c.active = false; for (let i = 0; i < 60; i++) XM.sim(1 / 30);
    const S = c.life.seat || s, P = XM.player, a = S.yaw + 0.9, d = 1.6; P.rig.position.set(S.x + Math.sin(a) * d, 0, S.z + Math.cos(a) * d); P.flatYaw = a; P.flatPitch = -0.35; return c.seated; }, si);
  await sim(0.05); await shot('ss_' + si + (ok ? '' : '_no')); }
