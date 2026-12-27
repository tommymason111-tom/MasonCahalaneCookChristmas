// WHAT'S SAID WHEN MICHAEL'S MUM RINGS (who holds what, and when it rings: mumcalls.js).
//
// She rings him a lot, and he's always pleased she has. That's the whole joke: how often, and how kindly he answers. Never at her expense, or his. She's just
// "Mum": she's got no name, she's never seen, and only he hears what she says.
//
//   CALLS  one side of a phone call, his: after "Hello, Mum!" and before he says goodbye. [the words, how many seconds she talks for next]   need: who's got to be in the house for it
//   JOIN   somebody stood near him joins in, and he passes it on: [what they say, what he says down the phone]
//   ECHO   what somebody near says when he's only mentioned her
export const RING = ["That'll be my mum.", "That'll be my mum again.", "Hang on. That's my mum.", "Ooh, that's me. That'll be Mum.", "I don't even need to look. That's my mum.", "'Scuse me a minute. It's my mum.", "There she is. Right on time."];
export const HELLO = ['Hello, Mum!', 'Hello, Mum!', 'Hello, Mum! You all right?', 'Hello, Mum! Merry Christmas! ...Again!', 'Hello, Mum! Yes, it\'s me.'];
export const CALLS = [
  { id: 'eaten', L: [["Yes, I've eaten.", 1.6], ['Well, no, not my dinner. A mince pie.', 1.4], ['Two mince pies.', 1.2], ['All right, four. But they were only small.', 1.4]] },
  { id: 'rain', L: [["No, it's not raining here.", 1.5], ['Is it raining there?', 1.8], ["Well, don't hang the washing out, then.", 1.6], ["No, Mum, I can't see it from here.", 1.2]] },
  { id: 'coat', L: [["Yes, I've got a coat.", 1.4], ["No, I've not got it on. I'm at Joan's, in the warm.", 1.8], ['In case of what, Mum?', 1.8], ["All right. I'll go and stand near it.", 1.2]] },
  { id: 'bins', L: [["What's next door done with the bins?", 2], ['The BLUE one?', 1.6], ["Well, it's Christmas, Mum. Nobody knows what day it is.", 1.6], ["No, leave it. Don't you go out there in your slippers.", 1.4]] },
  { id: 'joans', L: [["I'm at Joan's, Mum.", 1.4], ['Yes, Christmas dinner.', 1.6], ['Yes, still.', 1.6], ["Well, it's a big dinner. I'll save you some.", 1.3]] },
  { id: 'tenminutes', L: [['No, Mum, you rang ME.', 1.4], ['Ten minutes ago.', 1.3], ["You said, 'I'll let you get on.'", 1.5], ["Well, I was. I was getting on lovely. What's up?", 1.8], ["That's not a daft thing to ring for. That's nice.", 1.2]] },
  { id: 'whosthere', L: [["Who's here? Everybody!", 1.4], ["Ooh, now. Joan, and the Masons, and all of ours.", 1.8], ["Yes, Jimmy's still tall.", 1.4], ["No, I don't know where he gets it from either.", 1.3]] },
  { id: 'socks', L: [['Yes, Mum, the socks fit.', 1.4], ['Both of them, yes.', 1.3], ["I've got them on now.", 1.4], ["I'm looking at them now, Mum. They're smashing.", 1.2]] },
  { id: 'remote', L: [['Which button have you pressed?', 1.8], ["And what's it doing now?", 1.8], ['Is it on at the wall, Mum?', 2.2], ['There you are! No, YOU fixed it. I only asked.', 1.3]] },
  { id: 'sprouts', L: [["Yes, I've had my sprouts.", 1.3], ['I did! There\'s witnesses.', 1.5], ['Well. One and a half.', 1.4], ["The half still counts, Mum.", 1.3]] },
  { id: 'nothing', L: [["What's up, Mum?", 1.6], ["Oh, nothing? That's nice.", 1.7], ['No, nothing here either.', 1.6], ["No, I'm glad you rang.", 1.2]] },
  { id: 'card', L: [['Did the card come?', 1.6], ['It DID! With a stamp on and everything?', 1.6], ['Second class, that was. Never lost one yet.', 1.6], ["Of course I meant it. I wrote it, didn't I?", 1.3]] },
  { id: 'cake', L: [["You've made a cake?", 1.4], ['What, a whole one?', 1.5], ["Who's it for?", 1.3], ["Right. I'll be round tomorrow, then. Early.", 1.2]] },
  { id: 'telly', L: [['Fog? Here?', 1.6], ['Who says?', 1.5], ["Well, I'm looking out the window, Mum, and I can see everything.", 1.7], ["All right. If I see any, I'll ring you.", 1.3]] },
  { id: 'haircut', L: [["Yes, Mum, I've had a haircut.", 1.4], ["It's nice. It's short.", 1.4], ["No, you can't see it, Mum. You're on the phone.", 1.5], ["I'll bring it round and show you.", 1.2]] },
  { id: 'lisa', need: 'lisa', L: [["Yes, Lisa's looking after me.", 1.5], ["No, I AM being good.", 1.5], ["Well, you'd have to ask her.", 1.6], ["No, not now, Mum! She's got her hands full.", 1.2]] },
  { id: 'sherry', L: [["How many sherries have you had?", 1.6], ["And was that before dinner or after?", 1.6], ["No, you have it, Mum. It's Christmas!", 1.3], ["Well, put your feet up with it, then.", 1.2]] },
  { id: 'crossword', L: [['Go on, then. How many letters?', 1.8], ["'Festive bird.' Six. Is it turkey, Mum?", 1.6], ["Well, you have a count. I'll wait.", 2.4], ["There you go! No, it's not cheating. It's family.", 1.2]] },
  { id: 'walking', L: [["No, I'm not stood in a draught.", 1.4], ["I'm walking about. I always walk about on the phone.", 1.7], ["Because I was a postman, Mum.", 1.5], ["About four miles, I should think. Just on to you.", 1.4]] },
  { id: 'hoover', L: [["What's that noise, Mum?", 1.6], ["You're HOOVERING? On Christmas Day?", 1.5], ['And ringing me at the same time?', 1.4], ["You're a marvel, you are. Now sit down.", 1.2]] },
  { id: 'teddy', need: 'lisa', L: [["Yes, Teddy's fine, Mum.", 1.4], ["Yes, he's had his dinner.", 1.3], ['Yes. Before me.', 1.5], ["I'll tell him you asked. He'll be chuffed.", 1.2]] },
  { id: 'noreason', L: [["No, you're not bothering me.", 1.5], ["You don't need a reason to ring, Mum.", 1.6], ['Any time you like.', 1.5], ['Well, you do ring any time you like, don\'t you?', 1.4]] },
];
export const BYE = ['All right, Mum. Love you. Bye. Bye. Bye-bye. Bye.', "Right, I'll let you go. Love you, Mum. Bye!", 'Speak later, Mum. Yes, I know you will. Bye!', 'Love you too, Mum. Bye. ...Bye. ...Bye!', 'All right, Mum. Merry Christmas. Bye!', 'Ta-ta, Mum. You keep warm. Bye!'];
// (picked up, knocked over, or wanted for something, half way through)
export const CUT = ["Sorry, Mum! I'll ring you back!", "Got to go, Mum! Nothing's wrong!", "I'll call you back, Mum! I'm fine!", "Mum? Hang on, Mum! I'll ring you back!"];
export const AFTER = ['She says hello.', "She's all right. She was only seeing if I was all right.", 'That was my mum. She says wrap up warm.', "She only wanted to hear the noise in here. She says it sounds lovely.", 'My mum sends her love. To everybody. By name.', 'Give it ten minutes.', "Bless her. She'd ring to say she's going to ring.", "I do like it when she rings."];
// ({n}: how many times it's been today)
export const COUNT = ["That's {n} times today. And it's early.", "{n} calls. We've not even got to the pudding.", 'Call number {n}, that was. Lovely.'];
export const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

