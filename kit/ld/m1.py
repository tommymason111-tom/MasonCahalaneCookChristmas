import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/xmas/main.js', [
("  let last = 9;      // (how long the last look round took",
"""  // (the last card's in, so it's only the door you're waiting for: once all the way round and a few floppy ones is what the game needs, as it is for a second house. It used to be three times round, a second or more of standing there; each round's no quicker after the first six or so)
  const LEAST = 13, door = () => AHEAD && waiting() && !APP.wait.choosing; let flop = -1;
  let last = 9;      // (how long the last look round took"""),
("    for (let k = 0; k < REHEARSE && !W.dead && !W.enough; k++) { const t0 = performance.now();\n    if (k === FLOP) for",
"""    for (let k = 0; k < REHEARSE && !W.dead && !W.enough && !(k >= LEAST && flop >= 0 && k - flop >= 5 && door()); k++) { const t0 = performance.now();
    if (flop < 0 && (k === FLOP || (k >= 8 && door()))) { flop = k; for"""),
("c.grabbed(); }      // ('enter'", "c.grabbed(); } }      // ('enter'"),
])
