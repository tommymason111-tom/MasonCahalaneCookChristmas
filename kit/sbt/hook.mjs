import { pathToFileURL } from 'node:url';
const T = process.env.THREE_DIR;
export async function resolve(s, c, n) { if (s === 'three') return { url: pathToFileURL(T + '/build/three.module.js').href, shortCircuit: true }; if (s.startsWith('three/addons/')) return { url: pathToFileURL(T + '/examples/jsm/' + s.slice(13)).href, shortCircuit: true }; return n(s.split('?')[0], c); }
export async function load(u, c, n) { if (u.startsWith('file:') && u.includes('/js/') ) { const { readFile } = await import('node:fs/promises'); return { format: 'module', source: await readFile(new URL(u)), shortCircuit: true }; } return n(u, c); }
