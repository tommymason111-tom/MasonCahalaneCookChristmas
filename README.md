# Christmas Day at Nan's 🎄

A family Christmas party game for **Meta Quest 3** (WebXR) that also plays on **phones, tablets and computers**.
It's Christmas Day. Everyone's round Nan's. Dinner's at two, and Nan gets hangry at 2:01.

It's set up like *The Mason Family Boxing Day Quiz* (the menus and flow, no quiz) and runs on *Ronnie Simulator*'s engine: the same ragdolls, walking
and running, physics, hands, food and detailed levels.

## Play it

It's a static website with no build step. Host the folder anywhere that serves HTTPS (GitHub Pages works):

1. On GitHub: **Settings → Pages → Deploy from a branch → `main` / (root) → Save**.
2. Open the Pages address on the Quest 3 browser and press **PLAY IN VR**, or on anything else press **PLAY ON THIS SCREEN**.

Local test: `python3 -m http.server 8000` in this folder, then open `http://localhost:8000` (WebXR needs HTTPS or localhost).

## Starting a game

1. **Title** → PLAY.
2. **Who are you?** Any of the nine:
   - **The Masons**: Tommy, Charli, Karen, Paul
   - **The Cahalanes**: Lisa, Michael, Sophie, Jimmy
   - **The Cooks**: Joan (Nan)
3. **Which house?**
   - **Sandy Bay**: Nan's park home at 7 Wave Road, with a lounge, kitchen-diner and conservatory, two sheds in the back
     left-hand corner of her garden and a long hedge behind (Fling the Family is played down the green). Round it is the
     whole park, laid out from its own map: every road and home, the clubhouse, the pool, the reception, the lake and the
     sea wall. Walk it or drive it; it loads a piece at a time as you go.
   - **Tewkes Road**: Nan's old house, the family home where Karen and Lisa grew up, with the front room, the gas fire,
     the dining room, the kitchen, a long back garden and the height marks on the door frame.
4. **What are we playing?** (below), then a quick summary, and you're in.

## Game modes

| Mode | What it is |
|---|---|
| 🍫 Nan's Hangry | Nan's Hangry-o-Meter runs across the top of the screen. She says what she wants (Quality Street, a Baileys, a J2O from the outside fridge...), a pop-up says where it is and the GPS takes you there. Give it to her or throw it (she catches it); the wrong thing makes her crosser. Fill her right up to win (the clock is your score); max her out and she has to have a sit down. Every 15-30 s one of the family stops you: Nan's phone, Teddy's run off, Michael's stick, Teddy bowls you over, Karen's floor, Paul's telly, Charli's photos, Sophie's selfie, Jimmy's level. No eating, no grabbing Nan. (`js/xmas/feednan.js`) |
| 🚀 Fling the Family | Out in the garden. Everyone's lined up beside a long-jump run-up. GRAB whoever's up, SPRINT down the run-up and THROW at the white line: the faster your run-up the further they go, plus a bit for letting go right at the line (a foot over it is a NO THROW: one more go). A measuring tape runs down the lawn and a sign goes in the grass where each person lands, with their name and the distance. Furthest fling wins. In VR: grip, run, swing and let go. |
| 🎁 Free Roam | No timer. Eat everything, pull crackers (a BANG and a terrible joke), sit on any sofa or chair, pick people up and carry them about, pick up the odds and ends (and have a proper look at the photos), drive the four family cars, annoy Michael. Everybody's got a trick of their own (Tommy's gadgets, Lisa's trolley, Nan's chocolate tin bowling...): they'll do them to each other, and to you, so bat them back. |

## The family

| | Who | |
|---|---|---|
| 😎 | **Tommy** | Karen and Paul's son. Marketing in London. Loves a gadget. Could rebrand Christmas. |
| 📱 | **Charli** | Tommy's sister. Insurance in London; always off travelling. "I literally said that." |
| 🍷 | **Karen** | Joan's daughter, Lisa's sister. Very tidy; cleans for people as her job. |
| 🙋 | **Paul** | Karen's husband. Fixes everything on the cheap, loves a bargain, works for BT. Argues too. |
| 🛒 | **Lisa** | Joan's daughter, Karen's sister. Works at Asda. Looks after Michael, who annoys her. |
| ✉️ | **Michael** | Lisa's husband. Retired postman; still can't walk past a letterbox. |
| 🍸 | **Sophie** | Lisa and Michael's daughter. Works in London, out with the girls; loves a brunch. |
| 🎮 | **Jimmy** | Lisa and Michael's son. Very tall. PC gamer. Works in a school where the kids think he's a legend. |
| 👵 | **Joan (Nan)** | Joan Cook. Lives at Sandy Bay with half the over-60s of Essex as her mates. Loves chocolate. Gets HANGRY. |

