// WHAT'S IN JIMMY'S COMICS (comics.js), and the poster. All made up here: the heroes are the ones off his telly programmes (telly_heroes.js), which draw the pictures too, so there's nothing to fetch.
//   COMICS: [{ id, name, no, story, ... }]   page(g, comic, n): a page, drawn a bit at a time (it yields): 0 the cover, 1 and 2 inside, 3 the back        poster(g)
// Everything's measured on a page PW by PH. Inside there are three pictures to a page: [seconds into the programme, 'what it says in the yellow box', [[what they say, x, y, how wide, where the tail goes x, y], ...], how far down the picture it starts]
import SHOWS, { ART } from './telly_heroes.js';
import { W, TAU, FONT, box, dot, poly, line, fade, at, star, rays, word } from './telly_pens.js';
export const PW = 384, PH = 576, PAGES = 4;
const INK = '#2b1d2e', HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", Fredoka, cursive', still = { mood: 'happy' };

// words that go on to the next line when there's no more room
const wrap = (g, s, w) => { const L = []; let l = ''; for (const q of s.split(' ')) { const n = l ? l + ' ' + q : q; if (l && g.measureText(n).width > w) { L.push(l); l = q; } else l = n; } L.push(l); return L; };
const lines = (g, L, x, y, h, c) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((s, i) => g.fillText(s, x, y + (i - (L.length - 1) / 2) * h + 0.5)); };
// a speech bubble, its middle at x, y, and its tail going to tx, ty
function bubble(g, s, x, y, w, tx, ty, px = 13) {
  g.font = `600 ${px}px ${FONT}`; const L = wrap(g, s, w), a = Math.max(...L.map(q => g.measureText(q).width)) / 2 + 12, b = L.length * px * 0.59 + 7, d = Math.atan2(ty - y, tx - x) + Math.PI / 2, c = Math.cos(d) * 7, e = Math.sin(d) * 7;
  const shape = () => { g.beginPath(); g.roundRect(x - a, y - b, a * 2, b * 2, Math.min(a, b) * 0.86); }, tail = () => { g.beginPath(); g.moveTo(x + c, y + e); g.quadraticCurveTo((x + tx) / 2 + c, (y + ty) / 2 + e, tx, ty); g.quadraticCurveTo((x + tx) / 2 - c * 0.4, (y + ty) / 2 - e * 0.4, x - c, y - e); g.closePath(); };
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; shape(); g.stroke(); tail(); g.stroke(); g.fillStyle = '#fff'; shape(); g.fill(); tail(); g.fill(); lines(g, L, x, y, px * 1.18, INK); }
// the yellow box at the top of a picture
const told = (g, s, x, y, w, px = 12) => { g.font = `600 ${px}px ${FONT}`; const L = wrap(g, s, w), a = Math.max(...L.map(q => g.measureText(q).width)) + 14, b = L.length * px * 1.18 + 8; box(g, x, y, a, b, INK); box(g, x + 1.6, y + 1.6, a - 3.2, b - 3.2, '#ffe88a'); lines(g, L, x + a / 2, y + b / 2, px * 1.18, INK); };
// the little dots it's printed in
const dots = (g, x, y, w, h, c, r = 1.5, s = 7) => { g.fillStyle = c; g.beginPath(); for (let j = 0, v = y; v < y + h; v += s, j++) for (let u = x + (j % 2) * s / 2; u < x + w; u += s) { g.moveTo(u + r, v); g.arc(u, v, r, 0, TAU); } g.fill(); };
// a moment of the programme, in a box
function* shot(g, id, t, x, y, w, h, top = 0) {
  const s = SHOWS.find(q => q.id === id); let n = 0, u = t; while (n < s.cuts.length - 1 && u >= s.cuts[n][0]) u -= s.cuts[n++][0]; const k = w / W, d = s.cuts[n][0];
  const go = (f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(k, k); g.translate(0, -top); f(); g.restore(); };
  const B = s.backs[s.cuts[n][1]](g); for (let more = true; more;) { go(() => { more = !B.next().done; }); yield; } if (s.cuts[n][1] === 1 && id === 'leftovers') go(() => box(g, 0, 0, W, 27, '#3b6c74'));      // (no paper chains in the comic: it's any old Sunday)
  go(() => s.draw(g, t, {}, { n, u, k: u / d, d, r: 0 })); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x, y, w, h); yield; }