export const JOIN = {
  lisa: [['Is that your mum? Tell her I said hello!', 'Lisa says hello, Mum. ...She says hello back.'], ['Ask her if she got the biscuits!', "Did you get the biscuits, Mum? ...She's had them."], ["Is that your mum? Give her my love.", 'Lisa sends her love. ...No, Mum, she means it.']],
  jimmy: [['Say hello from me, Dad!', 'Jimmy says hello, Mum. ...She says stand up straight.'], ["Is that her again? Aww. Tell her Merry Christmas!", 'Jimmy says Merry Christmas. ...She says have you eaten?']],
  sophie: [['Aww, is that your mum? Send her my love, Dad!', 'Sophie sends her love, Mum.'], ["Tell her I'm coming to see her before I go back!", "Sophie's coming to see you, Mum. ...No, not NOW. Don't put the oven on."]],
  joan: [["Is that your mum, Michael? Wish her a merry Christmas, love.", 'Joan says merry Christmas, Mum. ...And to you, Joan.'], ["Ask her if she'd like a plate sending round, love.", "Joan says do you want a plate sending round? ...She says ooh, yes please."]],
  karen: [['Say hello from all of us, Michael.', 'Karen says hello, Mum. All of them do.'], ['Is that your mum? Aww. Hello!', "That was Karen, Mum. Yes. She's tidying."]],
  paul: [["Is that your mum? Tell her thanks from BT.", "Paul says thanks from BT, Mum. ...She says you're welcome."], ['Go on, tell her I said hello.', 'Paul says hello, Mum. ...No, he\'s not fixing anything. Not yet.']],
  tommy: [['Merry Christmas from me and all!', 'Tommy says Merry Christmas, Mum.']],
  charli: [["Aww! Hello, Michael's mum!", 'That was Charli, Mum. ...She says haven\'t you grown.']],
};
export const ECHO = {
  lisa: ["Is that your mum? Tell her I said hello!", "She's a love, your mum. Ring her back.", "Ring her, then, Michael. You know you want to."],
  jimmy: ['Go on, Dad. Ring her back.', "That's got to be some sort of record, Dad."],
  sophie: ['Aww, Dad. Ring her!', "That's actually really sweet, Dad."],
  joan: ["She's only making sure you're all right, love. I'd be just the same.", "Aww. You tell her she's welcome here any time, Michael."],
  karen: ["Aww, that's nice, that is.", "She's a good mum, Michael. You're a good lad."],
  paul: ["You want unlimited minutes, mate. I'll have a look for you."],
  tommy: ["Fair play to her. That's dedication."], charli: ["That's so cute. She just misses you."],
};

