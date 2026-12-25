// each late picture, and what it was doing: the deepest calls that took at least 2 ms of it
module.exports = (prof, toMs, rows, log, label, over = 22, max = 14) => {
  const N = new Map(prof.nodes.map(n => [n.id, n])); for (const n of prof.nodes) for (const c of n.children || []) N.get(c).parent = n;
  const nm = (n) => { const f = n.callFrame; return (f.functionName || '(anon)') + ' ' + f.url.replace(/.*\//, '').replace(/\?.*/, '') + ':' + (f.lineNumber + 1); };
  let t = prof.startTime; const S = prof.samples.map((s, i) => [toMs(t += prof.timeDeltas[i]), s, prof.timeDeltas[i + 1] / 1000 || 0]);
  const bad = rows.filter(r => r[1] > over).sort((a, b) => b[1] - a[1]).slice(0, max).sort((a, b) => a[0] - b[0]);
  for (const [a, d] of bad) { const self = new Map(); for (const [x, s, w] of S) if (x >= a - 0.2 && x < a + d) self.set(s, (self.get(s) || 0) + w); const inc = new Map();
    for (const [s, w] of self) for (let n = N.get(s); n; n = n.parent) inc.set(n, (inc.get(n) || 0) + w);
    const keep = [...inc].filter(([n, w]) => w >= 1.5 && !(n.children || []).some(c => (inc.get(N.get(c)) || 0) >= Math.max(1.5, w * 0.6))).sort((x, y) => y[1] - x[1]).slice(0, 7);
    log(label, '+' + ((a - rows.t0) / 1000).toFixed(2) + 's ' + d.toFixed(0) + 'ms:', keep.map(([n, w]) => { const p = []; for (let m = n; m && p.length < 4; m = m.parent) p.push(nm(m)); return w.toFixed(1) + ' ' + p.join(' < '); }).join(' | ')); } };