export const COMICS = [
  { id: 'leftovers', name: 'Captain Leftovers', no: 'No. 12', price: '35p', head: ['CAPTAIN', 'LEFTOVERS'], c: '#fff6d8', edge: '#5a2408', story: 'THE TRIFLE THAT TIME FORGOT', shout: 'IS IT STILL ALL RIGHT? SMELL PAGE 3!', back: ['#f6b84a', '#c8481c', 'rgba(255,240,190,0.3)'],
    art: (g) => { ART.boat(g, 190, 430, 2.05, 0.3, -0.07); ART.cap(g, 176, 384, 2.35, 0.4, { legs: false, ...still, L: [-22, -8], R: [28, -66] }); ART.sprout(g, 268, 372, 21, 0, { mood: 'glad' }); ART.trifle(g, 246, 246, 1.7); },
    in: [[[5.5, 'SUNDAY. TEATIME.', [['This trifle was made on THURSDAY!', 196, 58, 130, 264, 84]]], [11, '', [["Kevin! Somebody's scraping a plate!", 210, 38, 130, 148, 68], ['Not the roasties!', 232, 128, 100, 206, 150]]], [19.4, "OFF THEY WENT. HE'D HAVE BEEN QUICKER ON THE BUS.", []]],
      [[23.8, '', [['It never tears where you want it to...', 74, 32, 110, 104, 62], ['MMF!', 330, 44, 60, 300, 72]]], [27.5, 'TEN MINUTES LATER. (STIR IT NOW AND THEN.)', [['It smells... lovely.', 334, 40, 80, 300, 70]]], [32, 'THE END', [["There's ALWAYS more. That's the whole idea!", 196, 36, 150, 140, 84], ['Is there any more?', 320, 78, 90, 304, 108]]]]] },
  { id: 'binman', name: 'The Night Bin Man', no: 'No. 7', price: '40p', head: ['THE NIGHT', 'BIN MAN'], c: '#d6ff4a', edge: '#14301c', story: 'THE CURSE OF THE WRONG LID', shout: 'FREE INSIDE: A BIN BAG! (USED)', back: ['#1a2150', '#4a3a7a', 'rgba(200,220,255,0.12)'],
    art: (g) => { dot(g, 292, 226, 44, '#fff4c8'); ART.lorry(g, 262, 474, 1.5, 0, { flip: true }); ART.night(g, 150, 476, 2.6, 0.4, { ...still, turn: 0.4, L: [-22, -40], R: [30, -84] }); ART.fox(g, 58, 480, 2.1, 0.2); },
    in: [[[6, "THREE IN THE MORNING. SOMETHING'S BUZZING.", [['One sofa. No questions. Bzzz!', 82, 84, 110, 172, 74]]], [12.6, '', [['WHICH BIN IS IT TONIGHT?', 82, 24, 130, 86, 78]]], [16, "THE CHASE. (THE LIMIT WAS TWENTY. HE DID NINETEEN.)", [["He's going BACKWARDS!", 226, 70, 90, 308, 64]]]],
      [[24, '', [['So. Which bin does a SOFA go in?', 166, 30, 130, 108, 76], ['...None of them?', 326, 34, 80, 264, 64]]], [29, "BY MORNING, YOU'D NEVER HAVE KNOWN.", [['He even put the lids DOWN!', 196, 72, 110, 112, 86]]], [33, 'THE END. PUT YOUR CARDBOARD OUT.', [], 34]]] },
  { id: 'halfnine', name: 'Half Past Nine', no: 'No. 30', price: '35p', head: ['HALF PAST', 'NINE'], c: '#ffffff', edge: '#0e3a44', story: 'THE QUEUE AT THE POST OFFICE', shout: 'NOT VALID BEFORE 9.30', back: ['#19a0a0', '#0e4a5a', 'rgba(255,255,255,0.13)'],
    art: (g) => { ART.dor(g, 178, 484, 2.75, 0.3, { turn: 0.3, mood: 'cross', L: [-20, -34], R: [30, -72] }); ART.trolley(g, 306, 484, 2.2, 0); },
    in: [[[6, '9.12. SECOND CLASS POST.', [["I've only got the ONE parcel!", 76, 70, 110, 178, 86]]], [10, "HER BUS PASS WON'T WORK TILL HALF PAST.", [['Five seconds. Just time for a mint.', 232, 52, 130, 134, 84]]], [18, '', [["Excuse me! Excuse me! Thank you, dear!", 92, 36, 140, 188, 66]]]],
      [[22, '', [["There's a QUEUE, young man.", 176, 34, 110, 110, 72]]], [25, '', [['It went right through my SPRINGS!', 56, 32, 84, 58, 74]]], [29, 'THE 9.47, ON TIME FOR ONCE. SHE PUSHED IT.', [['Any more fares?', 310, 70, 100, 222, 128]]]]] },
  { id: 'tuesday', name: 'The Tuesday Team', no: 'No. 1', price: '20p', head: ['THE TUESDAY', 'TEAM'], c: '#fff6d8', edge: '#a8281c', story: 'JELLY! (AGAIN)', shout: "COLLECTOR'S ITEM! THEY PRINTED NINE", back: ['#ffc83a', '#e8682a', 'rgba(255,255,255,0.26)'],
    art: (g) => { ART.jelly(g, 192, 440, 1.9, 0.1); [[64, 474, 1.72, 0], [150, 488, 1.8, 1], [236, 488, 1.8, 2], [322, 474, 1.72, 3]].forEach(([x, y, s, n]) => ART.team(g, n, x, y, s, n * 0.3, { mood: n === 1 ? 'shock' : 'happy', L: [-16, -36], R: n === 3 ? [16, -36] : [22, -76] })); },
    in: [[[14, '', [["It's had its tea. Now it wants PUDDING!", 226, 56, 140, 216, 100], ['But it IS pudding!', 334, 78, 80, 322, 104]]], [18, 'MEANWHILE...', [["I don't fit in the bowl.", 270, 54, 100, 180, 90]]], [22.4, '', [["Stand back! I'm flying!", 290, 26, 120, 240, 74], ['Are you?', 338, 60, 80, 292, 88]]]],
      [[25, '', [["I've found a plug! Is it anybody's?", 92, 40, 130, 164, 92]]], [29, 'FORTY MINUTES LATER.', [['Did... we... win?', 214, 62, 80, 350, 92]]], [30.9, 'THE END. PROBABLY.', [['Same time next week?', 72, 58, 90, 56, 84], ["I've got the dentist.", 234, 60, 90, 240, 88]]]]] }];