// what he says in passing, along with all his others
export const PASSING = [
  "That'll be my mum again. ...No, it was the oven.", "My mum's rung four times and it's not even dinner.", "If that's a phone, it's my mum.", "I've not heard from my mum for ten minutes. I hope she's all right.",
  "I was on the phone to my mum. Then I was on the phone to my mum.", "My mum says hello to everybody. I'm working my way round.", "My mum rang to say she'd ring later.", "My mum says I'm not wearing enough. She can't even see me.",
  "I rang my mum this morning. She was just about to ring me.", "My mum could talk all day. I'd let her, too.", "All those years on the post, and my mum still rings to see if I got in all right.", "My mum asked if I'd eaten. I've done nothing else.",
  "Best noise in the world, that ringtone. That's my mum, that is.", "My mum says it's raining there. So now we know.", "I keep my phone in this pocket. It's quicker for my mum.", "My mum wants a photo of my dinner. I've eaten the evidence.",
  "My mum's number's the only one I know off by heart.", "You can't have too many calls from your mum. I've tested it.", "Jimmy, when your mum rings, you pick up. That's all I'm saying.", "My mum's got me on speed dial. I'm all the buttons.",
];

// THREE OR FOUR LINES EACH WITH THE OTHERS (chats.js says how they're written)
export const TALKS = [
  { id: 'mumlog', who: ['michael', 'sophie'], L: [
    [0, "Look at that. That's everybody who's rung me today.", 'show:phonePic,mumlog', 'lean'],
    [1, 'Mum, Mum, Mum, Mum... Dad, who\'s "Unknown"?', 'point:it', '='],
    [0, "That's Mum. She borrowed next door's.", 'shrug', 'giggle'],
    [1, "Why did she need next door's?", 'why', 'chin'],
    [0, 'Hers was engaged. She was ringing me.', 'heart', 'laugh'],
    [1, "Aww. Dad, that's the sweetest thing I've ever heard.", 'heart', 'aww']],
    ask: [0, 'Has yours rung you today, {you}?'], yes: [0, 'There you are! That\'s mums. Lovely.'], no: [0, "Give it time. ...You can borrow mine."] },
  { id: 'mumcount', who: ['michael', 'lisa'], L: [
    [0, "That was my mum.", 'thumb', 'nod'],
    [1, 'I know, love. What did she want?', 'heart', '-'],
    [0, 'She wanted to know what I was doing.', 'shrug', 'giggle'],
    [1, 'And what did you tell her?', 'shrug', 'chin'],
    [0, "I said, 'I'm on the phone to my mum.'", 'open', 'laugh'],
    [1, 'Oh, you two. Next time tell her I said hello!', 'heart', 'aww']],
    ask: [1, "He's a good son, isn't he, {you}?"], yes: [1, "He is. I'm not telling him, mind."], no: [0, "I heard that. I'm ringing my mum."] },
  { id: 'mumtariff', who: ['paul', 'michael'], L: [
    [0, 'How many minutes do you get on that phone, Michael?', 'point:1', '-'],
    [1, 'All of them. My mum uses them.', 'shrug', 'chin'],
    [0, "Thirty-odd years at BT, and I've never met anyone who's FINISHED unlimited.", 'gasp', 'giggle'],
    [1, "She's very pleased with you lot. Says it's a lovely clear line.", 'thumb', 'nod'],
    [0, "It'd have to be. It's never off.", 'laugh', 'laugh'],
    [1, "She says you're to have a mince pie on her.", 'open', 'aww']],
    ask: [1, "Do you ring your mum enough, {you}?"], yes: [1, 'Good. Ring her again.'], no: [0, "I'll do you a deal on minutes."] },
  { id: 'mumplate', who: ['joan', 'michael'], L: [
    [0, "How's your mum, Michael love?", 'heart', 'nod'],
    [1, "Smashing, Joan. She rang while I was ringing her.", 'thumb', 'gasp'],
    [0, 'Did she get through?', 'shrug', '-'],
    [1, 'We both did. We both said "Hello, it\'s me."', 'open', 'laugh'],
    [0, "I've done her a plate. Turkey, roasties, and four sorts of veg.", 'count:3', 'nod'],
    [1, "She'll ring you up to say thank you, Joan. I should sit down.", 'heart', 'aww']],
    ask: [0, "You'd take a plate round to somebody's mum, wouldn't you, {you}?"], yes: [0, "I knew you would, darling. There's foil in the drawer."], no: [1, "I'll take it. She'd only ring to see where it was."] },
  { id: 'mumtext', who: ['jimmy', 'michael'], L: [
    [0, 'You could teach her to text, Dad.', 'sign', 'chin'],
    [1, "I did. She texts me now.", 'nod', 'nod'],
    [0, "That's good, isn't it?", 'thumb', '-'],
    [1, "She rings me up to see if I got it.", 'shrug', 'laugh'],
    [0, "What did it say?", 'shrug', '-'],
    [1, "'RING ME.' All in capitals. With a kiss.", 'heart', 'aww']] },
  { id: 'mumtidy', who: ['karen', 'michael'], L: [
    [0, 'You were a while on the phone, Michael.', 'hip', 'nod'],
    [1, "My mum was telling me what she's having for her tea.", 'open', '-'],
    [0, "That took twenty minutes?", 'why', 'shrug'],
    [1, "It's a big tea.", 'size:0.3,0.6', 'laugh'],
    [0, "Well, you've walked round my clean floor about nine times.", 'wag', 'shrug'],
    [1, "I'll tell her it's lovely and clean. She'll be thrilled.", 'thumb', 'giggle']] },
];
