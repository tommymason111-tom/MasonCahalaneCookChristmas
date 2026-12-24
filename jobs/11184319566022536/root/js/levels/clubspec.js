// THE CLUBHOUSE'S SHAPE, measured from the family's photos of it and its place on the map. The same numbers as tools/park/clubspec.py (which
// makes the outside); this copy is for the inside. Change both or neither.
//
// The building's own frame, in metres: its middle on the ground is CLUB.x, CLUB.z, turned CLUB.ry as three.js turns it. x towards the pool (the
// front faces +x), z towards the map's south (on your LEFT as you stand on the terrace facing the doors), y up from the terrace.
const ZC = 1.8;      // the middle of the front: the entrance's gable and its doors
export const CLUB = {
  x: -269.46, z: 72.61, ry: -0.187, zc: ZC, wall: 0.2, front: 13.45, gable: 14.15, side: [-10, 13.6],
  // THE ROOM you walk into: inside faces. Everything behind x0 (the kitchen, the toilets, the stores) is shut off and solid
  room: { x0: 0, x1: 13.25, z0: -9.8, z1: 13.4, floor: 0.02 },
  porch: { x1: 13.95, z0: ZC - 1.87, z1: ZC + 1.87 },      // the gable's own little step out, part of the room
  // overhead: joists front to back over the seating, a big boxed beam on pillars along under the old front wall, a lower ceiling over the bar behind
  ceil: { front: 2.62, joist: 2.46, beam: [7.25, 7.95], beamY: 2.2, back: 2.5 },
  // the front's openings (z of the middle, width, sill, head): pairs of glazed doors along the long front (shut for the winter: windows, to us)
  windows: [3, 4.92, 6.9, 8.88, 10.86].flatMap(m => [-1, 1].map(s => ({ x: 13.45, z: ZC + s * m, w: m < 3.1 ? 1.52 : 1.7, sill: 0.06, head: 2.12, leaves: 2 }))).sort((a, b) => a.z - b.z),
  posts: [3.93, 5.91, 7.89, 9.87, 11.7].flatMap(m => [ZC - m, ZC + m]).sort((a, b) => a - b),
  sidelights: [-1, 1].map(s => ({ x: 14.15, z: ZC + s * 1.465, w: 0.8, sill: 1.02, head: 2.1 })),
  door: { x: 14.15, z: ZC, w: 1.84, head: 2.12, leaf: 0.915, hinge: [[14.07, ZC - 0.92], [14.07, ZC + 0.92]], opens: 'out', thick: 0.045 },
  // the roof over the front, from the gutter up to the foot of the old wall: nothing inside can be higher than this
  eave: [13.8, 2.55], ridge: [7.6, 4.9],
};
export const clubRoof = x => CLUB.ridge[1] + (x - CLUB.ridge[0]) * (CLUB.eave[1] - CLUB.ridge[1]) / (CLUB.eave[0] - CLUB.ridge[0]);
const C = Math.cos(CLUB.ry), N = Math.sin(CLUB.ry);
export const clubWorld = (x, z) => [CLUB.x + x * C + z * N, CLUB.z - x * N + z * C];      // the building's frame -> the game's metres
export const clubLocal = (x, z) => { x -= CLUB.x; z -= CLUB.z; return [x * C - z * N, x * N + z * C]; };      // and back

// ---------------------------------------------------------------- WHERE THINGS ARE IN THERE, for whoever's behind the bar, sat in it or walking about. All in the building's frame: clubWorld(x, z) puts a
// place in the game's metres, and a turn there is ry + CLUB.ry (someone turned ry looks along sin ry, cos ry). y is from the terrace (the floor's CLUB.room.floor).
// The photos' own frame is handier along the bar: u metres to the right as you face it, w metres in from the tables by the windows.
const at = (u, w, y, ry) => { const p = { x: +(11.65 - w).toFixed(3), z: +(-0.76 - u).toFixed(3) }; if (y !== undefined) p.y = y; if (ry !== undefined) p.ry = +ry.toFixed(3); return p; }, IN = -Math.PI / 2, OUT = Math.PI / 2, LEFT = 0, RIGHT = Math.PI;      // (facing the wall behind the bar, the windows, the pool table's end, the right-hand end)
const does = (u, w, ry, does, h) => ({ ...at(u, w, undefined, Array.isArray(ry) ? Math.atan2(w - ry[1], u - ry[0]) : ry), does, ...(h ? { h } : {}) });      // (ry: which way they face, or [u, w] for what they're looking at)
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
// WHERE PEOPLE COULD BE. does: 'serve' behind the bar; 'lean' stood at the bar; 'sit' (h: how high the seat is; stools 0.75, the chairs' cushions 0.535 and they squash); 'shot' stood to play a shot; 'cue' stood by the table, waiting their go; 'throw' at the
// line for darts (the board's at DARTS); 'watch'; 'chat' (stood, in twos that face each other)
export const DARTS = { ...at(-14.13, 1.4, 1.75) };
export const PEOPLE = [
  does(-0.3, 6.6, OUT, 'serve'), does(5.7, 6.65, OUT, 'serve'),
  does(0.42, 5.02, [-0.1, 6.6], 'lean'), does(-1.55, 5.0, [-0.6, 6.6], 'lean'),
  does(-3.05, 5.14, IN, 'sit', 0.75), does(-2.3, 5.14, IN, 'sit', 0.75), does(5.2, 5.16, IN, 'sit', 0.75), does(4.55, 5.16, IN, 'sit', 0.75),
  does(-5.66, 7.92, OUT, 'sit', 0.46), does(-6.55, 7.92, OUT, 'sit', 0.46), does(-7.44, 7.92, OUT, 'sit', 0.46),
  does(-5.51, 1.09, RIGHT, 'sit', 0.52), does(-4.38, 1.79, LEFT, 'sit', 0.52), does(-7.37, 1.74, RIGHT, 'sit', 0.52), does(-6.24, 1.09, LEFT, 'sit', 0.52),
  does(-9.42, 6.35, LEFT, 'shot'), does(-10.6, 5.1, IN, 'shot'), does(-12.55, 7.5, [-10.95, 6.2], 'cue'), does(-9.3, 7.65, [-10.95, 6.2], 'cue'), does(-12.7, 4.95, [-10.95, 6.2], 'watch'),
  does(-11.76, 1.4, LEFT, 'throw'), does(-11.2, 2.35, [-14.1, 1.4], 'watch'),
  does(-3.4, 2.2, [-3.75, 2.95], 'chat'), does(-3.75, 2.95, [-3.4, 2.2], 'chat'),
];
