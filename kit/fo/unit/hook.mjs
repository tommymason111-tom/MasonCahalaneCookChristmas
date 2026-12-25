import { pathToFileURL } from 'node:url'; const T = pathToFileURL('/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs/three-0.170.0/package/build/three.module.js').href;
export async function resolve(s, c, n) { if (s === 'three') return { url: T, shortCircuit: true }; return n(s, c); }
export async function load(u, c, n) { if (/\/js\/.*\.js$/.test(u.split('?')[0])) { const { readFile } = await import('node:fs/promises'); return { format: 'module', source: await readFile(new URL(u)), shortCircuit: true }; } return n(u, c); }
