// WHAT'S SAID WHEN THE ARMY COMES FOR HIM (army.js; how it's laid out: lines.js, whose list these go into), and what comes out of their loudhailer.
export const ARMY = {
  'army.come': { gap: 20, me: ["The ARMY? What have I DONE?", "All this for ME? I've only popped out.", "Right. Who rang them?", "That's not the post, is it."], see: { joan: ["Jimmy, there's some gentlemen to see you, darling."], lisa: ["James! What have you done NOW?"], karen: ["If they park on that grass..."], tommy: ["It's the ARMY! He's got the ACTUAL ARMY!"], paul: ["Is that road legal? That's not road legal."], charli: ["Do NOT sign anything!"], sophie: ["Oh, this is going STRAIGHT on the group chat."], michael: ["They'll never find the right house. I never could."] }, folk: ["Is it a carnival?", "I only rang about the noise!"] },
  'army.done': { gap: 6, me: ["One down.", "And STAY out!", "You should've rung first.", "That's going on your record.", "Dismissed!"], see: { tommy: ["GET IN! Do another one!"], lisa: ["THAT'S MY BOY! Mind your knuckles!"], joan: ["Well done, darling! Mind the roses."], sophie: ["Yes, JIM!"], _: ["Go ON, Jimmy!"] }, folk: ["Ooh, he's a big lad, isn't he?"] },
  'army.cut': { gap: 7, me: ["Two for the price of one!", "You want to get that looked at.", "At ease. Both of you.", "Half day today, is it?"], see: { tommy: ["IN HALF! He cut him IN HALF!"], karen: ["And who's going to clean THAT up?"], sophie: ["Okay. That was disgusting. Do it again."] }, folk: ["I'm going back indoors."] },
  'army.off': { gap: 6, me: ["Give us a hand. Thanks.", "You dropped something.", "'Armless, now.", "Is this yours?", "Finders keepers."], see: { karen: ["Not on the CARPET, James. Leave it OUTSIDE."], tommy: ["It just came OFF!"], joan: ["Ooh, put it back, darling!"] } },
  'army.head': { gap: 6, me: ["Heads up!", "He's lost his head.", "You had one job. Keep it ON."], see: { tommy: ["THE HEAD! THE HEAD'S OFF!"], sophie: ["I've had dates like that."] } },
  'army.gun': { gap: 8, me: ["I'll look after that.", "You'll have somebody's eye out.", "Confiscated. You can have it back at half past three."] },
  'army.up': { gap: 8, me: ["Go on, then. Off you pop.", "Good lad. Straight home.", "Wise.", "Shut the gate behind you!"], see: { joan: ["Would he like a mince pie before he goes?"], lisa: ["Let him go, James. He's somebody's son."] } },
  'army.bounce': { gap: 9, me: ["That tickles.", "Is that all you've got?", "Mind the suit. It's a hire.", "Ooh. Left a bit."] },
  'army.net': { gap: 9, me: ["How do YOU like it?", "Catch of the day!"] },
  'army.block': { gap: 9, me: ["Blocked!", "Nope.", "Not today, thank you."] },
  'army.win': { gap: 5, me: ["All done. Who's putting the kettle on?", "And tell your boss I was in all day.", "Anybody else? No? Lovely.", "That's me off the Christmas card list, then."], see: { joan: ["All gone? Good boy. There's a mince pie with your name on it."], karen: ["Right. Hose. Now."], tommy: ["UNDEFEATED! By the ARMY!"], charli: ["I'm going to need a statement from everybody."], paul: ["They've left all their gear! That's worth a few quid."] }, folk: ["Three cheers for the big lad!"] },
};
// (the robots' moments, and what's said for a person instead. Anything not here isn't said; true: the same will do)
export const FOR = { 'raid.done': 'army.done', 'raid.big': 'army.done', 'raid.cut': 'army.cut', 'raid.arm': 'army.off', 'raid.leg': 'army.off', 'raid.rip': 'army.off', 'raid.head': 'army.head', 'raid.steal': 'army.off', 'raid.block': 'army.block', 'raid.lift': true, 'raid.throw': true, 'raid.tie': true, 'raid.yank': true, 'raid.glue': true, 'raid.boo': true, 'raid.swap': true, 'raid.mate': true, 'raid.hat': true, 'raid.club': true, 'raid.ram': true, 'raid.dodge': true };
// (over the loudhailer)
export const HAIL = {
  come: ['THIS IS C.A.P.E.! STAY WHERE YOU ARE!', 'STEP AWAY FROM THE TIGHTS!', 'YOU IN THE CAPE! HANDS WHERE WE CAN SEE THEM!', 'WE HAVE HAD A COMPLAINT ABOUT THE FLYING!', 'SIR, DO YOU HAVE A LICENCE FOR THOSE LEGS?', 'PUT YOUR PANTS ON THE INSIDE AND COME QUIETLY!'],
  more: ['HE IS JUST ONE MAN! ...ISN\'T HE?', 'AIM FOR THE BIT THAT ISN\'T MUSCLE!', 'NOBODY TOLD ME HE COULD DO THAT!', 'HAS ANYBODY TRIED ASKING NICELY?', 'THIS WAS NOT IN THE TRAINING!', 'CAN WE GET SOME MORE BLOKES, PLEASE?'],
  last: ['RIGHT. I\'M NOT PAID ENOUGH FOR THIS.', 'FALL BACK! FALL ALL THE WAY BACK!', 'LAST ONE TO THE VAN\'S A ROTTEN EGG!'],
  spent: ['TARGET IS PUFFED OUT! HA!', 'GOT HIM! QUICK, GET A PHOTO!'],
  off: ['HE\'S TAKEN IT OFF! STAND DOWN! EVERYBODY HOME!', 'NO SUIT, NO SHOUTING! LET\'S GO!'] };
// (hands up; and running)
export const GIVE = ['DON\'T SHOOT! I ONLY DO THE DRIVING!', 'I\'M ON MY LUNCH!', 'OKAY! OKAY! YOU WIN!', 'I SAID WE SHOULD\'VE RUNG FIRST!', 'I WANT A DESK JOB!', 'MY MUM\'S EXPECTING ME!'], RUN = ['NOPE!', 'NOPE NOPE NOPE!', 'EVERY MAN FOR HIMSELF!', 'I LEFT THE OVEN ON!', 'I QUIT!'];
