// one turn at the drawing for several of them: each argument "test.js|arg|arg..."
module.exports = async (o) => { for (const a of o.args) { const [f, ...r] = a.split('|'); o.log('== ' + a.slice(0, 80)); try { await require('./' + f)({ ...o, args: r }); } catch (e) { o.log('FAILED ' + String(e.stack || e).slice(0, 400)); } } };
