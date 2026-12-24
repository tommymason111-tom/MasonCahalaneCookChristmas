// THE PLAN OF NAN'S OLD HOUSE (Tewkes Road), from the family's own drawing. Every wall, door and window in metres.
//
// The drawing: 1566 x 1433 px, about 1.2 cm a pixel. X(px) = (px - 775) * 0.012, Z(py) = (py - 1382) * 0.012: the
// front door's middle is x = 0, the front wall is z = 0. The drawing's UP is -z (the back garden, north); its DOWN is
// +z (the road); its RIGHT is +x. (Seen from above with -z at the top, the level looks exactly like the drawing; it's
// not mirrored: the study/office is on the left, the bathroom bottom right, the koi pond and wood shed top right.)
//
// The rooms (px on the drawing → metres):
//   the DINING ROOM (under the conservatory roof) px 140..442, py 312..668  x -7.62..-4.00, z -12.84..-8.57 (3.6 x 4.3 m: solid walls, a strip of high windows)
//   the GARDEN ROOM (white clad)   px 140..442, py  50..312   x -7.62..-4.00, z -15.85..-12.84  (the awning off it)
//   the UTILITY (Nan's sewing room) px 140..442, py 668..852  x -7.62..-4.00, z  -8.57..-6.36   (3.6 x 2.2 m: worktops all round)
//   the KITCHEN (an L)             px 442..669, py 543..668 + px 500..669, py 668..852 (the fridge/oven recess px 442..500)
//   the EN-SUITE (the plan's WC)   px 669..800, py 543..770   x -1.27..0.30,  z -10.07..-7.35
//   the little inner hall          px 669..742, py 770..952   x -1.27..-0.40, z  -7.35..-5.16  (open to the living room)
//   NAN'S RED ROSE BEDROOM         px 800..1150, py 543..868  x  0.30..4.50,  z -10.07..-6.17   (fitted wardrobes, bed head east)
//   the SPARE ROOM (the front one) px 742..1150, py 868..1192 x -0.40..4.50,  z  -6.17..-2.28
//   GRANDAD'S OFFICE (the study)   px 130..368, py 852..1115  x -7.62..-4.88, z  -6.36..-3.20
//   the LIVING ROOM (an L)         px 368..742, py 852..1362  x -4.88..-0.40, z  -6.36..-0.40   (minus the hall's corner)
//   the HALL                       px 690..868, py 1192..1382 x -1.02..1.12,  z  -2.28..0
//   the BATHROOM                   px 868..1150, py 1192..1382 x 1.12..4.50,  z  -2.28..0       (the bath at the east end)
//   the DECKING                    px 442..778, py 50..543    x -4.00..0.04, z -15.85..-10.07  (0.2 m up; steps px 715..778)
//   the KOI POND px 790..1025, py 65..185; the BBQ AREA px 1110..1290, py 75..165; the WOOD SHED px 1290..1495, py 85..320
//   the LAWN px 778..1285, py 185..460; the PATIO py 460..543; the side path px 1150..1235; the long grass strip
//   px 1235..1470, py 560..1005; the METAL SHED px 1285..1465, py 1095..1215; the SIDE GATE py 1210 (px 1150..1285)
// Doorways are 1.0..1.2 m (the drawing's orange marks: where each door is and which way it swings).
export const S = 0.012, X = (px) => (px - 775) * S, Z = (py) => (py - 1382) * S;

