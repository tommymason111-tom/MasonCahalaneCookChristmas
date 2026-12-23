// The front end, set up like the Boxing Day quiz: title → who are you? → which house? → what are we playing? →
// a quick summary → in. Resolves window.xmasMenu with { me, place, mode }.
// Quick start for testing: ?go=1&me=tommy&place=sandybay&mode=roam
import { FAMILY, TEAMS } from './family.js';
import { last as lastClosed } from './blackbox.js';

// the game's version (bump this with each update: then run  python3 tools/stamp.py)
export const GAME_VERSION = '2.69.0';
const TEST = /\/quest\//.test(location.pathname);      // (the Quest test page, beside the real game: tools/questpage.sh)
// when each update came out (UK time)
const GAME_WHEN = { '2.69.0': '2026-12-23T15:50', '2.68.0': '2026-12-23T15:06', '2.67.0': '2026-12-23T14:23', '2.66.0': '2026-12-23T12:40', '2.65.0': '2026-12-23T11:44', '2.64.0': '2026-12-23T11:15', '2.63.0': '2026-12-23T09:05', '2.62.1': '2026-12-23T04:50', '2.62.0': '2026-12-23T04:40', '2.61.0': '2026-12-23T04:00', '2.60.1': '2026-12-23T01:26', '2.60.0': '2026-12-23T01:09', '2.59.0': '2026-12-22T20:10', '2.58.0': '2026-12-22T19:05', '2.57.0': '2026-12-22T18:50', '2.56.0': '2026-12-22T18:10', '2.55.1': '2026-12-22T17:20', '2.55.0': '2026-12-22T17:00', '2.54.0': '2026-12-22T15:45', '2.53.0': '2026-12-22T14:10', '2.52.0': '2026-12-22T13:50', '2.51.0': '2026-12-22T13:25', '2.50.1': '2026-12-22T11:35', '2.50.0': '2026-12-22T11:00', '2.49.1': '2026-12-22T10:00', '2.49.0': '2026-12-22T09:30', '2.48.40': '2026-12-22T04:30', '2.48.39': '2026-12-22T01:30', '2.48.38': '2026-12-22T01:00', '2.48.37': '2026-12-14T16:00', '2.48.36': '2026-12-07T20:00', '2.48.35': '2026-12-07T19:00', '2.48.34': '2026-12-07T18:00', '2.48.33': '2026-12-07T17:00', '2.48.32': '2026-12-07T16:00', '2.48.31': '2026-12-07T15:00', '2.48.30': '2026-12-07T14:00', '2.48.29': '2026-12-07T13:00', '2.48.28': '2026-12-07T12:00', '2.48.27': '2026-12-07T11:00', '2.48.26': '2026-12-07T10:00', '2.48.25': '2026-12-07T09:00', '2.48.24': '2026-12-07T08:00', '2.48.23': '2026-12-07T07:00', '2.48.22': '2026-12-07T06:00', '2.48.21': '2026-12-07T05:00', '2.48.20': '2026-12-07T04:00', '2.48.19': '2026-12-06T21:00', '2.48.18': '2026-12-06T20:00', '2.48.17': '2026-12-06T19:00', '2.48.16': '2026-12-06T18:00', '2.48.15': '2026-12-06T17:00', '2.48.14': '2026-12-06T16:00', '2.48.13': '2026-12-06T14:00', '2.48.12': '2026-12-06T13:00', '2.48.11': '2026-12-06T11:00', '2.48.10': '2026-12-06T10:00', '2.48.9': '2026-12-05T18:00', '2.48.8': '2026-12-05T16:00', '2.48.7': '2026-12-05T14:00', '2.48.6': '2026-12-05T13:00', '2.48.5': '2026-12-05T12:00', '2.48.4': '2026-12-05T11:00', '2.48.3': '2026-12-05T08:00', '2.48.2': '2026-12-05T01:00', '2.48.1': '2026-12-05T06:00', '2.48.0': '2026-12-04T23:00', '2.47.0': '2026-12-04T03:00', '2.46.1': '2026-12-03T22:00', '2.46.0': '2026-12-03T21:00', '2.45.2': '2026-12-03T18:00', '2.45.1': '2026-12-03T12:00', '2.45.0': '2026-12-02T12:00', '2.44.0': '2026-12-01T18:00', '2.43.0': '2026-11-29T12:00', '2.42.1': '2026-12-01T14:00', '2.42.0': '2026-11-29T12:00', '2.41.0': '2026-12-01T12:00', '2.40.0': '2026-11-29T12:00', '2.39.0': '2026-11-29T12:00', '2.38.0': '2026-11-29T12:00', '2.37.0': '2026-11-29T12:00', '2.36.10': '2026-12-01T12:00', '2.36.9': '2026-12-02T15:00', '2.36.8': '2026-11-30T11:00', '2.36.7': '2026-12-02T13:00', '2.36.6': '2026-11-30T10:30', '2.36.5': '2026-11-30T10:00', '2.36.4': '2026-11-30T22:30', '2.36.3': '2026-11-30T22:00', '2.36.2': '2026-12-01T22:30', '2.36.1': '2026-11-30T16:00', '2.36.0': '2026-11-30T09:00', '2.35.1': '2026-12-01T22:00', '2.35.0': '2026-11-29T12:00', '2.34.2': '2026-11-30T20:00', '2.34.1': '2026-12-01T19:00', '2.34.0': '2026-12-01T18:00', '2.33.3': '2026-12-01T16:00', '2.33.2': '2026-11-30T15:30', '2.33.1': '2026-11-30T15:00', '2.33.0': '2026-12-01T12:00', '2.32.2': '2026-12-01T10:00', '2.32.1': '2026-11-30T06:30', '2.32.0': '2026-11-29T12:00', '2.31.3': '2026-11-30T06:00', '2.31.2': '2026-11-30T05:00', '2.31.1': '2026-11-30T14:00', '2.31.0': '2026-11-29T12:00', '2.30.2': '2026-11-30T12:00', '2.30.1': '2026-11-30T18:30', '2.30.0': '2026-11-30T18:00', '2.29.4': '2026-11-30T12:30', '2.29.3': '2026-11-30T12:00', '2.29.2': '2026-11-30T10:30', '2.29.1': '2026-11-30T10:00', '2.29.0': '2026-11-29T12:00', '2.28.0': '2026-11-30T13:00', '2.27.2': '2026-11-30T00:30', '2.27.1': '2026-11-30T00:00', '2.27.0': '2026-11-30T09:00', '2.26.1': '2026-11-29T23:00', '2.26.0': '2026-11-30T12:00', '2.25.0': '2026-11-29T12:00', '2.24.2': '2026-11-30T03:00', '2.24.1': '2026-11-29T22:00', '2.24.0': '2026-11-29T12:00', '2.23.4': '2026-11-30T03:00', '2.23.3': '2026-11-30T01:00', '2.23.2': '2026-11-30T02:00', '2.23.1': '2026-11-29T21:00', '2.23.0': '2026-11-29T12:00', '2.22.1': '2026-11-29T20:00', '2.22.0': '2026-11-29T23:00', '2.21.3': '2026-11-29T22:00', '2.21.2': '2026-11-29T21:00', '2.21.1': '2026-11-29T19:00', '2.21.0': '2026-11-29T20:00', '2.20.0': '2026-11-29T12:00', '2.19.4': '2026-11-29T18:00', '2.19.3': '2026-11-29T18:00', '2.19.2': '2026-11-29T17:00', '2.19.1': '2026-11-29T16:30', '2.19.0': '2026-11-29T12:00', '2.18.2': '2026-11-29T15:30', '2.18.1': '2026-11-29T14:30', '2.18.0': '2026-11-29T13:30', '2.17.1': '2026-11-29T13:00', '2.17.0': '2026-11-29T09:00', '2.16.1': '2026-11-29T11:30', '2.16.0': '2026-11-29T11:00', '2.15.1': '2026-11-29T00:20', '2.15.0': '2026-11-29T06:00', '2.14.0': '2026-11-29T08:00', '2.13.2': '2026-11-29T00:05', '2.13.1': '2026-11-28T23:59', '2.13.0': '2026-11-29T06:00', '2.12.0': '2026-11-29T05:30', '2.11.0': '2026-11-29T03:30', '2.10.0': '2026-11-29T04:30', '2.9.0': '2026-11-29T03:00', '2.8.0': '2026-11-29T02:30', '2.7.0': '2026-11-29T01:30', '2.6.0': '2026-11-29T01:00', '2.5.0': '2026-11-29T00:40', '2.4.0': '2026-11-29T00:20', '2.3.0': '2026-11-28T23:59', '2.2.0': '2026-11-28T23:30', '2.1.0': '2026-11-28T23:00', '2.0.5': '2026-11-28T22:20', '2.0.4': '2026-11-28T22:15', '2.0.3': '2026-11-28T22:00', '2.0.2': '2026-11-28T21:30', '2.0.1': '2026-11-28T21:00', '2.0.0': '2026-11-28T20:00', '1.9.2': '2026-11-28T18:00', '1.9.1': '2026-11-28T17:00', '1.9.0': '2026-11-28T16:30', '1.8.0': '2026-11-28T15:00', '1.7.0': '2026-11-28T13:30', '1.6.0': '2026-11-28T11:50', '1.5.1': '2026-11-28T11:15', '1.5.0': '2026-11-28T10:40', '1.4.0': '2026-11-28T10:33', '1.3.0': '2026-11-27T22:02', '1.2.0': '2026-11-27T17:04', '1.1.0': '2026-11-27T16:02', '1.0.0': '2026-11-27T15:51' };
// what's new (newest first): shown under the settings cog
const GAME_UPDATES = [
  ['2.69.0', ['🏁 TURBO in all three cars: a gear lever beside you. Pull it back to 2x and the car goes twice as fast, right back to 3x and it\'s three times as fast. In a headset, grab it and pull; on a phone, drag it or tap 2x or 3x; on a computer, press T', '🚪 The real entrance\'s black gates are where they should be: across the road up to the homes, with the hedge joined up to them', '🗺️ The sat nav\'s Clubhouse stop is in its car park, by the doors (it was taking you into the parked cars)']],
  ['2.68.0', ['🐩 Point at Teddy to get his attention. Then pick something up, and his eyes and head follow it. Throw it and he runs to fetch it, whether it\'s a ball, a cushion or a member of the family (he leaves chocolate and mince pies alone: they\'re bad for dogs). Take too long and he\'ll tell you about it', '🔊 Teddy barks, yips, whines and growls', '🌤️ A deeper blue sky over Sandy Bay, with real drifts of cloud', '🚪 Just inside the real entrance: a low hedge, so you can see the homes, and cars on the drives', '🧱 Grittier block paving by the clubhouse, greyer roads and a bluer pool']],
  ['2.67.0', ['🐩 Teddy is all new, made from Tommy\'s own model: he blinks, pants, wags his tail and moves like a real dog. Stroke him, tickle his tummy, ask for a paw, throw his ball or pick him up for a cuddle', '🏛️ The clubhouse is copied from photos, and you can walk in: the bar, the round tables, the stage and the bingo', '🏊 The pool, its terrace, the loungers and the blue walls are made again from the photos', '🚪 The park\'s real entrance is there: black gates, lanterns, brown fences and the 5 MPH signs', '☀️ A bright, golden sun over Sandy Bay, with a blue sky and long shadows', '🌳 New trees, reeds and bushes: tall poplars, willows and golden reeds along the water', '🧱 Grass with clumps and patches, worn roads, weathered roofs and walls all over the park']],
  ['2.66.0', ['🥽 In a headset you can steer for real: press MANUAL on the dashboard, squeeze the steering wheel with one hand or two and turn it. Right trigger to go, left trigger to brake and go back. AUTOMATIC is the walking stick, as before. A card shows you how each time you get in', '💧 The river at Sandy Bay is a proper dike now: it sits down between two banks, with the road carrying straight on over the top', '🌊 A grassy hill goes up to the sea wall. Walk up it, look out over the beach, and take the steps down to the sand', '🚪 Sandy Bay is gated: smart grey see-through gates that slide open as you come, and a leafy hedge all the way round', '🚗 Cars can go off the road: over the grass, up the hill and down the dike\'s banks, tipping with the ground. They\'re slower on grass, and the sat nav points you back to the road. At Tewkes Road they can go up on the pavement', '🪧 There\'s a sign with the road\'s name at both ends of every road']],
  ['2.65.0', ['🙋 Everyone in Nan\'s Hangry has a second job for you: level Karen\'s picture, shake Sophie\'s cocktail, pump up Paul\'s £3 snowman, stamp Charli\'s passport, learn Jimmy\'s secret handshake, find Tommy a TV signal, sort Michael\'s post, wind Lisa\'s tinsel, put Teddy through his tricks and pour Nan a cup of tea', '📸 Take Sophie\'s photo and the one that comes up on the phone is the picture you actually took', '🍫 Nan\'s hangry-o-meters are proper brass and wood ones now, on the kitchen walls, on your screen and on the card in the headset', '🖼️ Picture frames, the signs in Fling the Family, the arrows and markers, Michael\'s stick, and the doors and parked cars at Tewkes Road have all been made again in detail', '🌱 Real blades of grass on the lawns round your feet', '✋ Palms match the rest of everyone\'s skin', '📱 On a phone, what people say isn\'t covered up while you\'re helping them']],
  ['2.64.0', ['🗺️ The sat navs in the cars work: they take you to Nan\'s house, or to the clubhouse if you\'d rather. Touch the button on the screen with your finger in the headset, or tap it on a phone', '🏘️ You can see right across Sandy Bay now, over the roofs to the fields and the sea wall, instead of it fading into mist', '🛣️ Every road has a straight, clean edge, with the drives squared off', '🌷 The gardens and the land are filled in: flower beds, hedges, fences, sheds, pots, long grass, footpaths and lots more trees']],
  ['2.63.0', ['🏘️ Sandy Bay looks like the real park now, copied from photos of it: white and cream homes with boarded panels behind the windows, dark brick underneath, and black decks with glass round them', '🛣️ The roads too: double yellow lines, a white 5 painted in an oval, low lights along the grass, and grey herringbone drives', '🏊 The pool has its pale stone edge with the grass right up to it, and bluer water', '💬 Speech bubbles no longer show through the walls from right down the road']],
  ['2.62.1', ['✨ The golden glow round food is a soft pool of light on the table now: it used to be cut off in a straight line',
    '🐾 Steps: people put their feet down on a step or just short of it, not with their toes inside it, and Teddy climbs with his front paws first and then the back ones']],
  ['2.62.0', ['🦃 Everything else you can see has been remade in detail: the turkey on the island, the Asda bag, the laid tables with their plates, crackers and paper hats, the red bread bin, and what\'s in the cupboards, drawers, fridges and wardrobes', '🛋️ The rest of the furniture and fittings too: lamps, taps, radiators, door handles, towels, books, coats, shoes and the things on every shelf', '🧱 New floors, walls and ground in both houses: real carpet, wood, tiles, plaster, brick, paving, decking and grass', '🎄 The decorations, the garden plants, the street and the neighbours\' cars match', '☁️ The clouds at Tewkes Road no longer stop at a hard edge']],
  ['2.61.0', ['🏘️ The whole of Sandy Bay is there now, laid out from the park\'s own map: every road and home, the clubhouse, the pool, the reception, the lake and the sea wall. Walk it or drive it', '🏡 Ten kinds of home, in their own colours, with curtains and Christmas lights. Nan\'s is just as it was, at 7 Wave Road', '🌳 Trees, hedges and long grass that move in the wind, street lamps, benches and the neighbours\' cars', '⚡ Only what\'s near you is loaded, a piece at a time, so there\'s no more for the game to draw than before']],
  ['2.60.1', ['📱 The first game on a phone is much lighter: everyone and their photos come ready-made, and the big sharp pictures wait their turn', '🚗 The cars go up to 30 miles an hour now, slow themselves for bends and ease up to things instead of bumping them', '⌚ Sat in a car, the card on your left wrist shows how to drive it', '🦌 No more light-up reindeer in the road at Sandy Bay', '🎯 Things you throw land on cars, chairs, beds and bin lids just where you see them', '🏡 The houses are called Sandy Bay and Tewkes Road']],
  ['2.60.0', ['🎄 Nearly everything in both houses has been made again from your photos: the food and drink, the chocolates, the presents, coats and shoes, phones and controllers, tools, ornaments, the tree, the sofas and the rest', '🍫 Seven kinds of Celebrations and six kinds of present', '🛏️ A lot more detail in the beds, tables and chairs, bathrooms, kitchens, Grandad\'s office and the gardens', '🚗 Nan\'s, Karen\'s and Jimmy\'s cars are parked outside, inside and all, with their own number plates. Walk up to a driver\'s door and get in: the walking stick drives, and there\'s a horn', '❤️ A lovely new photo of Grandad on Nan\'s sideboard, next to Max and Archie', '🔎 The Quality Street tin and the tub of Celebrations dotted about have gone, and the cards and signs at Tewkes Road are quicker to draw']],
  ['2.59.0', ['🎯 Things you throw come down on what you can see: a table, a shelf, a roof or the floor. Nothing hangs in the air or spins on the spot', '🟣 Whatever you\'re holding in a headset keeps its shape, whichever way you tilt your hand', '🐩 Teddy\'s lead goes where you point it', '✉️ Michael always holds the cards out to you, and whoever a card\'s for always holds a hand out for it', '🧊 No more bits floating in the air when you open the fridge']],
  ['2.58.0', ['🧱 A solid floor in both houses: food, people, clothes, Teddy, his ball and anything you drop or throw land on the floor you can see, and nothing goes down through it', '🟣 The selection box is a proper tub of Heroes now, lid and all', '🐾 Feet turn to lie flat on the floor when somebody\'s been knocked over, and dresses and coats lie on it too']],
  ['2.57.0', ['🔧 Tidying up behind the scenes']],
  ['2.56.0', ['✨ In Nan\'s Hangry, what she wants has a gold line round it and nothing else glows, so it\'s plain which one it is in a full fridge', '🙋 The family come up to you far more often, and games last longer so everybody gets a turn. In a headset they\'ll ask while you\'re carrying Nan\'s food too: you\'ve another hand', '🧽 Karen\'s mop can be taken anywhere along it, there are always five footprints, and they need a proper rub', '⏳ Nan won\'t run out of patience while you\'re in the middle of helping someone', '🍬 In a headset, sweets and other light things fly much further when you throw them', '🚶 Walking and running are quicker in a headset', '🚪 The green on door handles is softer']],
  ['2.55.1', ['🧠 Changing house again and again doesn\'t leave the last one behind in the headset\'s memory']],
  ['2.55.0', ['🙋 In Nan\'s Hangry, whoever wants a hand turns up right in front of you, facing you. Nan gets up to ask, and Teddy\'s up on his back legs with his ball', '🎁 The family come up to you a lot more, and everyone has a go before anyone\'s back', '📺 They don\'t always ask the same thing: Nan might have lost the remote, her phone or her Christmas cards', '🔧 Starting again quickly can\'t leave anyone behind, or leave the hallway waiting']],
  ['2.54.0', ['🚪 In a headset, doors open by their handles: the handle lights up green when you can open it, and your hand takes hold of it. Point and pull the trigger, or walk up and pull', '👉 You pick up exactly what you point at, and it comes straight away', '✨ In Nan\'s Hangry, what she wants glows gold from right across the room, and so does the door it\'s behind. Nothing else does', '🥧 Food always has its own clear place: never inside other food, an ornament, a plate or a shelf, and it all stands properly on the table', '⏸️ In a headset, the menu stands further away and looks about half the size', '🎄 Smooth through the hallway door: everything the game needs is got ready while you\'re still choosing', '🧃 Nan\'s old drinks fridge has room in it again']],
  ['2.53.0', ['💪 In a headset, whoever you pick up moves smoothly in your hand, by the arm or round the middle, even with everyone crowded round', '💬 Speech bubbles and POW! words are painted off to one side, so nothing hitches when everybody talks at once', '🔤 Signs and speech bubbles work out their lettering quicker on everything, phones too']],
  ['2.52.0', ['📱 MENU comes up straight away on phones and computers: the game waits behind it, and nothing loads again', '🔁 Restart, and playing on in the same house as the same person, starts straight away too', '🏠 Choosing another house or person loads once instead of twice on a phone, and never leaves the page on a computer', '🎄 In a headset, the house is put together in smaller pieces while you choose, so the hallway keeps moving']],
  ['2.51.0', ['🙋 Nan\'s Hangry: the family don\'t stop you in your tracks any more. They turn up in front of you and hand you something to do: mop up muddy footprints for Karen, take Sophie\'s picture, pull Paul\'s fairy lights tight, pull a cracker with Charli, beat Jimmy\'s boss, swat the pop-ups on Nan\'s phone, deliver Michael\'s Christmas cards, fetch Teddy for Lisa, throw Teddy his ball, or find Nan\'s telly remote', '🎁 Lend a hand and they give you what Nan\'s after. You can always walk about, and you can always say no: just walk off', '✨ The lights on the floor only ever go where you can really walk: round the furniture, through the doors and up the steps, like a sat nav', '🥽 In a headset, what\'s hidden behind a wall isn\'t drawn, so looking round quickly is lighter work', '🎄 The hallway with the cards is left in peace while you choose, and either stick turns you round in it']],
  ['2.50.1', ['🚪 Smooth from the moment you\'re stood at the front door: everything\'s finished before it opens', '🤝 Grabbing, carrying and throwing people is much lighter work for the headset', '💡 The loading lights come on steadily, one by one', '🧱 No more bricks poking through Nan\'s old living room wall']],
  ['2.50.0', ['🎄 In a headset, everything\'s chosen from Christmas cards hung in the hallway: who you are, which house, what to play. The headset stays on the whole time', '👐 New hands with a gold beam to point with, and the fingers move', '🥧 Nan\'s meter floats over her, fairy lights on the floor lead to what she fancies, and a sign shows you what it is', '⏸️ Press Y on the left controller for the menu: next player, change game, comfort, or take me back if you\'re stuck', '🏆 A family scoreboard on an easel at the end of a game', '🖼️ A quick picture guide for anyone who\'s never used a headset']],
  ['2.49.1', ['🥽 In a headset, the edges of your view no longer go dark while you walk']],
  ['2.49.0', ['⚡ The house gets ready while you\'re still choosing, and everything runs with about a third less work for the headset', '🔁 Playing Fling or Free Roam again is instant, on phones and computers too', '😌 Easier on beginners: a gentle walking pace, and nothing ever tips or swings your view', '🪑 Sat on a chair? You\'re lifted to a stood-up height, so you can still see over the worktops', '💬 Speech bubbles show in the headset, and Nan\'s sign is right in front of you']],
  ['2.48.40', ['🧍 Everyone has natural, sloping shoulders instead of square, stocky ones', '🚶 Nobody stretches or tears when they walk any more: dresses, shorts, trousers, knees and shoes all stay in shape', '👗 Sophie\'s dress opens at the slits as she steps, with whole legs underneath', '✋ Everyone\'s fingers bend one by one like real hands, so Michael holds his stick and Paul holds his phone properly', '💪 No more pale lines on Jimmy\'s, Tommy\'s, Charli\'s and Karen\'s hands and arms']],
  ['2.48.39', ['🙂 Lisa\'s neck matches her face from every side, her head is the same size as everyone else\'s, and her collar stays still when she looks round', '📐 Tommy\'s head is straight and in the middle of his shoulders', '✨ No more lines on Tommy\'s, Paul\'s, Sophie\'s and Nan\'s necks', '💇‍♀️ Charli\'s hair is longer, front and back', '🌀 Karen\'s and Charli\'s long hair swings in one piece when they turn their heads instead of stretching']],
  ['2.48.38', ['📱 No more crashing on phones: the family\'s new models now take a small fraction of the memory, at the same full detail', '👗 Sophie\'s dress swings properly on phones too', '🔄 If your phone ever takes the graphics away (after a while in another app), the game starts itself again', '📋 If it ever does close by itself, the settings cog has a report to copy']],
  ['2.48.37', ['🧑‍🎄 Everyone has their new 3D model: new, sharper faces and bodies for all nine of the family', '😉 Their blinks follow their new eyes, and the menu pictures are made from the new faces']],
  ['2.48.36', ['👗 Sophie\'s dress swings as one smooth hem when she walks: no more tattered edge or a hole by her calf', '🛋️ Sitting down, her dress stays over her legs and no bits of it poke out round her knees']],
  ['2.48.35', ['👗 Sophie\'s black dress is all new from the hips down: it swings with her as she walks and the slit opens as she steps', '🦵 No more brown flaps round her knees: her legs stay inside the dress, sitting, walking and running']],
  ['2.48.34', ['👗 Sophie\'s black dress stays tidy round her knees when she sits, and no more black flame flicking out behind her leg when she walks', '🌸 Nan\'s ankles are neat under her flowery dress when she walks: no more bits of skin flapping off the hem']],
  ['2.48.33', ['👍 Lisa\'s left thumb bends smoothly when it swings right across her palm']],
  ['2.48.32', ['👍 Paul\'s left thumb bends as smoothly as before when he pinches a sweet']],
  ['2.48.31', ['😌 Closed eyes look smooth and natural on everyone, with no pale outline, and each lid fits Paul\'s, Jimmy\'s, Sophie\'s and Nan\'s eyes properly', '🏓 The table tennis bat is held by its handle, fingers wrapped round', '👍 The skin round the thumb bends more smoothly as it pinches']],
  ['2.48.30', ['🍬 Thumbs swing right across the palm, so everyone pinches their sweets, chocolate and mince pies properly instead of holding them with a gap', '😌 Blinks look like real eyelids coming down, shaped to each person\'s eyes, with soft edges and a little lash line']],
  ['2.48.29', ['👗 Sophie\'s knee no longer pokes through the front of her dress when she sits, and there\'s a leg under the dress where the scan missed one', '💃 Lisa\'s dress hem and ankles stay neat when she takes big steps: no more stretched bits between her feet']],
  ['2.48.28', ['🥽 In a headset at Nan\'s old house your head stops at the kitchen and utility wall cupboards, the cupboards over Nan\'s bed, the bath cabinet and screen, the headboard in the spare room, the dining room chandelier and the deck railing posts, instead of going inside them', '⛱️ The awning over the deck and the chandelier in Nan\'s room hang a little higher, so tall heads pass under them']],
  ['2.48.27', ['👣 Turning round on the spot, everyone steps round with their feet planted instead of their feet sliding', '🙆 Stretches, waves, scratches and laughs move smoothly, with no snap at the start or the end', '🦯 Michael walks steadily off the step at Nan\'s old house, no more little drops', '🦵 Sophie\'s and Nan\'s knees no longer bend backwards when they walk', '🤸 Anyone sent flying lies on the floor properly instead of sinking into it', '😌 Closed eyelids look rounder, with a crease and lashes, and Michael\'s close all the way', '🚶 If someone gives way in a crowd or Michael goes back for his stick, they carry on to where they were going']],
  ['2.48.26', ['🚪 At Nan\'s old house the whole family can walk into the garden room and back out again, and gather inside instead of stopping in the doorway', '🧱 No more peeking through walls, door frames, the front door, the blinds or the cupboards at Nan\'s old house', '🥽 In a headset you can\'t lean your head out through the front walls or windows any more']],
  ['2.48.25', ['🙌 Hands move smoothly when people talk, fidget or stop talking: no more arms snapping into place', '💪 Tommy, Charli, Karen and Paul lift their arms without their hands jumping']],
  ['2.48.24', ['😌 Everyone blinks now, a soft natural blink with their own eyelids', '🍫 Little things like a chocolate or a sweet are pinched between finger and thumb, and Michael keeps hold of his phone and chocolates', '✋ Paul\'s fingers stay round when he holds something', '👗 Nan\'s puff sleeves keep their pattern when her arms are down', '😊 Nan looks content when she\'s been fed, peckish in between, and only gets cross once she\'s properly hangry; Karen\'s mouth moves when she talks']],
  ['2.48.23', ['👗 Sophie\'s dress stays in one piece when she sits down: no more holes over her knees, and the dress keeps clear of her legs instead of her knee poking through it']],
  ['2.48.22', ['⚡ The family work out how to hold things quicker, so there\'s less for your phone or headset to do while they settle in']],
  ['2.48.21', ['👪 When everyone heads for the same spot they gather round it instead of queueing in the doorway', '🚶 People keep a body\'s width from corners on their way round Nan\'s old house too, so they don\'t get caught on them', '🪑 Someone on their way to a seat sits down before they start doing anything else']],
  ['2.48.20', ['🚀 When someone\'s flung and gets back up, their knees and legs stay on top of the floor instead of sinking into it', '👪 Two people never turn up standing in the same spot when the family arrives']],
  ['2.48.19', ['👗 Nan\'s and Sophie\'s dresses bend round their knees when they sit, so the hem lies smooth over their shins instead of folding into points']],
  ['2.48.18', ['👗 Sophie, Nan and Lisa sit down properly in their dresses now: the dress lies over their lap and down over their shins instead of hanging straight from the hips with their knees poking through', '✨ No more black and skin-coloured spikes round Sophie\'s slit dress when she sits, walks or runs, a neater hem on Nan\'s dress and no gaps by Lisa\'s trainers']],
  ['2.48.17', ['🍫 When you give Nan something in Feed Nan she now holds it up and has a nibble (or a sip) before it\'s gone', '✋ Everyone\'s fingers wrap properly round their mugs, glasses, phones and food now, with no gaps and nothing poking through', '☕ Karen can pick up her cuppa and her phone again']],
  ['2.48.16', ['🏠 Nan\'s new house has solid ceilings now, so anyone flung up in the air bumps their head instead of flying out through the roof', '🚪 Shut doors at Nan\'s new house open again for the family (and you) when they walk up to them', '🍳 One of the kitchen stools is tucked in a bit more, so there\'s room to get past the island to the sink and the back door']],
  ['2.48.15', ['🚶 When the whole family is moving about, people wait for whoever is in the doorway and get where they were going, instead of stopping a metre or two short']],
  ['2.48.14', ['🚪 At Nan\'s old house the big glass garden room doors open for you too when you walk right up to them, like the other doors in the house']],
  ['2.48.13', ['🏡 Nan\'s new house, checked all over: the family walk round the lamp post in the front garden and the corners of doors instead of getting stuck on them', '🚪 No slits of sky round the big glass doors in the living room or up in the end of the vaulted ceiling, and the lanterns by those doors moved so the doors fold back flat without hitting them', '🍳 The wooden ends of the kitchen units don\'t flicker any more, and the sherpa jacket on the floor isn\'t half sunk into it', '🛠️ Developer mode: every place you can jump to lands you in the room, not in a cupboard, a wall, a bed or the pool']],
  ['2.48.12', ['🪑 Nan\'s, Lisa\'s and Sophie\'s dresses sit properly: the whole dress moves as one piece of cloth over their knees, instead of tearing into points where it lay close to the legs']],
  ['2.48.11', ['🚪 At Nan\'s old house the family can get everywhere again: the big glass doors into the garden room open for them as they walk up, and the steps down off the decking are clear, so they wander out to the garden and down the side', '📚 Grandad\'s bookcase is open-fronted, so you can see his books', '🏠 Nothing flung hard enough goes up through the ceiling or the conservatory roof any more', '🛁 Nan\'s bottles stand on top of the bath, the towels sit on the bed and Grandad\'s photo stands on the sideboard (no more floating or sinking)', '📍 Developer PLACES drop you on clear floor, not in the middle of the dining table', '✨ No flicker under the doorway headers, or on the neighbours\' lawns across the road']],
  ['2.48.10', ['👗 No more see-through gaps in anyone\'s clothes or skin, from any angle', '💃 Dresses come cleanly away from legs when people walk, run and sit, instead of stretching into strands (Lisa\'s and Sophie\'s most of all)']],
  ['2.48.9', ['👉 Pointing looks like pointing: the first finger straight out and the others tucked in, and Paul, Karen, Charli and Tommy point with their arm out instead of up by their face', '🍫 When Nan drums her fingers she brings her hand up onto her tummy, so you can see it from across the room', '📱 Fingers curl round the edge of a phone instead of lying out flat']],
  ['2.48.8', ['☕ Fingers wrap round a mug one after another, little finger first, and the thumb closes on the other side to hold it (the same for phones and chocolate)', '👉 Pointing is one finger now, with the others tucked in; waves open the hand with a little flutter', '✋ Hands at rest curl naturally, each finger a bit more than the last, and nobody\'s two hands are quite the same', '🍫 Nan drums her fingers when she\'s waiting about, and more often when she\'s getting hungry']],
  ['2.48.7', ['The skirts\' swing is gentler: the hem can\'t fan out into a stretched panel or be flung out on a quick turn']],
  ['2.48.6', ['Lisa\'s, Sophie\'s and Nan\'s skirts swing now: the hem trails a little when they set off, swings on when they stop or turn, and is pushed out of the way by their legs instead of the legs coming through it']],
  ['2.48.5', ['Charli\'s arms come away from her sides properly now: no more dark webs from her arms to her waist or strands of hair pulled along when she lifts them']],
  ['2.48.4', ['✋ Hands that hold together: fingers no longer break into pieces when they curl, and there are no holes between them', '👍 Real thumbs and fingers: Nan, Lisa, Michael, Paul, Jimmy and Sophie each have a thumb and four separate fingers that bend at their own knuckles, so a mug or a bar of chocolate is held properly']],
  ['2.48.3', ['🩳 Michael\'s and Jimmy\'s shorts stay shorts when they bend their knees: no more bits of leg poking out under the hem']],
  ['2.48.2', ['🗣️ The family\'s mouths move when they talk, chew Nan\'s chocolate, laugh or yawn (gently, never gaping)', '🤷 Shoulders come up a little when someone gets bumped or laughs, and rise slightly with each breath (they used to dip the wrong way)']],
  ['2.48.1', ['🦴 Everyone has about four times as many bones as before (up to 105 each): rings of bones round the shoulders, waist, neck, wrists, hips, knees and ankles, and twist bones down the arms and legs, so a turned hand turns the forearm with it instead of twisting the wrist like a sweet wrapper', '🙂 Mouths open from the chin and lower lip only (the nose stays put), and a shrug lifts the top of the shoulders', '🫁 The chest breathes, the belly gives a little when someone lands, kneecaps show as a knee bends, and toes stay flat on the floor as the heel lifts']],
  ['2.48.0', ['🚶 The family move more like real people: they shift their weight and get ready before they set off, lean forward before they get up from a seat, and turn smoothly, looking where they\'re going first', '🫁 Everyone breathes in their own rhythm (a bit faster after a walk), takes a breath before they speak, and settles gently when they stop, with their arms swinging on a moment', '🧍 More natural standing about: weight on one leg, both arms never quite the same, and a little bounce when they sit down', '👀 People turn to face you when they\'re talking to you, even from further away, and they look away now and then instead of staring', '😮 Quicker, livelier reactions when someone gets bumped: a little hunch and a bounce back. Nan\'s quick and bright, Jimmy\'s long arms swing on, and Michael takes his time', '✋ On a phone or computer, your hand moves in a curve when you pick something up or throw it']],
  ['2.47.0', ['🥽 Straight into Nan\'s house: you\'re in as soon as the house is ready (about half the wait it was in VR), and the family come in one by one while you look round, never popping up in front of you', '🍫 In Feed Nan, Nan comes in first, and her hunger clock only starts once she\'s there', '🚀 In Fling the Family, whoever arrives joins the back of the queue', '⚡ The second time you play, everyone\'s ready almost at once: the family\'s finished shapes are kept on your device too', '🖼️ The photos, the little details and the oven and TV reflections all arrive a bit at a time while you play']],
  ['2.46.1', ['👟 Lisa\'s trainers are whole white trainers again under her long skirt, from the front, side and back', '👡 Sophie\'s legs bend at the knee again, and her sandals stay on her feet with no bits left by her ankles', '👗 Sophie\'s dress comes cleanly off her shins at the slit']],
  ['2.46.0', ['🥽 Loads faster, in VR most of all, and quicker again from the second time you play', '🖼️ The floorboards, carpets, lawns and the family photos on the walls are painted once and kept on your device, then simply put back up next time', '📦 The family and the other models are kept on your device too, and only downloaded again when they change', '⚡ Far fewer shaders to prepare while loading (the oven door and TV reflections no longer need their own copies), and none at all when you put the headset on']],
  ['2.45.2', ['👟 Lisa\'s trainers walk under her long skirt cleanly: no more patterned flaps or flat sheets swinging out from the hem', '👡 Sophie\'s sandal straps stay closer to her feet', '☕ Lisa tips her head back for a sip, so the mug meets her lips']],
  ['2.45.1', ['👟 Shoes stay in one piece when everyone walks: no more flat shards trailing from Lisa\'s trainers, Sophie\'s heels, Karen\'s boots or Charli\'s ankles', '☕ Lisa\'s fingers stay round the outside of her mug, even mid-sip: the whole hand tips it to her lips', '🔧 Paul holds his gadget in his palm with his fingers up its side, instead of pressing down on it', '🍫 Nan holds her chocolate gently in her fingers']],
  ['2.45.0', ['✋ Everyone holds things properly now: each mug, glass, chocolate, phone and screwdriver is fitted to their own hand, so fingers, thumb and palm really touch it', '🤞 Fingers bend at the joints like skin, and Paul\'s fingers close together', '🐩 Teddy gets offered his roast potato on a flat palm', '👗 Dresses and skirts swing a little when Nan, Lisa and Sophie set off, stop and turn']],
  ['2.44.0', ['⚡ A smoother, richer picture on phones and computers: soft shade in the corners, a glow on the fairy lights, candles and fire, and a warm Christmas colour', '🌳 Bushes, hedges, trees, palms and grass sway in the breeze, and the Christmas tree\'s branches and baubles shiver when someone walks past', '☀️ Softer sun shadows, and the family cast shadows in the garden at Sandy Bay', '✨ Shiny worktops, marble and glass reflect the room; wood, tiles, carpet and brick have real texture', '🥽 The Quest looks and runs as before; if a phone struggles, the effects switch off before the quality drops']],
  ['2.43.0', ['✊ A remote sits in your fist now, a kettle hangs from your hand by its handle, a spade\'s held by the shaft, shoes by the heels, and anything carried in both arms always shows between your hands']],
  ['2.42.1', ['☕ The family hold things the way you do: fingers right round a mug, a champagne flute pinched by its stem, a sweet between finger and thumb, a screwdriver in a fist, a phone or leaflets lying on the palm, and Michael\'s hand closed round his stick']],
  ['2.42.0', ['🤲 Your hand moves like a hand: it reaches out for what you pick up and closes round it, sways with your steps, lags a touch when you turn, lifts in a jump and dips when you land, lowers to put things down, and winds up and follows through when you throw',
    '🏃 The view widens a little when you sprint and dips as you land a jump; a Head bob switch in the pause menu turns the bob, the sprint kick and the landing dip off if you\'d rather',
    '🧥 Every single thing has its own grip: coats hang from your hand by the collar, shoes by the heel, a spade by its shaft, a kettle or a drill by the handle, a remote along your palm, a chocolate off the tree between finger and thumb, a slice of cake or the fruit bowl on the flat of your hand, a book by its edge, big presents in both arms',
    '🕯️ Candles are held properly (their glow no longer counted as part of them)']],
  ['2.41.0', ['🚶 The family move more naturally: they speed up and slow down instead of starting and stopping dead, turn round on the spot before setting off, and rock back a touch when they stop',
    '👀 They look at whoever\'s talking, at Teddy dashing past, at anyone who\'s gone flying, and at you when you\'re close (not everyone staring at you from across the room), with little glances so nobody\'s ever frozen',
    '🙌 Everyone talks with their hands in their own way: pointing, shrugging, counting things off, a hand on the chest, a wave of the hand (Paul and Charli most, Jimmy least)',
    '🦶 Everyone walks at their own pace and stride, steps out of the way of someone coming through, and ducks back when something gets thrown past them']],
  ['2.40.0', ['🧊 Open Nan\'s big fridge and you can step up to it and take the milk, the orange juice or the leftover turkey (shut, you can\'t)']],
  ['2.39.0', ['🥤 No reaching into a shut drinks fridge from above or through its glass door: open it first']],
  ['2.38.0', ['🧥 Nan\'s coats in the open cupboard by the front door can be taken from in front of the open bay again (still not through the closed doors or from behind)']],
  ['2.37.0', ['🚪 No grabbing things through walls, cupboard and wardrobe doors, or a shut fridge: you have to be able to get at it (open the door first)']],
  ['2.36.10', ['🔕 No more "quality lowered" pop-up']],
  ['2.36.9', ['📅 The advent calendar hangs on a proper wall in the kitchen, dining room or living room (never a bathroom, and never hidden behind a cupboard)',
    '🚪 Funny doormats are back at Sandy Bay: outside the back door (COME IN, THE KETTLE\'S ON) and the French doors (WIPE YOUR PAWS, TEDDY), and outside Tewkes\'s back door']],
  ['2.36.8', ['🧊 Everything that lives in a fridge (the pudding, the pigs in blankets, the drinks) goes back in its fridge when it comes back']],
  ['2.36.7', ['🧹 Tidier little details, as Nan asked: no paper hats, no gnome, no litter or leaves blowing about outside, no puddles, no washing line, no bird feeder or bird bath, and no boxes, bags, suitcases, airers or sewing tins left about on the floors',
    '🛏️ Nothing from the little details on the beds',
    '🚪 The neighbours don\'t keep coming round: no doorbell visitors, and the lady over the road only gives a quick wave from her own garden now and then',
    '🚗 No more cars going past outside',
    '🗑️ The bag of wrapping paper is tucked away in a corner',
    '🧊 Open a fridge and you see what\'s really in it, lit softly from the back',
    '📅 The advent calendar only goes on a solid wall (never on glass or the back door\'s fly screen); nothing goes where the house says to keep clear; the selection box stays off the dinner table']],
  ['2.36.6', ['🥤 Drinks from a fridge go back in their fridge when they come back, not on a table somewhere']],
  ['2.36.5', ['🧹 Food keeps clear of the special places: the memorial frames on the sideboard, the fly screen, the doorways (and fridges only get the food that belongs in them)']],
  ['2.36.4', ['🗄️ Nan\'s old house: the sideboard\'s drawers don\'t look pulled out any more (they were shut: you could see into the top one through a gap). Rails round them now']],
  ['2.36.3', ['🖼️ Nan\'s old house: Max, Archie and Grandad\'s photos are keepsakes (put them down, never thrown; they go back home), and the clock\'s moved over so it doesn\'t hide Grandad. No food lands on the sideboard in front of them any more']],
  ['2.36.2', ['🖼️ The sideboard in front of Max, Archie and Grandad\'s photos is kept clear: no food or bits land in front of them']],
  ['2.36.1', ['🛋️ Everyone sits right back in the sofas and chairs and stays put on them (even on the swing), no more perching on the edge', '👗 Sophie stands with her feet together like everyone else', '✏️ Tidier who-are-you descriptions for Tommy, Charli and Nan']],
  ['2.36.0', ['🍫 Nan\'s Hangry is harder: she starts hungrier and each right thing helps a bit less, so it takes about 8 to 10 treats (3 or 4 minutes at a good pace). Dawdle and she\'ll still get the better of you', '🛋️ Nan stays put: each game she picks a seat somewhere sensible (the lounge, the kitchen, the dining room...) and stays in it, doing all her cross faces and fist-shaking from there. Even when she needs help with her phone, she calls you over', '✨ Whatever she asks for is put out fresh, somewhere completely different from the last two (another room, or well across the house), with room round it', '🍬 Nan\'s tin is just her Quality Street now, nothing piled on or round it', '🛑 A distraction about every 20 seconds, steady (a touch quicker later on)', '🎴 New distraction cards: their face big, one bold line ("CLIP TEDDY\'S LEAD!", "MOP UP THE MUD!"), a big icon, their own colour, a progress bar, and a SORTED! stamp with confetti when you\'re done', '🧹 Food never spawns in or on anything else any more (other food, the chocolate box, a remote, a vase, the little details), respawns included, and a spot that turns out not to hold food is dropped']],
  ['2.35.1', ['❤️ Max and Archie\'s photos are now the real photos the family sent, and Grandad\'s portrait is made from his own 3D model, in both of Nan\'s houses', '🖼️ The three memorial photos can be picked up and looked at, and PLACE puts them gently back exactly where they were (they can\'t be thrown)']],
  ['2.35.0', ['👀 You see the world from your own eye height now (Jimmy looks down on everyone, Nan looks up), from the very first look round while it loads, and you start stood on the floor, not sunk into it']],
  ['2.34.2', ['🚪 Nan\'s old house: the room doors open AND shut now (tap one, or grab its lever in VR); they swing open for the family when they walk up to them, so nobody gets stuck. Grandad\'s big door on the deck starts open',
    '🪑 The big things stay put: chairs, stools, the stepladder, the planters, the BBQ, the big presents and the sewing machine can\'t be picked up any more (you can sit on all the chairs again)',
    '🍫 Chocolate decorations all over the Christmas tree: foil Santas, snowmen, bells, stars and coins, lots in purple foil, and you can take some off',
    '🖼️ A photo of Grandad on the sideboard, next to Max and Archie',
    '🪟 The spare room\'s window is back (it had gone missing); the black box by the oven is gone; the kitchen worktops are less cluttered',
    '🥛 More in the kitchen fridge: orange juice, the butter, half a dozen eggs']],
  ['2.34.1', ['🛋️ Nan\'s living room: a bit less wide, wider windows on the back wall and by the TV, the coffee table and rug in the middle, no Take Your Pick board or tall cabinet', '🚪 Tap (or grab in VR) any door in the house to shut it or open it again: the bedrooms, bathroom, en-suite, living room, front and back doors and the French doors. They swing back open on their own after a while, so nobody gets shut in', '🪑 Chairs, stools, plants, lamps and the bigger things stay put now; only small things can be picked up, and every seat stays a seat', '🖼️ Grandad\'s photo on the sideboard with Max and Archie', '🧊 More real things in the fridge (milk, juice, the leftover turkey, peas, fish fingers), the oven tower closed in at the sides, tidier beds and kitchen worktops', '🏡 Nan\'s is No. 7 (her neighbours are 6 and 8)']],
  ['2.34.0', ['⚡ Smoother play: the family behind you or in another room are worked out half as often (anyone you can see is exactly as before), so there\'s more time for everything on screen',
    '☀️ The sun\'s shadows are only drawn again when something\'s moved, and at Tewkes Road each person\'s shadow is made from a lighter copy of them: the same shadows, much less work for your phone',
    '🍫 Nan\'s Hangry: the GPS no longer makes the page lay itself out again every frame, and only works out the way again once you\'ve moved',
    '📺 No more stop the first time you walk up to the oven: its reflection (and the TV\'s) is taken on the loading screen',
    '🔊 Ticking clocks, the dishwasher and the other background sounds are only adjusted when they change, not every frame',
    '📲 Faster loading the second time: everyone\'s 3D model is kept on your phone ready skinned, so the loading screen only does the finishing touches']],
  ['2.33.3', ['🎁 The little details keep clear of the presents and everything you can pick up (and the food): no wrapping paper, needles or flex under or through them, and paper balls bounce off them',
    '🪟 Nothing by the tree ends up outside the window at Tewkes']],
  ['2.33.2', ['🔍 Sandy Bay tidy-up: nothing poking through anything any more. The presents under the tree sit side by side (with their gift tags on top), Max\'s and Archie\'s photos stand clear on the sideboard, the deck cushions lean back properly', '🗿 The neighbour\'s statues no longer stand inside each other or the street lamp; no car parked across the closed road or in a hedge', '🪑 The bar stools tucked out from under the island, the lamp out of the curtain, Teddy\'s bed clear of the chair, a tidy worktop by the sink']],
  ['2.33.1', ['🧹 Nan\'s old house tidied: nothing stuck through anything any more',
    '🎄 The Christmas tree sits in its corner without poking into the sofa or the blind; the presents and the wicker chair have room',
    '🖼️ Nan\'s blind is half up, so her photos on the windowsill show (and they\'re not on top of each other); the kitchen blind\'s up a bit too, so you can see the plant',
    '🌸 The cherry trees and their bed of chippings have moved off the koi pond\'s wall and away from the back fence; the shrubs by the fence are in front of it, not through it',
    '🧺 The washing machine and the dryer stand in their own gaps under the worktop (no cupboard doors through them)',
    '🔩 Grandad\'s jars of screws fit under the shed roof; the bath things stand in a row on the ledge; the koi sign stands on its pegs; the zinc planters sit on the steps; Nan\'s remote is beside her tin, not under it']],
  ['2.33.0', ['⚡ Faster start: everyone\'s 3D model starts downloading while you\'re still picking who you are, so the loading screen is shorter',
    '🧈 No more lag in your first seconds of play: the family photos on the walls, the little details and all the graphics are got ready on the loading screen now, so nothing stops to build once you\'re in',
    '🖼️ The wall photos are taken of the family\'s own bodies, so nobody\'s loaded twice any more (that was a big part of the slow start)',
    '📲 Opening the game again is quicker: its files are kept on your phone, and after an update only the bits that changed are downloaded',
    '🏠 The game always opens on the title screen (the MENU button still takes you straight to picking a game)']],
  ['2.32.2', ['✨ More little details find their place, now both houses say where things are',
    '🧲 Charli\'s holiday magnets are on the fridge doors at Sandy Bay (and swing open with them)',
    '🐦 Pigeons on Nan\'s roof ridge, drips off the gutter, next door\'s inflatable snowman in a neighbour\'s garden',
    '💡 Tap the house\'s own lamps to switch them on and off; a Santa hat on one of them',
    '🍽️ The washing-up waiting on the drainer, Karen\'s gloves by the sink, Paul\'s remote tied to the coffee table',
    '🫖 Tewkes: the kettle boils now and then (tap its switch), and the spare room\'s curtains move when a door\'s open; the radiators tick under the windows']],
  ['2.32.1', ['🍫 Nan\'s Hangry at Sandy Bay: the drawers by the oven say so again ("the top drawer right of the oven")']],
  ['2.32.0', ['🍮 A pudding or a selection box sits on the flat of your hand, held out a bit, so you can see your hand under it',
    '🤏 Fingers settle snugly on a kettle handle or a photo frame in a moment, never through it']],
  ['2.31.3', ['🚰 Nan\'s Hangry finds things by the sink and the windows too: "the cupboard under the sink", "the sideboard\'s left door right of the window", and only ever by things in the same room', '🚪 Clearer wardrobe and cupboard words ("the left door of Nan\'s wardrobe", "the third cupboard door from the left"), and the house\'s own doors are never called cupboards']],
  ['2.31.2', ['🍫 Nan\'s Hangry: it tells you the right room now (no more "kitchen" when it meant the utility room), with the room first: "KITCHEN · in the fridge (open it)"', '🚪 If it\'s in a cupboard or a drawer it says which one: the top drawer, the left cupboard door under the kettle, the sideboard\'s left door, the drinks fridge in the garden room', '✨ Get close and the exact cupboard, drawer or fridge door lights up gold with OPEN ME!, and the GPS arrow points right at it']],
  ['2.31.1', ['✋ Charli\'s and Karen\'s hands stay on the ends of their arms (no more hand left behind at the hip when they wave)', '🙋 The older scans never raise an arm over their heads in the games either, so their arms always look right']],
  ['2.31.0', ['🛋️ Carrying a cushion or a chair, both your hands grip its sides, fingers sunk into a cushion',
    '✊ Holding someone, your fist on their collar is right there in view, with them out to the side',
    '🤏 Things sit snugly in your fingers: no fingers through things, no gaps',
    '🥤 Drinks from the fridge (Coke Zero, J2O, lemonade, lager) and every bit of food sit in your hand properly: fingers wrapped round a can or a bottle, a mince pie on your fingers, a turkey leg by the bone',
    '🚀 Fling: the longest throws now go right down the 30 m lawns']],
  ['2.30.2', ['🥤 Nan\'s old house: the garden room\'s drinks fridge is on the other wall now, by the oak cupboard, facing into the room (the drinks are still in it)',
    '🫖 The kettle is a thing you can pick up (on its base); a bit more room by the sink and on the coffee table',
    '🪟 The little details know where Tewkes Road\'s windows, doors, sink, coffee table, curtains, radiators, gutters and ridges are']],
  ['2.30.1', ['📍 Sandy Bay tells the little details exactly where things are (the fridge front, the sink and tap, the coffee table, the doors and letterbox, windows, radiators, lamps, the roof and the deck), so they sit in just the right places', '🧹 A bit more room by the sink and on the coffee table']],
  ['2.30.0', ['✨ Little details, part three: the last thirty, outside',
    '🐦 Robins hopping about the garden (they\'re off if you get close), a robin singing on the fence, blue tits at the bird feeder, gulls wheeling over Canvey (you\'ll hear them), pigeons cooing on a roof',
    '🐿️ A squirrel dashing along the fence, now and then; a dog barking a few gardens away (Teddy\'s ears go up), children next door with their new toys',
    '🚗 A car going by on the road, the distant traffic, a plane high over with its vapour trail, church bells in the distance on the hour, a ship\'s horn out on the estuary (Sandy Bay) or a bike bell down the road (Tewkes)',
    '👋 A neighbour over the road waves when you come out; next door\'s inflatable snowman wobbling in the wind',
    '🧺 Washing on the line, flapping; puddles on the paving (splash!); leaves skittering across in the gusts; the wind in the hedges',
    '😮‍💨 Everyone\'s breath in the cold air outside (yours too); frost ferns in the corners of the windows; the bird bath frozen solid (tap it)',
    '🕷️ A spider in the shed going up and down on its thread, and its web; a frosty web on the fence, beaded with ice',
    '🧤 Muddy wellies by the back door, a gnome in a Santa hat, Jimmy\'s paper aeroplane stuck in the hedge, a new football on the grass (kick it), solar fairy lights along the fence']],
  ['2.29.4', ['🤲 The family hold their mugs, phones and glasses the same way you do, fingers closed round them to suit each thing']],
  ['2.29.3', ['🙋 Karen, Charli, Tommy and Paul wave, stretch and raise a glass from the elbow, so their arms always look right']],
  ['2.29.2', ['🧥 No more see-through gaps down Charli\'s side when she raises her arm']],
  ['2.29.1', ['👠 Sophie\'s dress no longer catches on her shoes when she walks', '🚀 Fling the Family: people can fly the full length of the lane again']],
  ['2.29.0', ['✋ Your hand changes shape for whatever you hold: wrapped round a mug, a flute by the stem, a frame by its edge, a board on the flat of your hand, a sweet pinched, a cushion squeezed, a kettle by its handle, a fist on someone\'s collar, and both hands round a chair. It moves smoothly from one to the next',
    '🥽 The same hand shapes in VR when you hold something',
    '🚀 Fling: big throws now go a long way down the new 30 m lawns: standing still 4 to 6 m, a good sprint about 15 m, a sprint let go right at the line nearly 20 m']],
  ['2.28.0', ['✨ Little details, part two: seventy more, all over both houses (wherever there\'s room on a table, a worktop, a sideboard, a windowsill or a wall)',
    '🍫 Christmas clutter: a selection box half eaten, the Quality Street tin with only the coconut ones left, the After Eights\' empty envelopes, a tub of Celebrations with only the Bounties left, a bowl of nuts and the nutcracker, a satsuma peeled in one long curl, a Baileys glass with lipstick on the rim, the Radio Times with Nan\'s programmes ringed, a gravy stain on the tablecloth, a cracker joke left by a plate (tap it), an advent calendar with every door open, batteries for a toy (BATTERIES NOT INCLUDED), party popper streamers, a jigsaw half done, a game of rummy half played',
    '🧵 Paul\'s string everywhere: a cupboard tied shut ("DON\'T OPEN. HINGE."), the remote tied to the coffee table, his toolbox with the gaffer tape on top',
    '🗂️ Karen\'s labelled storage tubs (TUPPERWARE LIDS, NO BASES??), her cleaning caddy, her yellow rubber gloves by the sink',
    '🐶 Lisa\'s phone with Teddy as the wallpaper (tap it), her work fleece and name badge; Teddy\'s water bowl, his squeaky pudding (tap it) and his treats jar (NOT FOR MICHAEL)',
    '✉️ Michael\'s post sorted into piles with elastic bands; Sophie\'s brunch receipts and her sparkly clutch; Jimmy\'s controller, his size-13 trainers by the door and a card from his class (BEST TEACHER EVER); Charli\'s suitcase covered in airline tags; Tommy and Tasha\'s photo',
    '👵 Nan\'s bingo dabbers and book, her trolley bag of leaflets, her reading glasses and word search, her fluffy slippers by her seat; Grandad\'s cap and scarf still on their hook at Tewkes, his photo with a sprig of holly at Sandy Bay; Max\'s and Archie\'s leads, hung up with care',
    '🕯️ Things to tap: blow out the candle, switch the lamp on and off, open the cards on the side, shake the snow globe, boil the kettle, pop the toaster, run the tap, play the musical card, set the dancing Santa off, roll the dice on the Ludo board, light the brandy on the pudding',
    '🎄 Baubles that tinkle when someone brushes the tree; doors creak; what\'s left of a cracker stays where you pulled it',
    '☀️ Dust motes in the sunbeam, the sun\'s warm patch moving round the floor through the day (Archie\'s spot), the TV\'s flicker on the room, the tree\'s glow on the wall behind it',
    '⏲️ The turkey timer going off, the boiler firing up, the radiators ticking, the dishwasher on, the doorbell (a neighbour with a card), muddy footprints if you come in from the garden (Karen will notice)']],
  ['2.27.2', ['🦯 Knock Michael over and he gets back up leaning on his stick', '🩳 Jimmy\'s and Michael\'s shorts move smoothly when they walk']],
  ['2.27.1', ['✋ Everyone\'s fingers bend at every joint now, so hands wrap round mugs, phones and glasses instead of folding flat']],
  ['2.27.0', ['✨ Little details, part one: twenty-five small things that make it Christmas Day at Nan\'s, in both houses',
    '☕ Steam curling off the mugs of tea (and off whatever mug someone\'s sipping from), and a proper roast turkey on the table, steaming',
    '🎄 The tree\'s lights have seven patterns: tap the little controller box on the floor by the plug (STEADY, TWINKLE, CHASE, SLOW GLOW, FLASH, WAVES... or OFF, if you dare)',
    '🧹 Eat something and the crumbs stay where they fall. Karen will be over with her dustpan and brush (or a cloth, for the table) and a word about plates',
    '🐶 Teddy\'s tail goes faster when Lisa\'s near',
    '💧 The tap Paul "fixed": garden string round it, a tag, a note on the splashback, and still a drip every few seconds (plink)',
    '🌫️ Condensation misting the window edges (more by the cooking, and more as it gets dark); frost (or dewy) footprints on the lawn wherever anyone walks, Teddy\'s paw prints too',
    '🧊 The fridge hums, and its light comes on when you open it; the American fridge\'s ice maker clunks now and then',
    '🎁 Wrapping paper all over the floor by the tree: torn sheets, ribbons, bows, and paper balls that roll when you kick through them. Pine needles under the tree',
    '📱 Phones on the side buzz, shiver and light up with messages (tap one to read it)',
    '🍵 Tea rings on the coffee table, and Nan\'s pile of chocolate wrappers by her seat, growing every time she has one',
    '🕰️ Nan\'s mantel clock chimes the quarters and strikes the hour (Tewkes), the carriage clock tings the hour (Sandy Bay); both tick when you\'re close',
    '💌 Christmas cards on strings, swaying as people go by (tap one to read who it\'s from); leaflets and hand-delivered cards come through the letterbox now and then (Michael always thinks it\'s the post)',
    '🐈 Biscuit, the neighbour\'s ginger cat, walks the fences (she stops to look at you, sits for a wash, jumps down); birds on the fence fly off when you get close and come back later',
    '🎐 Wind chimes on the deck, chiming in the gusts; smoke from the neighbours\' chimneys; paper hats from the crackers slipping over people\'s eyes',
    '😴 After a sit down, someone always nods off on the sofa, snoring softly (Zzz). "I wasn\'t asleep!"',
    '🚪 A funny doormat at the doors; tap the TV to switch it off and see the room reflected in it (and the oven door\'s glass reflects the kitchen)']],
  ['2.26.1', ['👡 Sophie\'s shoes are on her feet properly: her feet stay flat and pointing forward as she walks, and her hem doesn\'t catch on her heels']],
  ['2.26.0', ['🚀 Sandy Bay Fling: the lawn now runs on past the side hedge, behind next door: about 30 metres to fling the family down', '🗄️ Drawers no longer sink out of sight as they open, and they ease you back instead of sliding through you. The bedside cabinets\' drawers open too (socks, a paperback)', '🧱 No more walking through the living room\'s back wall (or under any window); the French doors\' side glass is solid too', '🪟 Windows stop thrown things now, instead of letting them fly out through the glass', '🥤 The cola and the cans, the two remotes and the two phones are separate things to pick up; coats and books to pick up too', '🛋️ A proper puffy cushion, real folding deckchairs, a buttoned ottoman, and the bay trees keep their fairy lights when you lift them', '🛣️ The neighbours\' drives and paths stop at the kerb (with a dropped kerb), not across the road', '⚡ Smoother in VR: all the cupboard doors and drawers drawn together']],
  ['2.25.0', ['🗄️ Drawers and doors never vanish as you open them']],
  ['2.24.2', ['🍫 Nan\'s Hangry: food only turns up where food belongs (the kitchen, the dining room, the living room, the garden room, the deck, the fridges and Nan\'s tin), never in the bathroom or the bedrooms, and Nan only asks for things from those places', '🗺️ The GPS words wrap onto a second line on a phone instead of being cut off, and the pop-up under it always moves down out of the way']],
  ['2.24.1', ['👠 Sophie walks like you do in a long dress and heels: little quick steps, legs straight under her, the dress moving as one, and her shoes stay on her feet properly']],
  ['2.24.0', ['💬 Hit words never pile up: one at a time for each person (a new hit replaces theirs), stacked apart when you hit several, and always on screen above the buttons',
    '🛋️ Big things (cushions, chairs) are carried low and to the side, so you can see where you\'re going']],
  ['2.23.4', ['🪟 Nan\'s old house: things you throw bounce off the windows, the conservatory glass and the high windows now (no more flying out through the glass)',
    '🖼️ The photos and labels on things you pick up stay showing wherever you carry them',
    '🍊 One thing at a time: each satsuma, each garden chair off the stack and each folded shirt or jumper is its own thing to pick up']],
  ['2.23.3', ['🍫 Nan\'s Hangry, tidier: when someone stops you there\'s one card and nothing else: no speech bubbles over it, nobody else chattering, and the buttons tuck away till you\'re done', '💨 Whoever stopped you pops off again when you\'ve helped (Nan straight back to her seat), so they\'re never stood next to the next one', '📱 The card sits at the bottom of the screen on a phone, so you can still see who\'s talking to you', '🗺️ Nicer GPS words: "on the deck", "on the dining table", "in the kitchen fridge (open it)"', '🥽 In the headset: Nan\'s meter, the GPS and the countdown on a little panel in front of you that follows your head, and the listening countdown on it too']],
  ['2.23.2', ['🚀 Fling the Family at Nan\'s old house: the shed\'s gone and the lawn carries on through the back fence, over next door\'s back garden: about 26 m of tape, so throws can go long',
    '🌷 The half-moon bed out the front goes right up to the front step now; you get to the door from either drive, round the side of the porch',
    '🗄️ Drawers and doors never vanish as they open',
    '🧱 The corner posts by the garden room and the back fence stop you properly']],
  ['2.23.1', ['👗 Sophie\'s dress hangs and sways as one piece now, her legs stepping through the split, with no flaps catching on her heels']],
  ['2.23.0', ['🖼️ Max and Archie (and all the standing photos) show their pictures again, before you pick them up',
    '✊ Grab someone and your hand\'s on their collar, fist closed, not down by your side',
    '💥 Different words for different hits: BOP! THWACK! WALLOP! KABOOM!, FLUMP! for a cushion, CLATTER! for a chair, SPLODGE! for a pudding, each with its own sound',
    '🚀 Fling: whoever\'s up pops straight in front of you, and everyone pops back into the queue after landing: nobody gets stuck walking. Your view follows a long fling down the lawn',
    '⚡ Smoother: the doors, drawers and cupboard fronts are drawn together (dozens fewer draw calls)']],
  ['2.22.1', ['🤸 Knocked over? Everyone gets up properly now: sit up, onto all fours, up on one knee, and stand (Nan\'s up in a flash)', '🪑 Grab someone off the sofa and they come with you, no more stuck to the chair', '🥂 Champagne held by the stem, and cups and glasses tip up to the lips for a sip', '🙆 Tommy\'s shoulders sit more naturally; Sophie\'s steps are smaller in her heels']],
  ['2.22.0', ['🍫 Nan\'s Hangry (was Feed Nan): fill Nan right up to WIN. Let her meter max out and she has to have a sit down. The clock is your score: how quick can you do it?', '📊 Nan\'s Hangry-o-Meter runs right across the top of the screen now, her face riding along it, green to amber to red', '📍 A pop-up tells you where what she wants is (\"It\'s in the drinks fridge in the shed\"), and a GPS under the meter takes you there turn by turn (\"Out the back door · 6 m\"), then back to Nan', '🥤 Nan fancies a drink from the outside fridge now and then: the shed at Sandy Bay, the garden room at Tewkes Road', '😤 Nan gets crosser and crosser: happy, peckish, hangry, meltdown, with loads of new moves (foot tapping, watch checking, arms folded, stomping, fanning herself, a sulk, a dramatic faint on the sofa, fists at the ceiling) and steam out of her ears', '❌ Give her (or throw her) the wrong thing and she\'s crosser: the meter goes up. Throw the right thing and she catches it. No eating it yourself, and no grabbing Nan!', '🛑 DISTRACTIONS: every 15 to 30 seconds someone pops up in front of you and won\'t let you past: fix Nan\'s phone, find Teddy and clip his lead on, fetch Michael\'s stick, Teddy bowls you over and licks your face, Karen\'s floor, Paul\'s telly (and his bargains), Charli\'s holiday snaps, Sophie\'s selfie, Jimmy\'s level. A countdown says when the next one\'s coming', '⚡ Play again is instant now (it used to reload the whole game)', '🧹 No more food under the house or hidden inside things: every spot\'s checked, and anything that ends up out of reach is put back']],
  ['2.21.3', ['🪟 Nan\'s old house: the short high windows are back on the dining room\'s left wall, and the end of the conservatory roof against the house is filled in (no gap to the sky over the end wall)',
    '🛏️ The bedside cabinets and the chest of drawers in the spare room open now, with clothes folded in the drawers',
    '🚗 Nan\'s Micra\'s number plates sit on proper plate holders']],
  ['2.21.2', ['🚪 Nan\'s old house opens up: every kitchen cupboard and drawer, the oven (the turkey\'s in, with roast potatoes) and the microwave (a pudding on the turntable), the washing machine and the tumble dryer, Nan\'s wardrobes and the cupboards over her bed, the spare room\'s wardrobe, the sideboard\'s cupboards and drawers, the oak cupboard in the garden room, the bathroom cabinet, and Grandad\'s toolbox lid. Tap them or grab them in VR; a cupboard left open shuts itself after a while',
    '🍽️ Nothing\'s empty inside: pans and the roasting tin, plates, bowls, mugs, glasses, tins, cereal, tea towels, foil, the cutlery tray, clothes on the rails, shoes, towels, toiletries, the best napkins and the board games',
    '🪑 The garden swing: you sit on the cushions now (not in the air in front of them), and you sway with it']],
  ['2.21.1', ['🖼️ In the wall photos Karen, Charli, Paul and Tommy wave and raise their glasses from the elbow, so their arms look right']],
  ['2.21.0', ['🚪 Sandy Bay: tap (or grab in VR) to open things! The fridge and freezer (lit up, with drinks and mince pies inside), the ovens (roast potatoes!), the dishwasher, kitchen cupboards and drawers full of plates, cups and tins, the sideboard, tall cabinet, sliding wardrobe, chest drawer, bathroom vanity and the airing cupboard', '🪑 Pick up and throw lots more of Nan\'s things: chairs, stools, lamps, plant pots, presents, the bike, the lawnmower, deckchairs, the wheelie bin, shoes and more', '🧱 No more gaps in the floors at doorways, and plain boxes turned into proper things']],
  ['2.20.0', ['✋ Things sit properly in your hand now: a photo frame by its edge with the picture facing you, a mug wrapped in your fingers, a mince pie on your fingertips, a remote in your palm, a big cushion or a chair hugged in both arms. Whatever way up it landed, it turns the right way round as you pick it up',
    '🖼️ LOOK always shows the photo side of a picture',
    '💥 Throw something at someone and they feel it: a bonk from a mug, knocked flat by a spade or a chair (Michael takes a bigger whack to go over)',
    '🪑 Pick up a chair and it stops being a seat till you put it down, and then it\'s a seat wherever you left it: nobody sits on thin air',
    '🚪 No reaching through a closed door: open the fridge first']],
  ['2.19.4', ['🖼️ Tidier family photos on the walls: Tommy\'s shoulders smoother, Charli and the gang wave at shoulder height, and no odd bits sticking out of anyone\'s jacket']],
  ['2.19.3', ['🪑 Nan\'s old house: pick up the furniture. The dining chairs and Nan\'s carver, the wicker chair, the hall stool, Grandad\'s desk chair and desk lamp, the stacked garden chairs, the stepladder, the zinc planters, the plant stand, the BBQ, a new pedal bin, the presents, Nan\'s shoes, the bath things, the sewing machine (the sofas, beds, wardrobes, units and the marble table stay put)',
    '🔍 Tewkes Road: no more plain boxes. A proper toaster and a roll-top bread bin, the washing-up liquid and sponge, Grandad\'s old radio, a coach lantern by the back door, the set-top box, a cube shelf with Nan\'s jewellery box, the outside tap and the meter box, a yellow toolbox and a compost caddy by the shed (the odd blocks are gone), his drill, the BBQ cover']],
  ['2.19.2', ['💇 Charli\'s hair stays with her head when she puts her arm up, and everyone\'s shoulders, sides and hips bend smoothly now (no stretched slivers when they walk or get knocked over)']],
  ['2.19.1', ['🚪 Nan\'s old house: GRANDAD\'S DOOR. The white clad end of the garden room is a big door now: tap it (or grab it in VR) and it swings slowly open, right round flat against the fence, and you walk straight into the garden room',
    '🏡 Tewkes Road: the family stay in the house, on the deck and in the back garden; nobody wanders round the side and ends up out the front any more',
    '🥤 The garden room\'s drinks fridge faces the dining room now, lit, with cans and bottles you can see through the glass (open it and take one); the kitchen fridge isn\'t a white block inside any more: milk, trifle, cheese, yoghurts, the veg drawer full of sprouts',
    '🪟 The dining room\'s odd strip of high windows is gone: the conservatory roof above and the glass wall to the garden room, as it was',
    '🪧 Signs and notes stay put: none vanish as you walk round, and none float in the air (they\'re on the wall, on a card or on a board)',
    '🧱 A little step up to Nan\'s front door: red quarry tiles, a blue-brick edge, the doormat',
    '🌱 No more grass showing under the kitchen units or at the back door']],
  ['2.19.0', ['📊 Fling\'s speed is a proper bar now (it showed as empty boxes on some phones)',
    '🧱 Nothing goes through walls any more: food, the odds and ends and flung relatives all bounce off walls, fences and furniture, however hard you throw',
    '📏 Fling: a throw that doesn\'t even reach the line doesn\'t count as 0 m any more: you get another go',
    '⚡ Smoother: all the little things you can pick up are drawn together until you touch one',
    '🧹 Tidier buttons: EAT and THROW only appear when they do something (GRAB is the one that waits, dimmed), and messages never cover the HUD panels']],
  ['2.18.2', ['💪 Karen\'s and Charli\'s arms are properly theirs now: solid when they wave, clap, stretch and raise a glass, no ghostly strips left behind']],
  ['2.18.1', ['🩹 Quick fix: Karen and Charli back in one piece (no more torn bits) while their arms get a proper fix']],
  ['2.18.0', ["📸 The family photos on the walls are proper photos now: everyone posed with their arms round each other, waving, raising a glass, pulling a cracker, taking a selfie, and Nan with her chocolate",
    "🏠 Sandy Bay: the living room's narrower, with a tall window to the left of the TV; the hall's a normal width now; floors change neatly under the doors with a metal strip; the yellow bedroom's a soft buttery yellow",
    "🚪 Walk right into both sheds (the drinks fridge is at the back of shed 1 now). The front-door wardrobe is open with the coats, shoes, the umbrella, Nan's leaflets and the post Michael sorted",
    "🌿 Grey paving along the back of the house and up the side of the drive, bigger back steps with railings, a hose reel and a little bistro table; the cars spaced out on the drive; the reindeer out of the sofa",
    "🏡 The neighbours' front doors are in the middle, and you can walk up the side steps on to their decks (the statue lady has even more statues now). No more bar in Nan's living room: the drinks are in the shed",
    '🧹 Lots of little fixes so nothing cuts into anything, and every sign fits its card']],
  ['2.17.1', ["🧹 Tewkes Road tidy-up: nothing pokes through anything any more (the en-suite light, the stockings, the dryer, the curtains, the coats, the sink run, the photos by the doors), Sophie's off out with the girls instead of catching a train, and in VR the doors swing exactly where your hand is"]],
  ['2.17.0', ['✊ A GRAB button in Free Roam and Feed Nan too: it lights up when you aim at someone (or at something in reach) and it\'s dimmed when you\'re not. Grab someone and carry them about, then THROW them (a run-up throws them further)',
    '☕ Pick up more things: mugs, remotes, photo frames, ornaments, cushions and more, wherever the house has them. Throw them, drop them, they land and settle',
    '🖼️ Pick up a photo and press LOOK to have a proper look at it, close up; drag to turn it, LOWER to put it down by your side',
    '👁️ The view is back to how it was (the View width slider has gone). 🔍 ZOOM is still there']],
  ['2.16.1', ['🧍 No more stretchy arms: Karen and Charli now move in solid pieces (arms, legs, body, head), and everyone\'s whole head turns as one, chin and all',
    '📱 Things are held properly: phones lie on the palm with the screen up, cups and glasses are held sideways with the fingers round them',
    '🐩 Lisa holds Teddy lower in her arms for his cuddle, so you can see her face (and she leans down for the kiss)',
    '🪑 Sat on a sofa, legs go in front, not inside the furniture',
    '🥾 Nobody sinks through the floor when they\'re knocked flying, and Michael\'s stick always leans on something or lies on the floor when he\'s not using it',
    '👠 Sophie walks better in her heels and her dress',
    '🏎️ Nan does everything quick and drives like a whippet: brisk little steps, and the others can\'t keep up',
    '✏️ Everyone\'s descriptions are truer (Charli\'s travels and insurance job, Paul fixing everything, Sophie\'s brunches, and more)']],
  ['2.16.0', ["🪑 Tewkes Road: everyone sits properly now, on the sofas, the chairs, the swing and the stools: hips on the cushion, legs in front, never through the furniture. And the whole house is a tenth bigger, so it doesn't feel cramped",
    "🪟 The dining room: a glazed wall to the garden room with double doors in the middle and blinds over the glass, the high windows only on the left-hand wall, the normal conservatory glazing back on the garden side, and a proper marble look to the table",
    "📺 The garden room: the table pushed back against the wall, the chairs stacked up on the left, a big TV, and the drinks fridge in here now (open it and help yourself). The deck's clear again, apart from the swing",
    "🧹 No bar, no back door (just the fly screen to walk through), no ledge through the kitchen tap, and 46 little things you can pick up: photos, Max and Archie, the mantel clock, mugs, Grandad's tools, Nan's sewing bits"]],
  ['2.15.1', ['🔇 No more rustling hiss in the background (the garden breeze is gone; the birds still chirp now and then)']],
  ['2.15.0', ['🚀 Fling the Family, rebuilt: everyone\'s lined up beside a proper long-jump run-up from the start (no more waiting for them to wander out). GRAB whoever\'s up, SPRINT down the run-up and THROW at the white line: the faster your run-up the further they go, with a bit extra for letting go right at the line',
    '📏 A white throw line and a big measuring tape down the lawn with a line every metre and big numbers every five. Wherever someone lands, a little sign goes in the grass with their name and the distance. A foot over the line is a NO THROW (they get another go). At Tewkes Road you run up off the deck, and a fling over the fence still counts',
    '📱 Fling on a phone has just three buttons now: GRAB (it turns into THROW), JUMP and SPRINT',
    '🍫 Feed Nan is kinder: her meter rises much more slowly, treats knock off more, and at full hangry you get 12 seconds to get something to her before she has to sit down',
    '✨ You can always find what Nan wants: a big gold arrow and a beam of light over the nearest one (you can see it through walls), a glow on every sweet and chocolate, her tin and the drinks marked, and an arrow on screen pointing the way. Pick it up and a gold ring lights up round Nan: tap her or press GIVE',
    '🪑 Sit down anywhere: walk up to any sofa, chair or stool and press SIT (A or X in VR). Walk off to stand up. Nobody sits on you, and you can\'t sit on anyone',
    '😋 EAT only shows up when you\'re holding something to eat, and THROW only when you\'re holding something',
    '🔍 A ZOOM button (bottom right) for a closer look at things (or pinch, or the mouse wheel)',
    '👁️ A wider view on phones and computers, and a View width slider in the pause menu (60° to 100°) to set it how you like it',
    '👀 No more seeing the inside of your own belly when you look down',
    '↻ Restart and Play again go straight back into the same game; Menu takes you back to the menu with your picks remembered']],
  ['2.14.0', ["🏠 Tewkes Road, round three: the dining room's as it really was, with the travertine marble table on its stone pedestals, beige walls, a strip of high windows under the conservatory roof, and white bifold doors folded back into the garden room (roof light, the metal leaf wall art, the oak cupboard)",
    "🔨 Grandad's shed: go in! His workbench and vice, the pegboard with every tool drawn round, jars of screws, his toolbox with R. COOK on it, the stepladder, the creosote. The door really opens",
    "🧊 The fridge is behind the tall cream door left of the oven: open it (tap it, or grab the knob in VR) and help yourself. The drinks fridge outside is under the awning by the table now",
    "🪑 A 3-seat swing on the deck with a canopy that gently sways, the planters on the steps with the railing running down beside them, and railing behind the swing",
    "🌹 A white fitted wardrobe the whole length of Nan's bedroom wall, a king-size bed in the spare room, a mirror over the bathroom basin, a padded stool in the hall, an old wooden mantel clock under the TV that tells the real time",
    "🌳 The half-moon bed out the front reaches the pavement now. The living room's door is off (it was in the way), the utility's window and chair are gone, and nothing floats by the doorways any more"]],
  ['2.13.2', ['🦌 A proper Santa on the loading screen: waving from his sleigh with his sack of presents, two reindeer galloping with Rudolph\'s nose glowing at the front, sparkles trailing behind as he swoops across the sky']],
  ['2.13.1', ["🏡 The loading screen shows the house you're going to: Nan's park home at Sandy Bay (deck, glass balustrade, the door with its crescent) or her bungalow on Tewkes Road (white render, the porch, the conifer in its half-moon bed, her silver car)"]],
  ['2.13.0', ["🐾 Max and Archie at Sandy Bay too: two little framed photos on Nan's sideboard (Max with his big funny eyes and his topknot, Archie asleep in the sun) ❤",
    '🛋️ Sitting on the sofas looks right now: everyone sits forward on the cushions, so their legs show in front of the sofa instead of vanishing into it',
    "🏡 The family stay on Nan's plot at Sandy Bay (the house, the decking and the back garden) when they wander about"]],
  ['2.12.0', ["🐶 On the sideboard at Nan's old house: Max and Archie, in little silver frames. Max barked at everything; Archie never missed a sunny spot ❤",
    "📏 The height marks on the kitchen door frame are everyone's real heights now (Karen done growing at 1.70, Nan still 1.57, Jimmy taller than his dad at 1.86), and they don't overlap",
    "🏡 The family stay on Nan's plot at Tewkes Road: no more wandering off down the road"]],
  ['2.11.0', ['🏡 Everyone gets on with their own Christmas now instead of following you round: they wander about, sit down on the sofas and chairs, gather in little groups for a natter, pop out to the deck and the garden, and only now and then tag along with you (nobody wanders off down the road)',
    '🐩 Lisa picks Teddy up for a cuddle and a big kiss (on the lips, obviously), checks where he is every five minutes, and slips him bits of her dinner',
    '🧽 Karen wipes the sides, plumps the cushions and straightens everything; 🪛 Paul tinkers with his screwdriver and hunts for deals on his phone',
    '🍫 Nan unwraps a chocolate (the purple one), sorts her leaflets and sits down with a lovely sigh; 📱 Tommy goes over and helps her with her phone',
    '🎮 Jimmy plays his handheld and ducks under the doorways; 🤳 Sophie and Charli take selfies, scroll and raise a glass',
    '☕ Everyone sips a cuppa, laughs, yawns, stretches, scratches their head, points, claps, waves when you come over, and the people who love a cuddle give each other one',
    '🦯 Michael doesn\'t always have his stick now: sometimes he leaves it stood up somewhere and goes back for it later. And he\'s ever so wobbly on his feet, with the odd big wobble where it looks like he\'s going over (he never does: "Did the floor just move?")',
    '💬 Lots of new lines: Paul\'s bargains and BT, Karen\'s cleaning jobs, Charli\'s insurance and travels, Tommy and Tasha, Sophie\'s holidays with the girls, Jimmy\'s gaming PC, the mums and Nan trying to set Sophie and Charli up, Nan\'s holidays with the Sandy Bay girls and the bingo she never wins, and Max and Archie, remembered fondly']],
  ['2.10.0', ["🏠 Tewkes Road, round two: the front's right now. A raised half-moon bed in the middle with the conifer, the hydrangea and the shrubs, drives down both sides (Nan's car on the right), and you walk up either side and round to the porch",
    "🧵 The utility's back: worktops all the way round with cupboards over, the washing machine and the tumble dryer, and Nan's sewing machine out with the pins, the cotton reels and everyone's trousers waiting to be taken up",
    "🍳 The kitchen's left side as it really was: the tall cream housing with the black oven and microwave, the integrated fridge behind its tongue-and-groove door, the drawer stack with the birdcage knobs",
    "🛏️ The front bedroom's a proper spare room now, with a fitted wardrobe built into the wall, floor to ceiling. The height marks moved to the kitchen doorway's frame",
    "🍺 A drinks fridge out on the deck (Coke Zero, J2O, lemonade, lager: take one), the rattan table pushed back with its chairs stacked, the wood shed's door round the side, black fencing behind the metal shed, real grass down the side",
    "🖼️ No more floating pictures or radiators in doorways, photos don't vanish at odd angles, a proper wall-hung basin in the bathroom, a little chair in the hall for your shoes, and the living room's sofa back against the wall"]],
  ['2.9.0', ["🚪 Sandy Bay's sheds open now: tap the door (or grab the handle in VR). In shed 1 there's a drinks fridge full of Coke Zero, J2O, lemonade and lager that you have to go out and fetch",
    "🍳 Nan's kitchen is narrower: the tall cupboard is on the end of the left-hand units with the back door right beside it, and the island has two stools along the front and one at each end",
    '🎄 The tree is in the back corner of the living room by a new tall window, with a window each side of a big mirror on the back wall',
    "🚗 Karen's black Ford EcoSport and Jimmy's blue Nissan are on the drive beside Nan's (now dark grey) Micra, all with their own number plates",
    '🛋️ A grey corner sofa and table on the decking, grey paving from the back stairs round to the sheds, every neighbour has a wrap-round deck like Nan\'s, and the house opposite has far too many garden statues',
    '📸 The family photos are posed now (cheers, Santa hats, antlers, selfies, and Nan always has a chocolate). No more car wash at Sandy Bay, and no more line over the bathroom door']],
  ['2.8.0', ["🏠 Nan's old house on Tewkes Road, room for room from the family's own floor plan and photos: the living room with the wall fire, the photo collage, the TV over the mahogany sideboard and the wicker chair; the cream cottage kitchen with the black worktops and the oven tower; the conservatory with the quartz table laid for nine",
    "🌹 Nan's red rose bedroom with the white fitted wardrobes and the red crystal chandelier, and her en-suite with the walk-in shower; Karen & Lisa's old room (still got the Bros posters, and the height marks on the door frame); the box room with the clothes rail; and Grandad's office: Robert Cook's corner desk, his mug and his books",
    "🪵 Out the back: the deck with the turned-spindle rails, the rattan set, the egg swing seat and Grandad's gate (he built it: it stays open), the awning out from the garden room, the koi pond, the cherry trees in the white chippings, the BBQ, the black wood shed with its logs, the side garden with the rotary line and the metal shed",
    "🎄 Out the front: white render over the brick, the little porch with its sunburst gable, the conifer lit up, the pink hydrangea and Nan's silver car on the drive. And Tewkes Road itself: the neighbours' bungalows either side and across the road, telegraph poles, lamp posts"]],
  ['2.7.0', ['🧍 New proper 3D scans of Lisa, Michael, Sophie, Jimmy and Nan! Real faces, real clothes (Lisa\'s denim jacket, Sophie\'s black dress, Nan\'s flowery frock), and they move like everyone else',
    '👗 Dresses swing as they walk now instead of splitting in two, and shoulders fold down properly from the scan instead of sticking out',
    '📏 Everyone\'s their real height: Jimmy\'s the tallest at 6\'2", Michael 6\'0", Karen, Lisa and Paul 5\'7", Tommy and Charli 5\'6", Sophie 5\'3" and Nan 5\'2"',
    '🦯 Michael\'s a bit wobbly on his feet: a little sway, his arms out for balance, the odd lurch, and his stick to steady him',
    '🎮 Jimmy lopes about with long strides, a bit of a stoop and long loose arms (mind the door frames)',
    '🐩 Teddy\'s a white poodle now, as he should be',
    '🖼️ New faces on the who-are-you cards']],
  ['2.6.0', ["🎄 Nan's living room from the photos: the tall slim tree by the French doors (poinsettias, red ribbons, a big bow on top), the TAKE YOUR PICK board, the black wall fire with its clock and stockings under the telly, and the silver wave wallpaper",
    '🛋️ Cream leather recliners (one footrest up), the big photo collage of the family over the sofa, two tall windows with vertical blinds and grey curtains, the oak coffee table full of chocolate tubs on a stripy rug, and Teddy\'s fluffy bed',
    '🕯️ The oak sideboard with its candle and ginger jar, the tall cabinet in red tinsel, the tripod floor lamp, a folding chair, and oak glass-panelled doors through to the kitchen',
    '🌿 The garden: artificial grass, a tall laurel hedge, the charcoal herringbone patio at the bottom of the deck\'s back stairs (now with glass sides and a rose in a pot), and Nan\'s home in light grey render with dark windows and a brick base']],
  ['2.5.0', ["🍳 Nan's kitchen copied from the photos: dark grey woodgrain cupboards with no handles, the gas hob under a stainless chimney hood and white metro tiles, and the double oven lit up with roast potatoes in it",
    '🪑 The island with its rounded end and four tall dark grey stools, the tall cupboard by the back door (the bin lives at the bottom), the cream bobbly kettle, the FAMILY photos, and a roof window letting the light in',
    '🔴 The dining table under its polka-dot tablecloth with the dark grey chairs, the telly on the wall, and grey curtains with vertical blinds',
    "🛏️ Nan's bedroom as it really is: mirrored sliding wardrobes, the flowery duvet with the grey satin runner and pink cushions, grey curtains, the airer on the radiator, a soft grey carpet, and a little heart on the door: Nan's room · love you lots"]],
  ['2.4.0', ["🚪 Nan's front door at Sandy Bay, just like the real one: the white door with its crescent of smoky glass, the grey eyelet curtain drawn back with a rope tie-back, and the slatted screen (with a bit of ivy) looking through to the dining table",
    '👟 The sliding cupboard as you walk in, the cards Michael sorted on its shelf, Nan\'s shopping trolley with her coat over it (and her leaflets), and everyone\'s shoes by the door',
    '🌸 The hall: oak doors everywhere, the little mirrored table with its flowers and fairy lights, the radiator at the end, and the AIRING CUPBOARD opposite Nan\'s room (the door\'s a bit open: towels and the hot-water tank)',
    '🛁 The main bathroom copied from the photos: the bath along the dark tiles with its curved glass screen and rain shower, the toilet behind the door, the basin beside it, the long mirror, the two tall windows with blinds, and the hippo-and-mouse picture',
    '🪵 New floors: grey herringbone in the hall, light grey oak planks in the kitchen, the living room and by the front door, stone-effect floors in the bathrooms']],
  ['2.3.0', ["🏠 Nan's old house on Tewkes Road is a bungalow now: red brick, a hipped roof, and everything on one floor",
    '🛋️ The bay-window lounge with the gas fire, the dining room, the kitchen, Nan\'s bedroom, the avocado bathroom, and Karen & Lisa\'s old room (posters and all)',
    '🌳 The long back garden for Fling the Family, and a new bungalow picture on the house picker']],
  ['2.2.0', ['🐩 Teddy the poodle! He follows Lisa, wanders off to sniff about (Lisa: "Where\'s Teddy? TEDDY!"), eats food off the floor, begs at the table, gets kisses on the lips, and you can stroke him (tap him, or your hand in VR)',
    '🦯 Michael has his walking stick: planted as he walks, by his side when he sits, and if it goes flying Teddy fetches it back']],
  ['2.1.0', ["🏡 Nan's Sandy Bay house: the decking steps come up from the left (from the drive), no airing cupboard, and leaflets by the door (Nan walks everywhere, no scooter)",
    '🛋️ Living room: a sofa where the fire was, and the fire is now under the TV on a chimney breast with a mantel and stockings', '🚪 A wide double door from the kitchen to the living room, nearer the garden; the oven tower is the last cupboard on that wall',
    '🍽️ Kitchen: the island runs the other way with four bar stools, and the table turns lengthways with six chairs (Christmas dinner: six at the table, three on the stools)',
    '🪑 Cushions sit ON the sofas now, nothing pokes through anything, and the furniture is much more detailed: piped cushions, buttoned headboards, proper legs, taps, door handles, sockets']],
  ['2.0.5', ['📱 (2.0.4\'s phone lines are really in now)']],
  ['2.0.4', ['📱 Tommy is Nan\'s phone helpdesk: the torch, the voice notes of her pocket, the Spanish settings, and Maureen who didn\'t ignore her']],
  ['2.0.3', ['🙂 Real faces on the Who are you? cards, the big preview and the ready screen, taken from everyone\'s 3D model']],
  ['2.0.2', ['🍭 The loading bar really moves now: it fills as each person arrives and the house is built, and keeps creeping along in between']],
  ['2.0.1', ['🎯 Everyone reacts to WHO hit them: Nan to Michael "Mind your stick, love", Lisa to Michael "Michael. What did I JUST say."',
    '🔧 Paul fixes everything on the cheap; 🧽 Karen keeps everything spotless (coasters!); 🚆 Charli\'s Shoeburyness train; 🐩 Lisa can\'t stop worrying about Teddy',
    '✉️ Michael talks about his mum (a lot) and has his stick; 🍫 Nan: bingo, her leaflet rounds, barred from the club bar for smuggling Baileys, and Big Sue']],
  ['2.0.0', ['✨ A brand new look: Nan\'s bungalow at night on the title, gold lettering, real fairy lights, screens that slide, a 1·2·3 step guide, character cards with a big preview, drawn pictures for each house and game',
    '🍫 In the game: glassy buttons with icons, a chocolate-bar hangry meter that wobbles when Nan\'s hungry, nicer pause and results (with confetti)',
    '😎 Tommy is his real 3D scan from the Boxing Day quiz', '🌳 Sandy Bay: the back hedge runs along the back of the sheds; the driveway is paved all the way from the side hedge to the house, with a dropped kerb']],
  ['1.9.2', ['📱 iPhone and iPad no longer open zoomed in (the falling snow was making Safari think the page was wider than the screen), and if Safari remembers an old zoom the page snaps back to normal size',
    "🍫 Nan doesn't have an armchair: she sits on the sofa with everyone, by her chocolate tin", "💛 Nan is lovely: kinder lines, and no more \"out of the will\". Her emoji is 🍫", "🍫 Feed Nan: if she gets too hungry she just has a little sit down"]],
  ['1.9.1', ['📱 No more zooming in on a phone when you tap quickly (or pinch): quick taps still press buttons']],
  ['1.9.0', ["🏡 Nan's house is a better size (1.3× the plan) and the rooms are properly furnished: the bath runs wall to wall, the en-suite shower fills its alcove, mirrored wardrobes the full width of each bedroom, bigger beds, rugs that fit",
    '🧊 Kitchen like the photo: cupboards and a worktop run from the fridge to a tall larder by the back door, wall cupboards above, and the oven in a tall unit opposite the fridge', '🛋️ A bigger sofa and a long low unit in the living room']],
  ['1.8.0', ["🏡 Nan's house is much bigger (1.7× the plan): wide doorways, a roomy hallway and space round all the furniture", '🧱 No more getting stuck: only walls and big furniture stop you now, you slide along walls, and the steps are smooth',
    "🧊 Kitchen: the fridge is on the other side (the hallway side), the island beside it, and a tall larder cupboard next to the back door", '🛁 Bathroom: the bath and shower and the sink have swapped sides']],
  ['1.7.0', ["🏡 Nan's Sandy Bay house laid out exactly like the family's floor plan", '🚪 Up the decking steps (bottom left) to the front door, which opens into the kitchen: the hub of the house, with the island, the kitchen sofa and the table set for nine',
    '🛋️ The living room is through the kitchen, with Nan\'s chocolate tin by the fire and French doors out onto the decking', '🛏️ The hallway: two bedroom doors straight ahead, the bathroom on the left. The red bedroom has the en-suite and walk-in shower; the other is yellow. Floor-to-ceiling mirrored wardrobes in both',
    '🪴 The garages are garden sheds now, facing into the back garden; back door and steps down to the grass; the driveway down the left with the Micra', '🧹 No office or utility room any more', '🚀 Fling the Family is on the back lawn']],
  ['1.6.0', ['⚙️ A settings cog on the title screen: the version you\'re playing, when it came out and every update', '🔄 The game always runs the newest version: open it and it moves itself onto the latest update',
    '🛠️ DEVELOPER MODE (behind a code): jump to any room, bring, fling or line up the family, any food in your hand, walk through walls, slow motion, a stats readout, every sound, and start any game from there',
    '⏩ No more "Here\'s the plan" screen: straight from Let\'s go to loading']],
  ['1.5.1', ["🚪 Nan's front door is at the lounge end, out onto the decking, like the aerial photo (the road side has a window now)", '👪 Who are you?: just the names, four to a row, so everyone fits on a phone']],
  ['1.5.0', ['🎄 A new look: a winter night sky, frosted cards, fairy lights; nothing cut off on a phone any more', '🏠 A new loading screen: Nan\'s bungalow lighting up, Santa\'s sleigh, a candy-cane bar; the snow keeps falling while it loads', '⏸️ A new pause screen with switches for carols and sound']],
  ['1.4.0', ["🚗 Two garages at the bottom of Nan's garden, her drive down to them and her silver Nissan Micra on it", '🚪 Every door open, swung back against the wall; nothing drawn across a doorway', '🍮 Food you pick up always shows in your hand (the pudding and the selection box used to vanish)', '🟢 The EAT button doesn\'t flicker any more']],
  ['1.3.0', ["🗺️ Nan's plot laid out like the aerial photo: neighbours either side on Wave Road, the long hedge, the green along Pebble Road (Fling the Family is played down it)", '🥽 Quest: the family at full detail up close, sharper on a Quest 3']],
  ['1.2.0', ['🏡 Sandy Bay rebuilt like the real park: Nan\'s modern park home, the streets, the clubhouse and pool, the sea wall']],
  ['1.1.0', ['🎁 No quiz: three games, Feed Nan, Fling the Family and Free Roam', '👪 The Masons, the Cahalanes and the Cooks']],
  ['1.0.0', ["🎄 Christmas Day at Nan's: the family, Nan's new house at Sandy Bay and her old house on Tewkes Road"]],
];


