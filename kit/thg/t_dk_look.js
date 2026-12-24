// pictures behind the bar. t_dk_look.js LABEL 'name:x,y,z:x,y,z:fov;...'   (the building's own frame)
module.exports = async (o) => { const K = await require('./dk_open.js')(o); if (!K) return; for (const v of o.args[0].split(';')) { const [n, a, b, f] = v.split(':'); await K.snap('look_' + n, a.split(',').map(Number), b.split(',').map(Number), +(f || 60)); } };
