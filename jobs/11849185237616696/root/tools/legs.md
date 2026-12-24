# Legs, clothes, hands and joins on the family's scans

The scans came as one skin from collar to shoes, so a step dragged the hem, the shorts and the soles about with the legs. Eight
of the nine models (all but Jimmy's) have been taken apart below the waist, by hand-checked scripts, and put back together:

- **Clothes, left leg and right leg are pieces of their own.** The leg goes on up inside the dress or the shorts as a closed tube
  (its colour taken from the skin next to it), so nothing's open when a hem swings away from it. Shoes are closed underneath.
- Each point says which piece it's on in the file's `_HEADW` attribute (four bytes a point):
  1. how much of the head's turn it takes, 2. 255 to keep the file's own normal, 3. the piece: 0 nothing, 85 clothes, 170 left leg,
  255 right leg, 4. how much a slit in the dress shows of that bit of leg (Sophie's; 0 for everyone else).
- `js/legs.js` gives the pieces their weights (a leg only follows its own leg; the clothes follow the hips and both), and marks the
  covered bits of leg, which are drawn up to 10 cm further from you than they are, so a knee can't show through cloth in front of it.

The scripts are in `tools/people/` as a record of how it was done (set the working folder at the top of each; they need numpy,
scipy and Pillow): `low.py` (per-person settings), `go1*.py` (the pieces), `go2.py` (the leg tubes, the labels), `trews.py` (Tommy's
trousers and boots), `seams.py` (pale lines on bare arms where pieces of the skin picture meet), `enc.mjs` and `pack.sh` (back into a
`.glb`). After changing a model: `node tools/maketex.mjs <ids>` (the phones' copy), `node tools/faces.mjs`, `python3 tools/stamp.py`.

## Fingers

`js/xmas/fingermarks.js` has the base and tip of every finger and thumb. Made by `tools/people/handdump.js` (copies the hands out of
the game) and `tools/fingers.py` (finds them, draws a sheet to check, writes `fingermarks.json`). Make them again if a model's hands
or its arm marks in `family.js` change.

## Checking for stretching

`tools/people/visheat.js`, run with `tools/people/shot.cjs`, walks each person down the lawn and counts how much of what you can see
of them (six sides, eight moments) is stretched over 1.5, 2 and 3 times its length. Clothes only swing for people being drawn, so a
test that doesn't draw every frame has to say they're on screen (`shot.cjs` does), or the hems freeze and it measures nonsense.

Over twice its length, share of what's visible, before -> after (22 December 2026): Tommy 3.1 -> 0.7 %, Charli 3.7 -> 1.2, Karen 1.8 -> 0.03,
Paul 4.3 -> 0.9, Lisa 0.6 -> 0.6, Michael 3.1 -> 1.1, Nan 1.9 -> 0.03, Jimmy 3.5 -> 0.6, Sophie 3.3 now (her plain black skirt,
where it doesn't show; her old skirt was an object of its own and couldn't be measured the same way).
