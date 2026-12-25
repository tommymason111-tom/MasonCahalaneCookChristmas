// PAUL AND MICHAEL'S HANDSHAKE, as they really do it: grab hands, turn them over till both palms are face down with the thumbs still linked, and off it
// goes like a bird, wings tilting left and right, up to the sky, letting go bit by bit near the top. This is only the dance (when, how high, how far
// over): whoever's doing it puts their own hands there (two of the family, or you and Michael).
//   bird(t, out)   t: seconds since they started. out: { part (what's going on), up 0..1 (from where they met to as high as it goes), over 0..1 (0: a
//                  handshake, palms facing; 1: palms down), tilt (the bird leaning over, radians, + to the first one's right), side (metres it's drifted
//                  that way), off 0..1 (0: thumbs linked, 1: right apart), wing -1..1 (the fingers beating: + down), hold 0..1 (how much of the arm's theirs) }
export const PARTS = [['reach', 0], ['grab', 0.7], ['turn', 1.15], ['fly', 1.75], ['part', 4.35], ['down', 5.35], ['done', 6.5]], LONG = 6.5;
const at = Object.fromEntries(PARTS), ease = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export function bird(t, out = {}) {
  let p = PARTS[0][0]; for (const [n, s] of PARTS) if (t >= s) p = n; out.part = p; const f = Math.max(0, t - at.fly), life = ease(at.fly, at.fly + 0.5, t) * (1 - ease(at.down, at.down + 0.5, t)), beat = 2 * Math.PI * (1.7 * f + 0.16 * f * f);      // (it beats quicker as it climbs)
  // down a touch with the grab and before it takes off (it gathers itself), then up in soft hops, a hop a beat
  const dip = -0.07 * ease(at.grab, at.grab + 0.18, t) * (1 - ease(at.grab + 0.18, at.turn, t)) - 0.06 * ease(at.turn + 0.2, at.fly, t) * (1 - ease(at.fly, at.fly + 0.45, t));
  out.up = (Math.pow(ease(at.fly, at.down - 0.15, t), 0.9) + 0.022 * life * Math.sin(beat * 1)) * (1 - ease(at.down, LONG, t)) + dip; out.over = ease(at.turn, at.fly, t) * (1 - ease(at.down, LONG, t));
  out.tilt = 0.5 * life * Math.sin(beat); out.side = 0.05 * life * Math.sin(beat * 0.5 + 0.6); out.wing = life * Math.sin(beat * 2 - 0.7); out.off = ease(at.part, at.down, t); out.hold = ease(0, at.grab, t) * (1 - ease(at.down + 0.15, LONG, t)); return out;
}