// ---------------- the cover
function* cover(g, C) {
  g.fillStyle = fade(g, 0, PH, C.back[0], C.back[1]); g.fillRect(0, 0, PW, PH); rays(g, PW / 2, 350, 20, C.back[2], 0.1, 640); dots(g, 0, 330, PW, 250, 'rgba(0,0,0,0.09)', 1.9, 9); yield;
  C.art(g); yield;
  box(g, 0, 0, PW, 24, INK); g.font = `600 13px ${FONT}`; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(C.no, 12, 13); g.textAlign = 'right'; g.fillText('OUT EVERY SATURDAY, IF THE VAN STARTS', PW - 12, 13);
  word(g, C.head[0], PW / 2, 62, 54, C.c, { w: PW - 26, wt: 700, edge: C.edge, turn: -0.02 }); word(g, C.head[1], PW / 2, 118, 66, C.c, { w: PW - 26, wt: 700, edge: C.edge, turn: -0.02 });
  star(g, 334, 186, 41, INK, 13, 0.76); star(g, 334, 186, 36, '#ffe45a', 13, 0.76); word(g, C.price, 334, 187, 25, '#c8202c', { wt: 700, w: 56, edge: '#fff' });
  told(g, C.story, 14, 156, 200, 16); yield;
  box(g, 0, 506, PW, 38, INK); box(g, 0, 509, PW, 32, '#d3262c'); word(g, C.shout, PW / 2, 525.5, 19, '#fff', { w: PW - 24, edge: INK });
  box(g, 0, 544, PW, 32, '#f6efe0'); g.fillStyle = '#5a4a48'; g.font = `500 12px ${FONT}`; g.textAlign = 'left'; g.fillText('This comic belongs to', 14, 561); at(g, 196, 560, -0.05, 1, g => { g.font = `700 21px ${HAND}`; g.fillStyle = '#2244b8'; g.textAlign = 'center'; g.fillText('JIMMY', 0, 0); line(g, '#2244b8', 1.6, -36, 12, 38, 10); }); g.font = `500 12px ${FONT}`; g.fillStyle = '#5a4a48'; g.textAlign = 'right'; g.fillText('(hands off, Tommy)', PW - 12, 561); g.textAlign = 'left'; yield; }
