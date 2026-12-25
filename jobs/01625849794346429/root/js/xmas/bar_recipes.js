// MAKING DRINKS (bar.js): THE DRINKS, and how each one's really made, step by step. Each step: t (what it's called), and what you do in it, in turn (`ops`):
//   glass: v (get that glass, stand it on the mat)     ice: into, n           optic: what, into, c, q (hold it up under that spirit)      pour: what, into, c, q, a, secs
//   drop: what, into, how ('in', 'top', 'rim', or nothing: it goes under), c (what that turns it to)          muddle / stir: into, c, a      lid: on
//   shake: c, foam      strain: from, into (out of the shaker, the blender or the milk jug)      blend: c, foam      brew: v (under the spout, press the button), c, q, foam      hot: hot water       steam: heat the milk (or the wine)
//   say: anything worth knowing, said on the card        c: a colour; q: how full it makes it (1: to the brim); a: how see-through (1: not at all)
const RUM = 0xf2efe2, VODKA = 0xeef4f6, SYRUP = 0xf4f0e0, LIME = 0xc9dd86, COFFEE = 0x24110a, CREMA = 0xb9834a, MILK = 0xfffaf0;
export const RECIPES = [
  { id: 'espressomartini', booze: true, name: 'Espresso martini', col: '#4a2614', art: 'martini', kind: 'cocktail', end: 'Shaken, strained, and three beans on top for luck.', steps: [
    { t: 'The glass', ops: [{ k: 'glass', v: 'martini' }] },
    { t: 'Ice in the shaker', ops: [{ k: 'ice', into: 'tin', n: 5 }] },
    { t: 'A measure of vodka', ops: [{ k: 'optic', what: 'vodka', into: 'tin', c: VODKA, q: 0.13, a: 0.45 }] },
    { t: 'Coffee liqueur', ops: [{ k: 'pour', what: 'coffeeliq', into: 'tin', c: COFFEE, q: 0.13, a: 1 }] },
    { t: 'Make a small, strong coffee', say: 'The coffee machine\'s at the far right-hand end.', ops: [{ k: 'brew', v: 'espresso', c: COFFEE, q: 0.6, foam: CREMA }] },
    { t: 'The coffee goes in the shaker', ops: [{ k: 'strain', from: 'espresso', into: 'tin' }] },
    { t: 'Shake it hard', say: 'The harder you shake, the better the froth.', ops: [{ k: 'lid', on: 'tin' }, { k: 'shake', c: 0x3a1c0e, foam: 0xdcb988 }] },
    { t: 'Pour, and three beans on top', ops: [{ k: 'strain', from: 'tin', into: 'glass' }, { k: 'drop', what: 'beans', into: 'glass', how: 'top' }] }] },
  { id: 'mojito', booze: true, name: 'Mojito', col: '#2f8a4a', art: 'highball', kind: 'cocktail', end: 'It tastes of holidays.', steps: [
    { t: 'The glass', ops: [{ k: 'glass', v: 'highball' }] },
    { t: 'Mint and lime', ops: [{ k: 'drop', what: 'mint', into: 'glass', how: 'low' }, { k: 'drop', what: 'limewedge', into: 'glass', how: 'low' }] },
    { t: 'Sugar syrup', ops: [{ k: 'pour', what: 'syrup', into: 'glass', c: SYRUP, q: 0.07, a: 0.5, secs: 1 }] },
    { t: 'Squash it all together', say: 'Gently: you\'re waking the mint up, not murdering it.', ops: [{ k: 'muddle', into: 'glass', c: LIME, a: 0.6 }] },
    { t: 'Plenty of ice', ops: [{ k: 'ice', into: 'glass', n: 7 }] },
    { t: 'A measure of white rum', ops: [{ k: 'optic', what: 'white rum', into: 'glass', c: RUM, q: 0.2, a: 0.4 }] },
    { t: 'Top it up with soda', ops: [{ k: 'pour', what: 'soda', into: 'glass', c: 0xeef5ee, q: 0.5, a: 0.35, fizz: true }] },
    { t: 'Stir, and dress it up', ops: [{ k: 'stir', into: 'glass', c: 0xcfe59a, a: 0.55 }, { k: 'drop', what: 'straw', into: 'glass', how: 'in' }] }] },
  { id: 'snowball', booze: true, name: 'Snowball', col: '#c98a10', art: 'highball', kind: 'cocktail', end: 'It wouldn\'t be Christmas without one.', steps: [
    { t: 'The glass', ops: [{ k: 'glass', v: 'highball' }] },
    { t: 'Ice', ops: [{ k: 'ice', into: 'glass', n: 5 }] },
    { t: 'Advocaat', say: 'The thick yellow one. Eggs and brandy: it\'s practically breakfast.', ops: [{ k: 'pour', what: 'advocaat', into: 'glass', c: 0xf6cb4a, q: 0.3, a: 1, secs: 2 }] },
    { t: 'A squeeze of lime juice', ops: [{ k: 'pour', what: 'limejuice', into: 'glass', c: LIME, q: 0.05, a: 0.7, secs: 0.8 }] },
    { t: 'Lemonade to the top', ops: [{ k: 'pour', what: 'lemonade', into: 'glass', c: 0xf3f0c4, q: 0.45, a: 0.6, fizz: true }] },
    { t: 'Stir it till it\'s cloudy', ops: [{ k: 'stir', into: 'glass', c: 0xfbdc6e, a: 1, foam: 0xfff2c0 }] },
    { t: 'A cherry on it', ops: [{ k: 'drop', what: 'cherry', into: 'glass', how: 'rim' }] }] },
  { id: 'pinacolada', booze: true, name: 'Piña colada', col: '#e0a020', art: 'hurricane', kind: 'cocktail', end: 'Just add sunshine. There isn\'t any. It\'s Canvey in December.', steps: [
    { t: 'The glass', ops: [{ k: 'glass', v: 'hurricane' }] },
    { t: 'Ice in the blender', ops: [{ k: 'ice', into: 'jug', n: 6 }] },
    { t: 'A measure of white rum', ops: [{ k: 'optic', what: 'white rum', into: 'jug', c: RUM, q: 0.1, a: 0.5 }] },
    { t: 'Coconut cream', ops: [{ k: 'pour', what: 'coconut', into: 'jug', c: 0xffffff, q: 0.12, a: 1 }] },
    { t: 'Pineapple juice', ops: [{ k: 'pour', what: 'pineapple', into: 'jug', c: 0xffdf6a, q: 0.28, a: 0.9 }] },
    { t: 'Whizz it up', ops: [{ k: 'lid', on: 'jug' }, { k: 'blend', c: 0xfff0b4, foam: 0xfffbe2 }] },
    { t: 'Pour it out', ops: [{ k: 'strain', from: 'jug', into: 'glass' }] },
    { t: 'Pineapple and an umbrella', ops: [{ k: 'drop', what: 'pinewedge', into: 'glass', how: 'rim' }, { k: 'drop', what: 'umbrella', into: 'glass', how: 'in' }] }] },
  { id: 'daiquiri', booze: true, name: 'Strawberry daiquiri', col: '#c81e3a', art: 'hurricane', kind: 'cocktail', end: 'One of your five a day. Probably.', steps: [
    { t: 'The glass', ops: [{ k: 'glass', v: 'hurricane' }] },
    { t: 'Ice in the blender', ops: [{ k: 'ice', into: 'jug', n: 6 }] },
    { t: 'Strawberries', ops: [{ k: 'drop', what: 'berries', into: 'jug', how: 'low' }] },
    { t: 'A measure of white rum', ops: [{ k: 'optic', what: 'white rum', into: 'jug', c: RUM, q: 0.14, a: 0.5 }] },
    { t: 'Lime juice, then sugar syrup', ops: [{ k: 'pour', what: 'limejuice', into: 'jug', c: LIME, q: 0.1, a: 0.7, secs: 1.1 }, { k: 'pour', what: 'syrup', into: 'jug', c: SYRUP, q: 0.1, a: 0.6, secs: 1.1 }] },
    { t: 'Whizz it up', ops: [{ k: 'lid', on: 'jug' }, { k: 'blend', c: 0xe2324c, foam: 0xff8a98 }] },
    { t: 'Pour it out', ops: [{ k: 'strain', from: 'jug', into: 'glass' }] },
    { t: 'A strawberry on the edge', ops: [{ k: 'drop', what: 'strawberry', into: 'glass', how: 'rim' }] }] },
  { id: 'sunrise', booze: true, name: 'Tequila sunrise', col: '#e0601a', art: 'highball', kind: 'cocktail', end: 'Look at that. Nobody stir it!', steps: [
    { t: 'The glass', ops: [{ k: 'glass', v: 'highball' }] },
    { t: 'Ice', ops: [{ k: 'ice', into: 'glass', n: 6 }] },
    { t: 'A measure of tequila', ops: [{ k: 'optic', what: 'tequila', into: 'glass', c: 0xf4ecc4, q: 0.16, a: 0.5 }] },
    { t: 'Orange juice', ops: [{ k: 'pour', what: 'orange', into: 'glass', c: 0xffa21e, q: 0.56, a: 0.95, turns: 0xffa21e }] },
    { t: 'Grenadine, slowly', say: 'It sinks to the bottom: that\'s the sunrise.', ops: [{ k: 'pour', what: 'grenadine', into: 'glass', c: 0xd0102a, q: 0.19, a: 0.98, secs: 2.4, sinks: true }] },
    { t: 'Orange and a cherry', ops: [{ k: 'drop', what: 'orangeslice', into: 'glass', how: 'rim' }, { k: 'drop', what: 'cherry', into: 'glass', how: 'top' }] }] },
  { id: 'gandt', booze: true, name: 'Gin and tonic', col: '#2a7a9a', art: 'balloon', kind: 'cocktail', end: 'Ice, a slice, and nothing to do. Lovely.', steps: [
    { t: 'The glass', ops: [{ k: 'glass', v: 'balloon' }] },
    { t: 'Lots of ice', ops: [{ k: 'ice', into: 'glass', n: 7 }] },
    { t: 'A measure of gin', ops: [{ k: 'optic', what: 'gin', into: 'glass', c: 0xeaf4fa, q: 0.16, a: 0.35 }] },
    { t: 'Tonic water', ops: [{ k: 'pour', what: 'tonic', into: 'glass', c: 0xeff7f6, q: 0.5, a: 0.3, fizz: true }] },
    { t: 'A slice of lemon', ops: [{ k: 'drop', what: 'lemonslice', into: 'glass', how: 'top' }] },
    { t: 'One gentle stir', ops: [{ k: 'stir', into: 'glass', c: 0xf0f7f2, a: 0.32 }] }] },
  { id: 'shirley', name: 'Shirley Temple', small: 'no alcohol', col: '#d8406a', art: 'highball', kind: 'soft', end: 'All the fun and no headache.', steps: [
    { t: 'The glass', ops: [{ k: 'glass', v: 'highball' }] },
    { t: 'Ice', ops: [{ k: 'ice', into: 'glass', n: 6 }] },
    { t: 'Grenadine', say: 'That\'s only pomegranate syrup.', ops: [{ k: 'pour', what: 'grenadine', into: 'glass', c: 0xc8102c, q: 0.12, a: 0.9, secs: 1.2 }] },
    { t: 'Ginger ale to the top', ops: [{ k: 'pour', what: 'ginger', into: 'glass', c: 0xe9b060, q: 0.62, a: 0.55, fizz: true }] },
    { t: 'Stir it pink', ops: [{ k: 'stir', into: 'glass', c: 0xe8506a, a: 0.7 }] },
    { t: 'A slice of lime and a cherry', ops: [{ k: 'drop', what: 'limeslice', into: 'glass', how: 'rim' }, { k: 'drop', what: 'cherry', into: 'glass', how: 'top' }] }] },
  { id: 'latte', name: 'Latte', col: '#8a5a34', art: 'latte', kind: 'hot', end: 'Better than the high street, and nobody\'s spelt your name wrong.', steps: [
    { t: 'The glass, and the coffee', ops: [{ k: 'brew', v: 'latte', c: 0x3a1c0e, q: 0.26, foam: CREMA, main: true }] },
    { t: 'Milk in the steel jug', ops: [{ k: 'pour', what: 'milk', into: 'pot', c: MILK, q: 0.55, a: 1 }] },
    { t: 'Steam the milk', say: 'Hold it up to the steam pipe till it\'s hot and frothy.', ops: [{ k: 'steam', foam: 0xffffff }] },
    { t: 'Pour the milk in', ops: [{ k: 'strain', from: 'pot', into: 'glass', to: 0.86, c: 0xc79468, foam: 0xfff6e6 }] },
    { t: 'Sugar, if you like it', ops: [{ k: 'drop', what: 'sugarspoon', into: 'glass' }] },
    { t: 'And a stir', ops: [{ k: 'stir', into: 'glass', c: 0xc08c60, a: 1, foam: 0xfff3dd, what: 'spoon' }] }] },
  { id: 'hotchocolate', name: 'Hot chocolate', col: '#6a3018', art: 'mug', kind: 'hot', end: 'That\'s Nan\'s favourite sorted.', steps: [
    { t: 'A mug', ops: [{ k: 'glass', v: 'mug', hot: true }] },
    { t: 'A big spoon of chocolate', ops: [{ k: 'drop', what: 'cocoaspoon', into: 'glass', c: 0x4a2210, q: 0.06 }] },
    { t: 'Milk in the steel jug', ops: [{ k: 'pour', what: 'milk', into: 'pot', c: MILK, q: 0.6, a: 1 }] },
    { t: 'Steam the milk', ops: [{ k: 'steam', foam: 0xffffff }] },
    { t: 'Pour it on the chocolate', ops: [{ k: 'strain', from: 'pot', into: 'glass', to: 0.8, c: 0x9a6240 }] },
    { t: 'Stir till there are no lumps', ops: [{ k: 'stir', into: 'glass', c: 0x6a3a20, a: 1, what: 'spoon', foam: 0x9a6a4a }] },
    { t: 'Cream and marshmallows', ops: [{ k: 'drop', what: 'cream', into: 'glass', how: 'whip' }, { k: 'drop', what: 'mallows', into: 'glass', how: 'top' }] }] },
  { id: 'tea', name: 'Cup of tea', col: '#a8622a', art: 'cup', kind: 'hot', end: 'Put the kettle on, and the world\'s all right again.', steps: [
    { t: 'A cup and saucer', ops: [{ k: 'glass', v: 'cup', hot: true }] },
    { t: 'A teabag', ops: [{ k: 'drop', what: 'teabag', into: 'glass', how: 'in' }] },
    { t: 'Hot water', say: 'The blue button on the coffee machine.', ops: [{ k: 'hot', c: 0xb0622a, q: 0.72, a: 0.8 }] },
    { t: 'Squash the bag, and out it comes', ops: [{ k: 'stir', into: 'glass', c: 0x8a3f14, a: 0.9, what: 'spoon', out: 'teabag' }] },
    { t: 'A drop of milk', ops: [{ k: 'pour', what: 'milk', into: 'glass', c: MILK, q: 0.1, a: 1, secs: 0.9, turns: 0xc98a52 }] },
    { t: 'Sugar, and stir', say: 'Two for Nan.', ops: [{ k: 'drop', what: 'sugarspoon', into: 'glass' }, { k: 'stir', into: 'glass', c: 0xc98a52, a: 1, what: 'spoon' }] }] },
  { id: 'mulledwine', booze: true, name: 'Mulled wine', col: '#7a1026', art: 'mulled', kind: 'hot', end: 'Christmas in a mug.', steps: [
    { t: 'A glass mug', ops: [{ k: 'glass', v: 'mulled', hot: true }] },
    { t: 'Red wine in the steel jug', ops: [{ k: 'pour', what: 'redwine', into: 'pot', c: 0x5e0a1c, q: 0.6, a: 0.97, secs: 2 }] },
    { t: 'Warm it through', say: 'The steam pipe does it. Hot, but never boiling.', ops: [{ k: 'steam' }] },
    { t: 'Orange in the glass', ops: [{ k: 'drop', what: 'orangehot', into: 'glass', how: 'low' }] },
    { t: 'Pour it over', ops: [{ k: 'strain', from: 'pot', into: 'glass', to: 0.84 }] },
    { t: 'A stick of cinnamon', ops: [{ k: 'drop', what: 'cinnamon', into: 'glass', how: 'in' }] }] },
];
