// DEVELOPER MODE: THE PEOPLE. Pick somebody, and here's what they can be made to do: the three or four things they ask you for a hand with or come at you with (plain names), come here, say
// something, show you their next wave or move, be flung. The headset's test board (testroom.js) and the panel on a phone or a computer (devmode.js) both read it from here, so they always match
import { TASKS, whose } from './favours.js';
import { nameOf } from './vrparts.js';
import { sfx } from '../audio.js';

// (what each of them asks for, in as few words as say it)
export const JOBS = {
  karen: ['🧽', 'Mop up footprints'], karen2: ['🖼️', 'Straighten her picture'], paul: ['💡', 'Mend the fairy lights'], paul2: ['⛄', 'Pump up his snowman'], charli: ['🎉', 'Pull a cracker'], charli2: ['🛂', 'Stamp her passport'], tommy: ['📱', "Pop-ups on Nan's phone"], tommy2: ['📡', 'Hold the TV aerial'],
  lisa: ['🐩', 'Find Teddy'], lisa2: ['🎄', 'Tinsel round the tree'], michael: ['🤝', 'The secret handshake'], michael2: ['📮', 'Sort the post'], sophie: ['📸', 'Take her picture'], sophie2: ['🍸', 'Shake a cocktail'], jimmy: ['🎮', 'Beat the boss'], jimmy2: ['🎵', "The kids' music game"],
  tommy3: ['🤖', 'Robot vacuum attack'], tommy4: ['🚁', 'Sprout drone attack'], charli3: ['🧳', 'Suitcase attack'], karen3: ['🧹', 'Dust bunny attack'], paul3: ['🦆', '99p bucket attack'], lisa3: ['🛒', 'Trolley attack'], michael3: ['📦', 'Flying parcels'], sophie3: ['👜', 'Handbag attack'], jimmy3: ['🎮', 'Boxing glove combo'], joan3: ['🍫', 'Chocolate tin bowling'],
  joan: ['📺', "Find what she's lost"], joan2: ['🫖', 'Pour her a tea'], teddy: ['🎾', 'Throw his ball'], teddy2: ['🦴', 'Catch a biscuit'] };
export const PEOPLE = ['karen', 'paul', 'charli', 'tommy', 'lisa', 'michael', 'sophie', 'jimmy', 'joan', 'teddy'];
export const jobsOf = (id) => TASKS.filter(k => whose(k) === id).map(k => ({ key: k, icon: (JOBS[k] || [])[0] || '🙋', name: (JOBS[k] || [])[1] || k }));

const them = (g, id) => g.cast.find(c => c.id === id), nansGame = (id) => { const m = window.XM && window.XM.mode; return id === 'joan' && !!(m && m.noGrab); };
// what there is to do with them, as it stands (in Nan's Hangry she keeps her seat, and nobody flings her)
export const DOES = [
  { k: 'bring', icon: '🧲', name: 'Bring here', can: (g, id) => (id === 'teddy' ? !!g.teddy : !!them(g, id) && !nansGame(id)) },
  { k: 'talk', icon: '💬', name: (id) => (id === 'teddy' ? 'Bark' : 'Say something'), can: (g, id) => (id === 'teddy' ? !!g.teddy : !!them(g, id)) },
  { k: 'move', icon: '🎭', name: 'Next move', can: (g, id) => id !== 'teddy' && !!them(g, id) && !nansGame(id) && !!(g.life && g.life.habits) },
  { k: 'chat', icon: '🗣️', name: 'Have a chat', can: (g, id) => id !== 'teddy' && !!them(g, id) && !nansGame(id) && !!(g.life && g.life.talks) },
  { k: 'fling', icon: '🚀', name: 'Fling', can: (g, id) => id !== 'teddy' && !!them(g, id) && !nansGame(id) },
  { k: 'mum', icon: '📞', name: 'Mum rings', can: (g, id) => id === 'michael' && !!g.mum && !!them(g, id) }];      // (Michael's: mumcalls.js)
export const doesName = (d, id) => (typeof d.name === 'function' ? d.name(id) : d.name);

// (in front of you, on floor there's room to stand on; whichever way's nearest to straight ahead)
export function inFront(g, far = 1.3) { const p = g.player, h = p.head, y = Math.atan2(p.fwd.x, p.fwd.z), nav = g.room.nav, at = (d, a) => ({ x: h.x + Math.sin(y + a) * d, z: h.z + Math.cos(y + a) * d, yaw: y + a + Math.PI }); if (!nav) return at(far, 0); for (const d of [far, far - 0.3, far + 0.4]) for (const a of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1]) { const s = at(d, a), k = nav.idx(s.x, s.z); if (k >= 0 && nav.free[k] && !g.cast.some(c => Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.z) < 0.4)) return s; } return at(far, 0); }
// does it, and gives back what to say about it
export function doTo(g, id, what) {
  const D = DOES.find(d => d.k === what); if (!D || !D.can(g, id)) return null; const n = nameOf(id), c = them(g, id);
  if (id === 'teddy') { const t = g.teddy; if (what === 'bring') { const s = inFront(g, 0.9); t.place(s.x, s.z); t.yaw = s.yaw; t.setMode('follow'); } g.sfx('bark', t.pos, 0.6); return n; }
  if (what === 'bring') { const s = inFront(g); if (g.onFeet) g.onFeet(c, s.x, s.z, s.yaw); else c.rag.placeAt(s.x, s.z, s.yaw); c.faceYaw = s.yaw; c.nextMove = 6; return n; }
  // (their waves and their own moves, one a press. Paul's and Michael's start with the one they do together: their bird)
  if (what === 'move') { const B = g.life.bird, two = (id === 'paul' || id === 'michael') && them(g, 'paul') && them(g, 'michael') && B, far = inFront(g, 2.2), k = c.devN = (c.devN ?? -1) + 1;
    if (two && k % 8 === 0) { const f = g.player.fwd; if (B.show(far.x, far.z, Math.atan2(-f.z, f.x))) return 'Paul and Michael\'s handshake'; }
    if (g.onFeet) g.onFeet(c, far.x, far.z, far.yaw); else c.rag.placeAt(far.x, far.z, far.yaw); c.faceYaw = far.yaw; return n + ': ' + g.life.habits.show(c); }
  if (what === 'mum') { const s = inFront(g, 1.9); if (g.onFeet) g.onFeet(c, s.x, s.z, s.yaw); const q = g.mum.ring(); return /'/.test(q) ? q : n + '\'s phone'; }
  if (what === 'chat') return n + ': ' + g.life.talks.show(null, id);      // (the next of their conversations, two steps in front of you)
  if (what === 'talk') { const B = Object.keys(c.banks || {}), b = B[Math.floor(Math.random() * B.length)]; if (b) c.say(b, 5); return n; }
  c.knockOut('launched'); const f = g.player.fwd; for (const pt of c.rag.list) pt.body.velocity.set(f.x * 9, 6, f.z * 9); sfx('punch', c.pos, 1); return n;
}