// ---------------- inside
function* inside(g, C, n) {
  box(g, 0, 0, PW, PH, '#f6efe0'); yield; const P = C.in[n - 1];
  for (let i = 0; i < P.length; i++) { const [t, a, S, top] = P[i], y = 13 + i * 181, x = 12, w = PW - 24, h = 171, k = w / W; yield* shot(g, C.id, t, x, y, w, h, top); if (a) told(g, a, x + 5, y + 5, 230); for (const [s, bx, by, bw, tx, ty] of S) bubble(g, s, x + bx * k, y + by * k, bw, x + tx * k, y + ty * k); yield; }
  g.font = `500 11px ${FONT}`; g.fillStyle = '#6a5a58'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(C.name, 13, 564); g.textAlign = 'right'; g.fillText(n === 1 ? 'Hurry up and turn over!  2' : '3', PW - 13, 564); g.textAlign = 'left'; yield; }
// ---------------- the back: things to send off for
const ADS = [
  ['#ffe07a', 'GROW YOUR OWN CAPE!', 'Just add water. Allow six years.', (g) => { poly(g, INK, -20, -26, 20, -26, 34, 30, -34, 30); poly(g, '#8a3ab8', -17, -23, 17, -23, 30, 27, -30, 27); for (const d of [-10, 0, 10]) line(g, '#6a2494', 2, d * 0.7, -18, d * 1.5, 24); box(g, -22, -30, 44, 7, INK, 3); }],
  ['#bfe8f6', 'SEE-THROUGH SPECS!', 'See straight through any window.', (g) => { for (const d of [-1, 1]) { dot(g, d * 17, 0, 16, INK); dot(g, d * 17, 0, 12.5, '#fff'); dot(g, d * 17 - 4, -4, 3.4, '#8ad0f0'); line(g, INK, 4, d * 32, -4, d * 38, -12); } line(g, INK, 4, -3, -2, 3, -2); }],
  ['#c8f0b0', 'MUSCLES IN A TIN!', "It's beans.", (g) => { box(g, -20, -26, 40, 54, INK, 5); box(g, -17.5, -23.5, 35, 49, '#19a0a0', 3); box(g, -17.5, -12, 35, 26, '#fff'); word(g, 'BEANS', 0, 1.5, 12, '#c8481c', { w: 32 }); }],
  ['#ffc8c0', 'SIDEKICK WANTED', 'Own flask. No time-wasters. Tuesdays.', (g) => { box(g, -13, -28, 26, 56, INK, 6); box(g, -10.5, -14, 21, 39.5, '#d3262c', 4); box(g, -10.5, -25.5, 21, 9, '#e8ecf0', 3); box(g, -7, -8, 4, 26, 'rgba(255,255,255,0.4)', 2); }]];
