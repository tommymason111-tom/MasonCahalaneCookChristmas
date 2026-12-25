// the clubhouse, looked round: where a board could go
module.exports = async (o) => { const { pg, run, errors } = await require('./ct_kit.js')(o, { vr: false, tag: 'wl' });
  await run(async () => { const see = (name, from, at, fov = 65) => CT.see({ name, from, at, fov, W: 1200, H: 760 });
    await CT.to(8.2, -0.8, [3, 1.5, -0.8]); await CT.fr(200); for (let i = 0; i < 400 && XM.game.bar.state !== 'here'; i++) { await CT.fr(2); await new Promise(r => setTimeout(r, 20)); } CT.say('bar', XM.game.bar.state);
    await see('bar_a', [7.4, 1.65, -0.8], [3.4, 1.6, -0.8], 80); await see('bar_b', [7.4, 1.65, -4.5], [3.4, 1.6, -4.5], 80); await see('bar_c', [5.4, 1.65, -0.8], [3.4, 1.6, -1.4], 85); await see('bar_d', [5.4, 1.65, -3], [3.4, 1.6, -3.6], 85); await see('bar_e', [5.2, 1.65, 1.6], [4.2, 1.5, -3], 80);
    await see('darts', [10.25, 1.65, 10.6], [10.25, 1.6, 13.4], 75); await see('pool', [7.6, 1.7, 7.6], [5.4, 1.2, 10.6], 80); await see('pool2', [3.2, 1.8, 12.6], [7.5, 1.1, 8.5], 80); await see('left', [9.6, 1.65, 6], [6, 1.6, 13], 85); await see('back', [9, 1.65, 4], [2, 1.6, 6], 85); await see('front', [6, 1.65, 4], [13.4, 1.6, 6], 85); await see('right', [9.5, 1.65, -3], [9.5, 1.5, -10], 85); await see('right2', [9.5, 1.65, -5], [13.4, 1.5, -8], 85); });
  o.log('errors', errors()); };
