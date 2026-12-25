// THE FAMILY: the nine people at Nan's for Christmas Day.
//
// Three families round Nan's:
//   The Masons: Tommy, Charli, Karen, Paul      The Cahalanes: Lisa, Michael, Sophie, Jimmy      The Cooks: Joan (Nan)
// Karen (Mason) and Lisa (Cahalane) are sisters; Joan Cook is their mum.
//
// Every entry is a squad-style definition (see js/squad.js SquadMember): the game registers them into SQUAD so they get
// the same ragdoll, gait, seating, speech bubbles and physics as everyone in Ronnie Simulator.
//
// MODELS: everyone is their real 3D scan. Tommy, Charli, Karen and Paul are from the Boxing Day quiz; Lisa, Michael,
// Sophie, Jimmy and Joan are textured T-pose scans (cut down from ~1.9M to 55k triangles, faces and hands kept densest,
// 2048 pictures where the scan had them). None of them is rigged: their joints are marked here (bindFromMarks) and
// js/ragdoll.js skins them. To swap in a model, drop a GLB in assets/family/<id>.glb and set its `bind` (where the
// shoulders, elbows, hands, hips and knees are; see boundDefs in js/ragdoll.js). `fit: true` scales it to `h`.
// (tools/makefamily.* and procbinds.js are the old made-up people, kept for reference.)
import { FINGERS } from './fingermarks.js';

// joints from marks measured on a front-on picture of a scan, in fractions of the person's height
// (arms: shoulder, elbow, fingertip as [x, y, z forward]; left side, mirrored for the right)
function bindFromMarks(h, m, o = {}) {
  const f = (v) => Math.round(v * h * 1000) / 1000, P = (p) => [f(p[0]), f(p[1]), f(p[2] || 0)];
  const g = o.girth || 1;
  return { sh: P(m.sh), el: P(m.el), ha: P(m.ha), hipX: f(o.hipX || 0.056), hipY: f(o.hipY || 0.50), kneeY: f(o.kneeY || 0.275), kneeX: o.kneeX ? f(o.kneeX) : undefined, ankX: o.ankX ? f(o.ankX) : undefined, kneeZ: o.kneeZ != null ? f(o.kneeZ) : undefined, ankZ: o.ankZ != null ? f(o.ankZ) : undefined, neckY: f(o.neckY || 0.835), topY: f(1.0), headZ: f(o.headZ || 0),
    chestW: f(0.1 * g), chestD: f(0.072 * g), pelvisW: f(0.088 * g), arm: f(0.03 * g), leg: f(0.045 * g) };
}

export const TEAMS = {
  mason: { name: 'The Masons', short: 'MASON', color: '#d23b3b', members: ['tommy', 'charli', 'karen', 'paul'] },
  cahalane: { name: 'The Cahalanes', short: 'CAHALANE', color: '#2f8a4a', members: ['lisa', 'michael', 'sophie', 'jimmy'] },
  cook: { name: 'The Cooks', short: 'COOK', color: '#e6b422', members: ['joan'] },
};

const H = { tommy: 1.68, paul: 1.70, karen: 1.70, charli: 1.68, lisa: 1.70, michael: 1.83, sophie: 1.60, jimmy: 1.88, joan: 1.57 };      // (5'6", 5'7", 5'7", 5'6", 5'7", 6'0", 5'3", 6'2", 5'2")

