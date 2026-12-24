import { CLUB, clubRoof, clubWorld } from './clubspec.mjs';
console.log(CLUB.windows.map(w => +w.z.toFixed(3)).join(), CLUB.door.x, clubRoof(13.25).toFixed(3), clubWorld(14.15, 1.8).map(v => v.toFixed(2)).join());