// little scenes for the house and game cards (inline SVG, no image files). Each is drawn to be cropped: the subject
// sits in the middle, so it reads as a square on a phone and as a wide banner on a computer.
const SKY = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const WIN = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset="1" stop-color="#ffb347"/></linearGradient>`;
const STARS = '<g fill="#fff"><circle cx="18" cy="14" r="1"/><circle cx="46" cy="30" r="0.8"/><circle cx="150" cy="10" r="1"/><circle cx="182" cy="34" r="0.9"/><circle cx="120" cy="20" r="0.7"/><circle cx="74" cy="8" r="0.8"/></g>';
const svg = (inner) => `<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;
const ART = {
  // Sandy Bay: Nan's park home, long and low, decking with a rail and steps, fairy lights, the park pool glowing
  sandybay: svg(`<defs>${SKY('aSbS', '#24468c', '#0d1838')}${WIN('aSbW')}<radialGradient id="aSbP" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7fe3ff"/><stop offset="1" stop-color="#1e8fd0"/></radialGradient></defs>
    <rect width="200" height="120" fill="url(#aSbS)"/>${STARS}<circle cx="168" cy="22" r="8" fill="#fbf1cf"/><circle cx="172" cy="19" r="7" fill="#1c3a78"/>
    <rect y="70" width="200" height="10" fill="#14305e"/><path d="M0 74 H200" stroke="#5f88c9" stroke-width="0.6" opacity="0.6"/>
    <path d="M0 94 Q100 84 200 94 V120 H0 Z" fill="#dfe9fb"/>
    <path d="M50 60 L100 47 L150 60 Z" fill="#59647c"/><path d="M48 61 L100 46.5 L152 61" fill="none" stroke="#f4f8ff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="56" y="60" width="88" height="28" fill="#eef1ea"/><rect x="56" y="85" width="88" height="4" fill="#a3a8b0"/>
    <rect class="tw" x="62" y="66" width="14" height="11" rx="1" fill="url(#aSbW)"/><rect class="tw b" x="80" y="66" width="10" height="11" rx="1" fill="url(#aSbW)"/>
    <rect x="94" y="65" width="11" height="21" fill="#2b4a6a"/><circle cx="99.5" cy="72" r="3" fill="none" stroke="#2f8a4a" stroke-width="1.8"/>
    <rect class="tw c" x="110" y="66" width="14" height="11" rx="1" fill="url(#aSbW)"/><rect class="tw" x="128" y="66" width="11" height="11" rx="1" fill="url(#aSbW)"/>
    <g class="lt"><circle cx="58" cy="62" r="1.4" fill="#ff5a6e"/><circle cx="78" cy="62" r="1.4" fill="#5ad6ff"/><circle cx="98" cy="62" r="1.4" fill="#ff5a6e"/><circle cx="118" cy="62" r="1.4" fill="#5ad6ff"/><circle cx="138" cy="62" r="1.4" fill="#ff5a6e"/></g>
    <g class="lt o"><circle cx="68" cy="63" r="1.4" fill="#ffd27a"/><circle cx="88" cy="63" r="1.4" fill="#6cf09a"/><circle cx="108" cy="63" r="1.4" fill="#ffd27a"/><circle cx="128" cy="63" r="1.4" fill="#6cf09a"/><circle cx="146" cy="63" r="1.4" fill="#ffd27a"/></g>
    <rect x="48" y="88" width="104" height="4" fill="#9a6a3c"/><rect x="48" y="91" width="104" height="2" fill="#6d4826"/>
    <g stroke="#c89a62" stroke-width="1.3"><path d="M48 80 H152"/><path d="M50 80 V88 M60 80 V88 M70 80 V88 M80 80 V88 M120 80 V88 M130 80 V88 M140 80 V88 M150 80 V88"/></g>
    <path d="M40 93 h8 v-2 h-3 v-2 h-3 v-2 h-2 Z" fill="#9a6a3c"/>
    <ellipse cx="128" cy="105" rx="24" ry="6" fill="#bfe9ff" opacity="0.6"/><rect x="106" y="100" width="44" height="9" rx="4.5" fill="url(#aSbP)" stroke="#f4f8ff" stroke-width="1.4"/>
    <path d="M112 104 q3 -1.5 6 0 t6 0 M128 105 q3 -1.5 6 0 t6 0" stroke="#e6fbff" stroke-width="0.8" fill="none" opacity="0.8"/>
    <path d="M58 103 l6 -10 l6 10 Z M60 96 l4 -7 l4 7 Z" fill="#1d6b45"/>`),
  // Tewkes Road: Nan's old bungalow as it looks from the street: white render over a red-brick base, a brown-tiled front gable,
  // a lower gable on the living room set back, anthracite windows with cream blinds, the little porch with its sunburst gable,
  // the conifer lit up, the pink hydrangea, Nan's silver hatchback on the drive, snow and the lamp-glow
  tewkes: svg(`<defs>${SKY('aTwS', '#3a3a7a', '#141634')}<pattern id="aTwB" width="8" height="5" patternUnits="userSpaceOnUse"><rect width="8" height="5" fill="#a24f36"/><path d="M0 2.5 H8 M0 5 H8 M4 0 V2.5 M0 2.5 V5 M8 2.5 V5" stroke="#d29a7c" stroke-width="0.5" opacity="0.6"/></pattern>
    <pattern id="aTwR" width="6" height="3" patternUnits="userSpaceOnUse"><rect width="6" height="3" fill="#6a4232"/><path d="M0 3 H6" stroke="#4a2c22" stroke-width="0.6"/></pattern>
    <linearGradient id="aTwG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f48"/><stop offset="1" stop-color="#20242a"/></linearGradient>
    <radialGradient id="aTwL" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>
    <rect width="200" height="120" fill="url(#aTwS)"/>${STARS}
    <path d="M0 98 H200 V120 H0 Z" fill="#dfe9fb"/><rect y="96" width="200" height="4" fill="#9fb0c8"/>
    <path d="M14 72 L44 52 L74 72 Z" fill="url(#aTwR)"/><path d="M20 72 L44 56 L68 72 Z" fill="#eeeee8"/><path d="M13 73 L44 51.5 L75 73" fill="none" stroke="#f4f8ff" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="20" y="72" width="48" height="25" fill="#eeeee8"/><rect x="20" y="88" width="48" height="9" fill="url(#aTwB)"/>
    <rect x="28" y="75" width="32" height="12" fill="url(#aTwG)" stroke="#2c3036" stroke-width="1.4"/><path d="M28.5 76 h31 v6 h-31 Z" fill="#efe4c4" opacity="0.85"/><path d="M38.6 75 V87 M49.3 75 V87" stroke="#2c3036" stroke-width="1"/>
    <path d="M60 68 L110 32 L160 68 Z" fill="url(#aTwR)"/><path d="M68 68 L110 37.5 L152 68 Z" fill="#f2f2ec"/><path d="M59 69 L110 31.5 L161 69" fill="none" stroke="#f4f8ff" stroke-width="2.6" stroke-linejoin="round"/>
    <rect x="68" y="68" width="84" height="29" fill="#f2f2ec"/><rect x="68" y="87" width="84" height="10" fill="url(#aTwB)"/><rect x="66" y="68" width="4" height="29" fill="url(#aTwB)"/><rect x="150" y="68" width="4" height="29" fill="url(#aTwB)"/>
    <rect x="108" y="73" width="36" height="13" fill="url(#aTwG)" stroke="#2c3036" stroke-width="1.4"/><path d="M108.5 74 h35 v9 h-35 Z" fill="#efe4c4" opacity="0.9"/><path d="M120 73 V86 M132 73 V86 M108 77 H144" stroke="#2c3036" stroke-width="0.9"/>
    <rect x="80" y="74" width="11" height="23" fill="#5a5e64"/><rect x="84" y="76" width="3" height="15" fill="#c8d4da" opacity="0.8"/>
    <path d="M74 74 L85.5 64 L97 74 Z" fill="url(#aTwR)"/><path d="M77 73 L85.5 66 L94 73 Z" fill="#f4f8ff"/><g stroke="#c8ccd4" stroke-width="0.5"><path d="M85.5 73 L85.5 66.5 M85.5 73 L80 70.5 M85.5 73 L91 70.5 M85.5 73 L82 68.5 M85.5 73 L89 68.5"/></g><rect x="76" y="74" width="1.6" height="23" fill="#f4f8ff"/><rect x="93.4" y="74" width="1.6" height="23" fill="#f4f8ff"/>
    <path d="M128 33 v-8 M124 27 h8 M125 29.5 h6" stroke="#9aa4b4" stroke-width="0.7"/>
    <g class="lt"><circle cx="72" cy="69" r="1.2" fill="#fff6e0"/><circle cx="84" cy="69" r="1.2" fill="#fff6e0"/><circle cx="100" cy="69" r="1.2" fill="#fff6e0"/><circle cx="116" cy="69" r="1.2" fill="#fff6e0"/><circle cx="132" cy="69" r="1.2" fill="#fff6e0"/><circle cx="148" cy="69" r="1.2" fill="#fff6e0"/></g>
    <path d="M52 40 L42 60 L46 60 L38 76 L43 76 L34 93 L70 93 L61 76 L66 76 L58 60 L62 60 Z" fill="#1e3a26"/><rect x="50.5" y="93" width="3" height="5" fill="#4a3426"/>
    <g class="lt o"><circle cx="52" cy="40" r="1.8" fill="#ffe080"/><circle cx="47" cy="56" r="1.1" fill="#ffd890"/><circle cx="57" cy="58" r="1.1" fill="#fff0c8"/><circle cx="43" cy="72" r="1.1" fill="#ffc060"/><circle cx="53" cy="70" r="1.1" fill="#ffd890"/><circle cx="62" cy="74" r="1.1" fill="#fff0c8"/><circle cx="40" cy="88" r="1.1" fill="#ffd890"/><circle cx="51" cy="86" r="1.1" fill="#ffc060"/><circle cx="64" cy="89" r="1.1" fill="#fff0c8"/></g>
    <g fill="#d8609a"><circle cx="72" cy="93" r="4"/><circle cx="77" cy="91" r="3.5"/><circle cx="68" cy="95" r="3"/></g><g fill="#f0a0c0"><circle cx="74" cy="90" r="1.6"/><circle cx="70" cy="93" r="1.3"/></g><circle cx="30" cy="94" r="3.5" fill="#24521e"/><circle cx="99" cy="95" r="2.6" fill="#1a3aa8"/>
    <path d="M150 99 v-9 q0 -4 4 -6 l4 -6 h16 l4 6 q4 2 4 6 v9 Z" fill="#b8bcc2"/><path d="M159 79 h14 l3 5 h-20 Z" fill="#26303a"/><rect x="153" y="88" width="4" height="2.4" fill="#c62828"/><rect x="175" y="88" width="4" height="2.4" fill="#c62828"/><rect x="161" y="91" width="10" height="3" fill="#f8d020"/><rect x="151" y="98" width="5" height="2" fill="#1a1a1a"/><rect x="176" y="98" width="5" height="2" fill="#1a1a1a"/>
    <circle cx="192" cy="42" r="20" fill="url(#aTwL)"/><rect x="190.8" y="44" width="2.6" height="54" fill="#22263a"/><path d="M187 44 h10 l-2 -6 h-6 Z" fill="#2c3146"/><rect x="188.5" y="40" width="7" height="3" fill="#ffe7a8"/>
    <path d="M186 38 h12 l-1.5 -2 h-9 Z" fill="#f4f8ff"/>`),
  // Feed Nan: a bar of chocolate in Nan's own wrapper, a bite out of the corner, hearts and sparkles
  hangry: svg(`<defs>${SKY('aHgS', '#4a1f3a', '#1a0f24')}<linearGradient id="aHgF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a8"/><stop offset="0.5" stop-color="#c99a3a"/><stop offset="1" stop-color="#ffe39e"/></linearGradient>
    <mask id="aHgM"><rect width="200" height="120" fill="#fff"/><circle cx="128" cy="30" r="7" fill="#000"/><circle cx="136" cy="38" r="6" fill="#000"/><circle cx="131" cy="25" r="5" fill="#000"/></mask></defs>
    <rect width="200" height="120" fill="url(#aHgS)"/><circle cx="100" cy="60" r="56" fill="#ff8aa0" opacity="0.12"/>
    <g transform="rotate(-14 100 62)"><g mask="url(#aHgM)"><rect x="66" y="22" width="68" height="44" rx="4" fill="#5a2c16"/>
      <g fill="#7a4022" stroke="#3e1d0c" stroke-width="1"><rect x="69" y="25" width="19" height="17" rx="2"/><rect x="90.5" y="25" width="19" height="17" rx="2"/><rect x="112" y="25" width="19" height="17" rx="2"/>
      <rect x="69" y="45" width="19" height="17" rx="2"/><rect x="90.5" y="45" width="19" height="17" rx="2"/><rect x="112" y="45" width="19" height="17" rx="2"/></g>
      <g fill="#a1603a" opacity="0.7"><rect x="71" y="27" width="15" height="3" rx="1.5"/><rect x="92.5" y="27" width="15" height="3" rx="1.5"/><rect x="114" y="27" width="15" height="3" rx="1.5"/><rect x="71" y="47" width="15" height="3" rx="1.5"/><rect x="92.5" y="47" width="15" height="3" rx="1.5"/><rect x="114" y="47" width="15" height="3" rx="1.5"/></g></g>
      <path d="M62 58 L138 58 L140 102 L60 102 Z" fill="url(#aHgF)"/><rect x="60" y="64" width="80" height="38" rx="3" fill="#c8243c"/><rect x="60" y="64" width="80" height="5" fill="#e8405a"/>
      <text x="100" y="90" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="15" fill="#fff4d6" letter-spacing="1">NAN'S</text></g>
    <path class="sp" d="M40 30 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5 Z" fill="#ffe39e"/><path class="sp b" d="M160 78 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" fill="#ffe39e"/>
    <path class="sp c" d="M156 26 c-3 -5 -10 -2 -8 3 c1 3 8 7 8 7 s7 -4 8 -7 c2 -5 -5 -8 -8 -3 Z" fill="#ff6b8a"/><path class="sp" d="M46 88 c-2 -4 -8 -2 -6 2 c1 2 6 5 6 5 s5 -3 6 -5 c2 -4 -4 -6 -6 -2 Z" fill="#ff6b8a"/>`),
  // Fling the Family: a launch arc down the lawn, someone mid-flight, distance markers and a flag
  fling: svg(`<defs>${SKY('aFlS', '#1f3f86', '#0c1a3c')}</defs><rect width="200" height="120" fill="url(#aFlS)"/>${STARS}
    <path d="M0 92 Q100 84 200 92 V120 H0 Z" fill="#2f6b45"/><path d="M0 96 Q100 89 200 96" stroke="#dfe9fb" stroke-width="2.5" fill="none" opacity="0.7"/>
    <g fill="#f4f8ff" opacity="0.85"><rect x="78" y="88" width="1.5" height="7"/><rect x="104" y="87" width="1.5" height="7"/><rect x="130" y="88" width="1.5" height="7"/></g>
    <g font-family="Arial, sans-serif" font-size="6" font-weight="700" fill="#cfe3ff" text-anchor="middle"><text x="79" y="104">10m</text><text x="105" y="103">20m</text><text x="131" y="104">30m</text></g>
    <path d="M52 88 Q96 4 148 86" fill="none" stroke="#ffd27a" stroke-width="2.4" stroke-dasharray="5 4" stroke-linecap="round"/>
    <path d="M44 92 L58 80 L62 84 L50 94 Z" fill="#8a5a32"/><rect x="40" y="90" width="20" height="4" rx="2" fill="#5a3a22"/>
    <path d="M148 86 V66" stroke="#f4f8ff" stroke-width="1.5"/><path d="M148.5 66 L162 70 L148.5 74 Z" fill="#e8405a"/>
    <g class="fl"><g transform="translate(100 40) rotate(-20)"><circle r="5" fill="#ffd7b0"/><path d="M-5 -2 Q0 -11 6 -3 Z" fill="#e8405a"/><circle cx="6.5" cy="-3.5" r="1.6" fill="#fff"/>
      <rect x="-4.5" y="5" width="9" height="11" rx="3" fill="#e8405a"/><path d="M-4 8 L-12 2 M4 8 L12 3 M-2 16 L-6 25 M2 16 L7 24" stroke="#ffd7b0" stroke-width="2.6" stroke-linecap="round"/></g></g>
    <g stroke="#fff" stroke-width="1.2" opacity="0.6" stroke-linecap="round"><path d="M84 44 h-8 M86 50 h-10 M88 38 h-6"/></g>`),
  // Free Roam: the tree and a pile of presents
  roam: svg(`<defs>${SKY('aRmS', '#16486a', '#0a1a30')}<linearGradient id="aRmT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fa36a"/><stop offset="1" stop-color="#14634a"/></linearGradient></defs>
    <rect width="200" height="120" fill="url(#aRmS)"/>${STARS}<circle cx="80" cy="60" r="48" fill="#ffd27a" opacity="0.1"/>
    <path d="M0 98 Q100 92 200 98 V120 H0 Z" fill="#dfe9fb"/>
    <rect x="73" y="86" width="8" height="12" fill="#5a3a22"/><path d="M77 22 L96 52 L58 52 Z M77 38 L102 72 L52 72 Z M77 56 L108 90 L46 90 Z" fill="url(#aRmT)"/>
    <path d="M60 60 Q77 68 94 58 M54 80 Q77 88 100 78" fill="none" stroke="#ffd27a" stroke-width="1.2"/>
    <g class="lt"><circle cx="70" cy="48" r="2" fill="#ff5a6e"/><circle cx="88" cy="66" r="2" fill="#5ad6ff"/><circle cx="62" cy="84" r="2" fill="#ffd27a"/></g><g class="lt o"><circle cx="82" cy="46" r="2" fill="#ffd27a"/><circle cx="66" cy="68" r="2" fill="#6cf09a"/><circle cx="94" cy="84" r="2" fill="#ff5a6e"/></g>
    <path class="sp" d="M77 12 L79.5 18 L86 18.5 L81 22.5 L82.5 29 L77 25.5 L71.5 29 L73 22.5 L68 18.5 L74.5 18 Z" fill="#ffe39e"/>
    <rect x="104" y="72" width="30" height="26" rx="2" fill="#e8405a"/><rect x="116" y="72" width="6" height="26" fill="#ffd27a"/><rect x="104" y="82" width="30" height="5" fill="#ffd27a"/>
    <path d="M119 72 c-8 -8 -14 -2 -6 0 Z M119 72 c8 -8 14 -2 6 0 Z" fill="#ffd27a"/>
    <rect x="136" y="80" width="22" height="18" rx="2" fill="#3a7bd5"/><rect x="145" y="80" width="4" height="18" fill="#f4f8ff"/><path d="M147 80 c-6 -6 -10 -1 -4 0 Z M147 80 c6 -6 10 -1 4 0 Z" fill="#f4f8ff"/>
    <rect x="110" y="56" width="20" height="16" rx="2" fill="#2f8a4a"/><rect x="118" y="56" width="4" height="16" fill="#e8405a"/><path d="M120 56 c-6 -6 -10 -1 -4 0 Z M120 56 c6 -6 10 -1 4 0 Z" fill="#e8405a"/>
    <path class="sp b" d="M160 56 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" fill="#fff"/><path class="sp c" d="M38 40 l1.6 4 l4 1.6 l-4 1.6 l-1.6 4 l-1.6 -4 l-4 -1.6 l4 -1.6 Z" fill="#fff"/>`),
};