export const CEIL = 2.4, EAVE = 2.5, WT = 0.25, IT = 0.12, DECKH = 0.2;
// ---- the wall lines (centres)
export const W = -7.62;            // the west wall (dining, box room, office) px 140
export const LW = -4.88;           // the living room's west wall / the office's east wall px 368
export const XU = -5.16;           // (the old box room | washer cupboard line: the utility's one room now) px 345
export const XDK = -4.0;           // dining | kitchen; washer & dryer | fridge recess; the deck's west edge px 442
export const XF = -3.3;            // the fridge/oven recess's open face px 500
export const XKE = -1.27;          // kitchen | en-suite and inner hall px 669 (a thick wall: the soil stack's in it)
export const XHW = -1.02;          // the hall's west wall px 690
export const XB = -0.4;            // the spare room's west wall (the living room's right-hand wall, brought forward to meet the sofa) px ~742
export const XWC = 0.30;           // the en-suite's east wall; Nan's doorway px 800
export const XHE = 1.12;           // hall | bathroom px 868
export const XBATH = 3.24;         // the bath's end px 1045
export const E = 4.5;              // the east wall px 1150
export const ZPN = -15.85;         // the back fence py ~58
export const ZDN = -12.84;         // the dining room's north wall (the garden room behind it) py 312
export const ZN = -10.07;          // the back wall of the main house py 543
export const ZDU = -8.57;          // dining | box room, washer, recess py 668
export const ZWC = -7.35;          // the en-suite's south wall py 770
export const ZS = -6.36;           // kitchen | living room; box room | office py 852
export const ZB2 = -6.17;          // Nan's room | the spare room py 868
export const ZP = -5.16;           // the little wall at the end of the inner hall py 952
export const ZST = -3.2;           // the office's front wall py 1115
export const ZH = -2.28;           // the hall's back wall py 1192
export const ZLF = -0.4;           // the living room's front wall (set back a little, under its own gable)
export const ZF = 0;               // the front wall (hall, bathroom) py 1382
export const XPE = 8.5;            // the east fence px ~1490
export const XPW = -7.75;          // the west boundary
export const ZPAVE = 6.2, ZROAD = 8.0, ZROAD2 = 14.0, ZPAVE2 = 15.8;    // the pavement, Tewkes Road, the far pavement
export const LAWN = { x0: 0.06, x1: 5.94, z0: -14.36, z1: -11.06 };      // the artificial lawn px 778..1285, py 185..460
export const POND = { x0: 0.18, x1: 3.0, z0: -15.75, z1: -14.36 };
export const BBQ = { x0: 4.02, x1: 6.18, z0: -15.75, z1: -14.6 };
export const WOOD = { x0: 6.2, x1: 8.35, z0: -15.7, z1: -12.74 };
export const STRIP = { x0: 5.52, x1: 8.34, z0: -9.86, z1: -4.52 };
export const MSHED = { x0: 6.12, x1: 8.28, z0: -3.44, z1: -2.1 };
export const GATEZ = -2.0;
// FLING THE FAMILY only: the landing strip carries on east from the lawn, through the back fence, over next door's back garden (z0..z1, out to x1)
export const FLANE = { z0: -15.0, z1: -10.4, x1: 29.5 };
export const STEPS = { x0: -0.72, x1: 0.04, z0: -13.0, z1: -11.4 };

// ---- the openings: ax = the wall's axis ('x': the wall runs along x at z = c; 'z': along z at x = c), a0..a1 along it, y0..y1
export const D = {
  front: { ax: 'x', c: ZF, a0: -0.47, a1: 0.47, y1: 2.1 },
  liv: { ax: 'z', c: XHW, a0: -2.12, a1: -0.95 },                  // hall → living room (swings into the living room)
  bath: { ax: 'z', c: XHE, a0: -2.12, a1: -0.95 },                 // hall → bathroom (swings in)
  bed2: { ax: 'x', c: ZH, a0: -0.25, a1: 0.95 },                   // hall → the spare room (swings in, up the drawing)
  study: { ax: 'z', c: LW, a0: -6.2, a1: -5.02 },                  // living room → Grandad's office (swings in)
  kit: { ax: 'x', c: ZS, a0: -2.72, a1: -1.55 },                   // living room → kitchen (an open doorway)
  nan: { ax: 'z', c: XWC, a0: -7.29, a1: -6.23 },                  // the inner hall → Nan's room (an open doorway)
  ens: { ax: 'z', c: XWC, a0: -9.88, a1: -8.78 },                  // Nan's room → the en-suite (swings in)
  dk: { ax: 'z', c: XDK, a0: -9.88, a1: -8.68 },                   // dining → kitchen (an open doorway)
  box: { ax: 'x', c: ZDU, a0: -7.42, a1: -6.32 },                  // dining → the utility (swings in)
  french: { ax: 'x', c: ZDN, a0: -6.46, a1: -5.16, y1: 2.08 },     // dining → garden room: the double doors in the middle of the glazed screen
  back: { ax: 'x', c: ZN, a0: -2.8, a1: -1.84, y1: 2.06 },         // kitchen → the deck (swings out)
};
export const WIN = {
  liv: { ax: 'x', c: ZLF, a0: -4.1, a1: -2.2, y0: 0.95, y1: 2.1, front: true },
  bath: { ax: 'x', c: ZF, a0: 1.75, a1: 3.55, y0: 1.0, y1: 2.1, front: true },
  study: { ax: 'x', c: ZST, a0: -6.95, a1: -5.65, y0: 0.95, y1: 2.1, front: true },
  sink: { ax: 'x', c: ZN, a0: -3.68, a1: -3.0, y0: 1.08, y1: 2.08 },
  ens: { ax: 'x', c: ZN, a0: -0.95, a1: -0.35, y0: 1.4, y1: 2.08, frost: true },
  nan: { ax: 'x', c: ZN, a0: 1.75, a1: 3.35, y0: 0.95, y1: 2.1 },
  bed2: { ax: 'z', c: E, a0: -5.35, a1: -3.65, y0: 0.95, y1: 2.1 },
};
