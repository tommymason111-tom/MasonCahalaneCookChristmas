// ph_top.js LABEL place: the two that decide whether it goes out, one after the other on the one computer: the memory to two minutes, new against old (ph_climb.js), then the late pictures in the first ten seconds, both ways round (ph_ab.js)
const climb = require('./ph_climb.js'), ab = require('./ph_ab.js');
module.exports = async (o) => { const [place = 'sandybay'] = o.args; await climb({ ...o, args: [place, 'new,old', 'jimmy'] }); await ab({ ...o, args: [place, 'new,old,old,new,new,old', 'first'] }); };
