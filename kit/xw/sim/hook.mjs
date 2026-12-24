const LIB = 'file:///tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs/three-0.170.0/package/', ME = 'file://' + process.cwd() + '/';
export async function resolve(s, c, n) {
  if (s === 'three') return { url: LIB + 'build/three.module.js', format: 'module', shortCircuit: true };
  if (s.startsWith('three/addons/')) return { url: LIB + 'examples/jsm/' + s.slice(13), format: 'module', shortCircuit: true };
  if (/(audio|details_sound|paintaside)\.js$/.test(s)) return { url: 'file:///tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/xw/sim/stub.mjs', format: 'module', shortCircuit: true };
  const r = await n(s, c); if (/\/js\//.test(r.url)) r.format = 'module'; return r; }
export async function load(u, c, n) { if (u.startsWith('file:') && u.endsWith('.js')) return n(u, { ...c, format: 'module' }); return n(u, c); }
