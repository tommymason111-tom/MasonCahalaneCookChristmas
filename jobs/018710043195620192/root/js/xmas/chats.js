// WHAT THEY TALK ABOUT: the family's conversations with each other, three to six lines each (how they go: chatting.js; what their hands do: gestures.js).
//
//   who    who's in it. Somebody you're playing as isn't in the house, so theirs don't come up
//   L      the lines, in turn: [who says it (0, 1, 2: their place in `who`), the words, what their hands do, what the listeners do]
//          hands: a gesture, or 'gesture:something' (gestures.js GEST says what each takes). Listeners: 'nod', or 'nod|chin' (three people: one each).
//          '-' (or nothing): their hands as they always are. '=': carry on with what they're doing (still holding the snap out)
//   ask    if you're stood with them, somebody turns round and brings you in: [who, the words], yes / no: what's said if you nod or shake your head
//
// They're a real family: affectionate, always. Nan's kind, and only ever trying to help; Sophie and Charli are amused by her, never embarrassed; nobody's
// memory or health is a joke. The friends and their sons are made up.
export const CHATS = [
  // ---------------------------------------------------------------- NAN, AND THE YOUNG MEN OF SANDY BAY
  { id: 'ryan', who: ['joan', 'sophie'], L: [
    [0, 'Sophie, darling, come and look. This is Pat\'s youngest, Ryan.', 'show:photo,ryan', 'lean'],
    [1, 'Oh, Nan. He\'s got a nice smile, I\'ll give him that.', 'take:photo,ryan', '='],
    [0, 'He\'s got his own roofing firm, a van, AND he rings his mum every Sunday.', 'count:3', '='],
    [1, 'Every Sunday? What\'s wrong with him?', 'give', 'have:photo,ryan'],
    [0, 'Nothing! He can\'t have kiwi fruit. That\'s all. I asked.', 'shrug', 'laugh'],
    [1, 'Go on, then. He can buy me ONE drink.', 'fingers:1', 'aww']],
    ask: [0, 'What do YOU think, {you}? Isn\'t he lovely?'], yes: [0, 'There you are, Sophie! That\'s two of us.'], no: [1, 'Nan, you can\'t ask the whole house.'] },
  { id: 'callum', who: ['joan', 'charli'], L: [
    [0, 'Charli, love, Brenda\'s sent me a picture of her grandson. Look.', 'show:phonePic,boiler', 'lean'],
    [1, 'Nan... that\'s a picture of a boiler.', 'point:it', '='],
    [0, 'Is it? Hang on. ...There. That\'s Callum. That\'s him on his boat.', 'show:phonePic,callum', 'lean'],
    [1, 'He\'s got a BOAT?', 'gasp', '='],
    [0, 'Well. He\'s stood next to one.', 'shrug', 'laugh'],
    [1, 'I love you, Nan. Send it to me anyway.', 'heart', 'aww']],
    ask: [0, '{You}, what do you think? He\'s got a kind face, hasn\'t he?'], yes: [0, 'Kind face. I said so. Didn\'t I say so?'], no: [1, 'That might be the boiler again, Nan.'] },
  { id: 'list', who: ['joan', 'charli'], L: [
    [0, 'Do you like them tall or do you like them kind, darling? Only I\'m making a list.', 'count:2', 'giggle'],
    [1, 'Can I not have both?', 'shrug', 'chin'],
    [0, 'Dot\'s nephew\'s tall. Val\'s son\'s kind. I\'ll ask if there\'s one in the middle.', 'tall:1.75', 'laugh'],
    [1, 'What does your list say about travelling?', 'plane', 'nod'],
    [0, 'Dot\'s nephew\'s been to Norwich. Twice.', 'fingers:2', 'gasp'],
    [1, 'TWICE. Steady on, Nan.', 'why', 'laugh']],
    ask: [0, 'Tall or kind, {you}? What would you go for?'], yes: [0, 'Both, then! I\'ll put you down for both.'], no: [0, 'Neither? Ooh. Fussy. Quite right too.'] },
  { id: 'dentist', who: ['joan', 'sophie', 'charli'], L: [
    [0, 'Right, girls. Which one of you would like to meet a dentist?', 'fingers:1', 'gasp|giggle'],
    [1, 'Charli would.', 'point:2', 'nod|gasp'],
    [2, 'SOPHIE would.', 'point:1', 'nod|notme'],
    [0, 'He\'s ever so nice. He\'s got a lovely garden and all his own teeth.', 'count:2', 'laugh|giggle'],
    [2, 'He\'s a dentist, Nan. He\'d have to.', 'shrug', 'giggle|laugh'],
    [0, 'I\'ll put you both down for Thursday.', 'heart', 'laugh|shake']],
    ask: [0, 'You\'d go for a coffee with a dentist, wouldn\'t you, {you}?'], yes: [1, 'That\'s settled, Nan. They can have him.'], no: [0, 'Ah well. All the more for these two.'] },
  { id: 'dinners', who: ['joan', 'sophie'], L: [
    [0, 'Are you eating properly up there, darling? Proper dinners?', 'heart', 'nod'],
    [1, 'I had a salad on Monday, Nan.', 'fingers:1', 'gasp'],
    [0, 'A salad\'s not a dinner. A salad\'s what goes NEXT to a dinner.', 'wag', 'giggle'],
    [1, 'It had avocado in it.', 'tiny', 'chin'],
    [0, 'I\'ve done you a foil parcel for the train. Well, three. One\'s just roasties.', 'size:0.24,0.46', 'aww'],
    [1, 'This is why you\'re my favourite.', 'heart', 'aww']] },
  { id: 'hat', who: ['joan', 'tommy'], L: [
    [0, 'How\'s that lovely Tasha, darling?', '-', 'nod'],
    [1, 'She\'s good, Nan. She says Merry Christmas.', 'heart', 'aww'],
    [0, 'I\'ve got my hat, you know.', 'hat', 'chin'],
    [1, 'What do you need a hat for?', 'shrug', '-'],
    [0, 'The wedding!', 'aww', 'gasp'],
    [1, 'Nan! I haven\'t ASKED her yet!', 'notme', 'giggle'],
    [0, 'No rush, darling. It\'s only a hat. ...It was in the sale.', 'shrug', 'laugh']],
    ask: [0, 'It\'s a lovely hat, {you}. Would you wait, or would you get the hat?'], yes: [0, 'You see, Tommy? You have to be ready.'], no: [1, 'THANK you. See, Nan?'] },
  { id: 'reach', who: ['joan', 'jimmy'], L: [
    [0, 'Can you get that big dish down for me later, darling? It\'s up there.', 'pointup', 'nod'],
    [1, 'Nan, that\'s not a cupboard. That\'s the loft.', 'reachup', 'chin'],
    [0, 'Is it? Well, it\'s next to the Christmas cards.', 'shrug', 'laugh'],
    [1, 'What did you do before I got tall?', 'tall:1.1', '-'],
    [0, 'We just ate off the low plates, my love.', 'heart', 'laugh']] },
  { id: 'bestpost', who: ['joan', 'michael'], L: [
    [0, 'Michael, love, you were the best postman I ever had.', 'heart', 'aww'],
    [1, 'I only did your road for a week, Joan.', 'fingers:1', 'nod'],
    [0, 'And it was a lovely week. Everything came.', 'open', 'laugh'],
    [1, 'I put a ribbon on your gas bill.', 'tiny', 'gasp'],
    [0, 'I\'ve still got that ribbon, darling.', 'clasp', 'aww']] },
  { id: 'leaflets', who: ['karen', 'joan'], L: [
    [0, 'Mum, will you sit down a minute? You\'ve not stopped.', 'hip', 'shake'],
    [1, 'I\'m fine, darling. I\'ve only done the leaflets, the sprouts and the bins.', 'count:3', 'gasp'],
    [0, 'It\'s Christmas DAY. Who did you give leaflets to?', 'why', '-'],
    [1, 'Everybody! They were ever so pleased. Even Big Sue took one.', 'open', 'chin'],
    [0, 'What did hers say?', '-', '-'],
    [1, '"Bingo. Beginners welcome."', 'secret', 'giggle']],
    ask: [0, '{You}, tell your nan to sit down.', { for: ['tommy', 'charli', 'sophie', 'jimmy'] }], yes: [1, 'All right, all right. After the sprouts.'], no: [1, 'You see? Nobody minds.'] },
  { id: 'jumper', who: ['lisa', 'joan'], L: [
    [0, 'Mum, look at him in his little jumper.', 'show:phonePic,teddy', 'lean'],
    [1, 'Oh, bless his heart! He looks like my friend Val.', 'aww', '='],
    [0, 'I knitted that. Well. I bought it. I took the label off.', 'secret', 'laugh'],
    [1, 'I had a cardigan just like it in 1974.', 'heart', 'nod'],
    [0, 'He\'s got four more. One\'s for best.', 'count:4', 'gasp'],
    [1, 'He\'s the smartest man here, darling. Don\'t tell Paul.', 'secret', 'giggle']],
    ask: [0, 'Look at him, {you}! Is that not the best jumper you\'ve ever seen?'], yes: [0, 'I KNOW. He\'s got a matching hat.'], no: [1, 'They mean it\'s second best, love. After mine.'] },
  { id: 'sprouts', who: ['joan', 'paul'], L: [
    [0, 'Paul, you\'re a good man. You put my shelf up lovely.', 'heart', 'nod'],
    [1, 'Three quid, that shelf. It was a door this time last year.', 'size:0.3,0.7', 'gasp'],
    [0, 'I did wonder about the letterbox.', 'post', 'laugh'],
    [1, 'That\'s a feature, Joan. That\'s for your magazines.', 'fingers:1', 'laugh']] },
  // ---------------------------------------------------------------- THE SISTERS
  { id: 'washing', who: ['karen', 'lisa'], L: [
    [0, 'I\'ll wash, you dry.', 'point:1', 'foldarms'],
    [1, 'I washed last year!', 'heart', 'shake'],
    [0, 'You washed four forks, Lisa. I counted.', 'fingers:4', 'gasp'],
    [1, 'They were BIG forks.', 'size:0.3,0.55', 'giggle'],
    [0, 'Get Michael to do it, then.', 'thumb', 'chin'],
    [1, 'He put the gravy boat away last time. FULL.', 'why', 'facepalm']],
    ask: [0, '{You}. You\'ll give us a hand after, won\'t you?'], yes: [0, 'See, Lisa? Somebody\'s been brought up properly.'], no: [1, 'Worth a try, Kar.'] },
  { id: 'greenhouse', who: ['karen', 'lisa'], L: [
    [0, 'Look what Mum\'s found. You, me and the greenhouse.', 'show:photo,greenhouse', 'lean'],
    [1, 'Aww! Look at my little sandals.', 'aww', '='],
    [0, 'That\'s the day before you put a football through it.', 'point:1', 'gasp'],
    [1, 'It was YOUR football!', 'point:0', 'shake'],
    [0, 'It was your FOOT, Lisa.', 'wag', 'foldarms'],
    [1, 'I was seven! ...It was a good shot, though.', 'shrug', 'laugh']],
    ask: [1, '{You}, you weren\'t there, so you can be fair. Whose fault was it? Hers?'], yes: [1, 'THANK you. Forty years I\'ve waited for that.'], no: [0, 'HA! Case closed.'] },
  { id: 'plotting', who: ['lisa', 'karen'], L: [
    [0, 'Quick, while the girls aren\'t listening. I\'ve found one for Charli.', 'secret', 'lean'],
    [1, 'Go on. Has he got a job?', 'chin', 'nod'],
    [0, 'Bakery. Deputy manager. He always smells of fresh bread.', 'heart', 'aww'],
    [1, 'Ooh. Clean fingernails?', 'tiny', '-'],
    [0, 'Spotless. I had a look when he did my rolls.', 'thumb', 'gasp'],
    [1, 'Put him on the list.', 'point:0', 'nod']],
    ask: [0, 'You never heard that, {you}. All right?'], yes: [1, 'Good. Not a word.'], no: [0, 'Oh, Karen. They\'re going to tell her.'] },
  // ---------------------------------------------------------------- PAUL'S BARGAINS
  { id: 'telly', who: ['paul', 'michael'], L: [
    [0, 'Fifty-five inch telly, Michael. THIS big. Guess how much.', 'size:0.35,0.84', 'gasp'],
    [1, 'Go on. Two hundred?', 'fingers:2', '-'],
    [0, 'A fiver.', 'fingers:5', 'gasp'],
    [1, 'A FIVER? What\'s wrong with it?', 'why', 'shrug'],
    [0, 'Picture\'s upside down. I\'ll just hang it the other way up.', 'flip', 'chin'],
    [1, 'First class, that. Have they got another one?', 'thumb', 'laugh']],
    ask: [0, 'You\'d pay a fiver for that, wouldn\'t you, {you}?'], yes: [0, 'See? That\'s a person who knows a bargain.'], no: [1, 'More for us, Paul.'] },
  { id: 'letterbox', who: ['michael', 'paul'], L: [
    [0, 'Fella on my round had his letterbox right down at the bottom of the door.', 'tall:0.35', 'chin'],
    [1, 'At the bottom? What for?', 'shrug', '-'],
    [0, 'The dog liked to get the post himself. Had my glove off me every Tuesday.', 'post:snap', 'laugh'],
    [1, 'I\'d have moved that up for him. Two screws and a bit of gaffer.', 'screw', 'nod'],
    [0, 'You\'d have come away with nine fingers.', 'wag', 'gasp'],
    [1, 'Nine\'d still do me.', 'fingers:4', 'laugh']] },
  { id: 'shed', who: ['paul', 'karen'], L: [
    [0, 'Now, don\'t be cross.', 'notme', 'hip'],
    [1, 'What have you bought?', 'point:0', '-'],
    [0, 'It\'s only a shed. Twelve quid!', 'size:0.4,0.8', 'gasp'],
    [1, 'We\'ve GOT a shed, Paul.', 'why', 'nod'],
    [0, 'This one\'s to keep the other shed\'s bits in.', 'point:side', 'facepalm'],
    [1, '...Has it got a floor?', 'fingers:1', '-'],
    [0, 'It\'s got MOST of a floor.', 'shrug', 'facepalm']],
    ask: [0, 'Twelve quid for a shed, {you}. That\'s good, isn\'t it?'], yes: [0, 'Thank you! Did you hear that, Karen?'], no: [1, 'Thank you. SOMEBODY in this family\'s got sense.'] },
  { id: 'howmuch', who: ['paul', 'tommy'], L: [
    [0, 'That\'s a new phone. How much was that?', 'point:1', 'phoneaway'],
    [1, 'It\'s on a contract, Dad.', 'shrug', 'foldarms'],
    [0, 'How MUCH, Tommy?', 'wag', 'notme'],
    [1, 'I\'d rather tell Mum.', 'secret', 'gasp'],
    [0, 'I could\'ve got you a tablet, a toaster and a strimmer for that.', 'count:3', 'laugh'],
    [1, 'Dad, I live in a flat. What would I strim?', 'why', 'chin']] },
  { id: 'krakow', who: ['paul', 'charli'], L: [
    [0, 'Nineteen quid to Krakow! I\'ve found you one.', 'show:phonePic,deal', 'lean'],
    [1, 'Dad, that takes off at four in the morning.', 'plane', '='],
    [0, 'You\'re not paying for the SLEEP, are you?', 'open', 'giggle'],
    [1, 'It goes from Aberdeen.', 'point:side', 'chin'],
    [0, 'I\'ll drive you. ...How far\'s Aberdeen?', 'wheel', 'facepalm'],
    [1, 'Further than Krakow, Dad.', 'size:0.3,0.7', 'laugh']],
    ask: [0, 'Nineteen quid, {you}! You\'d get up at four for that?'], yes: [1, 'You can go with him, then. Bring a flask.'], no: [1, 'See, Dad? It\'s not just me.'] },
  { id: 'washbowl', who: ['paul', 'jimmy'], L: [
    [0, 'That computer of yours. I could\'ve made you one. Couple of bits off Marketplace.', 'screw', 'laugh'],
    [1, 'It\'s got water cooling, Uncle Paul.', 'tall:1.0', 'nod'],
    [0, 'I\'ve got a washing-up bowl.', 'size:0.25,0.5', 'gasp'],
    [1, '...That\'s not the worst idea I\'ve heard.', 'chin', 'nod'],
    [0, 'And a fan. Somebody was throwing it OUT, Jimmy.', 'why', 'shake'],
    [1, 'Stop it. I\'ll start wanting it.', 'notme', 'laugh']] },
  { id: 'stickers', who: ['paul', 'lisa'], L: [
    [0, 'Lisa. What time do the yellow stickers go on?', 'secret', 'lean'],
    [1, 'I can\'t tell you that, Paul. I\'d lose my job.', 'notme', 'nod'],
    [1, '...Half past seven. By the bread.', 'secret', 'gasp'],
    [0, 'You\'re a saint, you are.', 'heart', 'giggle'],
    [1, 'If there\'s a trifle, I want half.', 'fingers:1', 'thumb']] },
  // ---------------------------------------------------------------- LISA, MICHAEL AND THE KIDS
  { id: 'windup', who: ['michael', 'lisa'], L: [
    [0, 'I\'ve told Paul we\'ll have that other dog.', 'shrug', 'gasp'],
    [1, 'You\'ve told him WHAT?', 'why', '-'],
    [0, 'Lovely thing. About this big. He\'s dropping it round Boxing Day.', 'tall:0.95', 'gasp'],
    [1, 'Michael! Teddy\'ll be beside himself! Where\'s it going to SLEEP?', 'hip', 'chin'],
    [0, 'Your side.', 'point:1', 'foldarms'],
    [1, '...You\'re winding me up.', 'wag', 'laugh'],
    [0, 'Every time. Every single time.', 'laugh', 'facepalm']],
    ask: [1, 'Did you know about this, {you}? Were you in on it?'], yes: [1, 'I KNEW it. You\'re all as bad as him.'], no: [0, 'All my own work, that.'] },
  { id: 'swap', who: ['lisa', 'michael'], L: [
    [0, 'I got three bags of sprouts. They were reduced.', 'bag', 'gasp'],
    [1, 'Nobody LIKES sprouts, Lisa.', 'shake', 'hip'],
    [0, 'They\'re not for liking. They\'re for Christmas.', 'wag', 'laugh'],
    [1, 'I\'ll swap you six for a pig in blanket.', 'fingers:1', 'chin'],
    [0, 'Ten. That\'s the offer. While stocks last.', 'point:1', 'chin'],
    [1, 'Sold.', 'thumb', 'laugh']],
    ask: [0, 'You\'ll have some sprouts, won\'t you, {you}?'], yes: [0, 'THERE. One person with manners.'], no: [1, 'I rest my case.'] },
  { id: 'thumb', who: ['lisa', 'sophie'], L: [
    [0, 'Did you get home all right last Saturday? You never texted.', 'hip', 'gasp'],
    [1, 'I did, Mum! I sent you a thumbs up.', 'thumb', 'shake'],
    [0, 'A THUMB? That could\'ve been anybody\'s thumb!', 'why', 'giggle'],
    [1, 'Whose thumb would it BE?', 'shrug', '-'],
    [0, 'I don\'t know, do I? I was up till two. TEDDY was up till two.', 'heart', 'aww'],
    [1, 'Next time I\'ll send a whole hand.', 'fingers:5', 'laugh']] },
  { id: 'coat', who: ['lisa', 'charli'], L: [
    [0, 'Is it hot, where you\'re off to next?', '-', 'shake'],
    [1, 'Prague? In March? It\'s about three degrees.', 'plane', 'gasp'],
    [0, 'I\'ll get you one of our big coats. You could fit Teddy in the pocket.', 'size:0.3,0.62', 'giggle'],
    [1, 'I\'ve GOT a coat, Auntie Lisa.', 'heart', 'shake'],
    [0, 'Not for fourteen pound, you haven\'t.', 'wag', 'chin'],
    [1, '...What colours has it got?', 'secret', 'laugh']] },
  { id: 'sportsday', who: ['michael', 'jimmy'], L: [
    [0, 'You still the tallest one at that school, son?', 'tall:1.9', 'nod'],
    [1, 'Dad, they\'re seven.', 'tall:1.1', 'nod'],
    [0, 'Still counts.', 'thumb', 'laugh'],
    [1, 'I did the egg and spoon race on my knees. To be fair to them.', 'spoon', 'laugh'],
    [0, 'Did you win?', '-', 'shake'],
    [1, 'Fourth.', 'fingers:4', 'heart']] },
  { id: 'signed', who: ['michael', 'sophie'], L: [
    [0, 'Eight pound a pint, in London! What do they do, post it to you?', 'post', 'laugh'],
    [1, 'Nearly, Dad. You order it on your phone and it just turns up.', 'show:phonePic,drinks', 'gasp'],
    [0, 'And nobody SIGNS for it?', 'sign', 'shake'],
    [1, 'Nobody signs for it.', 'shake', 'facepalm'],
    [0, 'It\'s gone downhill since I left.', 'shake', 'giggle'],
    [1, 'You never worked in London!', 'why', 'thumb']] },
  { id: 'knock', who: ['michael', 'sophie', 'lisa'], L: [
    [0, 'Knock knock.', 'knock', 'shake|facepalm'],
    [2, 'Don\'t encourage him, Sophie.', 'wag', 'laugh|giggle'],
    [0, 'Knock knock.', 'knock', 'giggle|foldarms'],
    [1, '...Who\'s there?', 'shrug', 'nod|shake'],
    [0, 'Postman.', 'heart', 'chin|-'],
    [1, 'Postman who?', '-', 'nod|-'],
    [0, 'Never mind, love, you were out. I\'ve left a card.', 'post', 'laugh|laugh']],
    ask: [0, 'That was first class, that, wasn\'t it, {you}?'], yes: [0, 'Somebody signed for it! Thank you.'], no: [2, 'Return to sender, Michael.'] },
  // ---------------------------------------------------------------- THE COUSINS
  { id: 'nansgame', who: ['jimmy', 'tommy'], L: [
    [0, 'Look at this. I\'ve built Nan\'s place in my game.', 'show:phonePic,game', 'lean'],
    [1, 'Is that... is that NAN?', 'point:it', '='],
    [0, 'Yeah. She\'s meant to sell chocolate. She just eats it.', 'tiny', 'laugh'],
    [1, 'That\'s the most realistic game I\'ve ever seen. Where\'s my dad?', 'open', '-'],
    [0, 'On the roof. He\'s been fixing it for three days. It\'s got worse.', 'pointup', 'laugh'],
    [1, 'Game of the year.', 'thumb', 'nod']],
    ask: [0, 'Good likeness, isn\'t it, {you}?'], yes: [0, 'I spent four hours on the handbag.'], no: [1, 'Needs more chocolate, mate.'] },
  { id: 'shoe', who: ['tommy', 'jimmy'], L: [
    [0, 'Do people just use you as a ladder, mate?', 'reachup', 'laugh'],
    [1, 'Four footballs, two kites and a shoe. All off the school roof. Last week.', 'count:3', 'gasp'],
    [0, 'Whose shoe?', 'shrug', '-'],
    [1, 'Mine.', 'notme', 'laugh']] },
  { id: 'badge', who: ['tommy', 'charli'], L: [
    [0, 'You getting the train home?', '-', 'eyeroll'],
    [1, 'Don\'t.', 'point:0', 'giggle'],
    [0, 'Only that one goes all the way to Shoeburyness.', 'point:side', 'foldarms'],
    [1, 'ONE time, Tommy. I fell asleep ONE time.', 'fingers:1', 'laugh'],
    [0, 'I\'ve made you a badge. "If asleep, wake me at Benfleet."', 'heart', 'gasp'],
    [1, '...Can I have two?', 'fingers:2', 'laugh']],
    ask: [1, '{You}, have you ever missed your stop? Tell him everyone\'s done it.'], yes: [1, 'THERE. Everyone\'s done it.'], no: [0, 'Just you, then. Two badges.'] },
  { id: 'kitchen', who: ['tommy', 'karen'], L: [
    [0, 'Tasha\'s sent you this, Mum. That\'s her and her mum\'s Christmas tree.', 'show:phonePic,tasha', 'lean'],
    [1, 'Aww, doesn\'t she look lovely? And look how CLEAN that kitchen is.', 'aww', '='],
    [0, 'Mum.', 'shrug', '-'],
    [1, 'I\'m only saying. That\'s marble. You can\'t put a hot pan on that.', 'wag', 'facepalm'],
    [0, 'I\'ll tell her you said she looks nice, shall I?', 'thumb', 'nod'],
    [1, 'Tell her both.', 'fingers:2', 'laugh']] },
  { id: 'marketing', who: ['michael', 'tommy'], L: [
    [0, 'What is it you do up there, Tommy? Marketing, is it?', '-', 'nod'],
    [1, 'Yeah. I send messages to people and hope they read them.', 'open', 'chin'],
    [0, 'That\'s what I did! I had a bag, though.', 'post', 'laugh'],
    [1, '...That\'s the best anyone\'s ever explained my job.', 'heart', 'thumb'],
    [0, 'And I did it in the rain.', 'fingers:1', 'laugh']] },
  { id: 'peru', who: ['charli', 'karen'], L: [
    [0, 'So I\'m thinking Peru, Mum. In the spring.', 'plane', 'gasp'],
    [1, 'Peru? Is it clean?', 'hip', 'laugh'],
    [0, 'It\'s a mountain, Mum. It\'s outside.', 'pointup', 'chin'],
    [1, 'I\'ll pack you some wipes.', 'count:3', 'facepalm'],
    [0, 'I\'m only allowed ten kilos!', 'fingers:5', 'nod'],
    [1, 'Nine of wipes and a jumper, then. And ring me when you land.', 'wag', 'aww']],
    ask: [1, '{You}, would YOU go up a mountain without wipes?'], yes: [0, 'See? Totally normal. No wipes.'], no: [1, 'Exactly. Exactly. Nine kilos.'] },
  { id: 'pedalo', who: ['sophie', 'charli'], L: [
    [0, 'Look at this one. Ibiza, day two. Before the pedalo.', 'show:photo,ibiza', 'lean'],
    [1, 'BEFORE the pedalo?', 'gasp', '='],
    [0, 'We only hired it for an hour. We were gone for four.', 'fingers:4', 'giggle'],
    [1, 'Was it insured?', 'chin', 'laugh'],
    [0, 'Charli! You\'re on your holidays! Your brain\'s never on its holidays.', 'why', 'laugh'],
    [1, 'I\'d have got you a very good rate.', 'shrug', 'giggle']],
    ask: [0, 'You\'d come next year, wouldn\'t you, {you}? Bring a hat.'], yes: [1, 'That\'s thirteen of us. I\'ll do the paperwork.'], no: [0, 'More pedalo for us.'] },
  { id: 'japan', who: ['charli', 'jimmy'], L: [
    [0, 'Do you actually fit on a plane?', 'plane', 'shrug'],
    [1, 'Bits of me. I take turns.', 'tall:1.0', 'laugh'],
    [0, 'You\'d never manage Japan. You\'d have to live outside.', 'reachup', 'chin'],
    [1, 'Do they have good games shops, though?', 'open', 'nod'],
    [0, 'One of them\'s eight floors.', 'fingers:5', 'gasp'],
    [1, '...I\'ll duck.', 'thumb', 'laugh']] },
  { id: 'kneeling', who: ['sophie', 'jimmy'], L: [
    [0, 'Mum\'s going to want a photo of everybody. Don\'t duck this time.', 'wag', 'shrug'],
    [1, 'If I don\'t duck, I\'m not IN it.', 'tall:1.95', 'laugh'],
    [0, 'Last year it was all of us and your jumper.', 'size:0.3,0.5', 'chin'],
    [1, 'It was a good jumper.', 'heart', 'giggle'],
    [0, 'Can you not just kneel down?', 'point:1', '-'],
    [1, 'I WAS kneeling down!', 'why', 'laugh']] },
  { id: 'norway', who: ['sophie', 'karen'], L: [
    [0, 'Auntie Karen, how do you get red wine out of a carpet?', 'secret', 'chin'],
    [1, 'WHOSE carpet?', 'hip', 'notme'],
    [0, 'A friend\'s.', 'shrug', 'chin'],
    [1, 'How big\'s the stain?', 'size:0.2,0.3', '-'],
    [0, 'You know Norway?', 'size:0.3,0.8', 'gasp'],
    [1, 'Leave it with me. I\'ve got something in the car for that.', 'thumb', 'aww']] },
  { id: 'lunch', who: ['sophie', 'tommy'], L: [
    [0, 'We work in the same city. We should get lunch.', 'point:1', 'nod'],
    [1, 'We said that last Christmas.', 'thumbback', 'laugh'],
    [0, 'And the one before.', 'fingers:2', 'nod'],
    [1, 'I\'ll send you an invite.', 'heart', 'chin'],
    [0, 'I\'ll put "maybe".', 'shrug', 'gasp'],
    [1, 'That\'s the furthest we\'ve ever got!', 'why', 'laugh']] },
  { id: 'gloss', who: ['paul', 'sophie'], L: [
    [0, 'How much are nails like that, then?', 'point:1', 'giggle'],
    [1, 'You don\'t want to know, Uncle Paul.', 'shake', '-'],
    [0, 'I\'ve got a tin of gloss in the van. Same red. Ten-year guarantee.', 'thumbback', 'gasp'],
    [1, '...Do you do gel?', 'chin', 'shake'],
    [0, 'I do radiators.', 'shrug', 'laugh']] },
  { id: 'scissors', who: ['karen', 'tommy', 'paul'], L: [
    [0, 'Who put my good scissors in the toolbox?', 'hip', 'point:2|notme'],
    [1, 'Dad.', 'point:2', 'foldarms|gasp'],
    [2, 'Tommy.', 'point:1', 'foldarms|gasp'],
    [0, 'PAUL.', 'point:2', 'giggle|notme'],
    [2, 'They were the right size for the job!', 'open', 'shake|chin'],
    [0, 'WHAT job?', 'why', '-|shrug'],
    [2, '...Trimming the turkey.', 'tiny', 'facepalm|laugh']] },
];
// WHAT THEY CALL YOU (whoever you're playing as): from each of them, to you. Anyone not here gets your name
const YOU = { joan: { '*': 'darling' }, karen: { joan: 'Mum', paul: 'Paul', '*': 'love' }, lisa: { joan: 'Mum', '*': 'love' }, paul: { joan: 'Joan', '*': '' }, michael: { joan: 'Joan', jimmy: 'son', sophie: 'love', '*': '' },
  tommy: { karen: 'Mum', paul: 'Dad', joan: 'Nan', lisa: 'Auntie Lisa', '*': '' }, charli: { karen: 'Mum', paul: 'Dad', joan: 'Nan', lisa: 'Auntie Lisa', '*': '' }, sophie: { lisa: 'Mum', michael: 'Dad', joan: 'Nan', karen: 'Auntie Karen', paul: 'Uncle Paul', '*': '' }, jimmy: { lisa: 'Mum', michael: 'Dad', joan: 'Nan', karen: 'Auntie Karen', paul: 'Uncle Paul', '*': '' } };
