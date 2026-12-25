// WHAT GETS SAID WHEN JIMMY'S A SUPERHERO: H.say(moment, o). He says something himself, whoever it's happening to says something, and somebody who saw it says something: never all at once, and never
// the same thing twice running. The words are all in lines.js; this only decides who says what, and when.
//
//   H.say('swing')                          something's happened. Call it whenever it does, every picture if that's easier: it decides whether anybody has anything to say, and it's next to nothing if they haven't
//   H.say('wrap', { who: c })               who it's happened TO: somebody in the family (cast) or one of the neighbours. They've something to say about it themselves
//   H.say('car.up', { owner: 'bmw' })       whose it is, if it's one of the family's: their id, or the car's (drive.js: captur, ecosport, juke, bmw). No owner: it's a neighbour's
//   H.say('wall', { pos: v })               where it happened, if that isn't where you are: the nearest few people to it are the ones who saw
//   H.say(moment, { must: true })           somebody says something whatever's just been said (not for anything that happens a lot)
//   A moment that isn't in the list does nothing at all. H.did(id) says a move's own id as well, so a move called the same as a moment here needs nothing more. (Others it knows by: ALSO, in lines.js)
//
// ================================================================ THE MOMENTS
// ANY OF THE FOUR
//   on           he's just put it on (H.on says which)             off          he's taken it off                                trunk        the lid of the costume trunk's come up
//   leap         a big jump                                       land         down on his feet from a height                   roof         he's stood on a roof
//   up           off the ground, flying                           fast         flat out                                         edge         turned back at the edge of the map
//   bump         into something solid, in the air                 ceiling      up into a ceiling                                low          skimming over somebody's head (who)
//   tree         through the leaves of one
//   past         right past somebody, fast (who)                  shelf        got something down for somebody (who)            cant         a move that won't work just here
//   idle         stood about in the suit (it says this one by itself)
// SWINGING (tinsel)
//   climb        up a wall, hand over hand                        flip         a flip or a roll in the air
//   swing        the tinsel's caught and he's away                catch        the next one, with the other hand                big          the bottom of a really big one
//   miss         nothing there to stick to                        zip          straight to a spot                               yank         something whipped out of somebody's hand (who)
//   wrap         somebody done up like a parcel (who)             unwrap       they're out of it (who)                          hang         hung gently from a branch (who)
//   hammock      a hammock between two posts                      bounce       bouncing on it                                   bauble       a bauble bomb's burst
//   decorated    ...and somebody's done up like a tree (who)      dress        a whole room in tinsel                           dress.car    a car in tinsel (owner)
//   lasso        a runaway trolley, or whatever it is, caught
// VANISHING (snow)
//   vanish       gone in a puff of snow, and there in another     combo        three in a row                                   boo          turned up right beside somebody (who)
//   take         somebody's come along (who)                      left         and been left on a roof (who)                    down         they're down off it again (who)
//   steal        somebody's mince pie, gone (who)                 doubles      three of him, made of snow                       slump        somebody's touched one, and it's gone (who)
//   swap         he's changed places with somebody (who)          hat          an arm in the top hat                            hat.goose, hat.flags, hat.tape, hat.dinner    ...and what's come out of it (or 'hat' with { what: 'goose' })
//   car.gone     a car's vanished (owner)                         car.roof     ...and it's on a roof (owner)                    storm        a snowstorm in a room
//   tidy         and everything's back where it was
// FLYING (mighty)
//   hover        palms down, stopped in the air                   thump        landed hard enough to rattle the ornaments       laser        the beams from his eyes
//   candle       a candle lit                                     pop          a balloon popped                                 toast        something toasted
//   melt         snow melted                                      cut          through a lamp post                              singed       somebody's hat's smoking (who)
//   cracker      the giant cracker's out, and somebody has the other end (who)                  alone        it's out, and there's nobody to pull it
//   cracked      it's gone off (who)                              bang         both fists together: wind and confetti               trick        the hat trick: three vanishings, landed
//   blown        somebody's gone over in it (who)                 bend         a lamp post bent into a bow                      straight     and straightened out again
//   juggle       juggling the gnomes                              finger       a car on one finger (owner)
// SUN POWER (sunny)
//   charge       hands open to the sky, filling up                full         as full as he'll go                              ball         a ball of light
//   beam         a long one, from both palms                      slide        a slide made of sunbeam                          warmed       somebody dried off, or warmed up (who)
//   flowers      flowers up through the snow                      lights       every light in the house on                      shades       sunglasses and a deckchair (who)
//   sunflowers   they've turned to look at him                    dim          running low                                      droop        run out: the slump
//   topup        filling up again (o.by: 'fire', 'lamp', 'pie', 'sky')
// STRONG (flying and sun power: H.smash)
//   punch        a punch at nothing much                          wall         a hole in the wall                               through      straight through it
//   mend         Paul's come with the filler                      car.up       a car over his head (owner)                      car.shake    shaking it (owner)
//   car.spin     spinning it (owner)                              car.throw    thrown it (owner)                                car.down     put down nicely (owner)
//   shed         a shed roof off                                  lamp         a lamp post up                                   bench        a bench up
//   bigtree      the big Christmas tree up                           sofa         a sofa, with somebody on it (who)                lift         somebody picked up (who)
//   throw        and thrown (who)                                 soft         landed somewhere soft (who)                      stomp        a stamp on the floor
// ================================================================
const THREE={Vector3:class{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this}}};
const babble=()=>{};
import { SAY, FOLK, ALSO, WHOSE } from './lines.mjs';

