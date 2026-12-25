// WHAT THE HEROES SOUND LIKE: all made up as they're played (no files), through the game's own sound effects. H.noise(id, pos, k)   pos: where (null: at you), k: how loud
//   whoosh, zip, thump, boom, pop, hum, buzz, freeze, chime, twang, spin      (one that isn't here is quietly nothing: tell CORE, or add yours in your own file)
import { sfx } from '../../audio.js';
const AS = { whoosh: 'whoosh', zip: 'whoosh', thump: 'thud', boom: 'thud', pop: 'pop', spin: 'magic_up', chime: 'magic_up' };
export function noise(id, pos = null, k = 1) { if (AS[id]) sfx(AS[id], pos, k); }