const PLACES = [
  { id: 'sandybay', ico: '🏡', name: 'Sandy Bay', sub: '', desc: 'Nan\'s park home at Sandy Bay, where half the over-60s of Essex are her best friends. Lounge, kitchen-diner, the garden with her garages and her silver Micra, the green out the back, and the neighbours\' lights.' },
  { id: 'tewkes', ico: '🏠', name: 'Tewkes Road', sub: '', desc: "Number 10, room for room from the family's own floor plan: the living room with the wall fire and the photo collage, Nan's red rose bedroom, Grandad's office, Nan's sewing in the utility, the conservatory with the quartz table, the deck with the drinks fridge and Grandad's gate, the koi pond, and the height marks on the kitchen door frame." },
];
const MODES = [
  { id: 'hangry', ico: '🍫', name: "Nan's Hangry", sub: 'Fill her up · dodge the family', desc: "Nan is HANGRY. Find what she wants (the GPS shows the way), get it to her (or throw it!) and fill her right up to win, while the family keep stopping you for a chat.", noJoan: true },
  { id: 'fling', ico: '🚀', name: 'Fling the Family', sub: 'Furthest fling wins', desc: 'Out in the garden. Everyone queues up; launch them down the lawn. Furthest fling wins.' },
  { id: 'roam', ico: '🎁', name: 'Free Roam', sub: 'No timer · go wild', desc: 'No timer. Wander round, eat everything, pull crackers, annoy Michael.' },
];
const GROUPS = [
  { name: 'The Masons', color: TEAMS.mason.color, ids: TEAMS.mason.members },
  { name: 'The Cahalanes', color: TEAMS.cahalane.color, ids: TEAMS.cahalane.members },
  { name: 'Nan (Joan Cook)', color: TEAMS.cook.color, ids: TEAMS.cook.members },
];
// a few words under each name on their card
const TAGS = { tommy: 'Marketing whizz', charli: 'Films it all', karen: 'Not involved. Involved.', paul: 'Always right', lisa: 'Asda legend', michael: 'Retired postie',
  sophie: 'London girl', jimmy: 'Tall. Gamer.', joan: 'Loves chocolate' };

