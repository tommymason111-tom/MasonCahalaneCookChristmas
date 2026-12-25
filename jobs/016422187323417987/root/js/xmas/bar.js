// MAKING DRINKS AT THE CLUBHOUSE BAR. Go up to the bar at Sandy Bay's clubhouse and there's a menu on it: twelve drinks, each made properly, a step at a time (the glass, the ice, up to the
// bottles on the wall, shake it, blend it, steam the milk...), and then it's yours to drink or to give to somebody. The tall fridge has cold cans and bottles in for helping yourself.
//
//   bar = new Bar(game); bar.update(dt) every picture; bar.tap(ray): a tap on the screen (true: it was the bar's); bar.dispose()
//
//   bar_menu.js the board, the cards, the arrow     bar_recipes.js the drinks     bar_make.js one being made     bar_set.js what's behind the bar     bar_things.js their shapes     bar_spots.js where
//
// NOTHING OF IT'S THERE TILL YOU ARE: it's all fetched and shaped, a bit a picture, as you come up to the clubhouse, and let go of when you've gone. While it's there the bar's own still ones
// (the blender, the shaker, the scoop, the fridge's doors) are put out of sight: club.work(false).
import * as THREE from 'three';
import { step as breather } from '../pace.js'; import { early } from '../early.js';
import { CLUB, BAR, clubLocal } from '../levels/clubspec.js';
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _p = new THREE.Vector3(), IN = 17, OUT = 30;
// how far you are from behind (or in front of) the bar, on the ground
const gap = (x, z, a0 = 3.3, a1 = 6.4) => Math.hypot(Math.max(0, a0 - x, x - a1), Math.max(0, BAR.right - 0.2 - z, z - BAR.left));
const COLD = [['can', -0.42], ['cokezero', -0.28], ['beercan', -0.14], ['lemonade', 0.14], ['j20', 0.25], ['beer', 0.36], ['cider', 0.46]];
const NICE = { joan: ['Ooh, is that for me? You are good.', "That's lovely, darling. You could do this for a living.", 'Oh, go on then. Just the one!'], lisa: ["You've made that? For ME? Sit down, you're my favourite.", 'Oh, I needed that. You\'re an angel.'], michael: ['Oh, smashing. Cheers!', "That's the best delivery I've had all year."], sophie: ['Okay, that is SO good. You should work in Shoreditch.', 'Obsessed. Make me another one.'], jimmy: ['Get in! Ten out of ten.', 'That\'s a proper one, that. Cheers!'], tommy: ['Cheers! That\'s actually really good.', 'Oh, you\'ve got skills.'], charli: ['Oh my god, that\'s better than the ones on holiday!', 'Cheers! I\'m having you on my next trip.'], karen: ['Oh, that\'s beautiful. And you wiped the bar down after!', 'Lovely. I\'ll find you a coaster.'], paul: ['How much would THAT be in a pub? Lovely.', 'And it didn\'t cost me a penny. Perfect.'] };
const pick = (L) => L[Math.floor(Math.random() * L.length)];

export class Bar {
  constructor(g) { this.g = g; this.kit = this.ui = this.M = this.pumps = this.more = this.H = null; this.state = 'away'; this.gen = 0; this.done = []; this.shop = []; this.due = 0; this.awayT = 0; this.cardT = 0; this.near = false; this.giving = null; this.giveT = 0; }
  get club() { const P = this.g.room.park; return P && P.club; }
  // come up to it: everything, a bit at a time
  async build() {
    this.state = 'making'; const gen = ++this.gen, step = async () => { await breather(); if (gen !== this.gen || this.dead) throw null; }; let kit = null, ui = null;
    try { const [S, N, K, T, X] = await Promise.all([import('./bar_set.js'), import('./bar_menu.js'), import('./bar_make.js'), import('./bar_pint.js'), import('./bar_more.js')]); await step(); this.Make = K.Make; kit = this.kit = new S.Kit(this.g); this.g.scene.add(kit.root); kit.root.visible = false; await kit.build(step); ui = this.ui = new N.Ui(this); await ui.build(step); await this.stock(step); const T0 = new T.Pumps(this); this.pumps = T0; await T0.build(step); const X0 = new X.More(T0); await X0.build(step); this.more = X0; if (this.g.renderer.xr.isPresenting) await this.hands(step); await early(kit.root, [], () => gen === this.gen && !this.dead); if (gen !== this.gen || this.dead) throw null; kit.root.visible = true; if (this.club && this.club.work) this.club.work(false); this.state = 'here'; }
    catch (e) { if (e) console.warn('the bar', e); if (kit && this.kit === kit || !e) this.drop(); if (e && !this.dead) this.state = 'broken'; }
  }
  // (in the headset it's all done with your own hands: bar_hands.js. Put the headset on once it's all there already, and it's fetched then)
  async hands(step) { const { Hands } = await import('./bar_hands.js'); await step(); const H = new Hands(this); try { await H.build(step); } catch (e) { H.dispose(); throw e; } this.H = H; }
  drop() { this.gen++; if (this.M) { this.M.quit(null); this.M = null; } if (this.pumps) { this.pumps.dispose(); this.pumps = this.more = null; } for (const s of this.shop) { const it = s.it; if (it && !it.dead && !it.heldBy && it.remoteOwner === 'bar') this.g.items.remove(it); } this.shop = []; for (const D of this.done.splice(0)) this.gone(D); if (this.ui) this.ui.dispose(); if (this.H) this.H.dispose(); this.H = null; if (this.kit) this.kit.dispose(); this.ui = this.kit = null; if (this.club && this.club.work) this.club.work(true); this.state = 'away'; }
  dispose() { this.dead = true; if (this.kit || this.ui) this.drop(); this.gen++; }

