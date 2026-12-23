# Headset numbers

**Everything here is simulated.** An emulated Quest 3 (the IWER headset emulator) in a headless browser, at the headset's
quality level (MEDIUM), on a 4-core cloud computer that two other jobs were using at the same time (load 5 to 8). The
graphics chip is pretended away: draws are counted, not done. So a time here is the **processor's** side only, on a
computer that's faster than a headset. How a real Quest 3 compares isn't known yet: nothing here is a headset result.

## 1. Before (branch `vr-overhaul` at `ac69156`, the same game code as the live 2.48.39)

Times are in seconds. "Second visit" = scripts, models and painted pictures already kept on the device.

| | First ever visit | Second visit |
|---|---|---|
| Opening the page → title menu | 0.65 | 0.28 to 0.45 |
| Sandy Bay, Nan's Hangry (Tommy): page → ready to press ENTER VR | 16.6 | 5.8 |
| ...then → first picture in the headset | 0.45 | 0.21 |
| ...then → Nan in | 4.4 | 0.6 |
| ...then → everyone in | 26.6 | 4.0 |
| **Total: page → everyone there** | **43.7** | **10.0** |
| Tewkes Road, Fling (Charli): page → ready | 5.1 | 2.5 |
| ...then → everyone in | 4.8 | 4.2 |
| Sandy Bay, Free Roam (Lisa): page → ready | - | 4.0 |
| ...then → everyone in | - | 4.6 |

- Restart Nan's Hangry: 0.1 (in place, stays in VR).
- Restart Fling or Free Roam, or change game, house or player: **the page loads again, so the headset is thrown out of VR**,
  then all of the second-visit time above (about 7 to 10), plus pressing ENTER VR again.

Longest steps, second visit, Sandy Bay (seconds): building the house 1.2 to 2.3 (**in one go: nothing on screen can move**),
finding the models 0.4 to 0.8, sending pictures and shapes to the graphics chip 0.8 to 0.9, food spots 0.1 to 0.3, joining
signs 0.3, then 0.3 to 0.7 a person.

## 2. One frame, everyone in Nan's lounge (Sandy Bay, Nan's Hangry, you + 8 others, both eyes)

| | Middle frame | Slowest 5% |
|---|---|---|
| Processor time, whole frame | 29 ms | 43 ms |
| ...of which handing the picture over (three.js) | 20 ms | 31 ms |
| Draw calls (both eyes + shadows) | 778 | 790 |
| Triangles (both eyes + shadows) | 2.26 million | 2.26 million |

A headset at 72 pictures a second has 13.9 ms for everything.

---

# After (branch `vr-overhaul` at `8d1b1a7`), measured 22 December 2026

Simulated, as above. **"Taken over"** is commit `fcc8f48` (kept in `vrwork/before`): the one before the work-in-progress commit `9b234d6`, whose small
savings are counted in "now". It already stayed in VR for a change of house; the live 2.48.39 doesn't. Old and new were run one after the other on the same computer. Both are quicker
here than in sections 1 and 2, probably because the computer was less busy, so compare the columns below with each other, not with those.

## 3. One frame, everyone in Nan's lounge (`bash ab.sh 2`; Tewkes: `bash ab.sh 1 tewkes hangry tommy 1`)

| | Sandy Bay, taken over | Sandy Bay, now | Tewkes, taken over | Tewkes, now |
|---|---|---|---|---|
| Processor time a picture (whole page) | 21.5 to 22.8 ms | 13.4 ms | 19.4 ms | 13.4 ms |
| Middle frame | 18.5 to 20.9 ms | 11.0 to 11.1 ms | 17.3 ms | 11.1 ms |
| Slowest 5% | 27.0 to 29.1 ms | 15.2 to 15.5 ms | 24.6 ms | 15.9 ms |
| ...of the middle frame, drawing | 10.8 to 12.1 ms | 6.6 ms | 8.9 ms | 6.3 ms |
| Draws (both eyes + shadows) | 684 to 738 | 536 to 538 | 479 | 375 |
| Triangles (both eyes + shadows) | 2.30 million | 1.88 to 1.89 million | 1.41 million | 1.35 million |