const $ = (s) => document.querySelector(s);
const q = new URLSearchParams(location.search);
let saved = {}; try { saved = JSON.parse(localStorage.getItem('xm_menu') || '{}'); } catch (e) {}
const sel = { me: q.get('me') || saved.me || 'tommy', place: q.get('place') || saved.place || 'sandybay', mode: q.get('mode') || saved.mode || 'hangry' };
if (!FAMILY[sel.me]) sel.me = 'tommy';
if (!PLACES.some(p => p.id === sel.place)) sel.place = 'sandybay';
if (!MODES.some(m => m.id === sel.mode)) sel.mode = 'hangry';
// THE TEST ROOM (testroom.js): there on the test page, and on any device where the developer code's been typed in right. Nowhere else, so the
// family never see it. The headset's hallway asks this (vrmenu.js)
const DEV_OK = 'xm_dev_ok', DEV_LOCK = 'xm_dev_locked';
window.xmasTest = () => { if (TEST) return true; try { return localStorage.getItem(DEV_OK) === '1' && localStorage.getItem(DEV_LOCK) !== '1'; } catch (e) { return false; } };
sel.test = q.get('test') === '1' && !!q.get('go') && window.xmasTest(); if (sel.test) sel.mode = 'hangry';      // (the test room's page loaded again)
if (sel.me === 'joan' && sel.mode === 'hangry' && !sel.test) sel.mode = 'roam';

