const S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad', T=S+'/drk/three/package';
export async function resolve(s, c, n) {
  if (s === 'three') return { url: 'file://' + T + '/build/three.module.js', shortCircuit: true };
  if (s.startsWith('three/addons/')) return { url: 'file://' + T + '/examples/jsm/' + s.slice(13), shortCircuit: true };
  if (s === 'cannon-es') return { url: 'file://' + S + '/lagw/node_modules/cannon-es/dist/cannon-es.js', shortCircuit: true };
  if (/^(meshoptimizer|js\/)/.test(s)) return { url: 'data:text/javascript,export default 0', shortCircuit: true };
  const r = await n(s, c); return r; }
export async function load(u, c, n) { if (u.startsWith('file:') && u.includes('/t/mirror/') || u.includes('/drk/') || u.includes('cannon')) { const fs = await import('fs'); return { format: 'module', source: fs.readFileSync(new URL(u.split('?')[0]), 'utf8'), shortCircuit: true }; } return n(u, c); }