  update(dt) {
    const g = this.g, p = g.player, club = this.club; if (!club || this.dead || this.state === 'broken') return; if (g.modeId !== 'roam') { if (this.state === 'here') this.drop(); return; }      // (Free Roam only. The same house does for Nan's Hangry: it's put away while that's on, and there again after)
    if ((this.due -= dt) <= 0) { this.due = 0.3; [_p.x, _p.z] = clubLocal(p.head.x, p.head.z); this.d = gap(_p.x, _p.z); this.near = this.d < 2.3 && !p.drive && _p.x < CLUB.room.x1; }
    if (this.state === 'away') { if (this.d < IN && !p.drive && (club.near !== false || this.d < 6)) this.build(); return; } if (this.state !== 'here') return;
    if (this.d > OUT && !this.M && !this.done.some(D => D.it.heldBy)) { this.awayT += dt; if (this.awayT > 4) { this.awayT = 0; this.drop(); return; } } else this.awayT = 0;
    if (!this.H && this.ui.vr && !this.getting) { this.getting = true; const gen = this.gen; this.hands(async () => { await breather(); if (gen !== this.gen || this.dead) throw null; }).catch(e => e && console.warn('the bar', e)).finally(() => { this.getting = false; }); }
    this.kit.update(dt); const H = this.H; if (H) H.hands(dt); if (this.M) this.M.update(dt); if (!this.kit) return; if (H) H.update(dt); { const J = this.M && this.M.job, k = J && J.prog ? J.prog() : 0; this.how(k > 0 ? Math.round(k * 40) / 40 : null); } this.cold(dt); this.pumps.update(dt); this.more.update(dt); if (this.done.length) this.mine(dt); if (this.cardT > 0 && (this.cardT -= dt) <= 0 && !this.M && !this.pumps.M) this.told(null); this.ui.update(dt, this.M || this.pumps.M || (this.cardT > 0 ? this.last : null), this.near);
  }
  // ---------------------------------------------------------------- WHAT YOU'RE TOLD: every word of it goes through here. In the headset it's on your left wrist and chalked on the board behind the bar
  // (wrist.js, bar_board.js: till they're there, the card in the air); on a phone or a computer, the card at the top
  told(C) {
    const g = this.g, w = this.ui.vr && g.wrist, B = this.board, n = C && C.n ? C.n : 0; if (w) { if (this.ui.C) this.ui.card(null); if (!C) w.hide('bar'); else w.show('bar', { title: C.title, line: C.text, small: C.where || C.say || '', step: n || undefined, of: n ? C.of : undefined }); } else this.ui.card(C);
    if (!B) return; if (!C) { B.idle && B.idle(); return; } if (C.done) { B.done && B.done(C.title, C.text); return; } if (C.list && B.steps) B.steps({ name: C.title, list: C.list, at: n - 1, now: C.text }); }
  how(k) { const w = this.ui.vr && this.g.wrist; if (w && w.how && k !== this.howK) { this.howK = k; w.how('bar', k); } }
  // ---------------------------------------------------------------- the menu
  pick(R) { if (this.state !== 'here') return; this.cardT = 0; this.pumps.away(); if (this.M) this.M.quit(null); this.M = null; const p = this.g.player; if (this.g.loose && this.g.loose.held) this.g.loose.drop(); new this.Make(this, R); this.g.sfx('ding', null, 0.6); if (p.flatHolder && p.flatHolder.held && !p.flatHolder.held.bar) p.flatDrop(); }
  away() { if (this.M) this.M.quit('All put away.'); else { this.pumps.away(); this.cardT = 0; this.told(null); } }
  press(hold = false) { if (this.M) { this.M.act(hold); return; } if (this.pumps.F) { this.pumps.press(); return; } const F = this.offer(); if (F) { this.give(F); return; } if (this.pumps.press()) return; if (this.near && !(this.cardT > 5)) this.ui.open(true); }
  tap(ray) {
    if (this.state !== 'here') return false; if (this.M) { const J = this.M.job; if (J && J.big) { this.M.act(); return true; } const s = J && J.act && !J.hide && this.M.spot(_a); if (s) { const al = _b.subVectors(s, ray.origin).dot(ray.direction); if (al > 0 && al < 5 && Math.sqrt(Math.max(0, _b.lengthSq() - al * al)) < 0.1 + al * 0.05) { this.M.act(); return true; } } }
    if (this.near && this.ui.hitBoard(ray) < 3.5) { this.ui.open(true); return true; } return false; }