let resolve; window.xmasMenu = new Promise(r => { resolve = r; });
window.xmasSel = sel;      // (what's picked so far: main.js gets a headset's house going while you're still choosing, and hears of a change by 'xm-pick')
const screens = ['title', 'who', 'where', 'what'];
// screen changes: the old one slips out (170ms), the new one slides in from the side you're heading, cards dealt in
let cur = null, swapT = 0;
const restart = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
function show(id) {
  const dir = cur && screens.indexOf(id) < screens.indexOf(cur) ? 'b' : 'f', old = cur && cur !== id ? $('#sc-' + cur) : null;
  clearTimeout(swapT); cur = id;
  const swap = () => { for (const s of screens) { const el = $('#sc-' + s); el.hidden = s !== id; el.classList.remove('in-f', 'in-b', 'out-f', 'out-b'); }
    restart($('#sc-' + id), 'in-' + dir); $('#menu').scrollTop = 0; };
  if (old && !old.hidden) { old.classList.add('out-' + dir); swapT = setTimeout(swap, 170); } else swap();
  blip();
}
function blip() { try { const a = blip.ctx || (blip.ctx = new (window.AudioContext || window.webkitAudioContext)()); const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = 660 + Math.random() * 200; g.gain.setValueAtTime(0.05, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.15); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.16); } catch (e) {} }
// every big button gives a little bounce when it's let go
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.big'); if (b) restart(b, 'bounce'); }, true);
document.addEventListener('animationend', (e) => { const c = e.target.classList; if (c && (c.contains('bounce') || c.contains('pop'))) c.remove('bounce', 'pop'); });