const NONE = {}, FAR = 13, OUT = 30, _h = new THREE.Vector3(), clamp = (x, a, b) => (x < a ? a : x > b ? b : x), _k = [];
export const MOMENTS = Object.keys(SAY);
// a line from a list, never one of the last few from the same list
const HAD = new Map();
function pick(L) { if (!L || !L.length) return null; if (typeof L === 'string') return L; let h = HAD.get(L); if (!h) HAD.set(L, h = { n: 0, at: new Array(L.length).fill(-1) }); let b = 0, best = 1e9; const k = Math.floor(Math.random() * L.length); for (let i = 0; i < L.length; i++) { const j = (i + k) % L.length; if (h.at[j] < best) { best = h.at[j]; b = j; } if (best < 0) break; } h.at[b] = h.n++; return L[b]; }

export default class Say {
  constructor(H) { this.H = H; this.g = H.g; this.t = 0; this.last = new Map(); this.done = new Set(); this.spoke = new Map(); this.meT = this.seeT = -99; this.todo = []; this.idleT = 25; this.dead = false; }
  async load() {}
  on(id) { this.idleT = 25; }
  off(id) { this.todo.length = 0; }

  // (his joke names: hero.js has them, and nobody else)
  named(l) { return l && l.indexOf('{') >= 0 ? l.replace(/\{(hero|tinsel|mighty|snow|sunny)\}/g, (_, k) => { const W = this.H.me(k === 'hero' ? undefined : k); return W ? W.name : 'Jimmy'; }) : l; }
  say(m, o) { if (this.dead) return false; m = ALSO[m] || m; o = o || NONE; if (o.what && SAY[m + '.' + o.what]) m += '.' + o.what; const S = SAY[m]; if (!S) return false; const was = this.last.get(m), gap = o.who ? Math.min(S.gap || 9, 2.5) : S.gap || 9; if (was !== undefined && this.t - was < gap && !o.must) return false; return this.go(m, S.by ? S.by[this.H.on] || S.by._ || NONE : S, o, m === 'off'); }
  go(m, M, o, now) {
    const first = !this.done.has(m), at = o.pos || o.at || null, w = o.who || null, me = this.g.me || 'jimmy', must = o.must || m === 'on' || now; this.done.add(m); this.last.set(m, this.t); if (m !== 'idle') this.idleT = 25; let any = false, own = null;
    // whoever it's happened to: straight away
    if (w && M.to) { const L = this.of(M.to, w); if (L && this.t - (this.spoke.get(w) ?? -99) > 2.2) { this.later(M.wait ?? 0.35, w, pick(L), 5, at); any = true; } }
    // whose it is, if they're about to see it. (His own car: he's something to say about that himself. Nobody's in particular: whichever neighbour's nearest thinks it's theirs)
    if (M.whose) { const id = o.owner ? WHOSE[o.owner] || o.owner : '_', c = id === '_' ? this.near(at) : id === me ? null : this.g.who(id); if (id === me) own = M.whose[me]; else if (c && c !== w && this.sees(c, at)) { this.later(0.7, c, pick(M.whose[id] || M.whose._), 5, at); any = true; this.seeT = this.t; } }
    // himself: the first time he does a thing, and now and then after
    const L = own || (o.by && M['me.' + o.by]) || M.me; if (L && (must || this.t - this.meT > (first || own ? 2.5 : 11)) && (first || own || !any || Math.random() < 0.45)) { this.meT = this.t; this.mine(pick(L)); any = true; }
    // and somebody who saw
    if ((M.see || M.folk || M.like) && (must || this.t - this.seeT > (first ? 2 : 5))) { const c = this.watcher(M, w, at); if (c) { this.seeT = this.t; const l = pick(c.neighbour ? this.folk(M, c) : this.of(M.see, c)); if (now) this.speak(c, this.named(l), 4, at); else this.later(0.8 + Math.random() * 0.7 + (w && any ? 1.6 : 0), c, l, first || must ? 4 : 3, at); any = true; } }
    return any; }

