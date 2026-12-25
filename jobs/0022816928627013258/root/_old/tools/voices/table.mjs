// WHO SAYS WHAT, OUT LOUD: every line the neighbours, the walkers and the police have, who's got which, and the words that are really spoken.
//   node --experimental-default-type=module tools/voices/table.mjs [--list]     writes tools/voices/table.json (what make.py makes, and pack.py packs), and says how much it all is
//
// THE BUBBLE KEEPS ITS WORDS; what's sent away to be spoken never has a name in it. {you} and {who} go, and so does anybody in the family and anywhere that's really somewhere:
// SAY says how each of those is put instead, and NAMES stops anything that's been missed (this script fails, and nothing's made). Numbers are written out as words.
// Not everything's spoken: everything somebody has of their own is, but of what anybody might say each of them has one or two. What's left out keeps its
// bubble and the game's own babble (and comes up less: js/xmas/npcvoice.js picks something they can say out loud first).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '../..'), at = (f) => import(path.join(ROOT, f)), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { PEOPLE, STREET, TALKS } = await at('js/xmas/npc_people.js'), { WALKERS, ANYBODY } = await at('js/xmas/walkers_people.js');
const listOf = (f, name) => { const s = src(f), i = s.search(new RegExp('[ ,]' + name + ' = ')); if (i < 0) throw new Error('no ' + name + ' in ' + f); let k = s.indexOf('=', i) + 1; while (!'[{'.includes(s[k])) k++; let d = 0, q = '', e = k; for (; e < s.length; e++) { const c = s[e]; if (q) { if (c === '\\') e++; else if (c === q) q = ''; } else if (c === '/' && s[e + 1] === '/') e = s.indexOf('\n', e); else if ('\'"`'.includes(c)) q = c; else if ('[{'.includes(c)) d++; else if (']}'.includes(c) && !--d) break; } return (0, eval)('(' + s.slice(k, e + 1) + ')'); };      // (a list out of a script that can't be run here)
const POOL = listOf('js/xmas/pool_say.js', 'L'), POLICE = listOf('js/xmas/dream/folk.js', 'LINES');
// the clubhouse's own remarks, said by whoever's nearest: any one of a set will do for any other
const SETS = {
  fan: listOf('js/xmas/club_fan.js', 'SAY'), juke: listOf('js/xmas/club_juke.js', 'LIKE'), dark: listOf('js/xmas/club_lights.js', 'SAY'), tree: listOf('js/xmas/club_tree.js', 'SAY'), bells: listOf('js/xmas/bar_more.js', 'BELLS'), enough: listOf('js/xmas/bar_more.js', 'ENOUGH'),
  till: listOf('js/xmas/bar_more.js', 'TILL'), wiped: listOf('js/xmas/bar_more.js', 'WIPED'), blend: listOf('js/xmas/bar_more.js', 'BLEND'), gift: ['Oh, cheers! That\'s lovely.', 'For me? You\'re a star.', 'Ooh, that\'s a proper one.'],
  one: ['Ooh, I only need one!'], house: ['HOUSE! That\'s me! Full house!'], beaten: ['Again? You lucky thing!'], bang: listOf('js/xmas/dream/guns_folk.js', 'BANG'), inside: listOf('js/xmas/dream/guns_folk.js', 'IN'), two: listOf('js/xmas/dream/guns_folk.js', 'TWO'), shot: ANYBODY.shot, back: ANYBODY.back, ran: ANYBODY.ran,
};
{ const T = listOf('js/xmas/bar_pint.js', 'TIPS'); for (const k in T) SETS['pint_' + k] = T[k]; }

// (own, below: and whatever they've got in a bank of their own will do for these too)
// ---- whose voice: tools/voices/cast.json. ---- what's left out: nothing of anybody's own but these, unless KEEP says which
const MOST = { launched: 0 };      // (launched: ouch.js has them wailing by then)
const KEEP = JSON.parse(src('tools/voices/keep.json'));      // who -> bank -> which of them (numbers), and sets: who -> set -> which. drop: made, but they came out wrong (words over, or long silences), so they're left out
const SAY = JSON.parse(src('tools/voices/say.json'));       // a line as it's written -> as it's spoken

