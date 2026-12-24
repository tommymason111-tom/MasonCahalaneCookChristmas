// MAKING DRINKS (bar.js): WHERE EVERYTHING IS behind the clubhouse bar, all in one place, worked out from the bar's own shape (levels/clubspec.js BAR). In the building's own
// frame: x towards the pool, z left as you face the doors, y up. Stood behind the bar facing the wall, u goes up from your left to your right.
import { BAR } from '../levels/clubspec.js';
const F = 0.02, C = BAR.back, P = (u, w, y) => [+(11.65 - w).toFixed(3), y, +(-0.76 - u).toFixed(3)];      // (u, w: the same as the photos' measurements in clubspec.js)
export const FRIDGE = { u: -1.35, w: 7.68, floor: F, W: 0.6, y0: 0.11, y1: 1.75, x: 11.65 - 7.68, z: -0.76 + 1.35, shelf: [0.122, 0.45, 0.75, 1.04, 1.33].map(y => y + F) };
const rack = (i, u) => P(FRIDGE.u + u, 7.728, FRIDGE.shelf[i] + 0.004), tray = (i, back = 0) => P(3.06 + i * 0.098 + back * 0.049, 7.72 + back * 0.095, C + 0.012);
const OPT = BAR.stations.optics, optic = (n) => { const i = OPT.each.indexOf(n); return [3.378, 1.563, OPT.z0 + (OPT.z1 - OPT.z0) * i / 7]; };
export const SPOT = {
  // the black mat: what you're making
  mat: P(1.7, 7.66, C + 0.007), tin: P(1.5, 7.69, C + 0.007), tinlid: P(1.42, 7.8, C + 0.012), muddler: P(1.8, 7.8, C + 0.007), barspoon: P(1.6, 7.81, C + 0.007),
  scoop: P(0.55, 7.76, C + 0.115), base: P(1.1, 7.8, C), jug: P(1.1, 7.8, C + 0.126), jugset: P(1.1, 7.8, C + 0.126), blendlid: P(0.88, 7.72, C),
  // the fruit board, and what's behind it
  mint: P(2.28, 7.7, C + 0.09), limewedge: P(2.17, 7.66, C + 0.034), limeslice: P(2.13, 7.7, C + 0.026), lemonslice: P(2.05, 7.67, C + 0.026), orangeslice: P(1.99, 7.66, C + 0.026), pinewedge: P(2.42, 7.7, C + 0.03), berries: P(2.2, 8.0, C + 0.05), bowl: P(2.2, 8.0, C), strawberry: P(2.2, 7.97, C + 0.075), cherry: P(2.35, 7.96, C + 0.052), cherries: P(2.35, 7.98, C), beanjar: P(2.02, 8.0, C), beans: P(2.02, 7.93, C + 0.002), straw: P(1.88, 7.98, C + 0.06), umbrella: P(1.86, 7.95, C + 0.12), straws: P(1.88, 7.98, C),
  // the clean glasses
  glass: P(2.76, 7.68, C + 0.006), hotglass: P(5.69, 7.68, C),
  // the tray of bottles by the till
  tray: P(3.32, 7.77, C), coffeeliq: tray(0), advocaat: tray(1), grenadine: tray(2), syrup: tray(3), limejuice: tray(4), coconut: tray(5), redwine: P(5.8, 7.72, C),
  // the fridge
  orange: rack(4, -0.42), pineapple: rack(4, -0.28), lemonade: rack(4, -0.14), milkf: rack(4, 0.16), tonic: rack(3, 0.14), soda: rack(3, 0.24), ginger: rack(3, 0.34),
  // by the coffee machine: the brown mat, and the jars behind it
  hot: P(6.52, 7.66, C + 0.007), espresso: P(6.36, 7.66, C + 0.007), pot: P(6.66, 7.78, C), milk: P(6.6, 7.95, C), cream: P(6.49, 7.95, C), teatin: P(6.38, 7.95, C), teabag: P(6.38, 7.88, C + 0.03), cocoatin: P(6.27, 7.95, C), cocoaspoon: P(6.24, 7.8, C + 0.004), sugarbowl: P(6.14, 7.93, C), sugarspoon: P(6.12, 7.8, C + 0.004), mallowjar: P(6.02, 7.94, C), mallows: P(6.02, 7.85, C + 0.006), spicejar: P(5.92, 7.94, C), cinnamon: P(5.93, 7.84, C + 0.03), spoon: P(6.3, 7.8, C + 0.004), orangehot: P(5.82, 7.86, C + 0.004), hotmat: P(6.47, 7.66, C),
  spout1: P(6.96, 7.63, 1.196), spout2: P(7.32, 7.63, 1.196), tip1: P(6.96, 7.63, 1.332), tip2: P(7.32, 7.63, 1.332), coffeeB: P(6.96, 7.545, 1.418), waterB: P(7.32, 7.545, 1.418), wine: P(7.32, 7.545, 1.418), steamer: P(6.803, 7.52, 1.12),
  serve: [BAR.stations.serve.x, BAR.top, BAR.stations.serve.z], board: [5.96, BAR.top, -2.46],
};
for (const n of OPT.each) SPOT['optic ' + n] = optic(n);
export { BAR };
// what each thing's called, and how you'd tell somebody where it is
const FR = 'in the tall fridge, on the left', TRAY = 'on the tray of bottles by the till', FRUIT = 'on the fruit board', HOT = 'by the coffee machine', MAT = 'on the black mat', FRONTS = 'on the clean glasses cloth';
export const NAMES = {
  highball: ['a tall glass', FRONTS], hurricane: ['the big curvy glass', FRONTS], martini: ['a cocktail glass', FRONTS], balloon: ['the big round gin glass', FRONTS], mulled: ['a glass mug', HOT], latte: ['a tall latte glass', HOT], mug: ['a red mug', HOT], cup: ['a cup and saucer', HOT], espresso: ['the little coffee cup', HOT],
  tin: ['the shaker', MAT], pot: ['the steel milk jug', HOT], jug: ['the blender jug', 'on the blender'], scoop: ['the ice scoop', 'in the ice, left of the blender'], shakerlid: ["the shaker's lid", MAT], blendlid: ["the blender's lid", 'just left of the blender'], muddler: ['the wooden masher', MAT], barspoon: ['the long spoon', MAT], spoon: ['the spoon', HOT],
  coffeeliq: ['the coffee liqueur', TRAY], advocaat: ['the advocaat (the yellow one)', TRAY], grenadine: ['the grenadine (the red syrup)', TRAY], syrup: ['the sugar syrup', TRAY], limejuice: ['the lime juice', TRAY], coconut: ['the coconut cream', TRAY], redwine: ['the red wine', 'by the coffee machine, on the left'],
  tonic: ['the tonic water', 'in the tall fridge, on the right'], soda: ['the soda water', 'in the tall fridge, on the right'], ginger: ['the ginger ale', 'in the tall fridge, on the right'], lemonade: ['the lemonade', FR], orange: ['the orange juice', FR], pineapple: ['the pineapple juice', FR], milk: ['the milk', HOT],
  mint: ['a sprig of mint', FRUIT], limewedge: ['a wedge of lime', FRUIT], lemonslice: ['a slice of lemon', FRUIT], limeslice: ['a slice of lime', FRUIT], orangeslice: ['a slice of orange', FRUIT], orangehot: ['a slice of orange', HOT], pinewedge: ['a wedge of pineapple', FRUIT], berries: ['a handful of strawberries', 'in the blue bowl behind the fruit'], strawberry: ['one more strawberry', 'in the blue bowl behind the fruit'], cherry: ['a cherry', 'behind the fruit board'], beans: ['three coffee beans', 'by the jar behind the fruit'], straw: ['a stripy straw', 'behind the fruit board'], umbrella: ['a little umbrella', 'behind the fruit board'],
  teabag: ['a teabag', 'by the tea tin'], cocoaspoon: ['a big spoon of chocolate', 'by the hot chocolate tin'], sugarspoon: ['a spoon of sugar', 'by the sugar bowl'], mallows: ['some marshmallows', 'by the marshmallow jar'], cinnamon: ['a stick of cinnamon', 'by the cinnamon jar'], cream: ['the squirty cream', HOT],
};
for (const n of OPT.each) NAMES['optic ' + n] = ['the ' + n, 'on the wall: ' + ['the first bottle on the left', 'the second bottle from the left', 'the third bottle from the left', 'the fourth bottle from the left', 'the fourth bottle from the right', 'the third bottle from the right', 'the second bottle from the right', 'the last bottle on the right'][OPT.each.indexOf(n)]];
