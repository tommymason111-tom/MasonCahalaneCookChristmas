// PAUL'S PRICE CHECK: stand near Paul with something in your hand and, now and then, he prices it. He points, tuts (or he's impressed), a price tag pops up,
// and sometimes he offers to fix your old one instead. Pull up near him in a car and he's straight on to that. There's a line for most of what's about, and
// one made from the thing's own name for whatever's left. Never two in a row the same, and never often.
import { HABITS } from './habits.js';
import { aimMix } from './feednan.js';
import * as THREE from 'three';

const _v = new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a), any = (L) => L[Math.floor(Math.random() * L.length)], sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// he points at it, has a think, then: a slow shake of the head and a hand on his hip, or (mood 1) a nod and both hands out: fair play
HABITS.priceup = { dur: 4.2, sit: true, pose(c, r, u, e, t, h) {
  const a = e * (1 - sm((u - 0.42) / 0.14)), b = e * sm((u - 0.46) / 0.14), jab = Math.sin(t * 9) * 0.05 * (u < 0.3 ? 1 : 0);
  aimMix(r, 'uArmR', -0.22, -0.55, 0.62, a); aimMix(r, 'lArmR', 0.1, -0.02 + jab, 1, a);
  if (h.mood) { aimMix(r, 'uArmR', -0.34, -0.85, 0.3, b); aimMix(r, 'lArmR', -0.35, 0.1, 0.9, b); aimMix(r, 'uArmL', 0.34, -0.85, 0.3, b); aimMix(r, 'lArmL', 0.35, 0.1, 0.9, b); c.headExtra = { yaw: 0, pitch: 0.06 * a + Math.sin(t * 7) * 0.09 * b, roll: 0.05 * b }; }
  else { aimMix(r, 'uArmR', -0.62, -0.62, -0.12, b); aimMix(r, 'lArmR', 0.55, -0.35, 0.25, b); c.headExtra = { yaw: Math.sin(t * 4.6) * 0.2 * b, pitch: 0.1 * a - 0.03 * b, roll: 0.05 * b }; } } };

