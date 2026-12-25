// mo_old.js LABEL test.js args...: that test, with the four files as they were before (2.87.0) laid over: to tell what was so already
const fs = require('fs'), M = __dirname + '/mo_was/';
module.exports = async (o) => { const [t, ...args] = o.args; await o.ctx.route(u => u.hostname === 'localhost' && /\/js\/xmas\/(main|drive|wheel|dream\/steal)\.js$/.test(u.pathname), (rt) => rt.fulfill({ body: fs.readFileSync(M + new URL(rt.request().url()).pathname.split('/').pop() + '.txt', 'utf8'), contentType: 'text/javascript' })); o.log('as it was'); return require('./' + t)({ ...o, args }); };
