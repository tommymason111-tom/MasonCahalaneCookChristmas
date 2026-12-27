# Christmas Day at Nan's: notes for Claude

A family Christmas party game in plain HTML and JavaScript (three.js r170 and cannon-es from a CDN, no build step) for the
Meta Quest browser (WebXR), phones and computers. It's set up like the Mason Family Boxing Day Quiz, without a quiz (title → who are you →
which house → what to play → summary → in) and built on Ronnie Simulator's engine (its ragdolls, gait, physics, hands,
food and level kit), so it looks and moves like Ronnie Simulator. Read `README.md` for what's in the game.

## Branch and versions

- Work on `main`. Commit and push everything. Don't open pull requests unless asked.

## Versions

Every update bumps the version (like Ronnie Simulator).

- **To bump:**
  1. Edit `GAME_VERSION` in `js/xmas/menu.js`, add its time to `GAME_WHEN` and its notes to the top of `GAME_UPDATES`
     (shown under the settings cog on the title screen).
  2. Run `python3 tools/stamp.py`. This writes `version.json` and the `?v=` cache-busters in `index.html` (each file's
     `?v=` is its own content hash, so only changed files are re-downloaded; `sw.js` keeps the fingerprinted scripts and
     the pinned CDN libraries cached on the device).
- Every page load checks `version.json` and reloads itself into a newer version, so players are moved onto it as soon
  as they open the game.

## Developer mode

- Settings cog → DEVELOPER MODE. The code is `SPROUT` (not case-sensitive). A wrong code locks it on that device
  (`localStorage xm_dev_locked`). Then pick a house: it starts Free Roam with `sessionStorage xm_dev` set.
