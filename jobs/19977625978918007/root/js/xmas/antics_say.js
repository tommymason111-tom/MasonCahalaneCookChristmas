// WHAT THEY SAY OVER THEIR TRICKS (antics.js). shout: as they do it · got: once it's got somebody · beat: you batted it all away. OI: what whoever it was done to says, once they're up.
// None of these is recorded: they come up on the bubble. Nobody's ever unkind, and Nan's always lovely
export const SAY = {
  vac: { shout: ['Got a gadget for that. Dustin, go!', 'Robot vacuum! It does the floor AND you.', 'Dustin, clean up on aisle YOU!'], got: ['It does feet now. That was the update.', 'Five stars. Would buy again.'], beat: ['Oi! That was in the sale!', "Right, he's going back in his box."] },
  drone: { shout: ['Drone delivery! Same day. Same MINUTE.', "Look up! It's raining sprouts!", "It's got a sprout setting. Obviously I'm using it."], got: ['Direct hit! Tasha said it was a waste of money.', 'Signed for by your head.'], beat: ['MY DRONE! I read the whole manual for that!', "It's fine. I got the insurance. Charli did me a deal."] },
  case: { shout: ['Mind out, cabin bag coming through!', 'Last call for boarding! MOVE!', "It's within the size limits, I MEASURED it!"], got: ["You're not covered for that.", 'Oops. Priority boarding.'], beat: ['Rude! That bag has been to Lisbon!', "Fine, I'll put it in the hold."] },
  dust: { shout: ["Stand still, you've got dust on you!", "I'm only going round you once!", "I can't sit down till you're clean!"], got: ['There. Spotless. You could eat your dinner off you.', "That's better. Don't touch anything."], beat: ['Well, now it\'s all over the floor!', 'You have MISSED one.'] },
  bucket: { shout: ['99p, that bucket! And it was FULL!', "Bargain bucket! Everything must go!", "Don't say I never give you anything!"], got: ["Suits you. That's a hat AND a bucket, that.", '99p! You can\'t get that in the shops.'], beat: ['Careful! Some of that nearly works!', "I'll fix that. Bit of gaffer tape."] },
  buffer: { shout: ['Have you tried turning it off and on again?', "Hold on, I'm just resetting your router.", 'Fifteen years at BT, this is all you need.'], got: ['There you go. Fixed. No charge.', "It's always the router."], beat: ['Hm. Must be the cable.'] },
  trolley: { shout: ['Coming through! Clean-up on YOUR aisle!', 'Unexpected item in the bagging area!', 'Hop in, there\'s a seat in the front!'], got: ['Do you want a bag with that?', "Mind the wheel, it's got a mind of its own."], beat: ["You're quicker than the self-checkout!", 'Do you want a job? Tuesdays?'] },
  post: { shout: ['Special delivery! Heads up!', "First class, this one. Catch!", 'Never missed a letterbox yet!'], got: ["Signed for! Lovely.", "Straight through the letterbox, that."], beat: ['Return to sender! Fair play.', "You'd have made a good postman, you."] },
  bag: { shout: ['Handbag! HANDBAG!', "Hold my Prosecco.", "Don't make me use the bag."], got: ["Oh my God, is my bag okay?", 'That is going on the group chat.'], beat: ['Not the BAG!', 'Okay, okay! Brunch is on me!'] },
  combo: { shout: ['Up, up, down, down... COMBO!', "Player two has entered the game!", 'The kids taught me this one!'], got: ['K.O.! Flawless!', 'GG! Rematch?'], beat: ['No way, you BLOCKED that?!', 'The kids are never going to believe this.'] },
  tin: { shout: ['Mind your feet, darling!', 'Coming your way, sweetheart!', 'Ooh, I do love a bit of bowling!'], got: ['Strike! Ooh, sorry, love. Have a chocolate.', 'Down you go! Have the purple one, darling.'], beat: ["Oh, well stopped! Aren't you clever!", "Ooh, you're good! We need you at the bowls club!"] },
};
export const OI = {
  vac: ["It's got my SOCK!", 'I am not a CARPET!', 'Who let that thing out?!'], drone: ['Sprouts. From the SKY.', "Is it still up there? IS IT STILL UP THERE?"], case: ['I have been CHECKED IN.', 'Oi! Mind my toes!'],
  dust: ["I'm dizzy AND I'm shiny.", 'ACHOO! ...Actually, I do feel cleaner.'], bucket: ['Who turned the lights out?', 'Is there a DUCK in here?'], buffer: ['...sorry, what? I froze.', 'Did I miss anything? What year is it?'],
  trolley: ['I only came in for milk!', 'WHEEEE! ...I mean, how DARE you.'], post: ['I was IN! You could have knocked!', "Is that one for next door?"], bag: ['What have you GOT in there?!', 'Taken out by a handbag. At Christmas.'],
  combo: ['I want a rematch!', "That's not fair, I didn't have a controller!"], tin: ['Taken out by a tin of chocolates!', 'Are there any left?'],
};
// and in Nan's Hangry, coming right up to you with it
export const ASK = {
  vac: ["I bought a gadget for your floor! It's... quite keen.", 'Got you a robot vacuum, Nan! Why\'s it looking at your feet?', "I've only updated him once. Dustin! NO!"],
  drone: ['Sprouts by drone! Why carry them?', 'Got a gadget for that. Incoming!'],
  case: ["Hold on, my case has a mind of its own!", "I've got a train to catch! Mind the case!"], dust: ["Don't move! There are dust bunnies EVERYWHERE!", "I've only shaken the duster out and look at them all!"],
  bucket: ['99p, this lot! Here, you can have some!', "Bargain bucket! Hands out!"], trolley: ["Nan wants how many bags? Here, help me!", "The trolley's got a wobbly wheel! Look out!"],
  post: ['Post! And lots of it. Look lively!', 'Got a few for you here. Ready?'], bag: ['Somebody said brunch was CANCELLED?!', "Who's had my purse? Come here!"],
  combo: ["It's come out of the SCREEN! Block it!", 'I only pressed one button! Block, block, block!'], tin: ["This tin's EMPTY, darling! Mind your feet!", 'Not one left in it! Coming your way, sweetheart!'],
};
export const THANKS = {
  vac: ["Nice reflexes. Here, you've earned it.", "I'll take him back. I've got the receipt. Here."], drone: ['Okay, that was impressive. Here.', 'Zero out of ten for the drone. Ten for you.'], case: ["Sorry! It pulls to the left. Here, this was in it.", 'You are SO getting a postcard. Here.'],
  dust: ['All gone! You are a star. Here.', "Lovely. You can come round to mine and do that."], bucket: ['Good hands! Here, this was at the bottom.', '99p well spent. Here you go.'], trolley: ['Bagged the lot! Here, love, staff discount.', "I'm putting you on tills. Here."],
  post: ['All delivered! Here, this one had no stamp on.', 'You can do my round any day. Here.'], bag: ["Okay, I'm calm. It was in my coat. Here.", 'Good block! You can come out with us. Here.'], combo: ['You blocked ALL of them! Here, legend.', 'Perfect! The kids need to see this. Here.'],
  tin: ["Oh, you are good fun! That's cheered me right up.", "Ooh, I haven't laughed like that since bingo!"],
};