Their lines, heights and models are in `js/xmas/family.js`. Change anything to make it truer (or ruder).

### Talking to Nan

In Free Roam, walk up to Nan, look at her and just talk: she answers out loud, making it up as she goes. The green ear by her head means her ear (and your microphone) is open. B on the right controller (T or B on a keyboard, or the label by her on a phone) turns her ears off and on, and so does Settings, TALK TO NAN.
Nobody's asked about the microphone on the title page. A headset asks once, when you first stand by her and look at her (no answer from in there? Come out of VR and say yes; from then on the title page has a line to tap as well). A phone or a computer asks when you first press "Talk to Nan" by her. Say no and everything else is just as it was. Her answers come from an ElevenLabs agent (`js/xmas/nantalk.js`, `js/xmas/nanmic.js`): there's no key in here, and the agent only answers this game's own web address, so many talks a day. When it can't be reached she says one of her ordinary lines.

## Controls

| | |
|---|---|
| **Quest (controllers)** | Grip: grab food, things or people. Let go mid-swing: throw. Bring food to your mouth to eat. Swing into someone: slap. Left stick: walk (click it to sprint). Right stick: turn. A: jump. B: your own trick. X: sit down in the seat you're by (move to stand up). Either one: get in the car you're by. **Y: the menu** (next player, change game, comfort, take me back). Point the gold beam and pull the trigger to choose from a card. Look at your left wrist for what Nan wants. |
| **Quest (hands)** | Pinch to grab, the rest as above. |
| **Phone / tablet** | Joystick: walk. Drag: look. Tap food or a thing: pick it up. GRAB (lights up when you aim at someone or something in reach; turns into THROW while you're holding something). EAT / PULL / DRINK / GIVE only when you're holding something to eat. SPRINT. 🔍 ZOOM (or pinch); holding a photo it's LOOK. SIT by a seat. The gold button beside SPRINT: your own trick. Tap a person: nudge them (in Feed Nan, with food in your hand: give it to Nan). Fling the Family has just GRAB / THROW, JUMP and SPRINT. |
| **Computer** | WASD / arrows, drag to look, click to pick up, E to eat, F to grab / throw, Shift to sprint, Z or the mouse wheel to zoom, C to sit, Q for your own trick. Fling: Q to grab / throw, Space to jump. |

## The 3D models

The models are in `assets/family/`. Everyone is their real 3D scan: Tommy, Charli, Karen and Paul from the Boxing Day quiz,
and Lisa, Michael, Sophie, Jimmy and Joan from textured scans (cut down to 55k triangles each, with their textures).

**For the best models** (detailed, and no smearing when they move): a photo of each person standing in an A-pose (arms
30-45° out, hands open, feet apart), turned into a textured 3D model (Tripo, Meshy, Rodin), then **rigged** (the tool's
auto-rig, or Mixamo) and exported as a GLB with its skeleton. A rigged model keeps its own skin weights in the game,
so elbows, knees and shoulders bend cleanly. Upload them to `assets/incoming/` with the person's name.

## The things in the houses

The food, drinks, presents, ornaments, clothes, tools and furniture are modelled in Blender by code (`tools/things/`), each drawn
from scratch to match a photo of the real thing (the photos themselves aren't in the game). Each one is shaped in full detail, then
that detail is baked into a picture on a light shape, so it looks detailed and runs smoothly. `tools/things/run.sh <file>.py <id>`
makes one, `pack.py` packs them all into `assets/things/` (one set for both houses and one for each: `sets.json`), and
`js/things.js` loads them. `js/xmas/remade.js` says which thing in the game wears which model, and `js/levels/stand.js` puts the
furniture in place. If a model can't be loaded the game draws the simple one it had before.

The floors, walls, brick, paving and grass are seamless pictures made the same way (`tools/surfaces/`, packed into
`assets/surfaces/`, loaded by `js/surfaces.js`), laid plank for plank and tile for tile. The park's homes and buildings, and the
map cut into squares that load as you come near, are in `assets/park/` (`js/levels/park.js`, `park_homes.js`, `park_builds.js`,
`parkmap.js`; made by `tools/parkmap/` and `tools/things/`).

## The clubhouse, and things that work by hand

At Sandy Bay you can walk into the clubhouse, where the regulars are. Point and press in the headset (or use your hands), tap on
a phone or computer. `js/xmas/club_things.js` holds the list and `js/levels/clubin.js` builds the room.

- **Pool**: a whole game against one of the family, a regular or whoever's next to you, with fouls, turns and a winner
  (`pool*.js`).
- **The bar**: pull a pint, or make a drink from the menu a step at a time (`bar*.js`).
- **Darts, the tellies, the chairs, the doors, the lights, the jukebox and the fan heater** (`club_*.js`). The jukebox's songs are
  all long out of copyright and played by the game itself: there are no recordings.
- **Taps** run in both houses as well as behind the bar (`taps*.js`).

## The cars

Nan's Captur, Karen's EcoSport, Jimmy's Juke and Paul's BMW 630d GT are parked outside both houses and can be driven in Free Roam (`js/xmas/drive.js`):
walk up to one and press DRIVE (headset: A or X by the door). Forward to go, back to stop and reverse, sideways to steer, and the
same button gets you out. The sat nav takes you to Nan's or the clubhouse. Knock into
things and they move. The car stops for people, and goes straight through Teddy.
Tap the boot, the bonnet or a back door (headset: squeeze it, or point and press the trigger) and it opens; again and it shuts. Your own door
shuts behind you as you get in and out, and sat in the car a tap on a side window winds it down (`js/xmas/car_parts.js`).

### People out for a walk, and running into them

Three people (five on a computer) stroll round Sandy Bay's roads at a time, out of seven (`js/xmas/walkers_people.js`): along the edge, over to the
other side now and then, round the corners, stopping for a chat, and round anybody or any car in their way (`js/xmas/walkers.js`). They're neighbours like
the rest (`js/xmas/npc.js`). Drive into any of them faster than a crawl and they go over the bonnet, then get up and say what they think of it; about one in
three jumps clear. The family are left alone: the car stops for them.

### The neighbours' cars

In Free Roam some of the cars parked round Sandy Bay are out on the road (five at a time in the headset and on a phone, nine on a computer), with a neighbour at the wheel:
on the left, slowing for the bends, giving way at the junctions, stopping for anybody in the road, off their drives and home again (`js/xmas/traffic.js`; where
they go is `traffic_ways.js`, what they look like `traffic_look.js`). Come at one fast and it brakes, hoots and swerves on to the grass, and there's a fist shaken. Hit it and it
crumples and spins as yours does, then drives off grumbling. Each is one of the park's own (`park.cars`), borrowed and put back; the drivers are made by
`tools/things/drivers.mjs`.

### Out and about round the park

Also in Free Roam, once you've been outside a few seconds (`js/xmas/round/`): the neighbours on their mobility scooters (`scoot.js` drives them, `fleet.js` draws them), going
along the roads, racing each other, or doing laps of the clubhouse's car park; and others on foot (`stroll.js`): with a stick, a walking frame, a shopping trolley, in couples, and a
grown-up family with a football (`family.js`). `ways.js` is how all of them find their way along the roads, `people.js` who they are, `round.js` who's out just now (three or four
scooters and five people in the headset). They stop for you, go round what's parked, and give way to moving cars; cars give way to them. How they're stood and sat is baked like the clubhouse's crowd
(`tools/crowd/moves_round.js`, `moves_stroll.js`, `moves_family.js`). `js/xmas/kinds.js` says who's what: how strong, whether they'd stand up to you, and who they're with.

## Code map

```
index.html            the page: menus, HUD, touch controls (styles)
js/xmas/              this game: menu, main loop, family, Feed Nan + Fling, HUD, Christmas food, carols
js/levels/            the houses (sandybay.js, tewkes.js) and the level kit
js/*.js               Ronnie Simulator's engine (only the parts this game uses): ragdolls, gait, characters, player, hands, food, physics, audio, quality
assets/things/        the things in the houses, packed;  tools/things/: how they're made
assets/surfaces/      floors, walls and ground, packed;  tools/surfaces/: how they're made
assets/park/          Sandy Bay's homes, buildings and map squares;  tools/parkmap/: how the map's cut
assets/family/        the family's 3D models;  assets/hands/: hand models (WebXR Input Profiles, MIT)
assets/family/astc/   the same models with ready-made pictures for phones and headsets (tools/maketex.mjs makes them)
tools/                model maker, model and level viewers
```

## Version, updates and developer mode

The settings cog on the title screen shows the version, when it came out and every update; the game moves itself onto
the newest version when it's opened. DEVELOPER MODE (in the same box) is behind a code and opens a test panel in the
game: jump to any room, move or fling the family, any food into your hand, walk through walls, slow motion, stats,
every sound, and start any game from there.
