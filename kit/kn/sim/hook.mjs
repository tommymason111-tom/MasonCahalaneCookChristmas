import { registerHooks } from 'node:module';
const stub = { audio: 'export const sfx=()=>{},fxBus=()=>null,babble=()=>{};', three: 'export const MathUtils={clamp:(v,a,b)=>Math.min(b,Math.max(a,v))};export class Vector3{};export class Quaternion{};' };
registerHooks({ resolve(s, c, n) { if (s === 'three') return { url: 'stub:three', shortCircuit: true }; if (s.endsWith('/audio.js')) return { url: 'stub:audio', shortCircuit: true }; return n(s, c); }, load(u, c, n) { if (u.startsWith('stub:')) return { format: 'module', source: stub[u.slice(5)], shortCircuit: true }; return n(u, c); } });
