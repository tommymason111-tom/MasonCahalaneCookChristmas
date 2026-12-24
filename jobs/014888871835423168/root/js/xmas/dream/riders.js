// THE FAMILY IN THE GETAWAY CAR (the dream). They've plenty to say about it, they come out to it in their own time, or you can go and fetch them
// (grab hold and drag: near the car's near enough), and all eight of them go in one little car: Nan in the front, three across the back, and the rest on top.
//
//   gather(car)    they've seen what you've turned up in: one after another, a word about it, and off to the car
//   update(dt, car)  each picture: walking, getting in, and everybody in it going where it goes
//   aboard, all    how many are in, and how many there are to get
//   tell(k)        a couple of them say something: 'ride', 'police', 'ramp', 'air', 'land'
//   party(place)   out they all get, and dance: place(i, how many) says where
//   gone(car)      the car's had it: out they all tumble, not a scratch on them, and they keep near you while you look for another
//   next(car)      ...and they all pile into this one
//   stop()         everyone's back to how they were
//
// HOW THEY'RE SAT: a person in the game's a body stood on the ground, and nothing about it likes going at forty miles an hour up a ramp. So whoever's in the car is really
// sat quite still, in an ordinary seat, inside a home nobody can get into, and it's only the picture of them that's put in the car: turned, tipped, laid across somebody's lap. They
// talk, blink and look about as ever. (The beach is a long way off their map as well: there they're really dancing in Nan's front room.) Where they say things from goes with the picture (headPos), so the words and the voice come out of the car.
import * as THREE from 'three';
import { fxBus } from '../../audio.js';
import PARK from '../../levels/parkroads.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)], clamp = THREE.MathUtils.clamp;
const _v = V(), _a = V(), _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q3 = V(), _e = new THREE.Euler(), HIP = 0.11;      // (HIP: how far above what they're sat on the middle of their hips is)
const turn = (y, x = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
// WHERE THE SEATS ARE in every car there is to get into (felt for once with rays, in metres, in the car's own frame): f, b: the front one and the back ones: [the top of the cushion, how far along the front of its
// backrest is, the roof over your head there, and how far back a head can go if there's a sloping window behind it]. floor: under their feet. boot: [how far along a head is, looking over the back seat, and how high the back window lets it be]. Same spot in all of them and somebody's sat
// through the back of a seat in half
const SITS = {
  captur: { f: [0.65, -0.29, 1.51], b: [0.69, -1.22, 1.46], floor: 0.36, boot: [-1.53, 1.38] }, ecosport: { f: [0.69, -0.33, 1.58], b: [0.73, -1.17, 1.55], floor: 0.39, boot: [-1.53, 1.45] }, juke: { f: [0.66, -0.30, 1.52], b: [0.71, -1.19, 1.46], floor: 0.36, boot: [-1.53, 1.38] },
  'st-1': { f: [0.60, -0.35, 1.41], b: [0.64, -1.16, 1.38], floor: 0.29, boot: [-1.47, 1.35] }, 'st-2': { f: [0.60, -0.21, 1.39], b: [0.63, -1.03, 1.29, -1.05], floor: 0.29, boot: [-1.35, 1.17] }, 'st-3': { f: [0.71, -0.22, 1.56], b: [0.75, -1.17, 1.55], floor: 0.41, boot: [-1.48, 1.46] }, 'st-4': { f: [0.61, -0.24, 1.44], b: [0.65, -1.01, 1.42], floor: 0.30, boot: [-1.36, 1.36] },
  police: { f: [0.71, -0.24, 1.59], b: [0.72, -1.15, 1.59], floor: 0.43, boot: [-1.50, 1.45] },
};
// who goes where. x: to its left. yaw: turned in a bit. The first five are sat on something; the last two are in the boot, looking over the back seat between the other three's heads
const FRONT = { x: 1, yaw: 0, k: '' }, BACK = [[0.36, -0.12], [-0.36, 0.12], [0, 0]].map(([x, yaw]) => ({ x, yaw, k: '' })), PILE = [{ x: 0.02, yaw: 0.2, k: 'wedge' }, { x: 0.18, yaw: 0, k: 'lap' }, { x: -0.185, yaw: 0.08, k: 'boot' }, { x: 0.185, yaw: -0.08, k: 'boot' }], TALL = [PILE[2], PILE[3], PILE[1], PILE[0]];      // (TALL: whoever's as long as Jimmy folds up in the boot, or he's all you can see out of the back)

// what they say. see: you've pulled up in it. off: on their way. in: getting in. on top: getting in on top of somebody. drag: you've got hold of them. ride, police, ramp, air, land
const SAY = {
  joan: { see: ["Ooh, is that a new car? Isn't it lovely!", "Whose car's that, darling? It's very nice."], off: ["Hold on, I'll just get my bag!", "Coming, my darling! Shall I bring the chocolates?"], in: ["Ooh, comfy! I'll sit in the front, I get to do the music.", "Budge up! Has everybody been to the toilet?"], ride: ["Isn't this lovely, all of us out together!", "Anyone want a Roses? I've got the tin on my lap.", "Ooh, that's Jean's house! Wave, everybody!"], police: ["What nice police officers. They're waving at us!", "Go a bit faster, my darling, they're ever so keen."], ramp: ["Ooh, what's that big thing? Is it a slide?"], air: ["WHEEEEEE!", "Ooh, I can see Sandy Bay from up here!"], land: ["AGAIN! AGAIN!", "Best Christmas ever, that was!"] },
  karen: { see: ["That is NOT our car.", "Oh my God. What have you DONE?"], off: ["Let me just turn the oven off!", "Shoes! Everyone get your shoes on!"], in: ["Has anyone hoovered in here? EVER?", "There's crumbs in this car. CRUMBS."], ride: ["I'm wiping this dashboard down whether you like it or not.", "Whose elbow is that?"], police: ["Drive! I am NOT being on the news in this top!"], ramp: ["No. No no no. NO."], air: ["MY HAIR!", "I'VE LEFT THE IRON ON!"], land: ["Right. Who's got a dustpan?", "There's sand in EVERYTHING."] },
  paul: { see: ["What did that cost you? Nothing? BARGAIN.", "Nice motor! What's it do to the gallon?"], off: ["I'll bring the toolbox, just in case.", "Hang on, is there a queue? I love a deal."], in: ["I could've fixed that window for a fiver.", "Free lift? Don't mind if I do."], ride: ["Next left's cheaper on petrol.", "Is that rattle normal? I've got a bit of tape."], police: ["Tell them it was in the sale!"], ramp: ["That's never got planning permission."], air: ["NO REFUUUUNDS!", "THIS IS SAVING US A FORTUNE!"], land: ["That suspension'll buff out.", "And not a penny spent!"] },
  lisa: { see: ["Michael! MICHAEL! Come and look at this!", "I've only just sat down!"], off: ["All right, all right, I'm coming!", "If this makes me late for work…"], in: ["Unexpected item in the bagging area.", "Michael, that's my foot!"], ride: ["Clean-up on aisle EVERYWHERE.", "Is everybody's seatbelt on? What seatbelt? Exactly."], police: ["I've dealt with worse at the Christmas Eve tills."], ramp: ["Oh, you are JOKING."], air: ["AAAAAAGH, MICHAEL!", "I WANT TO SPEAK TO A MANAGER!"], land: ["I need a cup of tea.", "Is Teddy all right?!"] },
  michael: { see: ["Special delivery! What've you got there?", "Now THAT'S what I call first class."], off: ["Wait for me! Shotgun!", "I'm coming, don't leave without the good-looking one!"], in: ["Room for a little one?", "Ooh, Lisa, isn't this cosy?"], ride: ["Return to sender! Return to sender!", "Beep beep! Coming through!"], police: ["I used to outrun dogs, this is nothing!"], ramp: ["AIR MAIL! It's AIR MAIL!"], air: ["AIR MAAAAAIL!", "WAHEEEEY!"], land: ["Delivered! Sign here, please!", "Signed, sealed, DELIVERED!"] },
  tommy: { see: ["Is that… stolen? That is SO cool.", "Mate. MATE. What have you done?"], off: ["Say no more. Let's GO!", "Two seconds, I'm filming this!"], in: ["Tasha is never going to believe this.", "I called the front! …Fine."], ride: ["This is going straight in the group chat.", "Turbo! Pull the TURBO!"], police: ["They're right behind us! FLOOR IT!"], ramp: ["Oh, we are SO doing that."], air: ["OI OIIIIIIII!", "THIS IS CINEMAAAA!"], land: ["TEN OUT OF TEN!", "Someone tell me they filmed that!"] },
  charli: { see: ["You know I work in insurance, right?", "I'm going to pretend I didn't see this."], off: ["I've been on worse transfers than this.", "Is this like a group trip? I love a group trip."], in: ["I am NOT signing anything.", "I once did nine hours on a bus like this. With a goat."], ride: ["This'll be a very long claim form.", "Technically, none of us are covered."], police: ["Your premium's going up as we speak!"], ramp: ["That's DEFINITELY not covered."], air: ["NOT COVERED! NOT COVERED!", "BEST TRIP EVERRRR!"], land: ["Five stars. Would travel again.", "I need a really long holiday."] },
  sophie: { see: ["Oh my God, are we going OUT out?", "Is this our Uber?"], off: ["Let me just get my bag!", "Wait, I need to do my lippy!"], in: ["It's giving hen do.", "I've been in busier taxis. Just."], ride: ["Turn it up! This is my SONG!", "The girls are going to DIE when I tell them."], police: ["Is that one single? Asking for Nan."], ramp: ["Hold my drink. Actually, don't."], air: ["WOOOOOOOO!", "GIRLS' HOLIDAAAAY!"], land: ["Is that a BEACH BAR?", "Right, who's getting the drinks in?"] },
  jimmy: { see: ["No way. This is literally the game.", "Three stars already? Respect."], off: ["Saving first. Always save first.", "Coming! Mind the door frame. Ow."], in: ["My knees are in my ears.", "I'll fold up. I'm used to it."], ride: ["On my PC this runs at 200 frames.", "The kids at school are going to love this."], police: ["Lose them, then hide. That's how it works in the games!"], ramp: ["That's the final mission!"], air: ["ACHIEVEMENT UNLOOOOCKED!", "I CAN'T EVEN SIT UPPPP!"], land: ["GG. Good game, everyone.", "New high score!"] },
};
const TOP = ["Sorry! Sorry! Was that your ear?", "Don't mind me, I'll go on top!", "Breathe IN, everyone!", "Whose knee is this?", "Is there a seat? No? Lap it is, then."], DRAG = ["All right, all right, I'm COMING!", "I can walk, you know!", "Oi! Mind the jumper!", "Is this how you treat your family?"], DRAG_NAN = ["Ooh, a lift! Thank you, my darling.", "You are strong, aren't you?"];

// the car's gone up in smoke (nobody's hurt), and what they get up to while they're waiting for another
const GONE = { joan: ["Never mind, darling. Nobody's hurt, that's the main thing.", "The chocolates are safe! I've got them here."], karen: ["Is everybody all right? Mind that glass!", "Well, it was filthy anyway."], paul: ["I can fix that. Give me ten minutes and a roll of tape.", "That'll buff out."], lisa: ["Has everybody got their bags?", "That one's going in the reduced aisle."], michael: ["Sorry we missed you! Your car's been left with a neighbour.", "Everybody out! End of the line!"],
  tommy: ["That was SICK. Right, next car!", "Please tell me somebody filmed that."], charli: ["That's what we call a total loss.", "I'm not doing the paperwork for that."], sophie: ["Shall I just get us an Uber?", "I am NOT walking home in these."], jimmy: ["It's fine, just grab another one.", "Game over for that one. New car, same mission!"] };
const WAIT = { joan: ['wave', 'clap'], michael: ['wave', 'laugh'], jimmy: ['point', 'laugh'], sophie: ['laugh', 'wave'], charli: ['stretch', 'point'], tommy: ['laugh', 'point', 'jabs'], paul: ['point', 'stretch'], karen: ['point', 'wave'], lisa: ['point', 'laugh'] };

const MOVES = { joan: ['shimmy', 'conduct', 'clap'], michael: ['shimmy', 'wave', 'clap'], jimmy: ['floss', 'shimmy'], sophie: ['shimmy', 'shimmy', 'clap'], charli: ['shimmy', 'clap'], tommy: ['floss', 'jabs', 'shimmy'], paul: ['clap', 'shimmy'], karen: ['clap', 'shimmy', 'laugh'], lisa: ['laugh', 'shimmy', 'clap'] };
// a quiet spot for each of them: down the middle of a home near Nan's. (Inside where they're allowed to walk, B: any further off and they're fetched back, and the picture of them with them)
function spots(B) { const inn = ([x, z, ry, L]) => [-1, 1].every(s => { const px = x + Math.cos(ry) * s * (L / 2 - 1), pz = z - Math.sin(ry) * s * (L / 2 - 1); return px > B.x0 + 1 && px < B.x1 - 1 && pz > B.z0 + 1 && pz < B.z1 - 1; }), [x, z, ry, L] = PARK.homes.find(h => Math.hypot(h[0], h[1]) > 14 && inn(h)) || PARK.homes[0], out = [], n = 9; for (let i = 0; i < n; i++) { const d = (i / (n - 1) - 0.5) * (L - 4); out.push([x + Math.cos(ry) * d, z - Math.sin(ry) * d]); } return out; }

export class Riders {
  constructor(d) { this.d = d; this.g = d.g; this.L = []; this.t = 0; this.car = null; this.on = false; this.sayT = 0; this.said = {}; this.spots = null; this.go = false; this.trail = []; }
  get all() { return this.L.length; }
  get aboard() { let n = 0; for (const r of this.L) if (r.in) n++; return n; }
  get life() { return this.g.life; }

  // ---------------------------------------------------------------- the words: nobody says the same thing twice till they've said the lot
  line(id, k) { const B = SAY[id] && SAY[id][k]; if (!B) return null; const u = this.said[id + k] || (this.said[id + k] = []); if (u.length >= B.length) u.length = 0; const left = B.filter(q => !u.includes(q)), q = pick(left); u.push(q); return q; }
  speak(r, k, text = null) { const q = text || this.line(r.c.id, k); if (q) { r.c.speakT = 0; r.c.say(q, 5); this.sayT = this.t; } }
  // (n of them, one after another)
  tell(k, n = 2, gap = 1.1) { const L = this.L.filter(r => r.in || k === 'land').sort(() => Math.random() - 0.5).slice(0, n); (this.q || (this.q = [])).length = 0; L.forEach((r, i) => this.q.push({ r, k, t: this.t + i * gap })); }

  // ---------------------------------------------------------------- fetching them
  gather(car) {
    if (this.on) return; this.on = true; this.spots = spots(this.g.room.bounds); this.t = 0; this.q = []; const h = this.g.player.head;
    // (whoever's nearest you first; Nan's never the last)
    const L = this.g.cast.filter(c => c.rag && c.rag.mesh && SAY[c.id]).map(c => ({ c, d: Math.hypot(c.rag.root.x - h.x, c.rag.root.z - h.z) - (c.id === 'joan' ? 6 : 0) })).sort((a, b) => a.d - b.d);
    this.L = L.map(({ c }, i) => ({ c, i, in: null, t0: 0.6 + i * 1.5, st: 'wait', x: 0, z: 0, askT: 0, stuck: 0, px: c.rag.root.x, pz: c.rag.root.z, was: { x: c.rag.root.x, z: c.rag.root.z, yaw: c.rag.yaw } })); void car;
  }
  // somewhere to stand by the car, their side of it: as near as they can get if it's not near enough (then they wait there, and wave)
  door(car, r) {
    const N = this.g.room.nav, C = car.C, P = r.c.rag.root; let best = null, bd = 1e9;
    for (const sx of [-1, 1]) for (const lz of [-0.95, -0.1, 0.7]) { const p = car.local(sx * (C.W / 2 + 0.42), 0, lz + (r.i % 3 - 1) * 0.12, _v), k = N ? N.idx(p.x, p.z) : 0; if (N && (k < 0 || !N.free[k])) continue; const e = Math.hypot(p.x - P.x, p.z - P.z); if (e < bd) { bd = e; best = { x: p.x, z: p.z, near: true }; } }
    if (best) return best; if (!N) return { x: car.x, z: car.z, near: false };
    // (it's off their map: out to the front, spread along the pavement)
    const x = clamp(car.x, -9, 14) + (r.i - 3.5) * 0.8, k = N.nearestFree(x, clamp(car.z, 7.4, 16)); if (k >= 0) { const p = N.center(k, new THREE.Vector2()); return { x: p.x, z: p.y, near: Math.hypot(p.x - car.x, p.y - car.z) < 2.6 }; } return { x: 0, z: 7.5, near: false };
  }
  // how far somebody is from its sides
  gap(car, x, z) { const s = Math.sin(car.ry), c = Math.cos(car.ry), dx = x - car.x, dz = z - car.z; return Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - car.C.W / 2), Math.max(0, Math.abs(dx * s + dz * c) - car.C.L / 2)); }
  held(c) { const p = this.g.player, k = this.g.carrier; return (k && k.who === c) || p.hands.some(h => h.heldWho === c); }
  letGo(c) { const p = this.g.player, k = this.g.carrier; if (k && k.who === c) k.drop(); for (const h of p.hands) if (h.heldWho === c) p.releaseTommy(h); }
  walk(r, car) {
    const c = r.c, R = c.rag, x = R.root.x, z = R.root.z, still = Math.abs(car.v) < 1.5;
    if (r.st === 'wait') { if (this.t < r.t0) return; r.st = 'come'; if (this.life) { this.life.habits.stop(c); this.life.release(c); } if (r.i < 5) this.speak(r, 'see'); r.askT = 0.9; return; }
    const mine = this.held(c); if (mine) { if (!r.drag) { r.drag = true; this.speak(r, '', pick(c.id === 'joan' ? DRAG_NAN : DRAG)); } }
    // (near enough: in. Dragged, thrown or on their own two feet)
    const b = R.mode === 'ragdoll' ? R.parts.chest.body.position : R.root, near = this.gap(car, b.x, b.z); if (still && near < (mine || r.drag ? 0.95 : 0.62)) { this.letGo(c); this.board(r, car); return; }
    if (mine || c.down || R.mode !== 'anim' || c.glide) { r.stuck = 0; return; }
    if ((r.askT -= 0.25) > 0) return; r.askT = 0.75;
    const far = Math.hypot(car.x - r.x, car.z - r.z) > 2.2 || c.state !== 'walk'; if (!far) return; const to = this.door(car, r); r.x = car.x; r.z = car.z;
    if (Math.hypot(to.x - x, to.z - z) < 0.5) { if (to.near && still) { this.board(r, car); return; } c.faceYaw = Math.atan2(car.x - x, car.z - z); return; }      // (as near as they can get. And if that's right by it, that'll do)
    c.state = 'idle'; c.seated = false; c.life = { k: 'none', until: (this.life ? this.life.t : 0) + 30 }; c.nextMove = 30; c.faceYaw = null; c.goTo(to.x, to.z, c.id === 'joan' || c.id === 'michael' ? 1.15 : 1.4 + (r.i % 3) * 0.12); if (!r.offed) { r.offed = true; if (r.i % 2 === 0 || r.i > 5) this.speak(r, 'off'); }
    // (got nowhere for a while: out of the front door by themselves, if you're not looking)
    if (Math.hypot(x - r.px, z - r.pz) < 0.35) { if ((r.stuck += 1) > 9 && !this.seen(x, z)) { r.stuck = 0; const k = this.g.room.nav ? this.g.room.nav.nearestFree(rnd(-1.5, 1.5), 7.2) : -1; if (k >= 0) { const p = this.g.room.nav.center(k, new THREE.Vector2()); this.g.onFeet(c, p.x, p.y, 0); } } } else { r.stuck = 0; r.px = x; r.pz = z; }
  }
  seen(x, z) { const p = this.g.player, dx = x - p.head.x, dz = z - p.head.z, d = Math.hypot(dx, dz) || 1; if (d < 3) return true; if ((dx * p.fwd.x + dz * p.fwd.z) / d < 0.4) return false; const R = this.g.room; return !(R.indoors && R.indoors(x, z) && !R.indoors(p.head.x, p.head.z)); }

  // ---------------------------------------------------------------- in they get
  seat(r) { const taken = (s) => this.L.some(o => o.in === s), id = r.c.id, has = (q) => this.L.some(o => o.c.id === q && !o.in); if (id === 'joan' && !taken(FRONT)) return FRONT; if (!has('joan') && !taken(FRONT)) return FRONT; if (id === 'michael' && !taken(BACK[0])) return BACK[0]; for (const s of BACK) if (!taken(s) && !(s === BACK[0] && id !== 'michael' && has('michael'))) return s; for (const s of (r.c.rag.height || 0) > 1.8 ? TALL : PILE) if (!taken(s)) return s; return BACK[0]; }
  board(r, car, again = false) {
    const c = r.c, s = this.seat(r), [x, z] = this.spots[r.i], R = c.rag; this.letGo(c); this.g.onFeet(c, x, z, 0); r.in = s; r.st = 'in'; this.car = car; r.at = [x, z];
    this.fit(r, car); const sh = r.sh;
    c.busyHands = true;      // (no waving their arms about when they talk: there's no room, it'd be through the roof)
    c.active = false; c.seated = true; c.faceYaw = 0; c.nextMove = 1e9; c.life = { k: 'sit', seat: { x, z, yaw: 0, h: sh, who: c }, sat: true, go: 0, until: 1e12 }; c._seat = { x, z, info: { h: sh, table: 0, seat: null, front: 0 } }; R.placeAt(x, z, 0); r.at = [R.root.x, R.root.z];      // (put there again now they're sat: stood up, they're pushed out of whatever's in the way)
    r.tag = c.tag; if (c.tag) { c.tag.visible = false; c.tag = null; } this.away(c); R.drawnAt = new THREE.Vector3(); const base = Object.getPrototypeOf(c).headPos; c.headPos = (out) => base.call(c, out).applyMatrix4(R.group.matrix);
    r.bob = Math.random() * 9;
    car.group.updateWorldMatrix(true, false); this.put(r, car); this.thunk();      // (where the car is now, not where it was last drawn: or they'd trail along behind it)
    if (again) { if (Math.random() < 0.3) this.speak(r, 'in', s.k ? pick(TOP) : null); return; } this.speak(r, 'in', s.k && Math.random() < 0.55 ? pick(TOP) : null); if (this.onIn) this.onIn(this.aboard, this.all, c);
  }
  // HOW THEY FIT, whoever it is, in whichever car: up against the backrest and leaning back as far as it does, further down in the seat the taller they are till their head's under the roof, and their feet on its floor.
  // r.p: their hips, r.q: which way up they are, r.sh: how high the seat they're really on has to be for their legs to come out right, r.nod: how far they bend their neck to see where they're going
  fit(r, car) {
    const s = r.in, T = SITS[car.id] || SITS.captur, H = r.c.rag.height || 1.7, tall = H * 0.50 + 0.03, P = r.p || (r.p = V()), q = r.q || (r.q = new THREE.Quaternion()), eye = car.C.eye, back = (l) => 0.13 + 0.45 * H * Math.sin(l - 0.06); let lean, sh;      // (back: how far behind r.p their head comes, leaning that much)
    if (s.k === 'lap') { const [cy, bz] = T.b, up = 0.42; P.set(s.x, cy + 0.22, bz + 0.21); _a.set(-1, 0.10, 0).normalize(); _v.set(0, Math.sin(up), Math.cos(up)); _v.addScaledVector(_a, -_v.dot(_a)).normalize(); q.setFromRotationMatrix(_m.makeBasis(_q3.crossVectors(_a, _v), _a, _v)); sh = 0.30; lean = 0; }      // (on their side across the other three, knees forward, their head behind yours)
    else if (s.k === 'boot') { const [z, top] = T.boot; lean = 0.45; P.set(s.x, top - 0.01 - tall * Math.cos(lean), z + back(lean)); sh = 0.11; }
    else if (s.k === 'wedge') { const [cy, bz] = T.b; lean = 0.06; P.set(s.x, Math.min(cy + 0.16, T.f[2] - 0.05 - tall), bz + 0.62); }      // (on the middle one's knees, looking out between the front seats)
    else { const front = s === FRONT, [cy, bz, roof, lim] = front ? T.f : T.b; lean = clamp(Math.acos(clamp((roof - 0.02 - cy - 0.04) / tall, -1, 1)), 0.2, front ? 0.32 : 0.36);
      P.set(front ? -eye[0] : s.x, Math.min(cy + 0.07, roof - 0.02 - tall * Math.cos(lean)), Math.max(bz + 0.26 + (Math.sin(lean) - 0.2) * 0.4, (lim ?? bz - (front ? 0 : 0.12)) + back(lean))); }
    if (s.k !== 'lap') q.setFromEuler(_e.set(-lean, s.yaw, 0, 'YXZ')); if (sh === undefined) sh = clamp((P.y - T.floor + 0.45 * Math.sin(lean)) / Math.cos(lean) - HIP, 0.11, 0.45);
    r.sh = sh; r.nod = lean * 0.92; const c = r.c; if (c._seat && c._seat.info) c._seat.info.h = sh; if (c.life && c.life.seat && c.life.k === 'sit') c.life.seat.h = sh;
  }
  // where they look: at you when they're talking, and now and then anyway; at each other; and at where they're going. (Their own ideas about it are all to do with the room they're really sat in)
  look(r, car, dt) {
    const s = r.in, c = r.c; c.sacAt = 1e9; if ((r.lookT = (r.lookT || 0) - dt) > 0) return; r.lookT = 0.9 + Math.random() * 2.2; c.sacP = r.nod + rnd(-0.03, 0.05); c.sacY = rnd(-0.04, 0.04);
    const e = car.C.eye, at = Math.random(), P = r.p; c.lookOverride = s.k === 'lap' ? rnd(-0.3, 0.3) : c.speakT > 0 || at < 0.4 ? clamp(Math.atan2(e[0] - P.x, e[2] - P.z - 0.05) - s.yaw, -1.1, 1.1) : at < 0.65 ? (P.x > 0.05 ? -0.9 : P.x < -0.05 ? 0.9 : at < 0.52 ? 0.8 : -0.8) : rnd(-0.25, 0.25);
  }
  // from now on their picture's put where we say
  away(c) { c.rag.group.matrixAutoUpdate = false; }
  // the picture of them, where the car is. (They jiggle about a bit over the bumps, each in their own time)
  put(r, car) { const s = r.in; if (s.dance) return; const G = r.c.rag.group, fy = this.g.room.floorAt ? this.g.room.floorAt(r.at[0], r.at[1]) || 0 : 0, k = Math.min(1, Math.abs(car.v) / 13), j = k * 0.008 * Math.sin(this.t * 17 + r.bob) + this.jolt * 0.05 * Math.sin(this.t * 31 + r.bob);
    _m.compose(_a.set(r.p.x, r.p.y + j, r.p.z), r.q, _v.set(1, 1, 1)); _n.makeTranslation(-r.at[0], -(fy + r.sh + HIP), -r.at[1]); G.matrix.multiplyMatrices(car.group.matrixWorld, _m).multiply(_n); G.matrixWorldNeedsUpdate = true; r.c.rag.drawnAt.set(car.x, (car.y || 0) + 1, car.z); }
  thunk() { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = 'lowpass'; f.frequency.value = 300; g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.002, t + 0.16); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + 0.2); }
  // changed cars: they all come with you
  swap(car) { this.car = car; for (const r of this.L) if (r.in && !r.in.dance) this.fit(r, car); this.thunk(); }
  bump(k = 1) { this.jolt = Math.max(this.jolt, k); }

  update(dt, car) {
    if (!this.on) return; this.t += dt; this.jolt = Math.max(0, (this.jolt || 0) - dt * 2.2); while (this.q.length && this.q[0].t <= this.t) { const { r, k, text } = this.q.shift(); this.speak(r, k, text); }
    { const h = this.g.player.head, T = this.trail, e = T[T.length - 1]; if (!e || Math.hypot(h.x - e.x, h.z - e.z) > 0.6) { T.push({ x: h.x, z: h.z }); if (T.length > 60) T.shift(); } } if (car && this.aboard && this.car !== car) this.swap(car); const C = this.car || car; this.tick = (this.tick || 0) + dt; const slow = this.tick >= 0.25; if (slow) this.tick -= 0.25;
    if (this.dancing) this.dance(); if (this.waiting) this.follow(dt); else if (this.car) for (const r of this.L) if (r.hop && this.t >= r.hop) this.hop(r, this.car); if (C && C.group) C.group.updateWorldMatrix(true, false); for (const r of this.L) { if (r.in) { this.put(r, C); if (!r.in.dance) this.look(r, C, dt); } else if (slow && this.go && car && r.st !== 'out') this.walk(r, car); }
    // (chatter on the way)
    if (this.quiet !== true && !this.waiting && this.aboard >= 3 && this.t - this.sayT > 7) { const L = this.L.filter(r => r.in); this.speak(pick(L), this.d.lost || Math.random() < 0.6 ? 'ride' : 'police'); }
  }

  // ---------------------------------------------------------------- and out
  out(r, x, z, yaw) { const c = r.c, R = c.rag; R.group.matrixAutoUpdate = true; R.group.matrix.identity(); R.group.position.set(0, 0, 0); R.group.rotation.set(0, 0, 0); R.group.scale.set(1, 1, 1); R.group.matrixWorldNeedsUpdate = true; R.drawnAt = null; delete c.headPos; c.lookOverride = null; c.sacAt = 0; r.lookT = 0; c.busyHands = false; if (c.habit && this.life) this.life.habits.stop(c); if (r.tag) { c.tag = r.tag; r.tag = null; } c._seat = null; r.in = null; r.st = 'out'; this.g.onFeet(c, x, z, yaw); }
  // out on the sand, spread about, and dancing. place(i, n): where
  party(place) { const L = this.L.filter(r => r.in); this.moves = MOVES; L.forEach((r, i) => this.stand(r, place(i, L.length), i)); this.waiting = false; this.dancing = true; this.tell('land', 3, 1.3); }
  // on their feet somewhere they can't really walk to: stood quite safely where they started from, and it's the picture of them that's there
  stand(r, p, i = 0) { const c = r.c, tag = r.tag; r.tag = null; this.out(r, r.was.x, r.was.z, 0); r.tag = tag || c.tag; if (c.tag) { c.tag.visible = false; c.tag = null; } this.away(c); r.in = { dance: true }; r.st = 'in'; r.danceT = this.t + i * 0.35; c.active = false; c.nextMove = 1e9; c.faceYaw = 0; c.habitT = 1e9; c.life = { k: 'none', until: 1e12 };
    const G = c.rag.group, base = Object.getPrototypeOf(c).headPos; c.rag.drawnAt = new THREE.Vector3(); c.headPos = (out) => base.call(c, out).applyMatrix4(G.matrix); this.spot(r, p); }
  spot(r, p) { const G = r.c.rag.group, R = this.g.room, fy = R.floorAt ? R.floorAt(r.was.x, r.was.z) || 0 : 0; r.dance = p; _m.compose(_a.set(p.x, R.park ? R.park.ground(p.x, p.z) : 0, p.z), turn(p.yaw), _v.set(1, 1, 1)); G.matrix.copy(_m).multiply(_n.makeTranslation(-r.was.x, -fy, -r.was.z)); G.matrixWorldNeedsUpdate = true; r.c.rag.drawnAt.set(p.x, 1, p.z); }
  // THE CAR'S HAD IT. They stand where you've just been (so there's nothing in the way there), a bit back from it, looking at you
  gone(car) { const L = this.L.filter(r => r.in && !r.in.dance); this.wreck = car; if (!L.length) return; const P = this.behind(L.length, 4.2); this.moves = WAIT; L.forEach((r, i) => this.stand(r, P[i], i)); this.waiting = this.dancing = true; this.followT = 1; this.thunk(); const T = [...L].sort(() => Math.random() - 0.5).slice(0, 3); this.q = T.map((r, i) => ({ r, k: 'gone', text: pick(GONE[r.c.id] || GONE.tommy), t: this.t + 0.8 + i * 2 })); }
  // n places along the way you've come, at least `off` from you and from the wreck
  behind(n, off) { const h = this.g.player.head, W = this.wreck, T = this.trail, out = []; let last = null; for (let i = T.length - 1; i >= 0 && out.length < n; i--) { const p = T[i]; if (Math.hypot(p.x - h.x, p.z - h.z) < off || (W && Math.hypot(p.x - W.x, p.z - W.z) < 4.2) || (last && Math.hypot(p.x - last.x, p.z - last.z) < 0.85)) continue; last = p; const s = out.length % 2 ? 0.42 : -0.42, dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz) || 1; out.push({ x: p.x + dz / d * s, z: p.z - dx / d * s, yaw: Math.atan2(dx, dz) }); }
    // (you've hardly been anywhere: the rest of them in a ring round the last of those)
    const m = last || h; for (let i = 0; out.length < n; i++) { const a = i * 2.4, r = (last ? 1 : off) + i * 0.12, x = m.x + Math.sin(a) * r, z = m.z + Math.cos(a) * r; out.push({ x, z, yaw: Math.atan2(h.x - x, h.z - z) }); } return out; }
  // they keep up: whenever they've been left behind and you're not looking at them, nor at where they'll be, they've caught up. And they always face you
  follow(dt) { const h = this.g.player.head; if ((this.followT -= dt) > 0) return; this.followT = 0.5; const L = this.L.filter(r => r.dance && !r.hop); if (!L.length) return; const sees = (p) => { const dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz) || 1, f = this.g.player.fwd; return d < 60 && (dx * f.x + dz * f.z) / d > 0.35; };
    for (const r of L) if (!r.c.habit) { const p = r.dance, yaw = Math.atan2(h.x - p.x, h.z - p.z), d = Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)); if (Math.abs(d) > 0.5) this.spot(r, { x: p.x, z: p.z, yaw: p.yaw + clamp(d, -0.5, 0.5) }); }
    let near = 1e9; for (const r of L) near = Math.min(near, Math.hypot(r.dance.x - h.x, r.dance.z - h.z)); if (near < 9 || L.some(r => sees(r.dance))) return; const P = this.behind(L.length, 3); if (P.some(sees)) return; L.forEach((r, i) => this.spot(r, P[i])); }
  // ANOTHER ONE. In they all get, Nan first (she's in the front)
  next(car) { this.wreck = null; const L = this.L.filter(r => r.dance).sort((a, b) => (b.c.id === 'joan') - (a.c.id === 'joan') || (b.c.id === 'michael') - (a.c.id === 'michael') || a.i - b.i); this.car = car; this.waiting = this.dancing = false; if (this.q) this.q.length = 0; L.forEach((r, i) => { r.hop = this.t + 0.35 + i * 0.28; }); }
  hop(r, car) { r.hop = 0; r.dance = null; const c = r.c; if (c.habit && this.life) this.life.habits.stop(c); this.out(r, r.was.x, r.was.z, 0); this.board(r, car, true); }
  // one move after another, everybody with their own favourites
  dance() { const H = this.life && this.life.habits; if (!H) return; for (const r of this.L) { const c = r.c; if (!r.dance || c.habit || this.t < r.danceT || c.down) continue; r.danceT = this.t + (this.waiting ? 1.5 + Math.random() * 4 : 0.15 + Math.random() * 0.5); const L = (this.moves || MOVES)[c.id] || ['shimmy', 'clap']; H.start(c, L[r.n = ((r.n ?? r.i) + 1) % L.length]); c.habitT = 1e9; } }
  // everybody back where they were at Nan's
  home() { for (const r of this.L) { if (r.in) this.out(r, r.was.x, r.was.z, r.was.yaw); else this.g.onFeet(r.c, r.was.x, r.was.z, r.was.yaw); } this.stop(); }
  stop() { for (const r of this.L) { if (r.in) this.out(r, r.was.x, r.was.z, r.was.yaw); r.c.active = true; r.c.habitT = 3 + Math.random() * 6; r.c.nextMove = 2 + Math.random() * 3; } this.L = []; this.on = this.go = this.dancing = this.waiting = false; this.wreck = null; this.trail.length = 0; this.car = null; this.q = []; this.quiet = false; this.jolt = 0; }
}