// what it is (its name, looked at in this order) -> [the tag, what he says, 1 if he's impressed]
const P = [
  // (photographs, and the ones we miss: never a price, never a joke. A kind word)
  [/\bmax\b/, [['♥', 'Ah, little Max. He barked at everything, bless him. We all loved that dog.', 1], ['♥', 'Good old Max. Put him back where we can see him.', 1]]],
  [/archie/, [['♥', 'Archie. He always found the sunny spot, didn\'t he? Lovely dog.', 1], ['♥', 'Dear old Archie. Put him back careful.', 1]]],
  [/on his desk/, [['♥', 'Fifty years that was on his desk. Put it back careful.', 1], ['♥', 'Look at Joan there. No wonder he kept it on his desk.', 1]]],
  [/^(photo: )?grandad\b(?!'s)/, [['♥', 'Ah, Robert. Lovely man. Put him back careful.', 1], ['♥', 'He\'d have loved today. All of us here.', 1]]],
  [/photo|picture|painting|postcard/, [['PRICELESS', 'Can\'t put a price on that one. Put it back careful.', 1], ['PRICELESS', 'Now that is worth more than anything else in the house.', 1]]],
  [/grandad|robert/, [['PRICELESS', 'That\'s Robert\'s, that. Proper quality. They don\'t make them like that now.', 1], ['NOT FOR SALE', 'That was Robert\'s. Look after it. He looked after everything.', 1]]],
  [/empty wrapper/, [['0p', 'An empty wrapper? Keep that. That\'s next year\'s tinsel.', 1], ['0p', 'Who\'s charging for wrappers now?']]],
  [/^the lid/, [['£1.50', 'You can\'t buy just the lid, you know. I\'ve tried.'], ['£1.50', 'Keep that. That\'s a perfectly good plate.', 1]]],
  [/nan's tin/, [['PRICELESS', 'That\'s Nan\'s tin. You can\'t put a price on that. Four pound fifty.', 1], ['£4.50', 'Nan\'s own tin? You\'re braver than me.', 1]]],
  [/tub of|heroes tub|chocolates \(purple|sweets \(red/, [['£4.50', 'Four pound fifty! It was two for seven at the garage.'], ['£4.50', 'They used to be twice that size, them tubs. Same price. I\'ve written to them.'], ['£4', 'Four pound with a loyalty card. Did you use the loyalty card?'], ['£6?!', 'Six quid? I\'d have got two and a bag of crisps.']]],
  [/mini heroes|quality street|celebrations|chocolate|\bchoc\b/, [['8p', 'That\'s 8p, that one. The big one\'s 11p. I\'ve weighed them.'], ['8p', 'A quarter of a tin of them is just wrapper, you know.'], ['70p', 'They were 10p when I was a lad. And bigger. And you got change.']]],
  [/turkey leg|turkey/, [['£38!', 'Thirty-eight pounds, that turkey! That leg\'s a tenner on its own.'], ['£12', 'Buy it frozen on the 27th. Half price. Eat it at Easter.', 1], ['£38', 'Don\'t waste the bone. That\'s soup till Thursday, that.', 1]]],
  [/pig in blanket/, [['30p', '30p a pig! And the blanket\'s mostly holes.'], ['30p', 'I\'d roll them myself. Two packs of bacon and a free afternoon.', 1], ['£3', 'Three pound for twelve? I ate nine. That\'s good value.', 1]]],
  [/sprout/, [['4p', '4p each, and nobody even wants them. That\'s the economy for you.'], ['19p', '19p a bag! Now that\'s a vegetable I respect.', 1]]],
  [/roast potato|roastie/, [['15p', '15p, that potato. The goose fat\'s where they get you.'], ['8p', 'Potatoes! Best value on the whole plate.', 1]]],
  [/carrot|broccoli|cauliflower|celery|cucumber|pepper|tomato|parsnip/, [['15p', 'They were 15p the lot on Christmas Eve. I bought nine bags.', 1], ['70p', '70p? I could grow that. I won\'t. But I could.']]],
  [/apple|pear|banana|orange$|satsuma|fruit bowl/, [['25p', '25p for one? They used to put them in stockings for free.'], ['12p', 'Loose, or in a bag? Always buy loose. Take the stalk off first, it weighs less.', 1]]],
  [/mince pie/, [['£1.25', 'Six for one twenty-five. Now THAT is Christmas.', 1], ['£3?!', 'Finest range? Three pound? It\'s the same pie in a nicer coat.']]],
  [/christmas pudding|slice of cake|cupcake|muffin|doughnut|cookie|churros|waffle|pancake|cinnamon|croissant|pain au|iced finger/, [['£3.50', 'Three fifty in a coffee shop, that. I\'d want the chair as well.'], ['99p', 'Yellow sticker! Tell me that was yellow sticker.', 1], ['£2', 'Best before\'s only a suggestion, you know.', 1]]],
  [/cracker/, [['£12?!', 'Twelve pounds a box! For a hat, a joke and a tiny screwdriver. I do need the screwdriver.'], ['£2', 'I made my own one year. Toilet roll and a cap gun. Karen won\'t talk about it.', 1]]],
  [/milk/, [['£1.45', 'Milk\'s one forty-five. The cow hasn\'t seen a penny of that.'], ['£1.45', 'Smell it, don\'t bin it. Date\'s only a guess.', 1]]],
  [/washing-up|shampoo|conditioner|bath\b|body wash|bleach|spray|sponge|cloth|olay|radox|shoulders|soap|hand cream|perfume/, [['85p', 'Add water when it gets low. You get another month out of that.', 1], ['£6?!', 'Six pounds to smell like a peach? I use whatever was free from the hotel.'], ['£2', 'Two pound. Turn it upside down for a week. There\'s always more in there.', 1]]],
  [/coke|lemonade|cola|soft.drink|j2o|monstor|monster|orange juice|protein/, [['£1.85', 'One eighty-five! It\'s water with bubbles in.'], ['17p', 'Shop\'s own. 17p. Nobody can tell. I swap the labels.', 1]]],
  [/beer mat/, [['FREE', 'Free from any pub. I\'ve levelled every table in our house with them.', 1]]],
  [/table tennis|\bbat\b/, [['£11', 'Eleven quid? We used a tray and a sprout.'], ['£3', 'Three pound! Hours of fun, that. Mind the telly.', 1]]],
  [/pin cushion/, [['£6', 'Six quid. But think what you\'ll save on trousers.', 1]]],
  [/baileys/, [['£9', 'Nine pound on offer. I got four. That\'s not drinking, that\'s investing.', 1], ['£17?!', 'Full price? In DECEMBER? Who raised you?']]],
  [/prosecco|champagne|sherry|glass of wine|bottle of wine|\ba bottle\b|back bar/, [['£6', 'Six pound a bottle and you can\'t tell the difference. I\'ve done a blind test. I fell over.', 1], ['£8', 'Eight quid a glass at the clubhouse. A GLASS. You don\'t even keep the glass.']]],
  [/lager|cider|guinness|beer|\bpint/, [['£7.20', 'Seven pound twenty, that is, in London! I had to sit down.'], ['£1.10', '£1.10 a can in a slab of twenty. That\'s how you do Christmas.', 1], ['£5', 'I remember when a fiver got you a round and a taxi.']]],
  [/coffee|latte|cappuccino/, [['£4.10', 'Four pound ten for a coffee! I can do you one for 6p. It\'s brown. It\'s hot.'], ['£4.10', 'I\'d want a refund and a biscuit.']]],
  [/pizza|kebab|burger|chicken|hot dog|burrito|taco|nuggets|chips|onion rings|pasty|sausage roll|bacon bap|baguette|crisps|pretzel/, [['£9', 'Nine quid delivered! Nine! I\'d have walked. Actually I\'d have sent Tommy.'], ['£1.20', 'One pound twenty? Fair play. Get me one.', 1], ['£6', 'You could make that at home for half. It\'d be horrible. But it\'d be half.']]],
  [/ice cream/, [['£3.80', 'Three pound eighty? It MELTS. You\'re renting it.']]],
  [/poop/, [['FREE', 'Now that IS free. And I still don\'t want it.']]],
  [/lidl bag|carrier|bag for life/, [['10p', '10p for a BAG! We\'ve got four hundred under the sink.'], ['10p', 'Look after that bag. That bag\'s older than Charli.', 1]]],
  [/remote/, [['£15', 'Fifteen quid for a new remote? It just wants the batteries rolling. Give it here.'], ['£3', 'Three pound, universal. Does the telly, the lights and next door\'s garage.', 1]]],
  [/\bphone|mobile|tablet|laptop|\bipad/, [['£900?!', 'NINE HUNDRED pounds? Mine was free with the broadband. It\'s got a torch.'], ['£900', 'Have you tried turning it off and leaving it off? Saves a fortune.'], ['£40 a month', 'What are you paying a month? Come and see me. I know a man at BT. It\'s me.', 1]]],
  [/switch|controller|console|games? |handheld|headset|playstation|xbox/, [['£280', 'Two hundred and eighty pounds to play on a SCREEN? We had a stick.'], ['£5', 'Car boot. Fiver. Bit of jam on it, works perfect.', 1]]],
  [/lamp|candle|lantern|fairy light/, [['£22', 'Twenty-two pounds to sit in the dark slightly less?'], ['£4', 'Mind the bulb. Is that an LED? Good. 3p an hour otherwise.', 1]]],
  [/clock|watch\b/, [['£35', 'Thirty-five pound for a clock? The oven\'s got one built in.'], ['£35', 'That\'s stopped, that. I can fix that. I\'ll need a spoon.', 1]]],
  [/cushion|pillow|throw|blanket/, [['£18?!', 'Eighteen pounds for a CUSHION? You can sit on a coat.'], ['£6', 'Is that feather? Six pound in the sale. I respect that.', 1]]],
  [/vase|flowers|plant|bay tree|rose/, [['£14', 'Fourteen quid, and in a week they\'re compost.'], ['£3', 'Plastic ones last for ever. We\'ve had ours since 1998.', 1]]],
  [/book|magazine|radio times|leaflet|newspaper/, [['£5.50', 'Five fifty, the Christmas Radio Times! I just look at the telly and see what\'s on.'], ['£1', 'Library. Free. They even let you give it back.', 1]]],
  [/drill|spirit level|clamp|screws|toolbox|hammer|screwdriver|spanner|saw\b|tape measure|nails|wrench|pliers|tool/, [['£45', 'Forty-five pounds new. Or borrow mine. It\'s only got the one screw missing.', 1], ['£8', 'Eight quid off Marketplace, and I got a free wardrobe.', 1], ['£45', 'You don\'t need a new one of them. You need gaffer tape.']]],
  [/ladder|spade|shovel|fork|rake|broom|mop|lawnmower|barrow|hose|bin\b|bucket/, [['£25', 'Twenty-five quid? There\'s one in a skip on the way home. I\'ve been watching it.', 1], ['£25', 'Don\'t bin that! That\'s got years in it. I\'ll do the handle.', 1]]],
  [/bike|scooter/, [['£120', 'Hundred and twenty? I\'d want an engine.'], ['£20', 'Twenty quid and a puncture. I can fix a puncture.', 1]]],
  [/kettle|toaster|iron\b|hoover|microwave|air ?fryer|hairdryer/, [['£30', 'Thirty pounds! I found one for a fiver. Bit of rust. Adds character.'], ['£30', 'Don\'t buy a new one when that goes. I\'ll fix it. Stand well back.', 1]]],
  [/chair|stool|ottoman|table\b|deckchair|sofa/, [['£60', 'Sixty quid EACH? You can only sit on one at a time!'], ['£60', 'That\'s got a wobble. Folded beer mat. Sorted. That\'ll be sixty quid.', 1]]],
  [/glass\b|plate|bowl|jug|saucer|teapot|chopping board/, [['£9?!', 'Nine pound? They GIVE you them with petrol. Well. They used to.'], ['£1', 'Pound shop. Six in a box. We\'ve got four left.', 1]]],
  [/mug|cup\b/, [['£12?!', '£12 for a MUG? I\'d have got two for a fiver.'], ['£2', 'Two pound? Go on then. That\'s a good mug.', 1], ['£12', 'If the handle comes off, don\'t bin it. I\'ve got glue.', 1]]],
  [/shoe|slipper|boot|trainer/, [['£70', 'Seventy pounds! I\'ve had these since the Millennium. Both of them.'], ['£9', 'Nine pound? And there\'s two of them? Bargain.', 1]]],
  [/coat|jumper|shirt|dress\b|scarf|hat\b|cardigan|jacket|towel|sock|glove|dressing gown|\bmac\b|jeans|trousers|suit\b/, [['£40?!', 'Forty quid? For something you spill gravy on?'], ['£40', 'Leave the label in. Take it back Boxing Day.', 1], ['£5', 'Fiver! Now that\'s fashion.', 1]]],
  [/bauble|tinsel|snowman|santa|ornament|wreath|angel|reindeer|gonk|star\b|nutcracker|decoration/, [['£8?!', 'Eight pound for ONE? It\'s out eleven days a year!'], ['£2', 'Buy your decorations on the 27th. Seventy-five per cent off. I\'m done till 2031.', 1], ['£8', 'If that breaks, bit of superglue. Nobody looks at the back.', 1]]],
  [/present|gift|parcel|box\b/, [['£4.99', 'That\'s a fiver\'s worth of WRAPPING PAPER, that. Fold it. Don\'t rip it!'], ['£??', 'Give it a shake. ...Fifteen quid. Tops.', 1]]],
  [/stick/, [['£14', 'Fourteen pounds for a STICK? There\'s a whole tree out there!']]],
  [/bat\b|dart|ball|cue|racket/, [['£11', 'Eleven quid? We used a tray and a sprout.'], ['£3', 'Three pound! Hours of fun, that. Mind the telly.', 1]]],
  [/scissors|cotton|pin cushion|needle|sewing/, [['£6', 'Six quid. But think what you\'ll save on trousers.', 1]]],
  [/condiment|ketchup|sauce|gravy|salt\b/, [['FREE', 'Sachets. Free at the café. I\'ve got a drawer full at home.', 1]]],
  [/snow|leaf|stone|pebble|shell/, [['FREE', 'And it was FREE? Get another one.', 1]]],
];
const CARS = {
  captur: [['4p A MILE', 'What\'s that doing to the gallon? Nan only drives it to the clubhouse!'], ['£9,000', 'One careful lady owner, that car. And now you.', 1]],
  ecosport: [['£60 TO FILL', 'That\'s OUR car! Did you put petrol in it? You did not.'], ['£11', 'I\'ve kept that running with a coat hanger and some gaffer tape. Eleven quid, all in.', 1]],
  juke: [['£13,000?!', 'What did Jimmy pay for that? I\'d have got two. And he\'d have fitted in one of them.'], ['£13,000', 'Nice motor. What\'s he paying for insurance? Don\'t tell me. Tell me.', 1]],
  bmw: [['A BARGAIN', 'That\'s MY car! Best deal I ever did, that. Mind the leather.', 1], ['52.3 MPG', 'Go easy on the pedal. I\'m trying to beat my best miles to the gallon.']],
  any: [['£££', 'Very nice! What\'s that to insure?'], ['£££', 'I\'d have had a van off Marketplace for half that. Smells of fish. Drives lovely.', 1]],
};
// (whatever's not on the list)
const REST = [['£12?', 'How much was {a}? Twelve quid? I\'d have got two for a fiver.'], ['£20?!', 'Twenty pounds for {a}? They saw you coming.'], ['£3', 'Three pound for {a}? Fair play. Where was that? Are there any left?', 1], ['£15', 'Don\'t buy a new one of them. I\'ll fix the old one. Gaffer tape. Done.', 1], ['£8', 'You can get {a} on Marketplace for nothing, if you\'ve got a van and no shame.', 1], ['£10', 'Is {a} the real thing, or the one from the middle aisle? Middle aisle. Good choice.', 1]];
const FIX = ['And if it breaks, don\'t you dare buy a new one. I\'ll fix it.', 'Did you keep the receipt? ALWAYS keep the receipt.', 'I\'ll do you one for half that. Cash.', 'You want to hang on to that. That\'ll be worth something. Not much.'];
const HECKLE = { karen: ['Paul! It\'s CHRISTMAS.', 'He does this in restaurants.', 'Ignore him. He priced our wedding.'], lisa: ['It\'s cheaper in Asda, Paul.', 'I get ten per cent off that.'], charli: ['Dad! Stop pricing things!', 'Dad. So embarrassing.'], tommy: ['Here he goes. Every year.', 'Dad, nobody asked!'], michael: ['What about me, Paul? What am I worth?'], joan: ['Oh, Paul. You do make me laugh.'], sophie: ['Don\'t tell him what I pay for lunch in London.'], jimmy: ['Paul, price me up. I\'m by the metre.'] };

export class PriceCheck {
  constructor(tubs) { this.T = tubs; this.g = tubs.g; this.p = tubs.p; this.cool = rnd(8, 16); this.tick = 0; this.key = ''; this.heldT = 0; this.done = []; this.lines = []; this.next = null; this.car = null; this.carT = 0; }
  // what you've got hold of: { key, name, food }
  holding() {
    const p = this.p, L = this.g.loose, f = p.flatMode ? p.flatHolder && p.flatHolder.held : (p.hands.find(h => h.tracked && h.held) || {}).held; if (f) { if (f.stick || f.nhSecret) return null; const n = (f.def.label || f.type).toLowerCase(); return { key: f.type, name: n, pos: f.pos, food: !f.def.prop }; }
    const e = p.flatMode ? L && L.held : (p.hands.find(h => h.tracked && h.extra && h.extra.mesh) || {}).extra; if (e && e.mesh) return { key: e.name || 'thing', name: String(e.name || 'that thing').toLowerCase(), pos: e.mesh.getWorldPosition(this.at || (this.at = new THREE.Vector3())), food: false }; return null;
  }
  // a line for it: not one of the last few
  line(key, name) {
    const ok = (L) => { const F = L.filter(q => !this.lines.includes(q[1])); return F.length ? any(F) : L.length > 1 ? any(L.filter(q => q[1] !== this.lines[this.lines.length - 1])) : null; }, hit = P.find(q => q[0].test(name)), q = ok(hit ? hit[1] : REST); if (!q) return null;
    this.lines.push(q[1]); if (this.lines.length > 14) this.lines.shift(); const bare = name.replace(/\s*\(.*\)/, '').trim(), a = /^(the|a|an|some|nan's|grandad's|jimmy's|karen's|michael's|lisa's|one of) /.test(bare) ? bare.replace(/^(the|a|an) /, 'that ') : 'that ' + bare; return [q[0], q[1].replace('{a}', a), q[2]];
  }
  update(dt) {
    const g = this.g, p = this.p, D = p.drive; this.cool -= dt;
    // (you've pulled up: which car, and a little while to be seen getting out of it)
    if (D && D.now) { this.car = D.now.id || (D.now.C && D.now.C.id) || 'any'; this.carT = 14; this.slow = Math.abs(D.now.v || 0) < 0.4; } else if (this.carT > 0) { this.carT -= dt; this.slow = true; }
    if (this.next && (this.next.t -= dt) <= 0) { const n = this.next; this.next = null; if (n.c.rag.mesh && !n.c.down) n.c.say(n.text, n.pri || 4); }
    if ((this.tick -= dt) > 0) return; this.tick = 0.4; if (g.modeId === 'fling' || (g.dream && g.dream.on) || g.G.over) return;
    const h = D ? null : this.holding(); if (!h || h.key !== this.key) { this.key = h ? h.key : ''; this.heldT = 0; } else this.heldT += 0.4;
    if (this.cool > 0) return; const c = g.who('paul'), R = this.T.radar; if (!c || !R.can(c) || R.c === c || c.state !== 'idle' || c.talkIn || c.speakT > 0 || (c.habit && c.habit.d && c.habit.d.pair)) return; const d = R.dist(c);
    if (this.carT > 0 && this.slow && d < 9) { const L = CARS[this.car] || CARS.any, F = L.filter(q => !this.lines.includes(q[1])), q = F.length ? any(F) : any(L); this.lines.push(q[1]); this.carT = 0; this.tell(c, q, null, false); return; }
    if (!h || this.heldT < 1.2 || d > 2.7 || this.done.includes(h.key)) return; const m = R.mode; if (g.modeId === 'hangry' && m && h.key === m.want) return;      // (that's for Nan: no holding you up)
    if (Math.random() > 0.3 || !R.sees(c)) return; this.done.push(h.key); if (this.done.length > 5) this.done.shift(); const q = this.line(h.key, h.name); if (q) this.tell(c, q, h, !h.food);
  }
  tell(c, q, h, fix) {
    const g = this.g, H = g.life.habits, r = c.rag.root, pl = this.p.head; this.cool = g.modeId === 'hangry' ? rnd(110, 170) : rnd(55, 100); this.count = (this.count || 0) + 1;
    if (!c.say(q[1], 4)) { this.cool = 6; return; }      // (somebody else has the floor: another time)
    if (!c.seated) c.faceYaw = Math.atan2(pl.x - r.x, pl.z - r.z); this.T.radar.look(c); c.lookUntil = g.life.t + 4; if (c.nextMove < 6) c.nextMove = 6; const fond = /♥|PRICELESS|NOT FOR/.test(q[0]); if (!fond) H.start(c, 'priceup', { mood: q[2] ? 1 : 0 });      // (a photograph, something of Robert's: no pointing, no joking, nobody chipping in)
    const at = h ? _v.copy(h.pos).add({ x: 0, y: 0.2, z: 0 }) : c.headPos(_v).add({ x: 0, y: 0.35, z: 0 }); g.words.show(q[0], at.clone(), q[0] === '♥' ? '#ff9db5' : q[2] ? '#7bed9f' : '#ffd400', 0.12, 2.2, 'price'); if (fond) return; g.sfx('ding', at, 0.35);
    const near = g.cast.filter(o => o !== c && HECKLE[o.id] && o.rag.mesh && !o.down && !(o.speakT > 0) && Math.hypot(o.rag.root.x - r.x, o.rag.root.z - r.z) < 4 && o !== this.T.radar.c); const wait = 2.6 + q[1].length * 0.045;
    if (near.length && Math.random() < 0.4) { const o = any(near); this.next = { c: o, t: wait, text: any(HECKLE[o.id]), pri: 3 }; } else if (fix && Math.random() < 0.3) this.next = { c, t: wait, text: any(FIX) };
  }
}
