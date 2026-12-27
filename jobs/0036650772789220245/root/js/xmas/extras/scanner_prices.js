// WHAT EVERYBODY COSTS (Lisa's scanner: scanner.js). Beep somebody and a yellow sticker says so; beep them again and they've been reduced, as they
// would be by the end of the day; and then again; and after that they're not for sale at all, thank you. Nan only ever goes UP.
// Each sticker: [the strip along the top, the price, the small print, what they say about it]
export const PRICES = {
  joan: [['SPECIAL', '£100', 'WORTH EVERY PENNY', 'A hundred pounds? Oh, you do spoil me, darling.'], ['GONE UP!', '£5,000', 'IN DEMAND', 'I\'ve gone UP! Lisa, did you see? I\'ve gone up!'], ['GONE UP AGAIN!', '£1 MILLION', 'CHOCOLATE NOT INCLUDED', 'A million! Well, I\'m not getting out of bed for less now.']],
  paul: [['NEW IN', '£9.99', 'OR MAKE AN OFFER', 'Nine ninety-nine? Offer them eight. Go on. See what they say.'], ['REDUCED', '£4.99', 'SAME PAUL, HALF PRICE', 'Half price! I\'d buy me at that.'], ['REDUCED AGAIN', '10p', 'EVERYTHING MUST GO', 'TEN PENCE! Get two. Put one in the loft.']],
  karen: [['NEW IN', '£14.50', 'SPOTLESS', 'I hope that comes off without leaving a mark.'], ['REDUCED', '£7.25', 'AS GOOD AS NEW', 'It\'s on crooked, love. Give it here. ...There. Better.'], ['REDUCED AGAIN', '£2', 'LEMON FRESH', 'Lemon fresh? Well, that IS a nice thing to say about somebody.']],
  charli: [['NEW IN', '£24.99', 'FULLY INSURED', 'Fully insured. Obviously. I did the paperwork myself.'], ['REDUCED', '£12', 'HAND LUGGAGE ONLY', 'Twelve pounds? I\'ve had flights cheaper than that. I\'ve had flights WORSE than that.'], ['REDUCED AGAIN', '£3', 'LAST MINUTE DEAL', 'A last-minute deal! That\'s how I book everything.']],
  tommy: [['OFFER', '2 FOR 1', 'ON ALL TOMMYS', 'Two of me? Tasha says one\'s plenty.'], ['REDUCED', '£3.50', 'MEAL DEAL', 'I\'m a meal deal? Which one of you\'s the crisps?'], ['REDUCED AGAIN', '75p', 'BEST BEFORE LUNCH', 'Best before lunch. That is actually very accurate.']],
  lisa: [['STAFF PICK', '£20', 'KNOWS WHERE EVERYTHING IS', 'Oi! That\'s MY scanner! I do the beeping round here.'], ['REDUCED', '£18', 'STAFF DISCOUNT', 'Ten per cent off. I know my rights.'], ['REDUCED AGAIN', '£1', 'WHILE STOCKS LAST', 'All them shifts, and nobody\'s ever yellow-stickered ME before.']],
  michael: [['1ST CLASS', '£20', 'SIGNED FOR', 'First class! I\'ve always said so. Haven\'t I always said so?'], ['REDUCED', '£5', 'FREE DELIVERY', 'Free delivery! I did that for years. Rain, snow, dogs, the lot.'], ['REDUCED AGAIN', '50p', 'DO NOT BEND', 'Do not bend! No chance of that after all them roast potatoes.']],
  sophie: [['NEW IN', '£18.50', 'LONDON PRICES', 'That\'s London prices, that is. And it doesn\'t even come with chips.'], ['REDUCED', '£9', 'HAPPY HOUR', 'Happy hour! Somebody ring the girls.'], ['REDUCED AGAIN', '£4', 'STORE SOMEWHERE SUNNY', 'Store somewhere sunny. Finally! That\'s all I\'ve ever asked for.']],
  jimmy: [['EXTRA LARGE', '£16', '30% MORE JIMMY', 'Extra large. Finally, something in my size.'], ['REDUCED', '£8', 'WILL NOT FIT IN BAG', 'You\'re going to need a bigger trolley.'], ['REDUCED AGAIN', '£1.20', 'CONTROLLER SOLD SEPARATELY', 'Do NOT let the kids at school get one of these. They\'d price up the head teacher.']],
};
// the last word, for anybody
export const KEEP = ['FAMILY', 'NOT FOR SALE', 'KEEP FOR EVER'];
export const KEPT = { joan: ['Not for sale? Oh, come here, you.'], _: ['Not for sale. Aww. You big softie.', 'Keep for ever? Oh, go on then.', 'Right. I\'m leaving that one on.', 'That\'s the nicest thing anyone\'s ever stuck on me.'] };
// beeped again and again after that
export const MORE = { joan: ['Oh, another one! I\'ll be a millionaire twice.', 'Do I get points for all this?'], _: ['I\'ve got more stickers than the last sandwich in the shop.', 'Unexpected item in the lounge!', 'Do you want a bag for me?', 'I\'m covered in these. I look like a banana.', 'Put me through as two onions. Nobody\'ll know.', 'Can somebody call for a manager?'] };
export const TEDDY = ['GOOD BOY', 'PRICELESS', 'DO NOT WASH AT 90°'], WALL = [['REDUCED', '50p', 'BUYER COLLECTS'], ['REDUCED', '£1', 'SOLD AS SEEN']];

