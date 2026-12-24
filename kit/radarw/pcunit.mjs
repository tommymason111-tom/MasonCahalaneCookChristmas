import { readFileSync } from 'fs';
let s = readFileSync('js/xmas/pricecheck.js', 'utf8'); globalThis.V = class { constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;} copy(o){this.x=o.x;this.y=o.y;this.z=o.z;return this;} add(o){this.x+=o.x;this.y+=o.y;this.z+=o.z;return this;} clone(){return new V(this.x,this.y,this.z);} set(x,y,z){this.x=x;this.y=y;this.z=z;return this;} };
s = s.replace(/^import .*$/gm, '').replace(/^export /gm, ''); const head = 'const HABITS = {}, aimMix = () => {}, THREE = { Vector3: V, Quaternion: V, Euler: V, MathUtils: { clamp: (a) => a, lerp: (a) => a } };\n';
const PriceCheck = new Function(head + s + '\nreturn PriceCheck;')();
function world({ sayOk = true, name = null, drive = null, mode = 'roam' } = {}) {
  const log = [], mk = (id, x) => ({ id, state: 'idle', speakT: 0, nextMove: 1, down: false, habit: null, rag: { mesh: {}, root: new V(x, 0, 0) }, headPos: (v) => v.set(x, 1.6, 0), say(t) { if (sayOk) log.push([id, 'says', t]); return sayOk; } });
  const paul = mk('paul', 1.4), charli = mk('charli', 2.4), p = { flatMode: true, head: new V(), flatHolder: { held: null }, drive }, g = { loose: { held: name ? { name, mesh: { getWorldPosition: (v) => v.set(0.3, 1.2, 0) } } : null }, modeId: mode, G: {}, cast: [paul, charli], who: (id) => id === 'paul' ? paul : charli, life: { t: 0, habits: { start: (c, k) => log.push([c.id, 'habit', k]) } }, words: { show: (t) => log.push(['words', t]) }, sfx: (k) => log.push(['sfx', k]) };
  const T = { g, p, radar: { c: null, can: () => true, dist: (c) => c.rag.root.x, sees: () => true, look() {}, mode: null } }; return { pc: new PriceCheck(T), log, p, g, paul };
}
const run = (w, secs) => { for (let i = 0; i < secs * 30; i++) w.pc.update(1 / 30); return JSON.stringify(w.log.splice(0)); };
let bad = 0; const want = (n, ok, x) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', n, x); };
for (const car of ['captur', 'ecosport', 'juke', 'someothercar']) { const D = { now: { id: car, v: 0 } }, w = world({ drive: D }); run(w, 5); D.now = null; const r = run(w, 25); want('car ' + car, /"paul","says"/.test(r), r.slice(0, 200)); const r2 = run(w, 200); want('  only once', !/paul","says/.test(r2), r2.slice(0, 80)); }
{ const D = { now: { id: 'juke', v: 9 } }, w = world({ drive: D }); const r = run(w, 60); want('driving past fast: quiet', r === '[]', r.slice(0, 100)); }
for (const n of ['Max (photo)', 'Archie (photo)', 'Grandad (photo)', "Grandad's drill"]) for (let k = 0; k < 8; k++) { const w = world({ name: n }), r = run(w, 60); want(n, /says/.test(r) && !/habit|charli|sfx/.test(r), k ? '' : r.slice(0, 200)); }
for (const n of ['a widget', 'a cushion', 'a red mac']) { const w = world({ name: n }), r = run(w, 60); want(n, /says/.test(r) && /priceup/.test(r), r.slice(0, 260)); }
{ const w = world({ name: 'a cushion', sayOk: false }), r = run(w, 60); want('nobody lets him speak: no price either', r === '[]', r); }
{ const w = world({ name: 'a cushion', mode: 'fling' }), r = run(w, 90); want('quiet in Fling', r === '[]', r); }
{ const w = world({}); let last = '', same = 0, t = []; const L = w.g.loose; for (let i = 0; i < 40; i++) { L.held = { name: ['a cushion', 'a pillow', 'a pink corduroy cushion', 'a cushion cover', 'the cushion', 'a scatter cushion', 'that cushion'][i % 7], mesh: { getWorldPosition: (v) => v } }; for (const e of JSON.parse(run(w, 110))) if (e[0] === 'paul' && e[1] === 'says') { t.push(e[2]); } } for (let i = 1; i < t.length; i++) if (t[i] === t[i - 1]) same++; want('never the same line twice running (' + t.length + ' lines over 73 minutes)', !same, ''); }
console.log(bad ? bad + ' BAD' : 'all right');
