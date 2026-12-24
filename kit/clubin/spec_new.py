import re
p='js/levels/clubspec.js'; s=open(p).read()
s=s.rstrip('\n')+'''

// ---------------------------------------------------------------- WHERE THINGS ARE IN THERE, for whoever's behind the bar, sat in it or walking about. All in the building's frame: clubWorld(x, z) puts a
// place in the game's metres, and a turn there is ry + CLUB.ry (someone turned ry looks along sin ry, cos ry). y is from the terrace (the floor's CLUB.room.floor).
// The photos' own frame is handier along the bar: u metres to the right as you face it, w metres in from the tables by the windows.
const at = (u, w, y, ry) => { const p = { x: +(11.65 - w).toFixed(3), z: +(-0.76 - u).toFixed(3) }; if (y !== undefined) p.y = y; if (ry !== undefined) p.ry = +ry.toFixed(3); return p; }, IN = -Math.PI / 2, OUT = Math.PI / 2, LEFT = 0, RIGHT = Math.PI;      // (facing the wall behind the bar, the windows, the pool table's end, the right-hand end)
const does = (u, w, ry, does, h) => ({ ...at(u, w, undefined, ry), does, ...(h ? { h } : {}) });
export const BAR = {
  top: 1.08, back: 1.035, left: 2.79, right: -8.31, front: 6.25, staff: 5.665,      // the bar's top; the counter behind it; its two ends (z); its customers' edge and its staff's edge (x)
  aisle: 4.93,                                                                       // the middle of where the staff walk (x), from z -8.2 to z 2.1
  wayIn: [at(-4.2, 6.9), at(-3.9, 7.8), at(-2.45, 7.75), at(-2.2, 6.75)],            // how you get behind it: round its left-hand end, along by the wall
  // where each thing is (x, y, z: where a hand goes) and where you stand for it (stand: { x, z, ry })
  stations: {
    fridge:  { ...at(-1.35, 7.62, 1.15), stand: at(-1.35, 6.85, undefined, IN), what: 'the tall fridge with two glass doors: milk, juice, mixers, fizzy cans, bottled beer', w: 1.2, h: 1.95 },
    sink:    { ...at(-0.28, 7.85, 1.035), stand: at(-0.28, 7.05, undefined, IN), what: 'the steel sink and its tap' },
    ice:     { ...at(0.55, 7.8, 1.08), stand: at(0.55, 7.05, undefined, IN), what: 'the ice well and its scoop' },
    blender: { ...at(1.1, 7.8, 1.2), stand: at(1.1, 7.05, undefined, IN), what: 'the blender' },
    shaker:  { ...at(1.6, 7.7, 1.12), stand: at(1.6, 7.05, undefined, IN), what: 'the cocktail shaker, on a black mat with its measure and strainer' },
    garnish: { ...at(2.12, 7.72, 1.07), stand: at(2.1, 7.05, undefined, IN), what: 'a board of lemons, limes, oranges and mint, with a knife' },
    glasses: { ...at(2.66, 7.8, 1.12), stand: at(2.66, 7.05, undefined, IN), what: 'clean glasses: tall ones, tumblers, cocktail glasses' },
    optics:  { ...at(1.95, 8.2, 1.62), stand: at(1.95, 7.05, undefined, IN), what: 'the row of upside-down spirit bottles on the wall', w: 1.75, z0: -1.835, z1: -3.585, each: ['vodka', 'gin', 'white rum', 'dark rum', 'whisky', 'brandy', 'tequila', 'orange liqueur'] },      // (z0: the first of them, vodka; z1: the last; evenly spaced)
    bottles: { ...at(5.25, 8.1, 1.5), stand: at(5.25, 7.05, undefined, IN), what: 'the lit shelves: liqueurs, syrups, wine' },
    till:    { ...at(3.985, 7.72, 1.25), stand: at(3.985, 7.05, undefined, IN), what: 'the till' },
    coffee:  { ...at(7.14, 7.66, 1.3), stand: at(7.14, 6.95, undefined, IN), what: 'the coffee machine, two spouts and a steam pipe each side; cups on its top', cups: 1.482, spouts: [at(6.96, 7.6, 1.31), at(7.32, 7.6, 1.31)], steam: at(6.81, 7.52, 1.2) },
    taps:    { ...at(-1.28, 5.97, 1.22), stand: at(-1.28, 6.6, undefined, OUT), what: 'the beer taps in the middle of the bar (and two more lots: z -5.4 and -7.5)' },
    serve:   { ...at(-0.3, 5.66, 1.08), stand: at(-0.3, 6.55, undefined, OUT), what: 'the clear stretch of bar where a drink is put down', customer: at(-0.3, 4.95, undefined, IN) },
  },
};
// THE POOL TABLE: its middle, how high its cloth is, how much there is to play on (across, along: along is z), how big it is outside and how big its balls are
export const POOL = { ...at(-10.95, 6.2), bed: 0.79, play: [0.914, 1.829], size: [1.22, 2.135], rail: 0.832, ball: 0.0254, white: 0.0238 };
// WHERE PEOPLE COULD BE. does: 'serve' behind the bar; 'lean' stood at the bar; 'sit' (h: how high the seat is; stools 0.75); 'shot' stood to play a shot; 'cue' stood by the table, waiting their go; 'throw' at the
// line for darts (the board's at DARTS); 'watch'; 'chat' (stood, in twos that face each other)
export const DARTS = { ...at(-14.13, 1.4, 1.75) };
export const PEOPLE = [
  does(-0.3, 6.6, OUT, 'serve'), does(5.7, 6.65, OUT, 'serve'),
  does(0.42, 5.02, IN - 0.25, 'lean'), does(-1.55, 5.0, IN + 0.3, 'lean'),
  does(-3.05, 5.14, IN, 'sit', 0.75), does(-2.3, 5.14, IN, 'sit', 0.75), does(5.2, 5.16, IN, 'sit', 0.75), does(6.35, 5.16, IN, 'sit', 0.75),
  does(-5.5, 7.92, OUT, 'sit', 0.46), does(-6.2, 7.92, OUT, 'sit', 0.46), does(-7.4, 7.92, OUT, 'sit', 0.46),
  does(-5.51, 1.09, OUT - Math.PI / 2 + RIGHT, 'sit', 0.5), does(-4.38, 1.79, LEFT, 'sit', 0.5), does(-7.37, 1.74, RIGHT, 'sit', 0.5), does(-6.24, 1.09, LEFT, 'sit', 0.5),
  does(-9.42, 6.35, LEFT, 'shot'), does(-10.6, 5.1, IN, 'shot'), does(-12.55, 7.5, RIGHT + 0.5, 'cue'), does(-9.3, 7.65, LEFT - 0.6, 'cue'), does(-12.7, 4.95, RIGHT - 0.5, 'watch'),
  does(-11.76, 1.4, LEFT, 'throw'), does(-11.2, 2.35, LEFT - 0.25, 'watch'),
  does(-3.4, 2.2, IN - 0.5, 'chat'), does(-3.75, 2.95, OUT - 0.5, 'chat'),
];
'''
open(p,'w').write(s)