export function callsYou(from, me, name) { const m = YOU[from] || {}; return m[me] || m['*'] || name || ''; }
export const says = (line, from, me, name) => { const y = callsYou(from, me, name); return line.replace(/\{you\}/g, y).replace(/\{You\}/g, y ? y[0].toUpperCase() + y.slice(1) : ''); };
// (nothing of its own to ask you: this, from whoever's talking)
export const ASK = {
  joan: ['What do YOU think, darling?', 'You\'d agree with me, wouldn\'t you, darling?'], karen: ['What do YOU think, {you}?', 'Tell them, {you}. I\'m right, aren\'t I?'], lisa: ['What do YOU think, {you}?', 'Back me up here, {you}.'],
  paul: ['What do YOU reckon, {you}?', 'You\'re with me on this, aren\'t you, {you}?'], michael: ['What do YOU reckon, {you}?', 'You\'re a sensible sort, {you}. What do you say?'], tommy: ['What do YOU think, {you}?', 'Settle this for us, {you}?'],
  charli: ['What do YOU think, {you}?', 'Come on, {you}. Whose side are you on? Mine?'], sophie: ['What do YOU think, {you}?', '{You}. Tell me I\'m right.'], jimmy: ['What do YOU reckon, {you}?', 'We need a decider, {you}. Yeah?'] };