function drawWho() {
  let n = 0;
  $('#who-list').innerHTML = GROUPS.map(g => `<div class="grp"><h3 class="deal" style="--c:${g.color};--i:${n}">${g.name}</h3><div class="cards">${g.ids.map(id => { const f = FAMILY[id];
    return `<button class="pc deal${id === sel.me ? ' sel' : ''}" data-id="${id}" style="--c:${f.color};--i:${++n}"><span class="em">${face(id)}</span><b>${f.name}</b><i>${TAGS[id] || ''}</i></button>`; }).join('')}</div></div>`).join('');
  hero(false);
}
// the big preview of whoever's picked
function hero(anim) {
  const f = FAMILY[sel.me], h = $('#who-hero'); h.style.setProperty('--c', f.color);
  $('#who-av').innerHTML = face(sel.me); $('#who-name').innerHTML = `${f.name}<small>${f.team === 'cook' ? 'The Cooks' : f.team === 'cahalane' ? 'The Cahalanes' : 'The Masons'}</small>`;
  $('#who-role').textContent = f.role || ''; $('#who-blurb').textContent = f.blurb;
  if (anim) restart(h, 'swap');
}
// each person's face (rendered from their own 3D model: tools/faces.html), over their emoji in case it doesn't load
const face = (id) => `<img class="face" src="./assets/faces/${id}.png" alt="" draggable="false" onerror="this.remove()">${FAMILY[id].emoji}`;
const card = (x, on, extra = '', i = 0, txt = x.desc) => `<button class="bc deal${on ? ' sel' : ''}${extra ? ' off' : ''}" data-id="${x.id}" style="--i:${i}" ${extra}><span class="art">${ART[x.id] || ''}</span><span class="txt"><b>${x.ico} ${x.name}</b>${x.sub ? `<u>${x.sub}</u>` : ''}<i>${txt}</i></span></button>`;
function drawWhere() { $('#where-list').innerHTML = PLACES.map((p, i) => card(p, p.id === sel.place, '', i)).join(''); }
function drawWhat() {
  $('#what-list').innerHTML = MODES.map((m, i) => { const off = m.noJoan && sel.me === 'joan';
    return card(m, m.id === sel.mode, off ? 'disabled' : '', i, off ? "You can't feed yourself, Nan. Well, you can. That's the problem." : m.desc); }).join('');
}
// picking a card: move the glow onto it (no redraw, so nothing deals in again) and give it a pop
function pick(list, b) { list.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); restart(b, 'pop'); blip(); dispatchEvent(new Event('xm-pick')); }
let gone = false, picked = null;      // (there's a game behind the menu: it's told what you've picked, instead of the page starting up)
function go() {
  if (!sel.test) try { localStorage.setItem('xm_menu', JSON.stringify({ me: sel.me, place: sel.place, mode: sel.mode })); } catch (e) {}      // (the test room isn't remembered: next time it's what you last really played)
  if (picked) { const f = picked; picked = null; $('#menu').hidden = true; f({ ...sel }); return; }
  if (gone) return; gone = true;      // (a second tap, once you're on your way)
  loading(); resolve({ ...sel });      // (straight to loading)
}
function loading() {
  lpTarget = lpShow = 0;
  document.querySelectorAll('#loadscreen .ls-house').forEach(h => { h.hidden = h.dataset.place !== sel.place; });      // (the house you're going to)
  $('#menu').hidden = true; $('#loadscreen').hidden = false; tips();
}
// THE MENU OVER A GAME (the MENU button on a phone or computer: main.js): what to play, at once, no page load. fn: told what's picked
window.xmasOpen = (p, fn) => { Object.assign(sel, p, { test: false }); picked = fn; $('#menu').hidden = false; drawWhat(); show('what'); };
window.xmasShut = () => { picked = null; $('#menu').hidden = true; };
window.xmasLoading = loading;      // (another house: the loading screen, from the start)

