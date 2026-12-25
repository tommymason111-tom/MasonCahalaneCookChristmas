await sim(0.5);
console.log(await ev(async () => { const m = await import('/js/xmas/habits.js?v=' + window.GAME_BUILD), H = XM.game.life.habits, c = XM.cast[0], out = [];
  for (const k of ['mug', 'phone', 'flute', 'choc', 'screwdriver', 'leaflets', 'handheld', 'cushion']) { const g = m.npcGripFor(H.prop(c, k), k); out.push(k + ':' + g.curl.toFixed(2) + '/' + (g.grip || 'own')); } return out.join(' '); }));
