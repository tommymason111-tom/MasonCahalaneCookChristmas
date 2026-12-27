// MAKING DRINKS (bar.js): WHERE EVERYTHING IS behind the clubhouse bar, all in one place, worked out from the bar's own shape (levels/clubspec.js BAR). In the building's own
// frame: x towards the pool, z left as you face the doors, y up. Stood behind the bar facing the wall, u goes up from your left to your right.
import { BAR } from '../levels/clubspec.js';
const F = 0.02, C = BAR.back, P = (u, w, y) => [+(11.65 - w).toFixed(3), y, +(-0.76 - u).toFixed(3)];      // (u, w: the same as the photos' measurements in clubspec.js)
export const FRIDGE = { u: -1.35, w: 7.68, floor: F, W: 0.6, y0: 0.11, y1: 1.75, x: 11.65 - 7.68, z: -0.76 + 1.35, shelf: [0.122, 0.45, 0.75, 1.04, 1.33].map(y => y + F) };
const rack = (i, u) => P(FRIDGE.u + u, 7.728, FRIDGE.shelf[i] + 0.004), tray = (i, back = 0) => P(3.16 + i * 0.098 + back * 0.049, 7.72 + back * 0.095, C + 0.012);
const OPT = BAR.stations.optics, optic = (n) => { const i = OPT.each.indexOf(n); return [3.378, 1.563, OPT.z0 + (OPT.z1 - OPT.z0) * i / 7]; };
export const SPOT = {
  // (EVERYTHING YOU PICK UP IS WITHIN ARM'S REACH of where you stand, over the front half of the counter: its front edge is x 4.19, and your head gets to about 4.41. Low things at the
  // front, tall ones behind, and nothing's hidden)
  // the black mat: what you're making
  mat: P(1.72, 7.66, C + 0.007), tin: P(1.53, 7.7, C + 0.007), tinlid: P(1.42, 7.62, C + 0.012), muddler: P(1.81, 7.755, C + 0.007), barspoon: P(1.625, 7.765, C + 0.007),
  // left of it: the ice in its box (the box is the room's own: x 3.7 to 4, z -1.5 to -1.12), the scoop in front, the spirits on their stand, the blender
  scoop: P(0.53, 7.555, C + 0.001), icelid: [3.698, C + 0.123, -1.31], stand: P(0.87, 7.81, C), push: [11.65 - 7.81 + 0.1, 1.4, -0.76 - 0.87], base: P(1.13, 7.74, C), jug: P(1.13, 7.74, C + 0.126), jugset: P(1.13, 7.74, C + 0.126), blendlid: P(0.9, 7.55, C),
  // (the bottles a drink wants come out of the tray to these two, between the blender and the mat)
  setA: P(1.275, 7.53, C), setB: P(1.34, 7.67, C),
  // the fruit board, and what's in front of it
  mint: P(2.28, 7.7, C + 0.09), limewedge: P(2.17, 7.66, C + 0.034), limeslice: P(2.13, 7.7, C + 0.026), lemonslice: P(2.05, 7.67, C + 0.026), orangeslice: P(1.99, 7.66, C + 0.026), pinewedge: P(2.42, 7.7, C + 0.03), bowl: P(2.01, 7.545, C), berries: P(2.01, 7.545, C + 0.045), strawberry: P(2.0, 7.535, C + 0.05), cherry: P(2.16, 7.535, C + 0.052), cherries: P(2.16, 7.54, C), beanjar: P(2.345, 7.54, C), beans: P(2.255, 7.54, C + 0.002), straw: P(1.885, 7.7, C + 0.06), umbrella: P(1.868, 7.67, C + 0.12), straws: P(1.885, 7.7, C),
  // the clean glasses
  glass: P(2.995, 7.6, C), hotglass: P(6.66, 7.585, C),
  // the tray of bottles by the till
  tray: P(3.42, 7.77, C), coffeeliq: tray(0), advocaat: tray(1), grenadine: tray(2), syrup: tray(3), limejuice: tray(4), coconut: tray(5), redwine: P(5.79, 7.7, C),
  // the fridge
  orange: rack(4, -0.42), pineapple: rack(4, -0.28), lemonade: rack(4, -0.14), milkf: rack(4, 0.16), tonic: rack(3, 0.14), soda: rack(3, 0.24), ginger: rack(3, 0.34),
  // by the coffee machine: the brown mat; to its left the jars, with the spoons and the bits in front of them
  hotmat: P(6.47, 7.66, C), hot: P(6.55, 7.63, C + 0.007), espresso: P(6.42, 7.6, C + 0.007), pot: P(6.305, 7.6, C + 0.007), milk: P(6.655, 7.755, C + 0.006), cream: P(6.4, 7.76, C + 0.006), teatin: P(6.295, 7.75, C + 0.006), teabag: P(6.295, 7.745, C + 0.066),
  cocoatin: P(6.185, 7.73, C), mallowjar: P(6.075, 7.73, C), mallows: P(6.075, 7.725, C + 0.052), sugarbowl: P(5.97, 7.73, C), spicejar: P(5.88, 7.73, C), cocoaspoon: P(6.185, 7.62, C + 0.004), sugarspoon: P(6.14, 7.62, C + 0.004), spoon: P(6.095, 7.62, C + 0.004), cinnamon: P(6.035, 7.58, C + 0.009), orangehot: P(5.965, 7.58, C + 0.004),
  spout1: P(6.96, 7.63, 1.196), spout2: P(7.32, 7.63, 1.196), tip1: P(6.96, 7.63, 1.332), tip2: P(7.32, 7.63, 1.332), coffeeB: P(6.96, 7.545, 1.418), waterB: P(7.32, 7.545, 1.418), wine: P(7.32, 7.545, 1.418), steamer: P(6.803, 7.52, 1.12), lever: P(6.818, 7.543, 1.425),
  serve: [BAR.stations.serve.x, BAR.top, BAR.stations.serve.z], board: [5.96, BAR.top, -2.46],
};
for (const n of OPT.each) SPOT['optic ' + n] = optic(n);
export { BAR };
// what each thing's called, and how you'd tell somebody where it is
const FR = 'in the tall fridge, on the left', TRAY = 'on the tray of bottles by the till', FRUIT = 'on the fruit board', HOT = 'by the coffee machine', MAT = 'on the black mat', FRONTS = 'by the clean glasses, past the fruit';
export const NAMES = {
  highball: ['a tall glass', FRONTS], hurricane: ['the big curvy glass', FRONTS], martini: ['a cocktail glass', FRONTS], balloon: ['the big round gin glass', FRONTS], mulled: ['a glass mug', HOT], latte: ['a tall latte glass', HOT], mug: ['a red mug', HOT], cup: ['a cup and saucer', HOT], espresso: ['the little coffee cup', HOT],
  tin: ['the shaker', MAT], pot: ['the steel milk jug', HOT], jug: ['the blender jug', 'on the blender'], scoop: ['the ice scoop', 'in front of the ice, on the left'], shakerlid: ["the shaker's lid", MAT], blendlid: ["the blender's lid", 'in front, just left of the blender'], muddler: ['the wooden masher', MAT], bowl: ['the strawberries', 'in the blue bowl, by the fruit board'], barspoon: ['the long spoon', MAT], spoon: ['the spoon', HOT],
  coffeeliq: ['the coffee liqueur', TRAY], advocaat: ['the advocaat (the yellow one)', TRAY], grenadine: ['the grenadine (the red syrup)', TRAY], syrup: ['the sugar syrup', TRAY], limejuice: ['the lime juice', TRAY], coconut: ['the coconut cream', TRAY], redwine: ['the red wine', 'by the coffee machine, on the left'],
  tonic: ['the tonic water', 'in the tall fridge, on the right'], soda: ['the soda water', 'in the tall fridge, on the right'], ginger: ['the ginger ale', 'in the tall fridge, on the right'], lemonade: ['the lemonade', FR], orange: ['the orange juice', FR], pineapple: ['the pineapple juice', FR], milk: ['the milk', HOT],
  mint: ['a sprig of mint', FRUIT], limewedge: ['a wedge of lime', FRUIT], lemonslice: ['a slice of lemon', FRUIT], limeslice: ['a slice of lime', FRUIT], orangeslice: ['a slice of orange', FRUIT], orangehot: ['a slice of orange', HOT], pinewedge: ['a wedge of pineapple', FRUIT], berries: ['a handful of strawberries', 'in the blue bowl'], strawberry: ['a strawberry', 'in the blue bowl'], cherry: ['a cherry', 'in the white dish by the fruit'], beans: ['three coffee beans', 'by the jar, right of the fruit'], straw: ['a stripy straw', 'in the glass by the mat'], umbrella: ['a little umbrella', 'in the glass by the mat'],
  teabag: ['a teabag', 'in the red tin'], cocoaspoon: ['a big spoon of chocolate', 'by the hot chocolate tin'], sugarspoon: ['a spoon of sugar', 'by the sugar bowl'], mallows: ['some marshmallows', 'in the pink bowl'], cinnamon: ['a stick of cinnamon', 'by the cinnamon jar'], cream: ['the squirty cream', HOT],
};
export const SET = ['coffeeliq', 'advocaat', 'grenadine', 'syrup', 'limejuice', 'coconut'];      // (what comes out of the tray for a drink)
for (const n of OPT.each) NAMES['optic ' + n] = ['the ' + n, 'on the wall: ' + ['the first bottle on the left', 'the second bottle from the left', 'the third bottle from the left', 'the fourth bottle from the left', 'the fourth bottle from the right', 'the third bottle from the right', 'the second bottle from the right', 'the last bottle on the right'][OPT.each.indexOf(n)]];
