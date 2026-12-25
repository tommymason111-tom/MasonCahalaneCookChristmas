// re_one.js LABEL place code : run a bit of code in the pretend headset's page
const K = require('./re_kit.js'), fs = require('fs');
module.exports = async (o) => { const { log, args } = o, pg = await K.open(o, args[0] || 'sandybay'); const src = fs.readFileSync(__dirname + '/' + args[1], 'utf8'); log(JSON.stringify(await pg.evaluate(src))); };
