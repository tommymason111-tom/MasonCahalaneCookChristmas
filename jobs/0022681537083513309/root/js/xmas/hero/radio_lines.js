// WHAT'S SAID OVER THEIR RADIO (radio.js decides which, and when). Made up, all of them, and callsigns only: nobody ever says his name, only what he looks like or what he's up to.
// Each is spoken for real (assets/voices/<who>_squad.bin). Change a word in one and it's silent, only read, till it's made again: tools/voices/squad.mjs, then make.py and pack.py with TABLE=squad.json.
//   (H and J: only said while there's really a helicopter, or a jet, up there with him)
//   c Control, at a desk with a cup of tea    s Hammer One, the sergeant on the ground    l Hammer Six, the new lad    h Dragonfly, the helicopter's pilot    j Top Hat, who flies the jet
export const WHO = { c: ['control', 'CONTROL'], s: ['sarge', 'HAMMER ONE'], l: ['lad', 'HAMMER SIX'], h: ['heli', 'DRAGONFLY'], j: ['jet', 'TOP HAT'] };
const L = (t) => t.trim().split('\n').map(x => { x = x.trim(); return [x[0], x.slice(2)]; });
export const LINES = {
  // ---------------------------------------------------------------- he's put it on, and what sort he is
  on: L(`c All units, we have a suit. Repeat, we have a suit.
    s He's got it on, Control. We're rolling.
    c Right. Kettle off, everybody. He's changed.
    l Is this a drill? Please say it's a drill.
    h Dragonfly's lifting. Where do you want me?
    c Suspect is suited up. All units, off you go.
    j Top Hat here. One hears there's some sport on.
    s Boots on, lads. It's another one in tights.
    c Nobody engage till you've finished your biscuits.
    s He's big, he's quick, and he's changed his trousers.`),
  'on.mighty': L(`c It's the strong one. Lock your vehicles, please.
    s It's the one in blue. Nobody shake his hand.
    l It's the strong one! Why is it always the strong one?
    h Blue suit, red cape. Oh, I don't like this one.`),
  'on.tinsel': L(`c It's the one on the line. Look up, everybody.
    s It's him with the rope. Mind the lamp posts.
    h The one with the line. Keep him off my skids.
    l Is it the sticky one? I don't like the sticky one.`),
  'on.snow': L(`c It's the one who vanishes. Do try to keep up.
    s The disappearing one. Count yourselves, lads. Often.
    l It's the one who pops up behind you. Oh no.
    h The smoky one? I'll just look everywhere, then.`),
  'on.sunny': L(`c It's the glowing one. Sunglasses on, please.
    s The shiny one. Nobody look straight at him.
    j The golden chap. Rather dazzling, isn't he?
    l He's glowing, Sarge. Should he be glowing?`),
  // ---------------------------------------------------------------- up in the air
  up: L(`s He's off the ground! He's off the ground!
    c Suspect is airborne. Repeat, airborne.
    l Sarge, he's gone up. Do we go up?
    H He's coming up to me. Why is he coming up to me?
    s And he's flying. Course he is. Brilliant.
    J I say, he's joined us upstairs.
    c He's taken off. Ground units, just sort of point.
    s Feet off the floor! That's cheating!`),
  over: L(`c Suspect is flying overhead.
    s Suspect overhead! Heads down!
    l He just flew over me. I felt the breeze.
    s He's right above us! Nobody look impressed.
    h He's gone right over the top of you, Sergeant.
    c All units, look up. No. Up.
    l Overhead! He's overhead! I can see his boots!
    j There he goes. No lights, no indicators. Shocking.
    s Is that him? It's him. It's not a pigeon.
    h Target's circling. He's enjoying this.
    c He's over you again, Hammer One. Do wave.
    s Suspect is flying overhead! And he's showing off!`),
  fast: L(`H He's quicker than me! He's quicker than a jet!
    J Good Lord. He's just overtaken me.
    c Suspect is travelling at, well, rather a lot.
    s What was that? Was that him?
    l I blinked, Sarge. I'm really sorry, I blinked.
    s I can't shoot that! I can't even turn round!
    c Somebody get a speed camera on him.
    j He's going like the clappers. No engine at all.`),
  high: L(`H He's above me. Nobody's meant to be above me.
    c Suspect is very high indeed. Wrap up warm.
    s He's a dot, Control. I'm looking at a dot.
    J He's up here with me. Rather good form.
    l He's so high. Is he cold? I bet he's cold.
    s He'll have to come down. Won't he? Control?
    c He's off the top of my screen.
    h I'm not going up there. I've not brought a jumper.`),
  hover: L(`s He's just hanging there. What's he doing?
    h He's hovering. That took me three years to learn.
    c Suspect has stopped in mid-air. As you do.
    l He's looking at me. He's definitely looking at me.
    s He's stood on nothing! Somebody tell him!
    j Stationary target. Almost seems rude.
    c Is he posing? It looks like he's posing.
    h No rotors, no wires, no shame.`),
  low: L(`s He's low! He's over the roofs!
    l He nearly took my hat off!
    c Suspect is at chimney height. Mind your aerials.
    h He's right down on the rooftops. Show-off.
    s Duck! Everybody duck!
    J Low pass! Oh, that was rather lovely.
    c Low flying suspect. Somebody save the washing.
    l He's so low I could touch him. I'm not going to.`),
  water: L(`h He's over the water now.
    c Suspect is over water. Did anybody bring a boat?
    s He's over the water! I'm not going in after him!
    l I can't swim, Sarge. I did put it on the form.
    j Feet wet, as we say. Well, his aren't.
    h He's skimming the water. The ducks are livid.`),
  land: L(`s He's down! He's on the ground!
    c Suspect has landed. All units, be polite.
    l He's landed. He's landed near me. Very near me.
    h He's put down. Nice landing, to be fair.
    s On the deck! Go, go, go! Slowly.
    c Suspect's on foot. That's your department, Sergeant.
    j He's landed. No tower, no clearance, nothing.
    s The ground shook. Did you feel the ground shake?`),
  leap: L(`s He jumped over us! He jumped over all of us!
    l That's not a jump. That's a flight with no wings.
    c Was that a jump? I've got him on radar.
    H He just jumped past my window.
    s How high was that? Don't measure it, get him!
    l I can do about a foot. He did a house.
    j Splendid leap. Ten for style.
    c He's jumped. He's still jumping. Stand by.`),
  in: L(`s He's gone indoors. Do we knock?
    c Suspect's gone inside. Shoes off if you follow.
    l He's gone in for a cup of tea, hasn't he?
    s He's gone in! Nobody follow him in!
    h I can't see through roofs. He's inside somewhere.
    c He's indoors. All units, wait nicely.
    s We wait. Nobody stays in forever.
    j Gone to ground, has he? Unsporting.`),
  out: L(`s He's out! He's come back out!
    c Suspect is outside again. Break's over.
    l Door! Door! He's at the door!
    h There he is. He's had a mince pie, I can tell.
    s He's back out. Put the flask down.
    c And he's out. Everybody look busy.`),
  // ---------------------------------------------------------------- his line, the walls, and the vanishing
  swing: L(`s He's swinging! He's swinging off the buildings!
    c Suspect is travelling by rope. Make a note.
    h He's on a line. What's it even tied to?
    l What's he swinging off? There's nothing there!
    j He's swinging like a chandelier down there.
    s Follow the rope! No, the other rope!
    c Swinging suspect, heading your way. Mind out.
    h He's quicker on string than we are in the van.`),
  climb: L(`s He's going up the wall! Literally!
    c Suspect is climbing a building. No ladder.
    l He's sticking to it. With his hands. How?
    s Get down off there! He's not getting down.
    h I've got him on the wall. Like a great big moth.
    c Do we have a ladder? A very long ladder?
    l My mum'd kill me if I did that.
    j He's scaling the wall. Awfully good grip.`),
  vanish: L(`l He was right there! He was right there!
    s Where's he gone? Where's he gone?
    c What do you mean, gone?
    s He's behind us. How is he behind us?
    l Puff of smoke. That's all I've got. Smoke.
    h He's vanished. No, there. No. Oh, come on.
    c Suspect is in two places. Pick one.
    s Stop doing that! He won't stop doing that.
    j Now you see him, now you don't. Bravo.
    l He tapped me on the shoulder, Sarge.
    s Shoot the smoke! No, the other smoke!`),
  // ---------------------------------------------------------------- what comes out of him
  eyes: L(`s Lasers! He's got lasers! Out of his eyes!
    l His eyes went red. I ran. I'm still running.
    c Did you say laser eyes? I'm writing laser eyes.
    s Don't look at him! Don't let him look at you!
    h He's burning holes in things. With his face.
    j Red beams, port side. Most irregular.
    l He looked at my sandwich and now it's toast.
    s Get down! He's doing the eyes!`),
  beam: L(`s Big light! Big light! Get down!
    h I can see that from up here. With my eyes shut.
    c Something very bright just went off. Was it you?
    l I've got a tan, Sarge. On one side.
    s He's throwing sunshine at us!
    j Dazzling. Quite literally dazzling.
    c Is that the sun? It's not meant to do that.`),
  clap: L(`s He clapped. He clapped and I fell over.
    c What on earth was that noise?
    l My ears are ringing. Or is that my phone?
    h Shockwave! I felt that up here!
    s One clap! Half my lads are in a hedge!
    c Ask him to clap more quietly.`),
  // ---------------------------------------------------------------- them on the ground
  punch: L(`s He's punched one of ours into next week.
    l He hit him so hard his boots stayed put.
    s Man down! Man very far away, and down!
    c That sounded expensive.
    s Don't box him! I said don't box him!
    h Ooh. I felt that one from here.
    l I'd like to go home now, please.
    c One down. Put the kettle on for him.
    j Lovely right hook. Oh. One of ours, was it?
    s Bloody hell! Did you see that?`),
  grab: L(`s He's got one! He's got one of my lads!
    l He's picked him up! Like a bag of shopping!
    c Suspect is holding an officer. Is he all right?
    s Put him down! Gently! Gently!
    h He's got your man by the collar, Sergeant.
    l He's got Hammer Four! I liked Hammer Four!
    s That's my best man he's waving about!
    c Ask him nicely for our man back.`),
  throw: L(`s He's thrown him! He's actually thrown him!
    H One of yours just went past my window.
    c Where did he land? Which county?
    l He's still going. Oh. No. He's landed.
    s Incoming! It's one of ours! Catch him!
    j Was that a chap? That was a chap.
    c One officer, returned by air mail. Thank you.
    s Stop throwing my lads, you cheeky sod!`),
  tie: L(`s He's tied him up! He's gift-wrapped him!
    l I'm stuck! I'm all stuck! What is this stuff?
    c One officer, tied up. Has anybody got scissors?
    h Your man's in a parcel, Sergeant.
    s Bring a knife! No, a bigger knife!`),
  bits: L(`c I'm sorry, he's pulled off a what?
    s That does not come off! It's not meant to come off!
    l I'm going to be sick. I'm going to be sick.
    s Medic! And a bag. Bring a bag.
    h I didn't see that. I'm telling myself I didn't.`),
  arm: L(`s He's had his arm off! His actual arm!
    l He's got his arm! It's not on him! He's got it!
    c Arm off. Right. Which arm? For the form.`),
  leg: L(`s He's pulled his leg. No. He's pulled his leg off!
    l That's a leg. That's a whole leg.
    c One leg. Understood. Is he still standing?`),
  head: L(`s His head's off! He's took his bloody head off!
    l Head! That's a head! Fuck me, that's a head!
    c Off? What, clean off?
    s Helmets on! Well, that's not helped him.`),
  half: L(`s He's cut him in half! Clean in half!
    l There's two of him now. That's not better.
    c Both halves, please. He'll want them both.
    s In half! Sod this! Sod this, I'm going home!
    h I saw that. I really wish I hadn't.
    j Oh, I say. Straight down the middle.`),
  shield: L(`s That was our shield! He's thrown it back!
    l Duck! It's coming back!
    c Please stop giving him shields.
    s He caught it! He's not allowed to catch it!
    h Shield, airborne. Mind your heads.`),
  bounce: L(`s They're bouncing off him! They're just bouncing off!
    l I hit him! He scratched it. Like an itch.
    c Have you tried the bigger ones?
    s Direct hit! He's brushing it off his sleeve.
    s What's he made of? Seriously, what's he made of?
    h Save your bullets. He's smiling.
    l That was all my bullets, Sarge.
    c Bullets aren't working. Noted. Try asking.
    j Cannon's no use. It simply annoys him.`),
  gun: L(`s He's took my gun. He just took it off me!
    l He's had my rifle. I signed for that.
    c That's coming out of your wages.
    s Hold on to your rifles! Hold on! Oh, for...
    l He took it so politely.
    c So now he's got a gun as well. Lovely.`),
  robot: L(`c There goes a robot. Not one of ours, thankfully.
    s He's smashed another robot. Good. I hate them.
    l Was that robot on our side? Was it?
    h That's one robot in a great many pieces.
    s Let the robots have a go. Nobody rush.
    c Robot down. Somebody send a skip.
    j He's fighting the tin chaps. Ten quid on him.
    l He's opened that robot like a tin of beans.`),
  // ---------------------------------------------------------------- the machines
  'heli.hit': L(`h I'm hit! I'm hit! He's hit my helicopter!
    h Hey! I only had this washed yesterday!
    c Dragonfly, you're smoking. Is that usual?
    s Dragonfly's been hit! Watch your heads!`),
  'heli.grab': L(`h He's got hold of me! He's holding the helicopter!
    h I'm at full power. I'm not going anywhere.
    s He's caught a helicopter. With his hands.
    c What do you mean, he's holding it?`),
  'heli.down': L(`h Going down! Going round, and going down!
    h Mayday! Mayday! Oh, this is embarrassing.
    s Helicopter coming down! Shift! Shift! Shift!
    l It's spinning! Why's it coming this way?`),
  'heli.throw': L(`h He's thrown me! Nobody's ever thrown me!
    s He's chucked the helicopter! Holy shit!
    c Please tell me that wasn't our helicopter.
    l They can't fly like that. Not sideways.`),
  'jet.pass': L(`j Top Hat, running in. Do keep still, there's a good chap.
    j Here comes the thunder. Fingers in ears.
    j One pass, then home for tea.
    c Jet coming through. Hold on to your hats.
    s Jets! About bloody time!
    j Tally-ho. There he is. Firing.`),
  'jet.hit': L(`j I've been hit. In my own aeroplane!
    j Steady on! That was the good engine!
    s He's hit the jet! It's smoking!`),
  'jet.grab': L(`j I say! Somebody's got hold of my jet!
    j He's on the nose! He's waving at me!
    h He's caught a jet. An actual jet, Control.
    s He's got the jet! With his bare hands!`),
  'jet.wing': L(`j Ah. That was a wing. I had two of those.
    j He's had my wing off. Bailing out. Cheerio.
    s The wing's come off! It's raining jet!
    c Top Hat, you appear to be missing a wing.`),
  'jet.down': L(`j Mayday. Terribly sorry. Mayday.
    j Engine's out. One does feel rather silly.
    s Jet coming down! Everybody move!`),
  'jet.throw': L(`j He's thrown my aeroplane! The absolute nerve!
    c Do you know what those cost?
    s He threw a jet! He threw a bloody jet!
    l That was a plane. He threw a plane.`),
  'truck.up': L(`s He's got the truck! He's lifted the truck!
    l The truck's in the air. My lunch is in the truck.
    c What do you mean, lifted?
    s Put the truck down! That's a hire!
    h He's holding your truck up, Sergeant. One hand.`),
  'truck.throw': L(`s He threw the truck! Shit! Move! Move!
    l It's coming down! Run! It's coming down!
    c Was that the new truck? Oh, honestly.
    H Your truck just went past me, Sergeant.
    s The truck! He chucked the fucking truck!`),
  'truck.gone': L(`s That's us walking home, then.
    c Was it insured? Say it was insured.
    l That was our lift home, Sarge.`),
  wreck: L(`c That's another form to fill in.
    s That's coming down! Heads!
    c And that's the budget gone.`),
  // (hanging on the end of his line under one of them, while it flies along)
  ride: L(`c What do you mean, he's hanging off it?
    s He's water-skiing behind it! In the sky!
    l He's like a kite. A great big kite.
    c Is he on the outside? On purpose?`),
  'ride.heli': L(`h He's on my helicopter! He's on a bit of string!
    h I've picked up a passenger. He's not paid.
    h Get off! Get off! Shoo!
    h He's hanging on. He's singing, I think.`),
  'ride.jet': L(`j There's a man tied to my aeroplane.
    j He's towing along behind. Cheeky devil.
    j I can't shake him off. He's laughing!`),
  // ---------------------------------------------------------------- how it's going
  // (in the thick of it, and nothing in particular's just happened)
  fight: L(`s Keep at him! Keep at him!
    c How's it going down there?
    l Is he winning? It looks like he's winning.
    s Spread out! Not that far!
    c Do try to tidy up as you go.
    H I've got a lovely view of this.
    l I'm hiding. Tactically. I'm tactically hiding.
    s Aim for him, not the hedge!
    J Need a hand, chaps? I've fuel to burn.
    c Somebody's rung to complain about the noise.
    s Who's got the big gun? Who left it in the van?
    l I think I've shot a gnome, Sarge.
    c There's tea when you get back.
    s Reloading! Cover me! Somebody!
    s Shields up! Stay together!`),
  few: L(`s There's not many of us left, Control.
    l Is it just me? Sarge? Is it just me?
    s I've got two men and a flask.
    c How many have you got left? Oh.
    l Everybody's lying down, Sarge.`),
  more: L(`s I need more men! And bigger ones!
    s Send everybody! Send the band!
    c There isn't anybody else. There's me.
    s Get me a tank! Get me two tanks!
    h Could do with some help out here.
    c I'll see who's about. Stay alive, please.`),
  fresh: L(`c Fresh units coming in. Look after these ones.
    s Here come the lads! Get stuck in!
    c Reinforcements are with you now.
    l More of us! Oh, thank goodness. More of us.
    h Here's another load for you, Sergeant.
    c That's everybody. I've emptied the canteen.
    s Fresh legs! Get behind the shields!`),
  hurt: L(`s We got him! He felt that one!
    l I hit him! Did you see? I actually hit him!
    c He's hurt? You've hurt him? Well done.
    h He's wobbling. Keep at it.
    s That stung him! Do it again!
    j That's rattled him. Jolly good shooting.
    c Good. Do more of that, please.
    s He's slowing down! Keep going!`),
  down: L(`s He's down! He's down! Nobody poke him.
    c Suspect is down. Well, I never.
    l We did it! We actually did it!
    h He's flat out. Quick, before he gets up.
    s Cuffs! Who's got the cuffs? Nobody?
    c Well done, all. Biscuits are on me.
    j Down he goes. Drinks in the mess.
    s Is he asleep? Is he having a nap?`),
  back: L(`s He's getting up! Oh, bollocks, he's getting up!
    c He was down. You said he was down.
    l He's up again! He looks cross!
    h And he's back. Of course he is.`),
  // ---------------------------------------------------------------- the clock
  minute: L(`c One minute left, everybody.
    c Sixty seconds. Try to look willing.
    s One minute! Come on, you lot!
    h I can give you one more minute.
    l One minute to go? I can do a minute.`),
  thirty: L(`c Thirty seconds.
    s Thirty seconds! Give it everything!
    c Half a minute, then we all go home.
    l Thirty seconds. Just stay alive thirty seconds.`),
  ten: L(`c Ten seconds.
    s Ten seconds! Nobody die!
    c Ten seconds. Start packing up.
    j Ten seconds. Do finish nicely.`),
  time: L(`c That's time. Everybody stop, please.
    s That's it! Time! Down tools!
    c Time's up. Thank you all for coming.
    l Is it over? Did we win?
    s We're done. My back's gone, but we're done.
    h That's me. Heading home for a bath.`),
  best: L(`c That's his best yet. And our worst.
    s He's never been that good before. Typical.
    c New record. For him. Not for us.
    j A personal best. One has to applaud.`),
  off: L(`c The suit's off. Stand down, all units.
    s He's taken it off. Right. Pub.
    c He's just a man in a jumper now. Home, please.
    l He's changed back. Do we arrest the jumper?
    h Stand down? Lovely. Dragonfly's going home.
    j Show's over. Top Hat, off for tea.
    s Pack it up! Count your arms and legs!
    c Thank you, everybody. Do sign out on the way.`),
  // (stood about, doing nothing much)
  idle: L(`s He's just stood there. What's he doing?
    c Is he doing anything?
    l He's having a think. I can see him thinking.
    s He's waiting for us. I don't like it.
    h Nothing moving down there. Not even him.
    c Quiet, isn't it? Nobody say it's quiet.
    s Stood still. In tights. In the cold.
    l Maybe he's finished. Shall we go?
    c If he's not busy, ask him to sign something.
    j Is it half time?`),
};
// (what else'll do for each: these are in with its own)
export const PLUS = { 'on.mighty': ['on'], 'on.tinsel': ['on'], 'on.snow': ['on'], 'on.sunny': ['on'], arm: ['bits'], leg: ['bits'], head: ['bits'], half: ['bits'], 'heli.down': ['wreck'], 'heli.throw': ['wreck'], 'jet.down': ['wreck'], 'jet.wing': ['jet.down'], 'jet.throw': ['wreck'], 'truck.gone': ['wreck'], 'ride.heli': ['ride'], 'ride.jet': ['ride'], few: ['more'], more: ['few'] };
// TWO OF THEM AT IT: one answers the other. (When: any of these. 'quiet': nothing much going on)
const P = (on, t) => ({ on: on.split(' '), say: L(t) });
export const PAIRS = [
  P('truck.up', `s Control, he's picked up the truck.
    c What do you mean, picked up?
    s I mean up.`),
  P('vanish', `l He's disappeared, Sarge.
    s Well, look for him.
    l I am looking. He's disappeared.`),
  P('over up', `s What's he holding on to up there?
    h Nothing, Sergeant.
    s Right. Good. Great.`),
  P('fast', `c How fast is he going?
    J Faster than me.
    c And how fast are you going?
    J I've stopped. I was upset.`),
  P('bounce', `s We've hit him forty times!
    c And?
    s He said it tickles.`),
  P('head', `l Control, what do we do if a head comes off?
    c Whose?
    l Not mine. Yet.`),
  P('gun', `s He's got my gun, Control.
    c Ask for it back.
    s You ask for it back!`),
  P('heli.grab', `h Control, I've stopped moving.
    c Engine trouble?
    h No. It's him. He's holding on.`),
  P('few', `c How many men have you got, Sergeant?
    s Do you count the one in the hedge?
    c No.
    s Then one.`),
  P('idle quiet', `l Do you think he'd sign my helmet?
    s Shut up, Six.
    l Yes, Sarge.`),
  P('in', `s He's gone indoors, Control.
    c Then knock.
    s I'm not knocking. You knock.`),
  P('quiet', `c Would anybody like a tea?
    s We're being thrown about, Control!
    c So that's a no.`),
  P('quiet idle', `l Sarge, what's he got against us?
    s We shot at him, Six.
    l Oh, yeah.`),
  P('climb', `s He's on the wall!
    c Which wall?
    s The one he's on!`),
  P('jet.throw', `j Control, I've been thrown.
    c Thrown out?
    j Thrown, madam. Like a dart.`),
  P('down', `s Control, we've got him!
    c Really?
    s Don't sound so surprised.`),
  P('quiet', `h What's he like close up?
    s Big.
    h How big?
    s Shut up and fly, Dragonfly.`),
  P('over hover', `l He waved at me.
    s Did you wave back?
    l A bit.`),
  P('up high', `c Where is he now?
    s Up.
    c Up where?
    s Just up, Control.`),
  P('eyes', `l What do I do if he looks at me?
    s Duck.
    l What if he looks at the duck?`),
];