export const YES = { joan: ['Oh, thank you, darling.', 'I knew you\'d say that.'], karen: ['THANK you.', 'See? Finally, somebody sensible.'], lisa: ['THANK you. I KNEW it.', 'See? That\'s two of us.'], paul: ['There you go! I rest my case.', 'Told you. TOLD you.'], michael: ['Signed for. Lovely.', 'First class answer, that.'],
  tommy: ['Cheers! See?', 'And that\'s a win for me.'], charli: ['I literally said that.', 'THANK you.'], sophie: ['Yes! I love you.', 'See? Taste.'], jimmy: ['Get in.', 'And that\'s the decider.'] };
export const NO = { joan: ['Oh. Well, never mind, darling. Have a chocolate.', 'No? Well, I love you anyway.'], karen: ['Hmm. I\'ll ask somebody else.', 'Traitor. Mind the cushions.'], lisa: ['Oh, charming.', 'Right. No trifle for you.'], paul: ['I\'ll put you down as a maybe.', 'You\'ll come round to it.'], michael: ['Return to sender, then.', 'Fair enough. I\'ll try next door.'],
  tommy: ['Wow. Okay.', 'I\'ll ask Teddy.'], charli: ['Rude.', 'I\'m asking someone else.'], sophie: ['Wow. On Christmas Day.', 'I\'ll remember that.'], jimmy: ['Harsh.', 'That\'s a lag. Ask again later.'] };