const hash = (t) => { const s = String(t).trim().replace(/\s+/g, ' '); let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };      // (js/voices.js lineHash)
const NAMES = /\b(tommy|charli|karen|paul|lisa|michael|sophie|jimmy|joan|robert|rob|cook|mason|masons|cahalane|cahalanes|tasha|teddy|max|archie|ronnie|sandy bay|tewkes|canvey|southend)\b|[{}\d"]/i;
// how it's spoken when nobody's said otherwise: no names, and no shouting in short words (a voice spells "IT" and "MY" out as letters)
function spoken(t) {
  if (SAY[t] !== undefined) return SAY[t]; let s = t.replace(/^\{you\}! /, '').replace(/,? \{you\}(?=[!.,?])/g, '');
  s = s.replace(/\b[A-Z]{2,3}\b(?!')/g, (w) => ['TV', 'YOU', 'ARE', 'NOT', 'NOW'].includes(w) ? w : w.toLowerCase()).replace(/^([a-z])/, (c) => c.toUpperCase()).replace(/([.!?] )([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/^SHHH/, 'Shhh'); return s; }

const out = [], left = [], seen = new Set();
const put = (who, bank, t) => { const k = who + '|' + t; if (seen.has(k)) return; seen.add(k); if (((KEEP.drop || {})[who] || []).includes(hash(t))) { left.push({ who, bank, line: t }); return; } const s = spoken(t); if (NAMES.test(s)) throw new Error(`a name in ${who} ${bank}: ${s}`); out.push({ who, bank, line: t, id: hash(t), say: s }); };
const bankOf = (who, b, L) => { const K = KEEP[who] && KEEP[who][b], keep = K ? K : [...L.keys()].sort((x, y) => L[x].length - L[y].length).slice(0, MOST[b] ?? 99).sort((x, y) => x - y); L.forEach((t, i) => keep.includes(i) ? put(who, b, t) : left.push({ who, bank: b, line: t })); };
const people = [...PEOPLE, ...STREET, ...WALKERS]; for (const p of people) { const walks = WALKERS.includes(p), L = walks ? { ...ANYBODY, ...p.lines } : p.lines; for (const b in L) { if (walks && !p.lines[b] && !(KEEP[p.id] && KEEP[p.id][b])) { for (const t of L[b]) left.push({ who: p.id, bank: b, line: t }); continue; } bankOf(p.id, b, L[b]); } }
for (const [a, b, ...L] of TALKS) for (const l of L) put(l[0] === '>' ? b : a, 'talk', l.replace(/^>/, ''));
for (const who of ['clive', 'norman']) for (const b in POOL[who]) bankOf(who, 'pool_' + b in (KEEP[who] || {}) ? 'pool_' + b : b, POOL[who][b]);
for (const who in KEEP.sets) for (const s in KEEP.sets[who]) for (const i of KEEP.sets[who][s]) put(who, s, SETS[s][i]);
for (const who in KEEP.police) for (const b in KEEP.police[who]) for (const i of KEEP.police[who][b]) put(who, b, POLICE[b][i]);
for (const t in SAY) if (!out.some(o => o.line === t) && process.argv.includes('--list')) console.log('(said another way, but not spoken by anybody:', t + ')');
const by = {}; for (const o of out) { const e = by[o.who] || (by[o.who] = [0, 0]); e[0]++; e[1] += o.say.length; } const all = out.reduce((n, o) => n + o.say.length, 0);
if (process.argv.includes('--list')) for (const o of out) console.log(`${o.who}\t${o.bank}\t${o.line === o.say ? o.line : o.line + '\n\t\t\t=> ' + o.say}`);
const swap = Object.fromEntries(Object.entries(SETS).map(([k, L]) => [k, L.map(hash)])); fs.writeFileSync(path.join(HERE, 'table.json'), JSON.stringify({ lines: out, left, sets: swap, own: { bang: 'bang', inside: 'bang', two: 'oi', shot: 'hit', ran: 'up' } }, null, 1));
console.log(Object.entries(by).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join('  ')); console.log(out.length, 'spoken,', all, 'letters;', left.length, 'left out,', left.reduce((n, o) => n + o.line.length, 0));
