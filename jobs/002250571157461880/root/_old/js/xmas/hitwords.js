// The word that pops up when something hits someone, and its sound: picked by how hard the hit was and what did the hitting,
// never the same word twice running. hitWord(strength, what) -> { text, sfx, vol, color, size }
//   strength: 'light' | 'medium' | 'heavy' (or a hit result: 'ko' is heavy); what: a food type, a loose prop's kind/name, 'hand'
const WORDS = {
  light: [['BOP!', 'pop'], ['TAP!', 'tap'], ['OOF!', 'thud'], ['POW!', 'slap'], ['BIFF!', 'slap']],
  medium: [['THWACK!', 'thwack'], ['BONK!', 'bonk'], ['WHACK!', 'punch'], ['KAPOW!', 'punch'], ['DOINK!', 'boing']],
  heavy: [['WALLOP!', 'punch'], ['KABOOM!', 'slam'], ['CRASH!', 'smash'], ['SMASH!', 'smash'], ['BOSH!', 'punch'], ['KERPOW!', 'slam']],
};
const SPECIAL = [
  [/cushion|pillow|towel|clothes|teddy|soft/i, ['FLUMP!', 'squish']], [/sprout|pea\b/i, ['PLINK!', 'ting']], [/pudding/i, ['SPLODGE!', 'squish']],
  [/chair|stool|stepladder|bin|lamp|furniture/i, ['CLATTER!', 'smash']], [/mince|pie|roastie|pigblanket|sausage|turkey|cake/i, ['SPLAT!', 'splat']],
  [/qstreet|celebration|choc|sweet/i, ['PING!', 'ting']], [/prosecco|baileys|sherry|beer|wine|glass|mug|cup/i, ['SPLOSH!', 'slosh']],
];
// (the pool cue: always a good crack of wood. cuewhack.js)
const CUE = { light: ['TOK!', 'TAP!', 'CLONK!'], medium: ['WHACK!', 'THWACK!', 'CLONK!'], heavy: ['WHACK!', 'WALLOP!', 'KER-WHACK!'] };
let last = '';
// show it: one word per person at a time (a newer hit replaces theirs), stacked clear of other words (fx.js Words),
// and kept on screen and above the buttons at the bottom (moved in towards the middle of the view if it would be cut off)
const _p = { x: 0, y: 0, z: 0 };
export function showHit(words, hw, pos, who) {
  const cam = words.camera; let at = pos;
  if (cam && pos.clone) { const v = pos.clone().project(cam);
    if (v.z < 1 && v.z > -1) { const cx = Math.max(-0.7, Math.min(0.7, v.x)), cy = Math.max(-0.45, Math.min(0.78, v.y));
      if (cx !== v.x || cy !== v.y) { v.x = cx; v.y = cy; at = v.unproject(cam); } } }
  words.show(hw.text, at, hw.color, hw.size, 1.1, who ? 'hit:' + who : null);
}
export function hitWord(strength, what = '') {
  const s = strength === 'ko' ? 'heavy' : strength === 'hit' ? 'medium' : (WORDS[strength] ? strength : 'medium');
  let pick = null;
  const sp = SPECIAL.find(([re]) => re.test(what)); if (sp && Math.random() < 0.6 && sp[1][0] !== last) pick = sp[1];
  if (what === 'pool cue') { const l = CUE[s].filter(w => w !== last); pick = [l[Math.floor(Math.random() * l.length)], 'cue_whack']; }
  if (!pick) { const l = WORDS[s].filter(w => w[0] !== last); pick = l[Math.floor(Math.random() * l.length)]; }
  last = pick[0];
  return { text: pick[0], sfx: pick[1], vol: s === 'heavy' ? 1 : s === 'medium' ? 0.75 : 0.5, color: s === 'heavy' ? '#ff5a36' : s === 'medium' ? '#ff9a36' : '#ffd27a', size: s === 'heavy' ? 0.25 : s === 'medium' ? 0.2 : 0.15 };
}