// ---------------------------------------------------------------- the sheet they're all printed on: one picture, 6 by 6
export const COLS = 6, ROWS = 6, CW = 170, CH = 106; export const cellOf = {};
const list = []; for (const id in PRICES) PRICES[id].forEach((s, i) => { cellOf[id + i] = list.length; list.push(s); }); cellOf.keep = list.length; list.push(KEEP); cellOf.teddy = list.length; list.push(TEDDY); cellOf.wall0 = list.length; list.push(WALL[0]); cellOf.wall1 = list.length; list.push(WALL[1]); cellOf.tape = list.length; cellOf.white = COLS * ROWS - 1;
// where a cell is on it: [u0, v0, u1, v1] (a hair inside its edges)
export const uvOf = (n, out = []) => { const c = n % COLS, r = Math.floor(n / COLS), e = 1.2; out[0] = (c * CW + e) / (COLS * CW); out[1] = 1 - ((r + 1) * CH - e) / (ROWS * CH); out[2] = ((c + 1) * CW - e) / (COLS * CW); out[3] = 1 - (r * CH + e) / (ROWS * CH); return out; };
const F = '"Arial Black", "Helvetica Neue", Arial, sans-serif', fit = (g, t, x, y, w, size, col, weight = 900, face = F) => { let s = size; do g.font = `${weight} ${s}px ${face}`; while (g.measureText(t).width > w && (s -= 1) > 6); g.fillStyle = col; g.fillText(t, x, y); return s; };
// (one or two at a time, so it's never a wait: await rest() between them)
export async function drawSheet(rest) {
  const c = document.createElement('canvas'); c.width = COLS * CW; c.height = ROWS * CH; const g = c.getContext('2d'); g.fillStyle = '#ffe11a'; g.fillRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let n = 0; n < list.length; n++) { if (n % 2 === 0) await rest(); const x = (n % COLS) * CW, y = Math.floor(n / COLS) * CH, [top, price, small] = list[n], red = /REDUCED|OFFER/.test(top), up = /UP|SPECIAL|1ST|STAFF|FAMILY|GOOD/.test(top);
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); const f = g.createLinearGradient(0, 0, 0, CH); f.addColorStop(0, '#fff04a'); f.addColorStop(1, '#ffd800'); g.fillStyle = f; g.fillRect(0, 0, CW, CH);
    g.fillStyle = red ? '#d3121b' : up ? '#0d6b34' : '#1b1b1b'; g.fillRect(6, 6, CW - 12, 24); fit(g, top, CW / 2, 19, CW - 22, 18, '#ffffff');
    const word = price.length > 7; fit(g, price, CW / 2, 51, CW - 14, word ? 30 : /p$/.test(price) ? 34 : 38, '#141414');
    fit(g, small, CW / 2, 79, CW - 16, 12, '#2a2410', 800, 'Arial, sans-serif');
    // a barcode along the bottom
    g.fillStyle = '#141414'; let s = n * 7919 + 13; for (let bx = 22; bx < CW - 22;) { s = (s * 48271) % 2147483647; const w = 1 + s % 3; g.fillRect(bx, 88, w, 12); bx += w + 1 + (s >> 4) % 3; } g.strokeStyle = 'rgba(120,90,0,0.45)'; g.lineWidth = 2; g.strokeRect(1, 1, CW - 2, CH - 2); g.restore(); }
  { const n = cellOf.tape, x = (n % COLS) * CW, y = Math.floor(n / COLS) * CH; g.fillStyle = '#f4f1e6'; g.fillRect(x, y, CW, CH); g.fillStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 9; i++) g.fillRect(x, y + i * 12, CW, 5); g.save(); g.translate(x + CW / 2, y + CH / 2); g.rotate(-0.03); fit(g, 'LISA\'S!', 0, -20, CW - 20, 42, '#17317a', 700, '"Comic Sans MS", "Chalkboard SE", "Marker Felt", cursive'); fit(g, 'hands off  x', 0, 22, CW - 24, 28, '#17317a', 700, '"Comic Sans MS", "Chalkboard SE", "Marker Felt", cursive'); g.restore(); }
  { const n = cellOf.white; g.fillStyle = '#ffffff'; g.fillRect((n % COLS) * CW, Math.floor(n / COLS) * CH, CW, CH); }
  return c;
}