- The panel (`js/xmas/devmode.js`, the >_ DEV button): PLACES (the house's zones), PEOPLE (pick somebody: the two
  things they ask for a hand with, bring, say a line, fling; and line everybody up. The headset's board, `testroom.js`, has the same:
  both read `js/xmas/devpeople.js`), FOOD (any food into your hand), TOOLS (walk through walls, speed, slow motion (`window.__timeScale`), stats,
  quality), SOUNDS, GAMES (start any mode / house / character with dev kept on; Feed Nan's hunger and clock).

## The family (real people: keep the jokes affectionate)

- The Masons: Tommy, Charli, Karen, Paul. The Cahalanes: Lisa, Michael, Sophie, Jimmy. The Cooks: Joan (Nan); Grandad is Robert Cook (Nan's husband: his office was on the left of Tewkes Road from the living room, and he built the big gate on the decking). Keep anything about him warm and respectful. The owner doesn't want a quiz.
- Karen and Lisa are sisters; Joan is their mum. Lisa works at Asda and looks after Michael, who annoys her. Michael is a
  retired postman who had a brain injury: never joke about the injury. Sophie works in London and goes out with her
  girlfriends. Jimmy is very tall, loves games and his PC, and works in a school where the kids love him. Joan is shorter,
  gets hangry, loves chocolate and lives at Sandy Bay (an over-50s/60s park) with lots of friends there. Nan is very nice:
  keep her lines kind. She doesn't have an armchair, and she doesn't like being called grandma (it's Nan). Her emoji is 🍫.
- Paul loves a bargain (and fixing things cheap rather than buying new) and works for BT. Karen stays at home and does
  cleaning for people as a job (very tidy, OCD-clean). Charli works in London in insurance, goes travelling, and once went on
  a girls' group trip with people she didn't know. Tommy has a girlfriend, Tasha. Sophie goes for drinks and on holidays
  with her girls. Jimmy has a gaming PC. Sophie and Charli are single, and their mums and Nan try to set them up (Nan tried
  to set Sophie up with someone's son at Sandy Bay).
- Pets: the Cahalanes have Teddy (a white poodle, Lisa's baby). Two much-loved dogs have passed away: the Masons' Max (a
  small Shih Tzu with funny eyes who barked at everything) and the Cahalanes' Archie (a black dog who loved lying in the
  sun). Remember them fondly only (photos, a kind word); never a joke at their expense.
- Nan's old house: 10 Tewkes Road, Canvey Island (the owner asked for it and its street to be copied as they really are).
- Who they are, their lines, models and heights: `js/xmas/family.js`.

## Where things are

- `index.html`: the page, menus, HUD styles, touch-control styles.
- `js/xmas/menu.js`: the front end (and the version, update notes, settings cog and developer-mode code). `?go=1&me=tommy&place=sandybay&mode=roam` skips straight in (modes: hangry, fling, roam).
- `js/xmas/main.js`: builds the house, the family, food, touch/VR controls, eating, hits, the loop. `window.XM` is the
  debug object (`XM.sim(dt)`, `XM.cast`, `XM.player`, `XM.room`, `XM.mode`, `XM.THREE`).
- `js/xmas/games.js`: `NanHunger` (Nan's hangry meter, used by every mode), Feed Nan (`hangry`), Fling the Family (`fling`).
- `js/xmas/hud.js`: objective line, hangry meter, toasts, pause, results (phone/computer).
- `js/xmas/nantalk.js` (the conversation) and `nanmic.js` (the microphone and the browser's question): talking to Nan out loud in Free Roam, through an ElevenLabs agent in the owner's account. Never put a key in here, and never
  test on the real line (it's by the minute, and only so many a day): `window.__nanLine` points it at a pretend one. The microphone's only open while the ear's showing. The locked voice in `nanmic.js` stays locked.
- The headset's own menus (nothing in VR uses the web page): `js/xmas/vrwait.js` (Nan's hallway: where you choose, and wait while a
  house is built), `vrmenu.js` (the cards on the ribbons: start, who, house, what to play; how to play; the bulbs round the door),
  `vrhouse.js` (inside a house: pause, results and the family board, comfort, notes, the wrist card, Nan's meter, the lights
  on the floor and the sign, the hop), `vrparts.js` (the cards, buttons, glow, gold pointer), `vrcards.js` (paper, holly, fonts), `vrhall.js` (the hallway), `vrcomfort.js` (walking
  speed, turning, sitting, the blink), `readout.js` (the test readout on the right wrist). Changing house, game or player
  never leaves VR or loads the page again: `switchTo()` in `main.js`. Anything held for one house must be let go in `clearHouse()`.
- `js/xmas/ways.js`: the way to the food in Nan's Hangry (the lights on the floor in the headset, the arrow on a phone or
  computer). A 10 cm map of where you can walk, made from the room's own blockers (the ones that stop the player), so a
  route never goes through a wall; doors aren't walls (it says to open a shut one). If you add furniture, give it a
  blocker and the route goes round it. `Gps` in `feednan.js` uses it; `vrhouse.js` draws the lights. (`js/nav.js` is the family's own.)
- `js/xmas/antics.js` (everybody's own tricks: yours on Q / the gold button / B, theirs on each other and you in Free Roam, and batted back in Nan's Hangry through `favours3.js`), `antics_props.js`
  (their things, made a bit at a time before anybody wants them), `antics_poses.js`, `antics_say.js` (their lines), `antics_sound.js`. `js/xmas/clout.js`: what counts as hitting somebody with your hands in the
  headset. `js/xmas/gadgets.js`: Tommy's gadgets in his card and his chatter (added to family.js's, so the ready-made packs needn't be made again).
- `js/xmas/favours.js` (how somebody stops you in Nan's Hangry, and everyone's first job for you), `favours2.js` (their second) and `favprops.js` (what they
  hand you). Every job has to work by hand in the headset, by tapping the thing itself on a phone, and with the one button.
  Michael's handshake is `favshake.js`; `favhands.js` puts somebody's hands exactly somewhere (his in yours, Jimmy's on his game).
- `js/xmas/carols.js`: the synthesised carol music box.
- `js/xmas/xfood.js`: the Christmas food and drink (added to `config.js` FOODS and `foods.js` EXTRA_GEO).
- `js/levels/sandybay.js` (Nan's new house) and `js/levels/tewkes.js` (Nan's old house): built with `js/levels/kit.js`.
  Each returns the room object plus `zones`, `quiz { host, seats, tv, stand }` (the lounge's seating: host = Nan's seat on the sofa, nearest her chocolate), `dinner`, `kitchen`, `stash`, `tree`,
  `drinks`, `lawn`, `gardenStart`, `start`, `indoors()`.
- The whole of Sandy Bay round Nan's: `js/levels/park.js` (64 m squares streamed as you go, and one far view of everything past them),
  `park_homes.js`, `park_builds.js` (the clubhouse and the rest), `park_bits.js` (flowers, grass, far-off trees and cars), `park_mat.js` (its one
  material), `parkmap.js` and `parkroads.js` (written by tools). It's made from the plan by `tools/parkmap/` (`make.py`, then `bundle.py`; `roads.py`
  for the sat navs' road map) into `assets/park/`.
- `js/xmas/drive.js`: driving the family's four cars. `js/xmas/satnav.js`: their sat navs (Nan's house or the clubhouse).
- `assets/ready/`: ready-made files that make loading quick. Run `node tools/ready.mjs <folder with three and cannon-es>` last, after any change to
  js/ or assets/, then commit what it writes.
- Engine (from Ronnie Simulator): `ragdoll.js` (models skinned onto 11 bodies; `rigMap` maps a rigged model's bones by name),
  `character.js`, `squad.js` (SquadMember: the family are registered into SQUAD), `gait.js`, `player.js`, `touch.js`,
  `hands.js`, `foods.js`, `physics.js` (`physfast.js`: cannon-es's own sums, without the ones that can't matter), `audio.js` (all sound is synthesised), `quality.js`, `perf.js`.

## Models

- `assets/family/<id>.glb` (2.48.37 on): all nine are new Tripo T-pose bodies with new Tripo heads put on (faces kept
  exactly; ~30-55k triangles). Each is one mesh with one material: the body's and the head's pictures side by side in one
  atlas (2048 each; any small extra pieces' pictures at 1024 in a row underneath), WebP, meshopt-compressed with float UVs
  (`gltfpack -cc -vtf`: quantised UVs break the engine's own texture lookups for the eyes, hair and dresses), 1 unit tall,
  facing +Z. `fit: true` scales them; joints marked with `bindFromMarks` (arms measured on the model, legs from the
  crotch), `softShoulders` / `neckR` for the T-pose, and `eyes: { L, R }` (each eye's middle on the model, found on a
  front-on picture of the face) because the automatic eye finder is thrown by these faces' lashes and shadows.
  Skirts: `skirt` (hem height), `skirtAll`; Sophie's legs `narrow`ed together. The old procedural people
  (`tools/makefamily.*`, `js/xmas/procbinds.js`) are kept for reference only.
- **After changing any model in `assets/family/`, run `node tools/maketex.mjs [id ...]`** (needs `pip install astc-encoder-py
  pillow numpy` and `npm i meshoptimizer@0.22.0`), then `tools/stamp.py`. It writes `assets/family/astc/`: the shape alone, and
  the pictures as ASTC, which phones' and headsets' graphics chips read without unpacking (`js/famtex.js`). Without it a 4096
  atlas takes 48 MB a picture, twice a person, on the page and again on the chip: 1.4 GB in all, and an iPhone closes the page.
  Computers still use the GLB's own WebP. `?tex=webp` / `?tex=astc` force one or the other. Read a character's picture with
  `picOf(map)`, never `map.image`.
- Memory on phones and headsets: `js/letgo.js` (canvases let go of once they're on the chip), `js/xmas/blackbox.js` (where
  the game had got to, if it closed by itself: a report under the settings cog).
- A rigged model (Mixamo, Meshy/Tripo auto-rig, Character Creator) dropped in keeps its own weights. It still needs its
  `bind` joints in family.js (shoulder, elbow, fingertip, hips, knees, neck, top of head, in metres on the model).
- **Legs and clothes** (`js/legs.js`, `tools/legs.md`): everyone's clothes and legs but Jimmy's are separate pieces inside their `.glb`, marked in
  its `_HEADW` attribute. **Fingers** (`js/xmas/fingermarks.js`): where each finger is on each hand; make them again if a hand or the arm marks change.
- **Shoulders** (`js/shoulders.js`, `js/xmas/shoulders/<id>.js`): the scans stood with their arms out, so arms hanging down used to
  bunch the shoulder into a ball and make everyone look stocky. How each person's shoulders bend is worked out off the device by
  `tools/shoulders.py` (its notes say how) and put into the skin once, as they're skinned. **After changing a model's shoulders or
  sleeves, or anyone's `sh` / `el` marks in family.js, run `tools/shoulders.mjs` then `tools/shoulders.py`**, then `tools/stamp.py`
  (with the wrong marks the file is left out and the console says so). `?shoulders=0` shows them without it.
  `handRoom` there also measures how far out each forearm hangs so the hands rest beside the hips (`rag.handOut`, used by character.js and gait.js).
- Views: `tools/scanview.html?m=<id>` (a model front-on with a grid), `tools/levelview.html?place=<id>&cam=x,y,z&look=x,y,z`.

## Rules from the owner

- Don't lower visual quality to fix performance. Find a smarter fix.
- Never commit copyrighted songs or audio files.

## Testing

Headless Chromium with Playwright (pre-installed: `require('playwright')`), launched with
`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Route the `three@0.170.0` and `cannon-es@0.20.0` CDN
requests to local copies (`npm pack three@0.170.0 cannon-es@0.20.0`) and serve the repo. Load
`index.html?go=1&me=tommy&place=sandybay&mode=roam`, wait for `body.ready`, click `#play-flat`, then
`XM.renderer.setAnimationLoop(null)` and step with `XM.sim(1/30)`. Test on a phone held upright first (390×844 with touch),
then the Quest (WebXR emulator), then PC. Run `node --check` on changed files and look for page errors.
