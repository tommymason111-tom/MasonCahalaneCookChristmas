// just the title page's line about the microphone. args: yes|no|never|wave
const T = require('./tn_lib.js'), path = require('path');
module.exports = async ({ log, args, ctx, url, fresh }) => { const m = args[0] || 'never'; await ctx.addInitScript(T.head); await ctx.addInitScript(`TN.mic.mode = '${m}'`); const p = await fresh(); await p.goto(url('')); await p.waitForTimeout(4500);
  log(JSON.stringify(await p.evaluate(() => { const n = document.getElementById('nan-mic'), r = n && n.getBoundingClientRect(); return n && { t: n.lastChild.textContent, r: [r.x, r.y, r.width, r.height].map(Math.round) }; }))); await p.screenshot({ path: path.join(__dirname, '../jc/pics/tn5_' + m + '.png') });
  await p.evaluate(() => document.getElementById('cog').click()); await p.waitForTimeout(300); log('settings open, line shown:', await p.evaluate(() => getComputedStyle(document.getElementById('nan-mic')).display)); };