export const FAMILY = {
  tommy: {
    name: 'Tommy', role: "Karen and Paul's son · marketing in London", team: 'mason', color: '#3a7bd5', voicePitch: 1.0, emoji: '😎',
    model: './assets/family/tommy.glb', modelBody: { shoulders: 'tommy', fingers: FINGERS.tommy, eyes: { L: [0.0303, 1.5532, 0.1012], R: [-0.0322, 1.5528, 0.0991] }, h: H.tommy, fit: true, doubleSide: true, smooth: 4, softShoulders: true, neckR: 0.09, bind: bindFromMarks(H.tommy, { sh: [0.09, 0.787, -0.013], el: [0.252, 0.786, -0.025], ha: [0.501, 0.795, -0.009] }, { hipX: 0.056, hipY: 0.48, kneeY: 0.285, kneeX: 0.072, ankX: 0.077, kneeZ: -0.008, ankZ: -0.04, neckY: 0.85, headZ: -0.0024 }) },      // (his new model: Tripo body (T-pose) with his new head, stood up straight (it leant 7 degrees and was turned 6); eyes found on the new face)
    blurb: "Works in marketing in London. Loves a gadget: if there's a robot for it, he's bought it. Going out with Tasha.",
    banks: {
      greet: ['Merry Christmas, Nan! I got the early train. Well, the second train.', "Right, who's on the Prosecco? Cahalanes, I'm looking at you."],
      chatter: ["In London we'd call this a team-building exercise.", 'I do marketing, Nan. I could rebrand Christmas for you. "Nan-ta Claus."', 'Dad. DAD. It\'s not your turn.', "Jimmy, mate, you don't have to duck in EVERY doorway. Oh. You do.",
        'Sophie, brunch on Boxing Day? You pick. You always pick.', 'Nan, how many friends have you GOT round here? The whole street waved at me.', "Michael's been here ten minutes and he's already got the remote. How?",
        "Dad's like a pop-up ad. You close him and he comes straight back.", 'Charli, where are you off to next? Is it somewhere I can pronounce?', 'Has anyone seen the Quality Street? Oh. Nan.',
        'Nan, give it here. You\'ve turned the torch on again.', 'Nan, you\'ve sent the whole family a voice note of your pocket. Again.', 'No, Nan, that\'s not WhatsApp, that\'s the calculator.',
        'Nan, you don\'t need to hold it up to your face to text. Okay, you do it your way.', 'Nan, you\'ve changed your phone to Spanish. How? HOW?', 'I\'ve put the big text on for you, Nan. Bigger. Bigger. Okay, that\'s one word a screen.',
        'Nan, it\'s not broken, it\'s on silent. It\'s been on silent since August.', 'Nan, Maureen didn\'t ignore you, you sent it to Mum.',
        'I bought a gadget for that.', "Nan, I've got you a smart plug. It's cleverer than Dad.", "Tasha says no more gadgets. Tasha hasn't seen the new one.", "It's not a toy, it's a smart home device. It just happens to have a hat on.", 'There\'s an app for that. I\'ve got it. It needs charging.'],
      right: ['Easy. EASY.', "That's the London education, that.", 'Write it down, Charli. Big letters.'],
      wrong: ["That's what Dad said. I only wrote it because he wouldn't stop.", "Hang on, that's a badly worded question."],
      hit: ['Not the face, I\'ve got a Teams call on the 27th!', 'Oi!', 'I\'ve got work on Monday!'],
      slap: ['DAD! Did you see that?!'], grabbed: ['Put me down, I\'m twenty-something years old!'], launched: ['NOT THE TRAINERS—'],
    },
  },
  charli: {
    name: 'Charli', role: "Tommy's sister · insurance in London", team: 'mason', color: '#e05a9a', voicePitch: 1.25, emoji: '📱',
    model: './assets/family/charli.glb', modelBody: { shoulders: 'charli', fingers: FINGERS.charli, eyes: { L: [0.0307, 1.5747, 0.0884], R: [-0.0253, 1.5747, 0.0871] }, h: H.charli, fit: true, doubleSide: true, smooth: 4, softShoulders: true, neckR: 0.09, skirt: 0.25, skirtAll: true, girth: 0.92, bind: bindFromMarks(H.charli, { sh: [0.08, 0.807, -0.019], el: [0.255, 0.803, -0.042], ha: [0.515, 0.8, -0.02] }, { girth: 0.9, hipX: 0.058, hipY: 0.49, kneeY: 0.28, kneeX: 0.117, ankX: 0.196, kneeZ: -0.02, ankZ: -0.04, neckY: 0.85, headZ: -0.0310 }) },      // (her new model: Tripo body (T-pose, feet apart, midi dress) with her new head)
    blurb: 'Works in insurance in London and is always off travelling somewhere new. Once fell asleep on the train and woke up in Shoeburyness.',
    banks: {
      greet: ['Merry Christmas! Everyone stand still, I need one photo. ONE.', 'Nan! You look lovely! Is that new? It\'s the same one. Still lovely.'],
      chatter: ['I literally said that.', 'Dad, sit DOWN.', 'I\'m in insurance, Dad. I can tell you exactly how likely you are to fall off that ladder.', 'Back from Lisbon on Tuesday, off to Prague in March. I live out of a suitcase.', "Sophie, what are you doing for New Year's? Can I come? I'm coming.",
        "Michael, that's the fourth mince pie. I'm counting.", 'Jimmy, can you reach the angel on the tree? Course you can.', "Nan's friends have a better social life than me.", "Lisa, is the Asda discount real? Asking for Mum.",
        'Nobody mention Shoeburyness. I fell asleep on ONE train.', 'I had two Proseccos and woke up at the end of the line. In Shoeburyness. In the dark.', 'Lisa, Teddy just licked my glass. I\'m not drinking that now.'],
      right: ['I SAID THAT!', 'I literally said that. Nobody listens to me.', 'Told you so.'],
      wrong: ['That was Tommy. I said the other one.', "Don't look at me."],
      hit: ['I\'m telling Mum!', 'TOMMY!', 'I\'ve got a flight on Thursday!'], slap: ['Right. That\'s not covered, that.'], grabbed: ['Put me DOWN!'], launched: ['MUUUUM—'],
    },
  },
  karen: {
    name: 'Karen', role: "Joan's daughter · Tommy and Charli's mum", team: 'mason', color: '#a8325a', voicePitch: 1.05, emoji: '🍷',
    model: './assets/family/karen.glb', modelBody: { shoulders: 'karen', fingers: FINGERS.karen, eyes: { L: [0.0243, 1.5676, 0.0949], R: [-0.0359, 1.5744, 0.0975] }, h: H.karen, fit: true, doubleSide: true, smooth: 4, softShoulders: true, neckR: 0.09, skirt: 0.37, bind: bindFromMarks(H.karen, { sh: [0.079, 0.797, -0.033], el: [0.246, 0.793, -0.038], ha: [0.499, 0.79, -0.03] }, { hipX: 0.058, hipY: 0.48, kneeY: 0.285, kneeX: 0.077, ankX: 0.118, kneeZ: -0.008, ankZ: -0.034, neckY: 0.85, headZ: -0.0165 }) },      // (her new model: Tripo body (T-pose, jumper dress over leggings) with her new head)
    blurb: "Lisa's sister and Joan's daughter. Very, very tidy: coasters, cushions, a wipe for everything. Cleans for people as her job, then comes home and cleans her own.",
    banks: {
      greet: ['Happy Christmas, Mum! Lisa, you\'re early. You\'re never early.', "Hello, hello! Paul, take the coats. PAUL."],
      chatter: ['Paul.', 'Can we just have ONE nice Christmas?', 'Lisa, remember when you broke the greenhouse and blamed me? 1989. I remember.', 'Mum, have you eaten? You\'re getting that look.',
        'Has anyone seen my bag?', "Michael, give Lisa the remote. Michael. MICHAEL.", 'Jimmy, you were THIS big. Now look at you. Mind the light.', 'Sophie, you look lovely, darling. Use a coaster.', 'Coaster. COASTER.', 'Who\'s moved the cushions? They go diamond way up.', 'I\'ve wiped that side three times. Who keeps putting crumbs on it?',
        'Paul, shoes off. Both of them. Now wipe where your shoes were.', 'Lisa, Teddy is NOT eating off that plate. That\'s a plate PEOPLE use.', 'Mum, where do you keep your bleach? I\'m only going to do the sink.', 'Everyone stop. Nobody move. There\'s a pea on the carpet.'],
      warn: ['Paul.', 'Paul. Enough.', 'PAUL.'],
      right: ['Oh! I knew that!', 'See, Paul? I do know things.'], wrong: ['I wasn\'t even playing.', "Don't blame me, I was wiping the table."],
      hit: ['Tommy! I\'m your MOTHER!', 'Not the wine!'], slap: ["Right. I've just cleaned in here!"], grabbed: ['Put me down! Mum, tell him!'], launched: ['NOT THE PROSECCOOO—'],
    },
  },
  paul: {
    name: 'Paul', role: "Karen's husband · Tommy and Charli's dad", team: 'mason', color: '#c0392b', voicePitch: 0.6, emoji: '🙋', heavy: true,
    model: './assets/family/paul.glb', modelBody: { shoulders: 'paul', fingers: FINGERS.paul, eyes: { L: [0.0202, 1.5752, 0.1141], R: [-0.04, 1.5803, 0.1154] }, h: H.paul, fit: true, doubleSide: true, smooth: 4, softShoulders: true, neckR: 0.09, girth: 1.2, bind: bindFromMarks(H.paul, { sh: [0.094, 0.803, -0.032], el: [0.258, 0.798, -0.013], ha: [0.503, 0.8, 0.086] }, { girth: 1.2, hipX: 0.06, hipY: 0.47, kneeY: 0.285, kneeX: 0.061, ankX: 0.071, kneeZ: -0.016, ankZ: -0.034, neckY: 0.85, headZ: 0.0071 }) },      // (his new model: Tripo body (T-pose, shorts) with his new head)
    blurb: "Fixes everything, on the cheap: gaffer tape, a paperclip, a fiver off Marketplace. Never buys new, loves a bargain, and works for BT (have you tried turning it off and on again?). Argues about everything, too.",
    banks: {
      greet: ["Merry Christmas, Joan! Where's the pigs in blankets? I'm joking. Where are they?", 'Michael! Michael. Has Lisa let you out?'],
      chatter: ["That's what I said!", "The turkey's a bit dry. I'm just saying.", "Don't buy a new one, Joan. I'll fix it. Gaffer tape. Done.", "Why pay a man two hundred quid? I've watched a YouTube video.",
        "That telly's fine. Give it a whack on the side.", "Karen, I found a kettle on Facebook Marketplace. Fiver. Bit of rust. Adds character.", "New? NEW? I'll have that working with a paperclip and a bit of glue.", "I fixed our boiler myself. It mostly works. We've got jumpers.", "I'm not arguing, I'm explaining why I'm right.", 'Joan, you gave the Cahalanes the bigger roasties. I\'ve noticed.', 'Jimmy, how\'s the weather up there?',
        'Michael, you used to deliver to this road! Did they ever tip you? No? I\'m not surprised.', 'Who\'s eaten all the pigs in blankets? Oh. Me.', "Sophie, London prices! Eight pound for a pint! I'd move back.", 'Tommy, put the phone away. What? I\'m looking at the football.'],
      argue: ["That's what I put!", 'Half a point for the spirit of the answer!', "I'm appealing that.", "It's the same thing!", 'Joan, that\'s a typo on YOUR sheet.'],
      right: ['YES! Write it down! Big letters!', 'Told you. TOLD you. Karen, tell them I told them.'], wrong: ["That's what I put. Basically.", "I'm appealing that."],
      hit: ['Oi! My back!', "That's assault, that is. Karen, did you see that?", 'I meant to do that.'], slap: ['Mind the telly!'], grabbed: ["Put me DOWN! I'm a big man!"], launched: ['KAAAAREN—'],
    },
  },
  lisa: {
    name: 'Lisa', role: "Joan's daughter · Karen's sister · works at Asda", team: 'cahalane', color: '#2f8a4a', voicePitch: 1.1, emoji: '🛒',
    model: './assets/family/lisa.glb', modelBody: { shoulders: 'lisa', fingers: FINGERS.lisa, eyes: { L: [0.0345, 1.5803, 0.1063], R: [-0.0283, 1.5803, 0.1077] }, thumbEase: { lArmL: [0.006, 0.016] }, h: H.lisa, fit: true, doubleSide: true, skirtAll: true, smooth: 4, softShoulders: true, neckR: 0.09, skirt: 0.005, rigidFeet: true, shoeLum: 0.35, liningIn: { uv: [0.1262, 0.2146], y: 0.95, r: 0.155 }, bind: bindFromMarks(H.lisa, { sh: [0.093, 0.802, -0.0102], el: [0.2826, 0.811, -0.0102], ha: [0.5162, 0.8172, -0.0265] }, { girth: 1.2, hipX: 0.0663, hipY: 0.5101, kneeY: 0.2805, kneeX: 0.118, ankX: 0.221, kneeZ: -0.012, ankZ: -0.033, neckY: 0.8671, headZ: -0.0065 }) },      // (her new model: T-pose, feet apart, long dress; her new head, made 12% smaller so it's the size of everyone else's, its neck and hers one colour)
    blurb: "Works at Asda. Looks after Michael, who annoys her. Obsessed with Teddy the poodle: always worried he's gone missing, kisses him, shares her dinner and her drink with him.",
    banks: {
      greet: ['Merry Christmas, Mum! I\'ve brought the stuff from Asda. Michael, carry the bags. Michael. MICHAEL.', 'Karen! You\'re LATE. Oh, we\'re early. Still.'],
      chatter: ['Michael, leave it.', 'Michael. What did I JUST say.', "I've done forty hours at Asda this week, I'm not doing the washing up.", "That's Asda's own. Nobody can tell. Paul, can you tell? See.",
        'Karen, you broke that greenhouse and you know it.', 'Mum, put the chocolate down, dinner\'s in ten minutes. Fine. ONE.', 'Jimmy, sit down, the kids at school aren\'t watching.', 'Sophie, text me when you get to the station. And when you get home. And in the morning.',
        'Michael, stop telling Paul about the round. Nobody wants to hear about the round.', "Every Christmas! Every single Christmas, Michael.",
        'Where\'s Teddy? Has anyone seen Teddy? TEDDY!', 'Teddy, come and give Mummy a kiss. On the lips. Mwah.', 'He can have a bit of my turkey. It\'s Christmas. And some gravy. And a roastie.', 'Teddy\'s having a sip of my drink. He\'s allowed, it\'s Christmas.',
        'Close that door! Teddy will get out!', 'Michael, where\'s Teddy? You had ONE job.', 'Don\'t start about your mum, Michael. Not today.', 'Has anyone checked the garden? Teddy might be in the garden. TEDDY!'],
      michael: ['Michael.', 'MICHAEL.', 'Michael, leave it.', 'For God\'s sake, Michael.', "Don't encourage him, Paul."],
      right: ['Yes! Thank you! I KNEW it.', 'See, Karen? I\'m the clever one.'], wrong: ['Michael wrote that.', "That's Michael's handwriting."],
      hit: ['I\'ve been on my feet all week!', 'Oi! I work at Asda, I\'ll get you barred!'], slap: ['MICHAEL! Was that you?'], grabbed: ['Put me down! Karen, tell your son!'], launched: ['MICHAAAAEL—'],
      // Teddy (teddy.js): said when he wanders off, when she finds him, a kiss, him eating off the floor, her sharing her dinner, you making a fuss of him
      teddyLost: ['Where\'s Teddy? TEDDY!', 'Has anyone seen Teddy? He was RIGHT here!', 'TEDDY! Teddy, come to Mummy! Michael, where\'s the dog?', 'Who\'s left a door open? TEDDY!', 'Teddy? Teddy-bear? Oh my God, where is he?', 'Nobody move. Teddy\'s gone. TEDDY!'],
      teddyFound: ['There you are! Don\'t you EVER do that to Mummy again.', 'Oh, thank God. Come here, you. Come HERE.', 'Teddy! Where\'ve you been? Look at your little face!', 'Found him! Panic over. Michael, panic over.', 'Were you sniffing about? Were you? Mummy was worried sick.'],
      teddyKiss: ['Give Mummy a kiss. On the lips. Mwah!', 'Who\'s a good boy? You are. Mwah!', 'Mwah! Oh, he loves his mummy.', 'Kisses for Mummy! Mwah mwah mwah.', 'Ooh, that\'s a big kiss. That\'s turkey breath, that.'],
      teddyAte: ['Teddy! Is that a pig in blanket? ...Go on then, it\'s Christmas.', 'He\'s had a roastie off the floor. Five second rule. For dogs it\'s ten.', 'Good boy, you eat that up. Don\'t tell Karen.', 'Who dropped that? Teddy\'s tidying up. Good boy!', 'He\'s helping with the clearing up. He\'s better than Michael.'],
      teddyNo: ['Not the chocolate, Teddy! Chocolate\'s bad for dogs!', 'Teddy, leave it! That\'s got raisins in!', 'NO, Teddy. That\'s Nan\'s.'],
      teddyFed: ['Go on, have a bit of Mummy\'s turkey. And a bit more.', 'Sit. Good boy. Have some of Mummy\'s dinner.', 'One more bit. One more. Oh, have the plate.', 'Teddy, have a sip of Mummy\'s drink. Just a sip. It\'s Christmas.', 'Look at his little face. How can you say no to that face?'],
      teddyPet: ['Aww, he likes you! He doesn\'t like everyone. He likes everyone.', 'Gentle with him! He\'s only little.', 'Look at his tail going! He loves a fuss.', 'Mind his ears, I\'ve just had him groomed.', 'He\'s showing off now. Aren\'t you? Aren\'t you, Teddy?'],
    },
  },
  michael: {
    name: 'Michael', role: "Lisa's husband · retired postman", team: 'cahalane', color: '#d35400', voicePitch: 0.8, emoji: '✉️', heavy: true,
    prop: 'stick', walkMul: 0.82, steady: 1, wobble: 1.6,      // (his walking stick, in his right hand, and a slower, steadier walk: js/xmas/stick.js)
    model: './assets/family/michael.glb', modelBody: { shoulders: 'michael', iron: [[-0.19, 1.55, 0.0, 0.165]], fingers: FINGERS.michael, eyes: { L: [0.0345, 1.727, 0.1229], R: [-0.0356, 1.7279, 0.1229] }, h: H.michael, fit: true, doubleSide: true, smooth: 4, softShoulders: true, neckR: 0.09, girth: 1.15, bind: bindFromMarks(H.michael, { sh: [0.098, 0.800, -0.02], el: [0.279, 0.811, -0.022], ha: [0.502, 0.822, 0.042] }, { girth: 1.15, hipX: 0.068, hipY: 0.45, kneeY: 0.27, kneeX: 0.102, ankX: 0.165, kneeZ: -0.013, ankZ: -0.035, neckY: 0.85, headZ: 0.0011 }) },      // (T-pose, feet apart; his new head)
    blurb: "Lisa's husband. Retired postman, gets about with his stick, still can't walk past a letterbox, and will tell you about his mum whether you ask or not.",
    banks: {
      greet: ['Merry Christmas! Special delivery! It\'s me. I\'m the delivery.', 'Joan! Signed for, first class. Give us a kiss.'],
      chatter: ['I did this road for eleven years, you know. Number 42 had a dog. Still got the scar on my trainer.', 'Lisa. Lisa. LISA. ...nothing, just checking.', 'First class, this turkey.',
        'Paul, do you want to hear about the Tuesday round? Course you do.', 'I\'m not annoying, I\'m enthusiastic.', "Jimmy, you're taller than the postbox now. Taller than me. Taller than the bloke who did the airmail.",
        'I could do the cards, Joan. Sort them by postcode. I\'ve still got the touch.', 'Return to sender! That\'s Elvis, that is, Sophie. Look him up.', 'Who\'s having that last pig in blanket? Nobody? Delivered.', 'Lisa says I wind her up. I say I keep her young.',
        'My mum rang this morning. I let it ring. Merry Christmas, Mum.', 'Did I tell you what my mum said to me in 1994? I\'ll tell you anyway.', 'My mum sent a card. Addressed to Teddy. Not us. Teddy.',
        'My mum\'s doing Christmas on her own. Her choice. She chose that.', 'Has anyone seen my stick? ...Teddy\'s got my stick.', 'Jimmy, pass us my stick, son. No, the stick. That\'s the remote.'],
      right: ['Signed, sealed, DELIVERED!', 'First class answer, that.'], wrong: ['Must\'ve got lost in the post.', "That's Lisa's fault."],
      hit: ['Oi! I\'ve had worse from a Jack Russell.', 'Return to sender!'], slap: ['Lisa! He hit me! LISA!'], grabbed: ['Handle with care! FRAGILE!'], launched: ['AIRMAAAAIL—'],
      stick: ['There we go. Me and my stick, back in business.', 'Got it. Don\'t worry, I\'m alright.', 'Where\'d you go? There you are.'],
      stickFetch: ['Teddy! Good lad. Give it here. Ta, mate.', 'He\'s brought my stick! Better than Jimmy, this dog.', 'Ta, Teddy. Now let go. Let GO. Teddy.', 'Good boy! Lisa, he fetched my stick! He\'s never fetched anything for you.'],
    },
  },
  sophie: {
    name: 'Sophie', role: "Lisa and Michael's daughter · works in London", team: 'cahalane', color: '#8e44ad', voicePitch: 1.3, emoji: '🍸',
    heels: 1, dress: 1,      // (dress: short steps in a long tight dress; in her heels: her feet roll less as she walks: gait.js)
    model: './assets/family/sophie.glb', modelBody: { shoulders: 'sophie', fingers: FINGERS.sophie, eyes: { L: [0.0283, 1.4827, 0.0671], R: [-0.0293, 1.4818, 0.071] }, h: H.sophie, fit: true, doubleSide: true, skirtAll: true, softShoulders: true, neckR: 0.09, skirt: 0.01, ankleH: 0.11, smooth: 6, girth: 0.92, bind: bindFromMarks(H.sophie, { sh: [0.083, 0.804, -0.036], el: [0.24, 0.802, -0.027], ha: [0.491, 0.793, 0.017] }, { girth: 0.88, hipX: 0.06, kneeX: 0.1, ankX: 0.15, kneeZ: -0.02, ankZ: -0.045, neckY: 0.85, headZ: -0.0250 }) },      // (T-pose, feet apart, long dress with a slit each side; her new head)
    blurb: 'Works in London and goes out with the girls. Loves a brunch, a Prosecco and a holiday with her friends.',
    banks: {
      greet: ['Merry Christmas! I can only stay till six, I\'m seeing the girls. Okay, half six.', 'Nan! The girls say hi. Well, they don\'t know you. They\'d say hi.'],
      chatter: ["The girls are in Shoreditch and I'm pulling crackers in my Nan's living room. Love it. Honestly.", 'Dad. Stop. Stop telling the postman story.', 'Brunch on Boxing Day, anyone? Bottomless. I\'ve booked it. You\'re all coming.',
        'Charli, send me that video. No, the OTHER one.', 'Tommy, we work in London and we\'ve never once met up. Iconic.', 'Jimmy, stop playing on your phone. Oh, it\'s a Switch. Same thing.', "In London, this would be forty quid a head.", 'Nan, your friends are the party. Maureen\'s doing shots.', 'Mum. Mum. You can\'t let Teddy drink your Baileys.', 'Dad, if you mention your mum again I\'m going to brunch without you.'],
      right: ['Easy. Pub quiz Tuesdays with the girls, babe.', 'YES. The girls would be proud.'], wrong: ['That\'s a London thing, you wouldn\'t get it.', 'Dad said it.'],
      hit: ['My NAILS!', 'I literally just did my hair!'], slap: ['Mum! MUM!'], grabbed: ['Put me down, I\'ve got brunch tomorrow!'], launched: ['NOT BEFORE BRUNCHHHH—'],
    },
  },
  jimmy: {
    name: 'Jimmy', role: "Lisa and Michael's son · works in a school", team: 'cahalane', color: '#16a085', voicePitch: 0.75, emoji: '🎮',
    lanky: 1,      // (long loping strides, a bit of a stoop, long loose arms: gait.js)
    model: './assets/family/jimmy.glb', modelBody: { shoulders: 'jimmy', fingers: FINGERS.jimmy, eyes: { L: [0.0511, 1.7437, 0.1072], R: [-0.0301, 1.751, 0.112] }, h: H.jimmy, fit: true, doubleSide: true, smooth: 4, softShoulders: true, neckR: 0.09, girth: 0.95, neckIn: { u: 0.5, y: 1.62, d: 0.03 }, bind: bindFromMarks(H.jimmy, { sh: [0.095, 0.787, -0.017], el: [0.271, 0.789, -0.022], ha: [0.500, 0.794, 0.017] }, { girth: 0.95, hipX: 0.058, hipY: 0.455, kneeY: 0.285, kneeX: 0.11, ankX: 0.18, kneeZ: -0.008, ankZ: -0.054, neckY: 0.85, headZ: 0.0165 }) },      // (T-pose, feet apart; his new head)
    blurb: 'Very tall. Lives on his PC. Works in a school, where all the kids think he is a legend.',
    banks: {
      greet: ['Merry Christmas, Nan. *ducks under the door frame* Every year. Every single year.', 'Alright everyone. Has anyone seen the Wi-Fi password?'],
      chatter: ['Nan, what\'s the Wi-Fi? "Joan123"? Nan, that\'s not safe.', 'I\'ve got a raid at eight. I\'m not missing the raid.', 'The kids at school made me a card. It says "Mr Jimmy is the best". It\'s on the fridge at home. It\'s staying there.',
        'Mind the light. Mind the light. Ow.', 'I could build Nan a gaming PC. She\'d smash Fortnite.', "Year 4 think I'm famous because I can reach the top shelf.", 'Dad, that story was eleven minutes long.', 'Can we do a quiz round on games? We\'d win. I\'d win.', 'If anyone needs anything off a high shelf, I\'m here all day.', 'Teddy\'s fine, Mum. He\'s literally on your lap.', 'Teddy just ate my mince pie. Mum said he could.'],
      right: ['GG. Easy.', 'Clutch.', 'That\'s a W.'], wrong: ['Lag.', 'That\'s a skill issue. On Dad\'s part.'],
      hit: ['Ow! I\'m a teacher! Well, I work in a school!', 'Lag! That was lag!'], slap: ['Bro. Not the glasses. I don\'t have glasses. Still.'], grabbed: ['How are you lifting me? I\'m six foot two!'], launched: ['RAGE QUIIIIT—'],
    },
  },
  joan: {
    name: 'Joan', role: "Nan · Joan Cook · Karen and Lisa's mum", team: 'cook', color: '#e6b422', voicePitch: 1.15, emoji: '🍫',
    walkMul: 1.25, quick: 1, habitSpeed: 1.25, heels: 0.6,      // (she does everything quick: brisk little steps, like a whippet)
    model: './assets/family/joan.glb', modelBody: { shoulders: 'joan', fingers: FINGERS.joan, eyes: { L: [0.0206, 1.4657, 0.0777], R: [-0.0368, 1.4675, 0.0776] }, h: H.joan, fit: true, doubleSide: true, softShoulders: true, shoulderBand: [-0.04, 0.15], neckR: 0.09, skirt: 0.17, skirtAll: true, ankleH: 0.115, girth: 1.05, bind: bindFromMarks(H.joan, { sh: [0.085, 0.795, -0.03], el: [0.255, 0.788, -0.047], ha: [0.500, 0.783, -0.083] }, { girth: 1.0, hipX: 0.065, hipY: 0.49, kneeX: 0.109, ankX: 0.172, kneeZ: -0.014, ankZ: -0.044, neckY: 0.85, headZ: -0.0185 }) },      // (T-pose, feet apart, dress; her new head)
    blurb: "Nan. Kind to everyone, a cuddle for everybody, and does everything at a hundred miles an hour. Lives at Sandy Bay with lots of friends, never misses bingo, and walks everywhere delivering her leaflets. Loves chocolate. Gets a little bit hangry.",
    banks: {
      greet: ['Hello, my darlings! Merry Christmas! Come in, come in, mind the step.', "There they all are! Oh, I've been looking forward to this all week. Come here, give me a cuddle."],
      chatter: ["Pat from number 9 says hello. And Maureen. And Brenda. And Dot. And Pam. And Val.", "Has anyone seen my chocolates? I only had one. Or four.", "Dinner's at two, darlings. Try not to fill up on crisps.", 'I\'ve got bingo Tuesday and Thursday and Maureen\'s birthday Wednesday. I\'m very busy.', 'They\'ve barred me from the club bar. All I had was a little bottle of Baileys in my handbag. Well. Two.',
        'Big Sue says she called house first. She did NOT. I\'ve got witnesses.', 'I\'ll say this for Big Sue: she\'s big. That\'s all I\'ll say.', 'I did two hundred leaflets this morning. My legs are like a racehorse\'s.',
        'I don\'t need a lift, darling, I\'ll walk. I walk everywhere.', 'Bingo\'s my night. Nobody sits in my seat. Especially not Big Sue.',
        'Lisa, take that chocolate away from me before I eat the lot. ...Actually, just one more.', "Karen, you were such a good girl. Still are, darling.", 'Jimmy, you were the smallest baby on the ward. Look at you now! Mind the light, love.',
        'Michael, you can help me with the cards, love. You were always the best postman.', 'Sophie, you look beautiful. Are you eating properly up in London?', 'Tommy, I tell all my friends about your job in London. I don\'t know what it is, but I tell them.',
        "Charli, send me that video, darling. The one where Paul fell over.", 'Tommy, darling, can you look at my phone? It\'s gone funny again.', 'Tommy! The phone\'s talking to me. I didn\'t ask it anything.',
        'Tommy, how do I do the little faces? I want to send Big Sue the angry one. ...No. The nice one. Fine.', 'Tommy, love, I\'ve pressed something and now everyone can see me.', 'I tried to ring Pat and I\'ve ordered a takeaway. Tommy, help.',
        'Tommy sorted my phone last Christmas. I\'ve broken it again for him. He likes a job.', "Paul, you're a good man. Now sit down, love.", "I'm so lucky having you all here.", "Don't call me grandma, darling. It's Nan."],
      hangry: ["Ooh, I'm getting a bit peckish, darlings.", 'Is that turkey nearly ready? Only my tummy\'s rumbling.', "I think Nan needs a chocolate, my loves.", "Ooh, I could eat a horse. Well, a mince pie."],
      fed: ['Ooh, lovely. Thank you, darling.', 'Mmm. That\'s better. Who wants a cuddle?', 'Oh you are good to me.'],
      hit: ['Ooh! Careful, darling!', 'Oh my goodness! Be gentle with your Nan.'], slap: ['Ooh! What was that for, love?'], grabbed: ['Ooh! Put me down, you silly sausage!'], launched: ['Wheeeeee! Oh my goodness!'],
    },
  },
};
// MORE ABOUT EVERYONE: lines added to their banks (and the banks their everyday habits use: js/xmas/habits.js).
// Paul loves a bargain and works for BT; Karen cleans for people (as well as her own house, twice); Charli's in insurance in
// London and goes travelling; Tommy's girlfriend is Tasha; Sophie's drinks and holidays with the girls; Jimmy's gaming PC;
// Sophie and Charli are single and their mums and Nan keep trying to set them up. And the two dogs we remember: the Masons'
// Max (a little Shih Tzu with funny eyes who barked at everything) and the Cahalanes' Archie (a black dog who loved the sun).
// Max and Archie are only ever remembered fondly.
const MORE = {
  paul: {
    price: ['How much?! For a MUG?', 'Three ninety-nine. I could get you four for that.', 'Ah. Still got the sticker on. I\'d have knocked them down.', 'Made in Stoke. That\'s quality, that. Fifty pence, car boot.'],
    measure: ['Yep. That\'d fit in the van.', 'About that. Give or take. Mostly give.', 'I don\'t need a tape measure. I\'ve got these.'],
    wall: ['Hollow. Plasterboard. Thought so.', 'That\'s a stud, that is. You could hang a telly off that.', 'Hear that? You don\'t get walls like that any more.', 'Solid. Lovely. Whoever put that up knew what he was doing.'],
    chatter: ["Slow down, Joan! You're like a whippet!", "Joan overtook me on the A13 last week. In the Fiesta. Waved as she went past.", "Karen, this jumper was four quid. FOUR. In the sale. Feel the quality.", "I never pay full price. Full price is for people who don't know what they're doing.", 'Joan, have you tried turning it off and on again? ...The telly, Joan, not the oven.',
      "I'm BT, Joan. I know broadband. Your router's in a drawer. It needs air. It needs to BREATHE.", "Thirty-odd years at BT. I've seen every cable in Essex. Some of them twice.", "The BT van's outside if anyone needs a ladder. I'm not supposed to. I'm off.",
      "Charli, two-for-one on suitcases. I've bought you one. And one for me. I'm not going anywhere.", "Buy one get one free, Karen. I've got eleven of them now.", "Max used to bark at the BT van. Every morning. My own van.",
      "Tommy, how's Tasha? Has she seen the light yet? I'm joking. She's lovely. Too good for you.",
      "Never buy a BMW new. Let somebody else lose the money, THEN have it. Look at her out there. Beautiful.", "Fifty to the gallon on a run, the 630. I've got it all written down.", "Cream leather, that is, in the car. Nobody's getting in it with a mince pie."],
    deal: ['Ooh. Half price. HALF.', 'Look at that. Ninety-nine pence. Nobody tell Karen.', "That's a bargain, that. I don't need it. It's a bargain.", 'Free delivery! That\'s basically free money.'],
    tinker: ["Hang on, this is just a loose screw. Ten seconds.", "There. Fixed. Don't touch it.", "Who made this? A screw like that? Criminal."],
    hit: ["Oi! Have you tried turning yourself off and on again?", 'That was a bargain shot, that.'],
  },
  karen: {
    dust: ['Dust. On Christmas Day.', 'Look at that. LOOK at it. No, don\'t look at it.', 'Clean. Good. I did that one earlier.', 'I only did this at ten o\'clock.'],
    survey: ['Right. Who\'s moved the coasters?', 'Lovely. Nobody touch anything.', 'It does look nice, though, doesn\'t it?'],
    chatter: ["I did three houses this week. Three. And then I came home and did mine.", "People pay me to clean, Mum. You get it free. Lift your feet.", "I've cleaned for a woman with seven cats. I'm not scared of anything.",
      'Charli, there\'s a lovely boy at work. Well, his mum\'s house. I clean it. He\'s got a van.', "Charli, Sophie, I'm only SAYING, Jean's son is single.", 'Lisa, our girls are single. We should do something. We\'re doing something.',
      'Tommy, bring Tasha next year. I\'ll do the spare room. I\'ve already done the spare room.', "Max would've barked at that cracker. He barked at everything, bless him.", 'I still put Max\'s little bowl out at Christmas. Don\'t look at me like that.'],
    clean: ['There. Look at that shine.', 'Who keeps putting crumbs HERE?', 'Mum, when did you last do behind this? Don\'t answer.', 'I can\'t sit down with it like that.'],
    plump: ['Diamond way up. Diamond. Way. Up.', 'There. Now nobody sit on them.'],
  },
  charli: {
    photo: ['Nobody move. That\'s lovely, that is.', 'Act natural. ...That\'s not natural, Dad.', 'That\'s going in the family chat.'],
    passport: ['Passport, phone, keys... passport? PASSPORT? ...Got it.', 'Where\'s my... oh, thank goodness.', 'I\'ve patted myself down in eleven airports this year.'],
    plane: ['So we\'re on the runway, right, and then... up!', 'Window seat. Every time. You go right over the sea.', 'And you look down and it\'s all just clouds.'],
    dance: ['Oh, I LOVE this one!'], whisper: ['You didn\'t hear it from me.', 'Don\'t look now. DON\'T LOOK.'], voiceNote: ['Right, girls, voice note, because this is too long to type.', 'Okay so. You will not believe what my dad just said.'],
    chatter: ["I do insurance. In London. No, I can't get you a better quote on the van, Dad.", "Technically, Michael, that stick is a pre-existing condition.", "I'm booking somewhere for spring. Nowhere with a train to Shoeburyness.",
      "I went on a girls' trip with twelve women I'd never met. Now I've got twelve best friends and a tattoo.", 'Mum, stop setting me up. I\'m not meeting Jean\'s son. I don\'t care that he\'s got a van.',
      'Nan, I\'m not going on a date with Brenda\'s grandson. ...Is he tall?', 'Sophie, they\'re doing it again. The mums. Look at them. Plotting.', 'Tommy, is Tasha coming next year or has she seen sense?', "Max would've barked at Jimmy. He barked at anything taller than a chair."],
    selfie: ['Everyone squeeze in. Not you, Dad. Fine, you.', 'One more. Chin down. CHIN.', "That's going on the story."],
  },
  tommy: {
    jabs: ['Boxing Day\'s tomorrow. I\'m just warming up.', 'Still got it.', 'Who wants some? Not you, Nan.'],
    tasha: ['Tasha says save her a roastie.', 'It\'s only Tasha. She says hello, everyone.', 'She\'s sent me a picture of her mum\'s Christmas pudding. It\'s massive.'],
    full: ['I\'m stuffed. ...Is there any more?', 'I\'ve got a separate stomach for pudding.'], watch: ['Is it dinner yet?', 'Nearly time for the next dinner.'],
    chatter: ["Slow down, Nan, you're like a whippet!", 'Nan gave me a lift from the station. I\'ve still got my eyes shut.', 'Tasha says Merry Christmas, everyone. She\'s at her mum\'s. She says sorry about Dad in advance.', "Yes, Nan, I'm still with Tasha. Yes, she's lovely. No, I haven't. Nan!", "Mum, Tasha's not coming next year if you've already made up the spare room. That's pressure.",
      "Dad's been on BT hold music since the Queen's speech. He WORKS there.", 'Max used to bark at me for coming in my own front door. Every single time.'],
    nanPhone: ['Right, Nan. Give it here. No, keep hold of it, just... tap THERE.', 'See that little green button? Not that one. The other green one.', "Nan, that's the torch. Again."],
  },
  sophie: {
    nails: ['Do we like the red? I like the red.', 'I had these done for Christmas. Worth it.'], dance: ['Turn it UP!', 'Come on, everyone! Nan, come on!'],
    voiceNote: ['Hiii girls! So I\'m at Nan\'s, and...', 'Okay, long one, get yourself a drink.', 'Girls. GIRLS. Merry Christmas. Right, so.'], whisper: ['Right, don\'t tell Mum.', 'Okay, so you know that boy.'],
    chatter: ["The girls are doing Ibiza in June. I'm going. I've already told work. Sort of.", "Prosecco o'clock. It's always Prosecco o'clock.", 'Nan, I\'m not going on a date with Maureen\'s son. He\'s fifty-four.',
      'Mum, stop. I can find my own boyfriend. ...Who were you going to say?', 'Charli, they\'re doing it again. The setting up. Run.', 'Holiday with the girls, then I\'ll think about boys. Then another holiday.',
      "Archie would've been flat out in that sunny window, wouldn't he? Bless him.", 'Teddy, you\'re lovely, but you\'re not Archie. Don\'t tell Mum I said that.'],
    selfie: ['Wait, wait, good light. GOOD LIGHT.', 'Girls are going to love this.', 'Nan, look at the phone. No, the phone. Nan!'],
    cheers: ['Cheers, everyone! To Nan!', 'Merry Christmas! Bottoms up!'],
  },
  jimmy: {
    pad: ['YES! Did you see that?', 'New high score. In my head.', 'And THAT is how you do it.'], tall: ['I could change that bulb from here.', 'Who builds ceilings this low?', 'Two inches. That\'s all I get.'],
    floss: ['The kids at school taught me that.', 'Year Four say I\'m getting better.'], count: ['...seven, eight. All here. Lovely.', 'Right, that\'s everyone. Line up nicely.'], full: ['I could eat another one of them. Two.'],
    chatter: ["My PC's got more lights on it than Nan's tree.", "I built my gaming PC myself. It cost more than my car. My car's worse.", 'Mum, I\'m not on my phone, it\'s a handheld. It\'s completely different.',
      "Archie used to lie in the sun by the back door all day. Best dog ever. Don't tell Teddy.", 'The kids asked what I want for Christmas. I said a new graphics card. They made me a card. Close enough.'],
    duck: ['Mind the frame. Every time.', 'Who builds doors this small?'],
  },
  lisa: {
    michaelOk: ['Michael? You all right, love?', 'Michael! Stop winding Paul up.', 'You warm enough, Michael?', 'I\'ve got my eye on you, Michael.'],
    callTeddy: ['Teddy! Come on, baby! Come to Mummy!', 'Who\'s a good boy? Come on, then!'], till: ['Beep. Sorry. I can\'t switch off.', 'Have you got a Clubcard? Wrong shop. Sorry.'], pat: ['You all right, love?', 'You look lovely, you do.'],
    chatter: ['Sophie, Brenda\'s nephew is single. He works at the Asda in Basildon. Management.', 'Karen, I\'ve got a plan for the girls. Nan\'s in on it.', 'Archie loved this weather. He\'d find the one patch of sun and that was him for the day.',
      "I still miss Archie. Teddy, you're my baby now. Don't tell Archie."],
    teddyCheck: ['Where\'s Teddy? Oh, there he is.', 'Teddy? ...Good boy. Stay there.', 'Just checking on my baby.'],
  },
  michael: {
    watch: ['Second post would\'ve gone by now.', 'Half past. I think. Where\'s my glasses?', 'Never late. Not once. Well. Once.'],
    bigDog: ['There was this dog on my round. THIS big. No. THIS big.', 'Did I ever tell you about the dog at number twelve?', 'All them letterboxes. You get to know the dogs.'], full: ['Lovely, that was. Any pudding?'],
    wobble: ['Whoa! ...I\'m alright. I\'m alright!', 'Steady, Michael. Steady.', 'Did the floor just move? That floor moved.', 'Woah-oh-oh! ...Nobody saw that.', 'I meant to do that. Dance move.', 'Hold on, hold on... and we\'re back!'],
    stickLeave: ['I\'ll leave that there for a bit. Don\'t let Teddy have it.', 'Don\'t need it, me. Not today.'],
    stickGet: ['Where\'s my stick? There it is.', 'Better have my stick, before Lisa says.'],
    chatter: ['Archie used to follow the sun round the garden. He\'d move every hour. Clever dog.', "Sophie's single, you know. Lisa's got a list. I've seen the list."],
  },
  joan: {
    lovely: ['Look at you all. All my family in one room. Lovely.', 'Oh, I\'m ever so lucky.', 'Isn\'t this lovely, darlings?'], conduct: ['Oh, I love this one.', 'All together now, darlings!'],
    pat: ['You are a good one, darling.', 'Ooh, I\'m glad you\'re here, love.', 'You all right, my darling?'], offer: ['Here, darling. Have a chocolate.', 'Go on, love. It\'s Christmas.', 'I saved you one. Don\'t tell the others.'],
    chatter: ["Sophie, darling, Maureen's son is single. He's ever so nice. He's got his own bungalow.", 'Charli, love, Brenda\'s grandson is coming to the club on Friday. I\'m only saying.', 'Tommy, darling, when are you going to marry that lovely Tasha?',
      "Tommy, bring Tasha round, I'll do a trifle.", 'Max would bark at the postman, the paper boy and the wind. Funny little face, bless him.', 'Archie used to lie in that sunny patch in the garden all afternoon. Lovely dog.',
      'I miss those two dogs. Max and Archie. Our little family.', "Sophie and Charli, I'm going to find you both a nice young man if it's the last thing I do."],
    choc: ['Ooh, just the one.', 'The purple one. Always the purple one.', 'Don\'t tell Lisa.'],
    sigh: ['Ooh, that\'s better.', 'Ooh, my legs. Two hundred leaflets.', 'Lovely. Now nobody ask me to get up.'],
    holiday: ["The Sandy Bay girls and me are off to Torquay in March. Then Benidorm in June. Then we'll see.", "We've booked a coach trip to the Lakes, darlings. Twelve of us and a flask.",
      "Maureen's organising a cruise. A little one. Three nights. We'll need a holiday after it.", "I've been to more places this year than you lot. I've got the magnets to prove it.",
      "Twenty-two years of bingo and I've never won a full house. Not once. Big Sue wins every week. I'm happy for her. I am.", "I was one number off a line on Thursday. ONE. Pat had it. Good for Pat.",
      "I don't mind not winning at bingo, darling. It's the company. ...I'd like to win once."],
    quick: ["Keep up, darlings! I've done the leaflets, the bingo and the big shop and it's not even eleven.", 'I got to Tesco in four minutes this morning. Four! The lights were on my side.', "Come on, slowcoaches! Dinner won't put itself on the table.",
      "I don't hang about, darling. Life's too short and the car park fills up.", "Pat says I drive like I stole it. I didn't steal it, it's a Fiesta.", "I've hoovered, I've done the sprouts, I've walked round the park twice. What have you lot done?"],
    leaflets: ['Bingo Tuesday, darlings. Take one.', 'That\'s the Sandy Bay newsletter. I deliver it. I\'m very important.'],
  },
};
for (const id of ['karen', 'paul', 'tommy', 'charli', 'lisa', 'michael', 'sophie', 'jimmy']) MORE[id].takeChoc = ['Ooh, thanks, Nan.', 'Go on, then.', 'My favourite. Cheers, Nan.'];
MORE.karen.takeChoc = MORE.lisa.takeChoc = ['Oh, go on, then. Thanks, Mum.', 'Just the one. Thanks, Mum.']; MORE.paul.takeChoc = MORE.michael.takeChoc = ['Ta very much, Joan.', 'You\'re a good woman, Joan.'];      // (a chocolate from Nan)
MORE.joan.chatter = MORE.joan.chatter.concat(MORE.joan.holiday, MORE.joan.quick);      // (Nan's holidays with the Sandy Bay girls, and the bingo she never wins: in her chatter too)
for (const id in MORE) for (const b in MORE[id]) FAMILY[id].banks[b] = (FAMILY[id].banks[b] || []).concat(MORE[id][b]);
export const FAMILY_IDS = Object.keys(FAMILY);
export const PLAYERS = FAMILY_IDS;       // anyone can be played, Nan too
for (const id of FAMILY_IDS) FAMILY[id].h = H[id];