Two runs each for Sandy Bay, one for Tewkes. On a busier computer the same Sandy Bay test gave 25 to 27 against 15 to 17 ms. The
emulator's own work is in all of these. The graphics chip's time is in none of them.

## 4. Stops while changing house in the headset (`t_gap.js`, 6 changes, up to 2.5 s after arriving)

| | Taken over | Now |
|---|---|---|
| Longest gap between pictures | 302 ms | 109 ms |
| Gaps over 100 ms, all 6 changes | 45 | 1 |
| Each change, start to everyone in | 2.9 to 4.5 s | 2.8 to 4.4 s |

An earlier run of nearly the same code had 7 gaps over 100 ms, the longest 141 ms. So "none over a tenth of a second" is **close, not met**.

## 5. Starting again in the headset (`t_again.js`, two each)

| | Now |
|---|---|
| Nan's Hangry (put back in place) | 0.1 s |
| Fling, Sandy Bay / Tewkes (house built again) | 4.2 / 2.7 to 2.9 s |
| Free Roam, Sandy Bay / Tewkes (house built again) | 4.4 to 4.6 / 2.9 s |

The target is 2 s: met for Nan's Hangry, **missed for the other two**. Longest gap in these: 132 ms.

## 6. Memory over 20 changes of house, game and player in one VR session (`t_mem.js`)

First three visits to each house against the last three, after the browser's own tidy-up.

| | Tewkes | Sandy Bay |
|---|---|---|
| Page memory | 46 to 50 MB | 50 to 53 MB |
| Arrays | 114 to 117 MB | 139 to 137 MB |
| Shapes / pictures / shaders (three.js) | 484 to 483 / 274 to 279 / 173 to 174 | 416 to 424 / 200 to 200 / 173 to 174 |
| Live on the chip: pictures / buffers / vertex arrays | 278 to 283 / 1826 to 1812 / 663 to 633 | 204 to 204 / 1557 to 1595 / 641 to 680 |
| Chip memory (worked out) | 332 to 334 MB | 445 to 443 MB |
| Physics bodies | 97 to 97 | 97 to 97 |

Joints 0, listeners 95 (103 in Nan's Hangry), 3 repeating timers and one game loop at every one of the 21 stops; same session
throughout; no errors. Page memory creeps up 3 to 4 MB over the 20.

## 7. Phones and computers (`t_flatsteps.js`, `t_flatcpu.js`, `t_flat.js`)

| | Taken over | Now |
|---|---|---|
| iPhone size, first visit, PLAY to everyone in | 22.0 s | 20.2 s |
| iPhone size, second visit | 5.1 s | 3.7 s |
| Page's work a picture, iPhone size (Sandy Bay / Tewkes) | 22.8, 23.6 / 26.0, 24.4 ms | 22.9, 20.8 / 24.0, 23.7 ms |
| Page's work a picture, PC (Sandy Bay / Tewkes) | 22.6, 25.4 / 23.3, 24.6 ms | 22.5, 22.1 / 22.2, 21.8 ms |

Play, walk, pause, resume, restart, Fling and back to the menu all pass on iPhone, Android and PC sizes at `8d1b1a7`.

## 8. From LET'S GO to walking about with everyone there (`t_go.js`, through the menu at about 2 s a screen, three runs each)

No other browser was running during any of these.

| | Taken over | Now |
|---|---|---|
| First ever visit | 16.7 to 19.2 s | 14.1 to 14.7 s |
| Second visit, same choices | 6.7 to 7.0 s | 0.9 to 1.1 s |
| Second visit, somebody else | 6.6 to 7.1 s | 2.0 to 2.1 s |
| First go at the other house (Tewkes, Fling) | 6.5 to 7.5 s | 4.8 to 5.9 s |
| The other house again | 5.9 to 6.1 s | 1.2 to 1.3 s |
| Longest the menu stands still meanwhile | up to 0.09 s | 0.2 to 0.6 s, 0.8 s on the first ever visit |

Targets (for a real headset): 3 s on a second visit, met here except for a house that hasn't been visited yet; 7 s on a first ever visit,
**missed**. When another job was using the computer the "now" times rose to 2.0 to 6.8 s: a slower headset may well be like that.