  // what somebody's got to say, out of a set of everybody's: their own mostly, if they've any
  of(B, c) { if (!B) return null; if (c.neighbour) return B[c.id] || B.folk || B._ || null; const own = B[c.id]; return own && (!B._ || Math.random() < 0.85) ? own : B._ || own || null; }
  folk(M, c) { const F = M.folk || FOLK[M.like]; return !F ? null : Array.isArray(F) ? F : F[c.id] && Math.random() < 0.75 ? F[c.id] : F._ || F[c.id] || null; }
  // (near where it was, or near you; and not somebody who's on their way in or out)
  sees(c, at) { if (!c || !c.rag || !c.rag.mesh || c.active === false || c.disposed || !c.rag.root) return false; const p = c.rag.root, y = this.g.player.head; return Math.hypot(p.x - y.x, p.z - y.z) < OUT || (!!at && Math.hypot(p.x - at.x, p.z - at.z) < FAR); }
  near(at) { const N = this.g.npc, h = at || this.g.player.head; let b = null, bd = OUT; if (N && N.on) for (const c of N.on) { if (c.down || !this.sees(c, at)) continue; const d = Math.hypot(c.rag.root.x - h.x, c.rag.root.z - h.z); if (d < bd) { bd = d; b = c; } } return b; }
  // the best one to say something about it: near, on their feet, with something of their own to say, and not whoever spoke last
  watcher(M, not, at) { const L = _k; L.length = 0; if (M.see) for (const c of this.g.cast) L.push(c); const N = this.g.npc; if (N && N.on && (M.folk || M.like)) for (const c of N.on) L.push(c);
    let best = null, bs = 0; const y = this.g.player.head, h = at || y; for (const c of L) { if (c === not || c.down || c.speakT > 0 || c.state === 'grabbed' || !this.sees(c, at) || (c.neighbour ? !this.folk(M, c) : !(M.see[c.id] || M.see._))) continue; const p = c.rag.root, d = Math.min(Math.hypot(p.x - h.x, p.z - h.z), Math.hypot(p.x - y.x, p.z - y.z)), s = (0.4 + Math.random()) * (1.3 - clamp(d / OUT, 0, 1)) * (!c.neighbour && M.see[c.id] ? 1.5 : 0.9) * clamp((this.t - (this.spoke.get(c) ?? -60)) / 25, 0.12, 1); if (s > bs) { bs = s; best = c; } } L.length = 0; return best; }
  later(s, c, line, pri, at) { line = this.named(line); if (!line) return; if (this.todo.length > 3) this.todo.shift(); this.todo.push({ t: this.t + s, c, line, pri, at: at ? new THREE.Vector3().copy(at) : null }); this.spoke.set(c, this.t + s); }
  speak(c, line, pri, at) { if (!line || !c || !c.rag || !c.rag.mesh || c.disposed) return; const life = this.g.life; if (!c.neighbour && life && !c.down && c.rag.mode === 'anim') { c.lookAt = (c.heroLk || (c.heroLk = new THREE.Vector3())).copy(at || this.g.player.head); c.lookUntil = life.t + 2.4; c.lookPri = 3; } if (c.say(c.neighbour && c.fill ? c.fill(line) : line, pri) && c.N) c.saidT = c.N.t; }
  // Jimmy's own words: he's you, so there's no bubble over your head. They come up where the other words do, in his voice
  mine(line) { const g = this.g; line = this.named(line); if (!line) return; if (g.hud) g.hud.toast('“' + line + '”', clamp(1.6 + line.length * 0.045, 2.2, 4.5)); babble(_h.copy(g.player.head), Math.min(12, 3 + Math.floor(line.length / 8)), 0.75); }

  update(dt) {
    this.t += dt; for (let i = this.todo.length; i--;) { const T = this.todo[i]; if (T.t > this.t) continue; this.todo.splice(i, 1); this.speak(T.c, T.line, T.pri, T.at); }
    // (stood about in it, nothing going on: every so often somebody near has a word about the suit)
    if ((this.idleT -= dt) < 0) { this.idleT = 24 + Math.random() * 16; this.say('idle'); } }
  dispose() { this.dead = true; this.todo.length = 0; this.spoke.clear(); this.last.clear(); this.g = this.H = null; }
}