// HOW EACH OF THEM WALKS (what each number does: WALK in js/gait.js). Theirs from across the room, never a send-up
const WALKS = {
  tommy: { cad: 0.97, arm: 1.05, armL: 0.9, sway: 1.15, elbow: 17, drag: 0.07, wrist: 12, lean: 2, roll: 0.8 },      // relaxed: loose arms, no hurry
  charli: { cad: 1.04, hip: 1.35, twist: 1.25, armR: 0.88, elbow: 21, wrist: 14, lean: 2, bounce: 1.25, chin: -0.02, wide: -0.012 },      // easy and light, a bit of a spring in it
  karen: { cad: 1.1, hip: 1.1, chest: 1.15, arm: 1.12, armL: 0.95, elbow: 30, bend: 13, drag: 0.04, wrist: 6, curl: 0.3, lean: 4.5, wide: -0.008 },      // brisk and purposeful, elbows bent, somewhere to be
  paul: { cad: 0.9, hip: 0.75, sway: 1.6, chest: 1.25, roll: 2.4, armR: 0.85, out: 13, elbow: 15, drag: 0.08, wrist: 10, lean: -0.5, chin: -0.03, toe: 0.12, wide: 0.014 },      // a saunter: leaning back, toes out, shoulders rolling
  lisa: { cad: 1.1, hip: 1.2, arm: 0.85, armR: 0.8, elbow: 28, bend: 12, drag: 0.045, wrist: 8, curl: 0.28, lean: 4.2, chin: 0.02 },      // busy: short quick steps, always on her way to something
  michael: { cad: 0.95, sway: 1.2, arm: 0.95, elbow: 17, drag: 0.075, wrist: 10, lean: 1, chin: -0.02, toe: 0.12, wide: 0.016 },      // an unhurried postman's stroll, with his stick
  sophie: { hip: 2, twist: 1.7, arm: 0.95, armL: 0.85, out: 11, elbow: 24, drag: 0.065, wrist: 16, lean: 1, chin: -0.03, wide: -0.01 },      // light, in her heels: the hips do it
  jimmy: { cad: 1.0, twist: 1.1, arm: 1.05, armR: 0.88, elbow: 20, drag: 0.095, wrist: 13, curl: 0.26, lean: 3, bounce: 1.3 },      // a long lope, his arms coming along behind
  joan: { hip: 1.2, sway: 1.2, arm: 0.8, armL: 0.9, out: 10, elbow: 36, bend: 11, drag: 0.04, wrist: 8, curl: 0.3, lean: 3.6, chin: 0.02 },      // Nan: short, quick and careful, her elbows tucked up
};
for (const id of FAMILY_IDS) FAMILY[id].walk = WALKS[id];
FAMILY.karen.walkMul = 1.12; FAMILY.lisa.walkMul = 1.06; FAMILY.paul.walkMul = 0.92;