function* rear(g) {
  g.fillStyle = '#f6efe0'; g.fillRect(0, 0, PW, PH); word(g, 'SEND OFF TODAY!', PW / 2, 34, 38, '#d3262c', { w: PW - 30, wt: 700, edge: '#fff' }); yield;
  ADS.forEach(([c, a, b, f], i) => { const y = 64 + i * 104; box(g, 14, y, PW - 28, 94, INK, 6); box(g, 16.5, y + 2.5, PW - 33, 89, c, 4); dots(g, 20, y + 8, 88, 80, 'rgba(255,255,255,0.5)', 1.8, 8); at(g, 66, y + 47, -0.06, 1.12, f); g.font = `600 21px ${FONT}`; const w = g.measureText(a).width; if (w > 234) g.font = `600 ${21 * 234 / w}px ${FONT}`; g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(a, 122, y + 34); g.font = `500 13px ${FONT}`; g.fillText(b, 122, y + 61); }); yield;
  g.font = `500 11.5px ${FONT}`; g.fillStyle = '#5a4a48'; g.textAlign = 'center'; g.fillText('Send one potato to: Captain Leftovers, The Fridge, Behind the Milk.', PW / 2, 493); g.setLineDash([6, 5]); g.strokeStyle = INK; g.lineWidth = 1.6; g.strokeRect(16, 508, PW - 32, 54); g.setLineDash([]); g.textAlign = 'left'; g.font = `500 13px ${FONT}`; g.fillText('Name:', 28, 525); g.fillText('Hero name:', 28, 547); g.font = `700 15px ${HAND}`; g.fillStyle = '#2244b8'; g.fillText('Jimmy', 104, 524); g.fillText('still deciding', 104, 546); yield; }
export const page = (g, C, n) => (n === 0 ? cover(g, C) : n === 3 ? rear(g) : inside(g, C, n));

// ---------------- the poster: the lot of them (PW by PH as well)
export function* poster(g) {
  g.fillStyle = fade(g, 0, PH, '#2a2a72', '#7a3a8a', '#f08a4a'); g.fillRect(0, 0, PW, PH); rays(g, PW / 2, 330, 22, 'rgba(255,240,200,0.16)', 0.1, 640); dots(g, 0, 300, PW, 280, 'rgba(0,0,0,0.1)', 1.9, 9); yield;
  word(g, 'HEROES!', PW / 2, 60, 84, '#ffe45a', { w: PW - 30, wt: 700, edge: '#3a0e2a', turn: -0.02 }); word(g, 'ALL OF THEM. IT WAS CHEAPER.', PW / 2, 112, 19, '#fff', { w: PW - 40, edge: '#3a0e2a' }); yield;
  dot(g, 318, 182, 34, '#fff4c8'); ART.lorry(g, 296, 300, 1.3, 0, { flip: true }); ART.boat(g, 104, 212, 1.6, 0.3, -0.1); ART.sprout(g, 98, 162, 20, 0, { mood: 'glad' }); yield;
  [[44, 2.1, 0, [-16, -36], [16, -80]], [130, 2.15, 1, [-26, -66], [26, -66]], [256, 2.15, 2, [-16, -36], [20, -76]], [338, 2.1, 3, [-20, -72], [16, -36]]].forEach(([x, s, n, L, R]) => ART.team(g, n, x, 424, s, n * 0.3, { mood: n === 0 ? 'ok' : 'happy', L, R })); yield;
  dot(g, 192, 512, 190, 'rgba(20,8,30,0.35)', 18); ART.night(g, 306, 512, 2.45, 0.4, { ...still, turn: -0.3, L: [-24, -38], R: [24, -38] }); ART.dor(g, 78, 512, 2.35, 0.3, { turn: 0.3, mood: 'cross', L: [-19, -36], R: [19, -36] }); yield;
  ART.cap(g, 192, 518, 2.85, 0.4, { ...still, L: [-21, -36], R: [27, -88] }); ART.fox(g, 354, 522, 1.5, 0.2, { flip: true }); yield;
  box(g, 0, 526, PW, 50, INK); word(g, "TOGETHER, THEY'RE ABOUT AVERAGE", PW / 2, 545, 20, '#ffe45a', { w: PW - 24 }); g.font = `500 11px ${FONT}`; g.fillStyle = '#d8c8d8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Free with four tokens, or one good swap', PW / 2, 565); g.textAlign = 'left'; yield; }
