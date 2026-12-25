// WHAT'S READY-MADE, AND IS ANY OF IT OUT OF DATE? Everything the game reads in instead of making it (shapes, skins, pictures, light, moves) was made from something. When that changes, what was
// made from it has to be made again: nothing goes wrong if it isn't, the game makes it itself or carries on with the old one, but it's slower, or it's yesterday's, and nothing says so. This does.
//   node tools/readycheck.mjs              everything out of date, and how to make it again (and it ends with 1, for a script). all: what's up to date as well. NAME ...: only those
//   node tools/readycheck.mjs made NAME    just made it: write down what it was made from, as those files are now. Then commit tools/readymade/NAME.json along with it
//   node tools/readycheck.mjs same NAME "why"      something it's made from did change, but you've looked and it'd come out just the same: that's written down, and it's up to date again
// ONE OF THEM IS a file, tools/readymade/NAME.json:
//   { "what": "in a few words", "make": "how to make it again", "files": [what's made], "from": [what it's made from] }      (whole folders and stars are fine: "tools/foe/*", "assets/hero/foe*")
//   from: only what would make it come out different: the maker, the shapes it reads. Its fingerprints are the first ten of sha1, the very ?v= tools/stamp.py gives a script (and ver() in js/piccache.js reads back)
//   "maybe": "why" in it: it's made from so much that a change to that may well not matter (a whole house's light, all the shaders), so it's said, but it doesn't count as out of date
//   "since": "COMMIT" in it instead of fingerprints: made then (for the old ones, from before this was here), so it's what's changed in from since that commit. made NAME puts fingerprints in its place
// And js/ready.js's packs (tools/ready.mjs: everyone's skins, the photos, the maps) are looked into themselves: each thing in one is kept under the fingerprints of the files that made it.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto'; import { execFileSync } from 'child_process'; import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), DIR = path.join(ROOT, 'tools/readymade'), at = (f) => path.join(ROOT, f);
export const print = (f) => crypto.createHash('sha1').update(fs.readFileSync(at(f))).digest('hex').slice(0, 10);
const every = (d) => fs.readdirSync(at(d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? every(d + '/' + e.name) : [d + '/' + e.name]));
// a name, a folder or a star -> the files
export const files = (L) => [...new Set(L.flatMap(p => { if (p.includes('*')) { const d = path.posix.dirname(p), r = new RegExp('^' + path.posix.basename(p).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'); return fs.existsSync(at(d)) ? fs.readdirSync(at(d), { withFileTypes: true }).filter(e => e.isFile() && r.test(e.name)).map(e => d + '/' + e.name).sort() : []; } return fs.existsSync(at(p)) && fs.statSync(at(p)).isDirectory() ? every(p).sort() : [p]; }))];
// { file: fingerprint } for the lot: what a maker can put in its own file's head
export const prints = (L) => Object.fromEntries(files(L).filter(f => fs.existsSync(at(f))).map(f => [f, print(f)]));
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 });

function look(name, E) {
  const bad = [], F = files(E.files), S = files(E.from), gone = [...F, ...S].filter(f => !fs.existsSync(at(f))), none = [...E.files, ...E.from].filter(p => p.includes('*') && !files([p]).length);
  if (gone.length || none.length) bad.push('not there: ' + [...gone, ...none].join(', '));
  if (E.was) { const now = prints(E.from), out = prints(E.files); for (const f of new Set([...Object.keys(E.was), ...Object.keys(now)])) if (E.was[f] !== now[f]) bad.push((!now[f] ? 'gone: ' : !E.was[f] ? 'new: ' : 'changed: ') + f);
    for (const f in E.made || {}) if (out[f] && out[f] !== E.made[f]) bad.push('made again, or changed, and not written down (made ' + name + '): ' + f); for (const f in out) if (E.made && !E.made[f]) bad.push('new, and not written down (made ' + name + '): ' + f); }
  else if (E.since) { let D = null; try { D = git('diff', '--name-only', E.since, '--', ...E.from.map(p => ':(glob)' + (fs.existsSync(at(p)) && fs.statSync(at(p)).isDirectory() ? p + '/**' : p))).split('\n').filter(Boolean); } catch (e) { bad.push("can't tell: this copy of the game doesn't go back as far as " + E.since); } for (const f of D || []) bad.push('changed: ' + f); }
  else bad.push('nothing written down yet: node tools/readycheck.mjs made ' + name);
  return bad;
}
async function packs() {
  const R = (await import(pathToFileURL(at('js/ready.js')).href)).default, now = new Set(files(['js']).filter(f => f.endsWith('.js')).map(print)), out = [], whose = new Set();
<<<<<<< HEAD
  for (const P of R.packs) { if (!fs.existsSync(at(P.f))) { out.push([P.f, ['not there']]); continue; } const b = zlib.gunzipSync(fs.readFileSync(at(P.f))), L = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))), old = L.map(r => r[0]).filter(k => (k.match(/(?<![0-9a-z])[0-9a-f]{10}(?![0-9a-z])/g) || []).some(h => !/^\d+$/.test(h) && !now.has(h)));
    for (const [k] of L) { const m = /^fin\|\.\/(assets\/\S+?\.glb)/.exec(k); if (m && !old.includes(k)) whose.add(m[1]); } if (old.length) out.push([P.f, [`${old.length} of the ${L.length} in it made by scripts that have changed since: ` + old.map(k => k.split('|').slice(0, 2).join(' ').slice(0, 60)).slice(0, 3).join('; ')]]); }
  const want = files(['assets/family/*.glb', 'assets/folk/*.glb']), none = want.filter(f => !whose.has(f)); if (none.length) out.push(["everyone's skins", none.map(f => "nobody's made " + f + "'s")]);
=======
  const grips = new Map();      // (who -> what their hands have been fitted round already: "mug lArmR")
  for (const P of R.packs) { if (!fs.existsSync(at(P.f))) { out.push([P.f, ['not there']]); continue; } const b = zlib.gunzipSync(fs.readFileSync(at(P.f))), L = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))), old = L.map(r => r[0]).filter(k => (k.match(/(?<![0-9a-z])[0-9a-f]{10}(?![0-9a-z])/g) || []).some(h => !/^\d+$/.test(h) && !now.has(h)));
    for (const [k] of L) { const m = /^fin\|\.\/(assets\/\S+?\.glb)/.exec(k); if (m && !old.includes(k)) whose.add(m[1]); } for (const [k, , r] of L) { const m = /^fit\|fin\|\.\/assets\/family\/(\w+)\.glb/.exec(k); if (m && !old.includes(k)) grips.set(m[1], Object.keys(r.data || {})); } if (old.length) out.push([P.f, [`${old.length} of the ${L.length} in it made by scripts that have changed since: ` + old.map(k => k.split('|').slice(0, 2).join(' ').slice(0, 60)).slice(0, 3).join('; ')]]); }
  const want = files(['assets/family/*.glb', 'assets/folk/*.glb']), none = want.filter(f => !whose.has(f)); if (none.length) out.push(["everyone's skins", none.map(f => "nobody's made " + f + "'s")]);
  // (and everything each of the family may pick up (js/xmas/habits.js, moves.js, gestures.js: prop, prop2), in the hand it's held in. One that isn't there is worked out in the headset, a bit in every picture. LOOSE: held without being fitted)
  { const LOOSE = ['cloth', 'cushion'], H = []; for (const f of ['habits', 'moves', 'gestures']) { let e = null; for (const l of fs.readFileSync(at(`js/xmas/${f}.js`), 'utf8').split('\n')) { if (/^  \w+: \{ /.test(l)) H.push(e = { t: '' }); else if (/^\S/.test(l)) e = null; if (e) e.t += l.replace(/\/\*.*?\*\//g, '').replace(/\/\/ .*$/, '') + '\n'; } }
    for (const f of files(['assets/family/*.glb'])) { const id = path.posix.basename(f, '.glb'), had = grips.get(id) || [], no = new Set(); for (const { t } of H) { const who = /\bwho: \[([^\]]*)\]/.exec(t); if (who && !who[1].includes(`'${id}'`)) continue; const p = /\bprop: '([^']+)'/.exec(t), q = /\bprop2: '([^']+)'/.exec(t); for (const [x, arm] of [[p && !/\btwo: true/.test(t) && p[1], 'lArmR'], [q && q[1], 'lArmL']]) if (x && !LOOSE.includes(x) && !had.includes(x + ' ' + arm)) no.add(x); } if (no.size) out.push([id + "'s grips", ['not fitted yet: ' + [...no].join(', ')]]); } }
>>>>>>> origin/t-next
  const L = new Set(R.packs.map(P => P.f)), named = new Set(list().flatMap(n => files(read(n).files))); let known = new Set(); try { known = new Set(git('ls-files', 'assets/ready').split('\n')); } catch (e) {} const left = files(['assets/ready']).filter(f => !L.has(f) && known.has(f) && !named.has(f)); if (left.length) out.push(['left over in assets/ready', left.map(f => 'not in js/ready.js: ' + f)]);
  return { out, n: R.packs.length };
}
const list = () => (fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort() : []), read = (n) => JSON.parse(fs.readFileSync(path.join(DIR, n + '.json'), 'utf8'));
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2);
  if (A[0] === 'same') { const n = A[1], why = A.slice(2).join(' '); if (!n || !why) { console.error('same NAME "why it would come out the same"'); process.exit(2); } const E = read(n); delete E.since; E.made = prints(E.files); E.was = prints(E.from); E.same = why; fs.writeFileSync(path.join(DIR, n + '.json'), JSON.stringify(E, null, 1) + '\n'); console.log(n + ': the same, because ' + why); }
  else if (A[0] === 'made') { if (A.length < 2) { console.error('made what?'); process.exit(2); } for (const n of A.slice(1)) { const E = read(n); delete E.since; delete E.same; E.made = prints(E.files); E.was = prints(E.from); const bad = look(n, E); fs.writeFileSync(path.join(DIR, n + '.json'), JSON.stringify(E, null, 1) + '\n'); console.log(n + ': written down, ' + Object.keys(E.made).length + ' made from ' + Object.keys(E.was).length + (bad.length ? '. But ' + bad.join('; ') : '')); if (bad.length) process.exitCode = 1; } }
  else { const all = A.includes('all'), only = A.filter(a => a !== 'all'), N = list(), odd = only.filter(n => n !== 'ready' && !N.includes(n)); if (odd.length) { console.error('no such: ' + odd.join(', ') + '. There are: ready, ' + N.join(', ')); process.exit(2); } let bad = 0, good = 0, maybe = 0;
    for (const n of N) { if (only.length && !only.includes(n)) continue; const E = read(n), B = look(n, E); if (B.length) { if (E.maybe) maybe++; else bad++; console.log(`${E.maybe ? 'MAYBE       ' : 'OUT OF DATE '} ${n} (${E.what})\n` + (E.maybe ? '   ' + E.maybe + '\n' : '') + B.slice(0, 12).map(b => '   ' + b).join('\n') + (B.length > 12 ? '\n   and ' + (B.length - 12) + ' more' : '') + '\n   make it again: ' + E.make); } else { good++; if (all) console.log(`up to date   ${n} (${E.what})`); } }
    if (!only.length || only.includes('ready')) { const P = await packs(); if (P.out.length) { bad++; console.log(`OUT OF DATE  ready (everyone's skins, the photos, the maps: js/ready.js)\n` + P.out.map(([f, L]) => '   ' + f + ': ' + L.join(', ')).join('\n') + '\n   make it again: node tools/ready.mjs LIBS'); } else { good++; if (all) console.log(`up to date   ready (everyone's skins, the photos, the maps: ${P.n} packs)`); } }
    console.log(`${bad} out of date, ${maybe} maybe, ${good} up to date`); if (bad) process.exitCode = 1; }
}
