await sim(1); await pg.waitForTimeout(500); await shot('start');
log('gps', await ev(() => document.getElementById('nh-gps').innerText.replace(/\n/g, ' | ')));
for (const id of ['karen', 'joan', 'paul', 'charli', 'sophie', 'jimmy', 'michael', 'lisa']) {
  await ev(() => { XM.mode.hunger.v = 0.5; });
  await solve(id);
  log('  after', id, await ev((id) => { const c = XM.game.who(id), P = XM.player.head; const bubbles = XM.cast.filter(x => x.bubble.visible).map(x => x.id); return 'dist ' + Math.hypot(c.rag.root.x - P.x, c.rag.root.z - P.z).toFixed(1) + ' bubbles ' + bubbles.join(','); }, id));
}
log('touch hidden during card?', await ev(() => { XM.mode.dzStart('karen'); for (let i = 0; i < 40; i++) XM.sim(1 / 30); const t = document.getElementById('touch'); return t.className + ' bubbles: ' + XM.cast.filter(x => x.bubble.visible).map(x => x.id).join(','); }));
await pg.waitForTimeout(700); await shot('cardcheck');
