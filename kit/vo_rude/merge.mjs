import fs from 'node:fs'; import { FOUL, COPS2 } from './foul.mjs'; const p = process.argv[3]; let s = fs.readFileSync(p, 'utf8'); const Q = (t) => "'" + t.replace(/'/g, "\\'") + "'", A = (L) => '[' + L.map(Q).join(', ') + ']';
s = s.replace(/\/\/ anybody who hasn't their own[^\n]*\n?/, '').trimEnd() + '\n';
for (const w in FOUL) { const re = new RegExp(`(\\n  ${w}: \\{[\\s\\S]*?third: \\[[^\\n]*?\\]),( oi: )`); if (!re.test(s)) throw w; s = s.replace(re, (_, a, b) => `${a}, cross: ${A(FOUL[w].cross)},${b}`); }
for (const w in COPS2) { const re = new RegExp(`(${w}: \\{ hit: \\[[^\\]]*)\\]`); if (!re.test(s)) throw w; s = s.replace(re, (_, a) => `${a}, ${Q(COPS2[w])}]`); }
s = s.replace(/^\/\/ WHAT THE NEIGHBOURS[\s\S]*?\nexport const RUDE/, `// WHAT THE NEIGHBOURS CALL YOU WHEN YOU'VE HIT THEM (rude.js says when), worse the more you do it. Proper swearing, as the owner asked, but it's always about what you've just done: never about what anybody
// is, how old they are or what they look like, no slurs, and not the worst word of all. Never a name in one: nobody in the family's ever sworn about. All spoken, in their own voices (tools/voices/rude.mjs checks them).
//   the first time, as mild as they get:   light   a slap, a nudge, something bounced off them      wallop   flat on their back      thrown  flung across the park, or blown there      car  run over
//                                          food    pelted with their dinner                         wet      a drink over them, or the pool
//   again, third, cross   the second time, and the third      oi   it was somebody else you hit, and they saw
export const RUDE`);
s += `// ...and if you just won't stop. fury: four, five, six times. mad: seven or more, when they've gone completely (and come after you: rude.js). A pack of their own, fetched once somebody's been hit
export const MAD = {\n` + Object.entries(FOUL).map(([w, T]) => `  ${w}: { fury: ${A(T.fury)},\n    mad: ${A(T.mad)} },\n`).join('') + '};\n'; fs.writeFileSync(p, s);
