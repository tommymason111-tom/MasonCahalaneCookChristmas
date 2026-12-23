// THE CLUBHOUSE'S SHAPE, measured from the family's photos of it and its place on the map. The same numbers as tools/park/clubspec.py (which
// makes the outside); this copy is for the inside. Change both or neither.
//
// The building's own frame, in metres: its middle on the ground is CLUB.x, CLUB.z, turned CLUB.ry as three.js turns it. x towards the pool (the
// front faces +x), z towards the map's south (on your LEFT as you stand on the terrace facing the doors), y up from the terrace.
const ZC = 1.8;      // the middle of the front: the entrance's gable and its doors
export const CLUB = {
  x: -269.46, z: 72.61, ry: -0.187, zc: ZC, wall: 0.2, front: 13.45, gable: 13.98, side: [-10, 13.6],
  // THE ROOM you walk into: inside faces. Everything behind x0 (the kitchen, the toilets, the stores) is shut off and solid
  room: { x0: 0, x1: 13.25, z0: -9.8, z1: 13.4, floor: 0.02 },
  porch: { x1: 13.78, z0: ZC - 1.87, z1: ZC + 1.87 },      // the gable's own little step out, part of the room
  // overhead: joists front to back over the seating, a big boxed beam on pillars along under the old front wall, a lower ceiling over the bar behind
  ceil: { front: 2.62, joist: 2.46, beam: [7.25, 7.95], beamY: 2.2, back: 2.5 },
  // the front's openings (z of the middle, width, sill, head): pairs of glazed doors along the long front (shut for the winter: windows, to us)
  windows: [2.95, 4.845, 6.795, 8.745, 10.695].flatMap(m => [-1, 1].map(s => ({ x: 13.45, z: ZC + s * m, w: m < 3 ? 1.52 : 1.7, sill: 0.06, head: 2.12, leaves: 2 }))).sort((a, b) => a.z - b.z),
  posts: [3.87, 5.82, 7.77, 9.72, 11.67].flatMap(m => [ZC - m, ZC + m]).sort((a, b) => a - b),
  sidelights: [-1, 1].map(s => ({ x: 13.98, z: ZC + s * 1.465, w: 0.8, sill: 1.02, head: 2.1 })),
  door: { x: 13.98, z: ZC, w: 1.84, head: 2.12, leaf: 0.915, hinge: [[13.9, ZC - 0.92], [13.9, ZC + 0.92]], opens: 'out', thick: 0.045 },
  // the roof over the front, from the gutter up to the foot of the old wall: nothing inside can be higher than this
  eave: [13.8, 2.55], ridge: [7.6, 4.6],
};
export const clubRoof = x => CLUB.ridge[1] + (x - CLUB.ridge[0]) * (CLUB.eave[1] - CLUB.ridge[1]) / (CLUB.eave[0] - CLUB.ridge[0]);
const C = Math.cos(CLUB.ry), N = Math.sin(CLUB.ry);
export const clubWorld = (x, z) => [CLUB.x + x * C + z * N, CLUB.z - x * N + z * C];      // the building's frame -> the game's metres
export const clubLocal = (x, z) => { x -= CLUB.x; z -= CLUB.z; return [x * C - z * N, x * N + z * C]; };      // and back