  // ---------------------------------------------------------------- it's made: yours to drink, or to give away
  made(M, P) { this.M = null; this.last = { job: null }; this.cardT = 7; this.mineNow(P, M.R); this.told({ title: M.R.name, n: 0, of: 0, done: true, step: 'Cheers!', text: M.R.end, where: this.ui.vr ? 'Lift it to your mouth to drink it, or hold it out to somebody.' : 'DRINK it, or go up to somebody and give it to them.', say: '' }); this.g.sfx('fanfare', null, 0.35); }
  mineNow(P, R) { const D = { P, it: P.it, R, sips: 0, t: 0, loose: 0 }; this.done.push(D); return D; }      // (it's a drink: yours. bar_pint.js too)
  stopped(why) { this.M = null; if (!this.ui) return; this.told(null); if (why) { if (this.g.renderer.xr.isPresenting) { if (this.g.vr) this.g.vr.say(why, 3); } else this.g.touch && this.g.touch.hint(why); } }
  mine(dt) {
    const p = this.g.player; for (let i = this.done.length - 1; i >= 0; i--) { const D = this.done[i], it = D.it; D.t += dt; if (it.dead || it.bar !== D.P) { this.done.splice(i, 1); this.gone(D); continue; }
      // a sip: it goes down a fifth
      const sips = 99 - it.bitesLeft; if (sips > D.sips) { D.sips = sips; it.obj.scale.setScalar(1); D.P.v.level(1 - Math.min(5, sips) / 5); if (sips >= 5 && !D.end) { D.end = 1.1; this.g.sfx('gulp', null, 0.8); } } if (D.end > 0 && (D.end -= dt) <= 0) { this.done.splice(i, 1); this.kit.free(D.P); this.g.sfx('clink', null, 0.4); this.gone(D); if (this.g.tipsy) this.g.tipsy.drink({ drink: true, booze: !!D.R.booze }); continue; }      // (one more: tipsy.js counts them)
      D.loose = it.heldBy ? 0 : D.loose + dt; if (D.loose > 90) { this.done.splice(i, 1); this.kit.free(D.P); this.gone(D); }
    }
    // held out to somebody (in the headset): near enough to them for a moment, and it's theirs
    if (!this.ui.vr) return; let near = null; for (const D of this.done) { if (!p.hands.includes(D.it.heldBy) || D.end) continue; for (const c of this.people()) { const b = c.rag.root; if (Math.hypot(b.x - D.it.pos.x, b.z - D.it.pos.z) < 0.5 && D.it.pos.distanceTo(p.head) > 0.38) { near = { D, c }; break; } } } if (near && this.giving && near.c === this.giving.c) { this.giveT += dt; if (this.giveT > 0.7) { this.giveT = 0; this.giving = null; this.give(near); } } else { this.giving = near; this.giveT = 0; } }
  gone(D) { if (D.P.it && this.kit) this.kit.free(D.P); D.P.v.dispose(); const Q = this.g.items.respawnQueue; if (Q) for (let i = Q.length - 1; i >= 0; i--) if (/^bar(Drink)?_/.test(Q[i].type)) Q.splice(i, 1); }      // (somebody else finished it: it's not one of Nan's, to be put back on her side)
  people() { const N = this.g.npc; return N && N.all && N.all.length ? N.all : this.g.cast; }
  // somebody in front of you who'd take it (a few times a second)
  offer() {
    const f = this.g.player.flatHolder, it = f && f.held, D = it && this.done.find(q => q.it === it && !q.end); if (!D) return null; const h = this.g.player.head, w = this.g.player.fwd; let b = null, bd = 2; for (const c of this.people()) { if (c.down) continue; const r = c.rag.root, dx = r.x - h.x, dz = r.z - h.z, d = Math.hypot(dx, dz); if (d < bd && (dx * w.x + dz * w.z) / (d || 1) > 0.6) { bd = d; b = c; } } const N = this.g.npc; if (N && N.canGive && N.canGive(it)) return { D, c: b, drink: true, label: 'DRINK IT' };      // (the button by it says GIVE already)
    return b ? { D, c: b, label: `GIVE IT TO ${(b.id === 'joan' ? 'Nan' : b.name || 'them').toUpperCase()}` } : null; }
  give({ D, c, drink }) {
    if (drink) { this.g.player.flatEat(); return; } const g = this.g, N = g.npc; if (N && N.on && N.on.includes(c) && N.give && N.canGive && N.canGive(D.it)) { N.give(D.it); return; }      // (the neighbours take things in their hand themselves: npc.js)
    const i = this.done.indexOf(D); if (i < 0) return; this.done.splice(i, 1); const K = this.kit, v = c.headPos ? c.headPos(new THREE.Vector3()) : new THREE.Vector3(c.rag.root.x, g.player.head.y - 0.1, c.rag.root.z), w = _a.subVectors(g.player.head, v).setY(0).normalize(); v.addScaledVector(w, 0.16); v.y -= 0.24; K.root.worldToLocal(v); g.sfx('pickup', null, 0.5); const L = NICE[c.id]; if (c.say) c.say(pick(L || ['Oh, cheers! That\'s lovely.', 'For me? You\'re a star.', 'Ooh, that\'s a proper one.']), 5);
    K.fly(D.P, v, D.P.hq, 0.45, () => { g.sfx('slurp', c.pos || null, 0.8); D.P.v.level(0.6); K.flying.push({ P: D.P, a: D.P.o.position.clone(), qa: D.P.o.quaternion.clone(), b: D.P.o.position.clone().setY(D.P.o.position.y + 0.07), qb: D.P.o.quaternion.clone(), t: 0, secs: 0.8, then: () => { g.sfx('gulp', c.pos || null, 0.6); D.P.v.dispose(); } }); }); }

