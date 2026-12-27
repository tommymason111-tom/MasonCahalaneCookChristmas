// A LITTLE AT A TIME: the houses in there (inside.js) are made while a picture's up, never more than 7 thousandths of a second of it in any one of them.  step()  a good place to stop for a moment      picture()  another one's been drawn
let wait = [], t0 = 0;
export async function step() { if (performance.now() - t0 < 7) return; await new Promise(r => { wait.push(r); setTimeout(r, 90); }); if (performance.now() - t0 > 7) t0 = performance.now(); }
export function picture() { if (!wait.length) return; const w = wait; wait = []; for (const r of w) r(); }