// ...and if you don't say either way
export const HMM = { joan: ['You have a think about it, darling.'], karen: ['Take your time. No, don\'t.'], lisa: ['Not getting involved. Very wise.'], paul: ['Speechless. I get that a lot.'], michael: ['I\'ll leave a card.'], tommy: ['Staying out of it. Smart.'], charli: ['Oh, NOW nobody wants to say.'], sophie: ['Diplomatic. Love it.'], jimmy: ['Loading... Never mind.'] };
// WHEN YOU WALK OFF WITH ONE OF THEM (picked up), or knock one over, what the other says
export const CUT = {
  up: { joan: ['Ooh! Bring them back, darling, we were having a lovely chat!', 'Oh! Mind their back, love!'], karen: ['Excuse me! We were TALKING.', 'Put them down! I hadn\'t finished!'], lisa: ['Oi! I was in the middle of something!', 'Hey! Bring that back!'], paul: ['Oi! We were talking there!', 'Hang on, I hadn\'t got to the good bit!'], michael: ['Oi! That one\'s not been signed for!', 'Hello? We were chatting!'],
    tommy: ['Er... we were talking?', 'Okay. Conversation over, then.'], charli: ['Excuse me?! We were TALKING!', 'Oh my God. Mid-sentence!'], sophie: ['Um, hello? We were chatting!', 'Rude! Bring them back!'], jimmy: ['Connection lost.', 'Oh. Okay. Bye, then.'] },
  down: { joan: ['Oh my goodness! Are you all right, my love?', 'Ooh! Be gentle, darling!'], karen: ['What did you do that for? We were TALKING!', 'I\'ve just hoovered there!'], lisa: ['OI! What was that for?', 'Oh my God! Are you all right?'], paul: ['Oi oi oi! What was that for?', 'That\'s one way to end a chat.'], michael: ['Man down! Are you all right?', 'Oi! We were having a nice chat!'],
    tommy: ['Whoa! What was that for?', 'You all right down there?'], charli: ['Oh my GOD! Are you okay?', 'That is NOT covered.'], sophie: ['Oh my God! Are you all right?!', 'What was THAT for?!'], jimmy: ['Oof. Are you all right?', 'Critical hit.'] },
  poke: { joan: ['Now, now, darling. We\'re only talking.', 'Ooh, gently, love!'], karen: ['Do you mind? We\'re talking!', 'Oi! Manners!'], lisa: ['Oi! Pack it in!', 'Do you MIND?'], paul: ['Oi! Hands to yourself!', 'Watch it! I was telling a story!'], michael: ['Oi! Do not bend!', 'Steady on! We\'re chatting!'],
    tommy: ['Oi! We\'re talking!', 'Do you mind?'], charli: ['Excuse me?!', 'We are having a CONVERSATION.'], sophie: ['Um, rude?', 'Do you mind? We\'re gossiping!'], jimmy: ['Oi. Mid-chat.', 'Bro.'] },
};