  // ---------------------------------------------------------------- the fridge: cold cans and bottles, for helping yourself. One taken's put back after a bit
  async stock(step) { const { FRIDGE } = await import('./bar_spots.js'); for (const [type, u] of COLD) { this.shop.push({ type, at: [11.65 - 7.728, FRIDGE.shelf[2] + 0.005, FRIDGE.z - u], it: null, wait: 0 }); await step(); } for (const s of this.shop) { this.put(s); await step(); } }
  put(s) { const g = this.g, I = g.items; I.__nhNoGuard = true; let it; try { it = I.spawn(s.type, this.kit.root.localToWorld(_a.set(...s.at)).clone()); } catch (e) { return; } finally { I.__nhNoGuard = false; } it.spawnScale = 1; it.obj.scale.setScalar(1); it.obj.rotation.set(0, CLUB.ry + Math.PI / 2, 0); it.obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(it.obj); it.obj.position.y += it.obj.position.y - b.min.y; it.prev.copy(it.pos); it.resting = it.shelf = true; it.remoteOwner = 'bar'; it.temp = false; s.it = it; }
  cold(dt) { const g = this.g, I = g.items; for (const s of this.shop) { const it = s.it; if (it && it.remoteOwner === 'bar' && !it.heldBy && !it.dead) continue; if (it) { it.remoteOwner = null; it.shelf = false; s.it = null; s.wait = 25; (this.out || (this.out = new Set())).add(it); } if ((s.wait -= dt) <= 0) this.put(s); }
    // (drunk: another one mustn't turn up at Nan's for it)
    if (this.out) for (const it of this.out) if (it.dead) { this.out.delete(it); for (const Q of [I.respawnQueue, I.__nhFridgeQ]) if (Q) { let k = -1; Q.forEach((q, j) => { if (q.type === it.type) k = j; }); if (k >= 0) { Q.splice(k, 1); break; } } } }
}