$('#who-list').addEventListener('click', (e) => { const b = e.target.closest('.pc'); if (!b) return; sel.me = b.dataset.id; if (sel.me === 'joan' && sel.mode === 'hangry') sel.mode = 'roam'; pick($('#who-list'), b); hero(true); });
$('#where-list').addEventListener('click', (e) => { const b = e.target.closest('.bc'); if (!b) return; sel.place = b.dataset.id; pick($('#where-list'), b); });
$('#what-list').addEventListener('click', (e) => { const b = e.target.closest('.bc'); if (!b || b.disabled) return; sel.mode = b.dataset.id; pick($('#what-list'), b); });
$('#btn-play').addEventListener('click', () => { drawWho(); show('who'); });
$('#who-next').addEventListener('click', () => { drawWhere(); show('where'); });
$('#where-back').addEventListener('click', () => { drawWho(); show('who'); });
$('#where-next').addEventListener('click', () => { drawWhat(); show('what'); });
$('#what-back').addEventListener('click', () => { drawWhere(); show('where'); });
$('#what-next').addEventListener('click', () => { sel.test = false; go(); });
// (a headset: its button's there from the start, and comes on once the hallway's ready behind it: main.js)
if (/OculusBrowser|Quest/i.test(navigator.userAgent) && navigator.xr) { const b = $('#title-vr'); b.disabled = true; b.textContent = 'ONE MOMENT…'; b.hidden = false; }
window.xmasGo = (p) => { Object.assign(sel, p); go(); };      // (picked on the cards in the headset: vrmenu.js)