// WHO HIT ME: each person reacts differently depending on who's thrown something at them or slapped them (the player).
// HIT_BY[victim][hitter] = lines. main.js swaps them in for the person you're playing as (anyone else: their own `hit`).
export const HIT_BY = {
  tommy: {
    charli: ['Charli! I\'m telling Mum!', 'Right, that\'s going on MY story now.'], karen: ['Mum! What was that for?', 'Sorry, sorry! I\'ll use a coaster!'], paul: ['DAD! Every year!', 'Did you just fix me with gaffer tape, Dad?'],
    lisa: ['Auntie Lisa! I didn\'t touch Teddy, I swear!'], michael: ['Michael! Mind your stick, you\'ll have someone over!'], sophie: ['Sophie! We\'re meant to be the London ones!'], jimmy: ['Jimmy, you\'ve got a reach like a crane!'], joan: ['Nan! Ha! Fair enough, I had that coming.'],
  },
  charli: {
    tommy: ['TOMMY! I\'m telling Mum!', 'Tommy! I\'ve got a flight to catch with this face!'], karen: ['Mum! I only moved ONE cushion!'], paul: ['DAD! That\'s it, you\'re not fixing my car.'],
    lisa: ['Lisa! Was that Teddy\'s toy?'], michael: ['Michael! Your mum would be proud. Probably.'], sophie: ['Soph! Not the hair, we\'re going out!'], jimmy: ['Jimmy! Pick on someone your own height!'], joan: ['Nan! Hahaha! Do it again, I wasn\'t looking!'],
  },
  karen: {
    tommy: ['Tommy! I\'m your MOTHER!', 'Tommy! Now I\'ve got to hoover that up.'], charli: ['Charli! I\'ve just cleaned in here!'], paul: ['PAUL. Pick that up. And wipe where it was.'],
    lisa: ['Lisa! You\'ve been doing that since 1979!', 'This is the greenhouse all over again, Lisa.'], michael: ['Michael! Lisa, control your husband.'], sophie: ['Sophie! Coaster! I mean... ow!'], jimmy: ['Jimmy! You were such a nice little boy!'], joan: ['Mum! What have I done now?'],
  },
  paul: {
    tommy: ['Tommy! I made you!', 'Oi! That\'s my good side, Tommy!'], charli: ['Charli! I paid for your phone!'], karen: ['Karen! I was getting the gaffer tape!', 'Alright, Karen, I\'ll take my shoes off!'],
    lisa: ['Lisa! I fixed your gate! With string, but I fixed it!'], michael: ['Michael! Twenty years and that\'s your best shot?'], sophie: ['Sophie! London\'s made you violent!'], jimmy: ['Jimmy! That\'s from a great height, that!'], joan: ['Joan! What did I say? I didn\'t say anything!'],
  },
  lisa: {
    tommy: ['Tommy! You nearly hit Teddy!'], charli: ['Charli! Where\'s Teddy? Did you scare him off?'], karen: ['Karen! This is the greenhouse all over again!'], paul: ['Paul! Fix your aim, it\'s probably broken too.'],
    michael: ['MICHAEL!', 'Michael. What did I JUST say.', 'Right, Michael, you\'re on Teddy duty all night.'], sophie: ['Sophie! I gave birth to you!'], jimmy: ['James Cahalane! I carried you for nine months!'], joan: ['Mum! I\'m forty-something!'],
  },
  michael: {
    tommy: ['Oi, Tommy! I\'ve had worse from a Jack Russell!'], charli: ['Charli! Return to sender!'], karen: ['Karen! I\'ve used a coaster! I\'ve used three!'], paul: ['Paul! I know where you live, I delivered your post!'],
    lisa: ['Lisa! I didn\'t even say anything about my mum!', 'Alright, Lisa, alright! I\'ll find Teddy!'], sophie: ['Sophie! You sound like my mother!'], jimmy: ['Jimmy! Who taught you that? Was it your nan?'], joan: ['Joan! What was that for? I brought sprouts!'],
  },
  sophie: {
    tommy: ['Tommy! I\'ll see you on the Central line!'], charli: ['Charli! Not the nails!'], karen: ['Auntie Karen! I put it on a coaster!'], paul: ['Uncle Paul! Is that how you fix things?'],
    lisa: ['Mum! Teddy\'s fine, I promise!'], michael: ['Dad! If this is about your mum...'], jimmy: ['Jimmy! I\'m telling Mum! MUM!'], joan: ['Nan! I\'m telling the girls at brunch about this!'],
  },
  jimmy: {
    tommy: ['Tommy, mate! That\'s not fair, I can\'t duck in here!'], charli: ['Charli! Is that how they do it in Lisbon?'], karen: ['Auntie Karen! I\'ll hoover it, I\'ll hoover it!'], paul: ['Uncle Paul! That\'s a foul!'],
    lisa: ['Mum! Teddy\'s behind the sofa, calm down!'], michael: ['Dad! Lag! That was lag!'], sophie: ['Sophie! You\'re three foot shorter than me, how?'], joan: ['Nan! Ha! Nice shot. Do it again.'],
  },
  joan: {
    tommy: ['Ooh! Tommy! You cheeky monkey!'], charli: ['Charli! Was that for your video, darling?'], karen: ['Karen! You were always the tidy one, not the rough one!'], paul: ['Paul! I\'m telling Karen. Karen! KAREN!'],
    lisa: ['Lisa! Go and give Teddy a cuddle, darling, you\'re all worked up.'], michael: ['Michael! Mind your stick, love, you\'ll go over.'], sophie: ['Sophie! You\'ve been mixing with those London girls!'], jimmy: ['Jimmy! You\'re too big to be doing that to your Nan!'],
  },
};