// the loading screen: its steps and the candy-cane bar (main.js ticks them off), a new tip every few seconds
const TIPS = ['Tip: hold a sweet and tap Nan to give it to her. She WILL get hangry.', 'Tip: pull a cracker with EAT. The jokes do not get better.',
  'Tip: in Fling the Family, everyone queues up on the green. Furthest fling wins.', 'Tip: tap someone to give them a nudge. Michael will notice.',
  "Tip: Nan's car is on the drive. She only drives it to the clubhouse. It's 60 metres.", 'Tip: the Quality Street are in the tin. The purple ones are already gone.'];
let tipT = 0; function tips() { let i = Math.floor(Math.random() * TIPS.length); $('#ls-tip').textContent = TIPS[i]; clearInterval(tipT); tipT = setInterval(() => { i = (i + 1) % TIPS.length; $('#ls-tip').textContent = TIPS[i]; }, 3800); }
// THE LOADING BAR follows the real loading (main.js calls __lp(percent): each model downloaded, the house built, each
// person skinned), and between those it keeps creeping forward a little, so it's always moving
let lpTarget = 0, lpShow = 0, lpLast = 0;
window.__lp = (p) => { lpTarget = Math.max(lpTarget, Math.min(100, p)); };
(function lpTick(t) { const dt = Math.min(0.1, (t - lpLast) / 1000 || 0); lpLast = t;
  if (!$('#loadscreen').hidden && lpShow < 100) { const cap = Math.min(99, lpTarget + 9);      // (creeps up to 9% past the last real step, slowing as it goes)
    lpShow += Math.max((lpTarget - lpShow) * Math.min(1, dt * 4), (cap - lpShow) * dt * 0.12); lpShow = Math.min(lpShow, cap);
    const f = $('#ls-fill'); if (f) f.style.width = Math.max(3, lpShow).toFixed(1) + '%'; }
  requestAnimationFrame(lpTick); })(0);
window.__ls = (k) => { const order = ['family', 'house', 'go'], i = order.indexOf(k); document.querySelectorAll('#ls-steps li').forEach((li, j) => { li.classList.toggle('done', j < i || k === 'go'); li.classList.toggle('now', j === i && k !== 'go'); });
  window.__lp(({ family: 4, house: 55, go: 100 })[k] || 2);
  if (k === 'go') { lpShow = 100; $('#ls-fill').style.width = '100%'; clearInterval(tipT); $('#loadscreen').hidden = true; $('#ready-screen').hidden = false; const f = FAMILY[sel.me], p = PLACES.find(x => x.id === sel.place), m = MODES.find(x => x.id === sel.mode);
    $('#ready-av').innerHTML = face(sel.me); $('#ready-av').style.setProperty('--c', f.color); $('#ready-who').textContent = DEV ? '>_ DEVELOPER MODE' : `You're ${f.name}`; $('#ready-what').textContent = `${m.ico} ${m.name} · ${p.ico} ${p.name}`; } };

// ---------------------------------------------------------------- the settings cog: version, updates, developer mode
const when = (v) => { const w = GAME_WHEN[v]; if (!w) return ''; const d = new Date(w + ':00Z');
  return d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Europe/London' }).replace(/ (am|pm)$/, '$1'); };
$('#set-version').textContent = 'v' + GAME_VERSION; $('#set-date').textContent = when(GAME_VERSION); $('#title-ver').textContent = (TEST ? 'TEST PAGE · v' : 'v') + GAME_VERSION; if (TEST) document.title = 'TEST · ' + document.title;
$('#set-updates').innerHTML = GAME_UPDATES.map(([v, list]) => `<div class="upd"><b>v${v}${when(v) ? ` <i>${when(v)}</i>` : ''}</b><ul>${list.map(t => `<li>${t}</li>`).join('')}</ul></div>`).join('');
const openSet = (on) => { $('#settings').hidden = !on; if (on) blip(); };
// (if it closed by itself last time: where it had got to, to copy and send)
{ const c = lastClosed(); if (c) { $('#set-closed').hidden = false; $('#set-closed').addEventListener('click', async () => { let ok = false; try { await navigator.clipboard.writeText(c.text); ok = true; } catch (e) {} if (!ok) { const t = $('#set-closed-text'); t.hidden = false; t.value = c.text; t.select(); } else $('#set-closed').textContent = '✓ Copied: paste it to Claude'; }); } }
$('#cog').addEventListener('click', () => openSet(true));
for (const id of ['#set-x', '#set-close']) $(id).addEventListener('click', () => openSet(false));
$('#settings').addEventListener('click', (e) => { if (e.target.id === 'settings') openSet(false); });      // (a tap outside the box closes it)
// developer mode is behind a code. Get it wrong once and it's locked on this device for good (like Ronnie Simulator)
{ const LOCK = DEV_LOCK, locked = () => { try { return localStorage.getItem(LOCK) === '1'; } catch (e) { return false; } };
  const showLocked = () => { const b = $('#set-dev'); b.classList.add('locked'); b.disabled = true; b.textContent = '🔒 DEVELOPER MODE LOCKED'; $('#dev-code').hidden = true; };
  if (locked()) showLocked();
  $('#set-dev').addEventListener('click', () => { if (locked()) return showLocked(); $('#dev-code').hidden = false; $('#dev-msg').textContent = ''; const i = $('#dev-pin'); i.value = ''; setTimeout(() => i.focus(), 50); });
  const tryCode = () => { if (locked()) return showLocked(); const v = $('#dev-pin').value.trim(); if (!v) return;
    if (v.toUpperCase() === 'SPROUT') { $('#dev-code').hidden = true; $('#dev-maps').hidden = false; $('#dev-msg').textContent = ''; blip(); try { localStorage.setItem(DEV_OK, '1'); } catch (e) {} try { $('#dev-pin').blur(); setTimeout(() => $('#dev-maps').scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); } catch (e) {} return; }
    try { localStorage.setItem(LOCK, '1'); } catch (e) {} showLocked(); $('#dev-msg').textContent = 'WRONG CODE. DEVELOPER MODE IS NOW LOCKED.'; };
  // ...then which house to test in (as whoever you last picked; Free Roam)
  $('#dev-maps').innerHTML = '<div class="dv-maps-h">&gt;_ CHOOSE A HOUSE</div>' + [['sandybay', '🏡', 'SANDY BAY'], ['tewkes', '🏠', 'TEWKES ROAD']].map(([id, ic, nm]) => `<button data-map="${id}"><b>${ic}</b>${nm}</button>`).join('');
  $('#dev-maps').addEventListener('click', (e) => { const b = e.target.closest('[data-map]'); if (!b) return; try { sessionStorage.setItem('xm_dev', '1'); } catch (er) {} location.href = location.pathname + `?go=1&me=${sel.me}&place=${b.dataset.map}&mode=roam`; });
  $('#dev-go').addEventListener('click', tryCode); $('#dev-pin').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryCode(); }); }
// developer mode only lasts while you're in it: back at the title screen (a normal start) it's off
if (!q.get('go')) { try { sessionStorage.removeItem('xm_dev'); } catch (e) {} }
const DEV = (() => { try { return sessionStorage.getItem('xm_dev') === '1' && localStorage.getItem('xm_dev_locked') !== '1'; } catch (e) { return false; } })();
if (DEV) document.body.classList.add('devmode');

// (only ?go=1 starts a game by itself. Opening the game always starts at the title. The in-game MENU button comes back
// with ?at=what: the what-to-play screen, your last picks remembered, but only that once: ?at= (and the update's ?v=) are
// taken straight back off the address, so a reload, a bookmark or the home-screen icon opens at the title again)
const atWhat = !q.get('go') && q.get('at') === 'what' && (() => { try { return sessionStorage.getItem('xm_at') === '1'; } catch (e) { return true; } })();
try { sessionStorage.removeItem('xm_at'); } catch (e) {}
if (!q.get('go') && (q.has('at') || q.has('v'))) { try { const u = new URL(location.href); u.searchParams.delete('at'); u.searchParams.delete('v'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) {} }
if (q.get('go')) go(); else if (atWhat) { drawWhat(); show('what'); } else show('title');
