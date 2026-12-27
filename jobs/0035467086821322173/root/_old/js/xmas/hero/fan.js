// JIMMY LOVES SUPERHEROES, whoever's playing: what he says about it round the house, what they talk to him about, and (when he's you) what they say to each other about him.
// Only words, and nothing to do with whether he's got a suit on: lines.js has what's said about that. He's a fan: the famous ones are named in passing, and that's all.
import { FAMILY } from '../family.js';

const more = (id, bank, L) => { const F = FAMILY[id]; if (F) F.banks[bank] = (F.banks[bank] || []).concat(L); };
// (his card on the page where you say who you are)
if (FAMILY.jimmy && !/superhero/i.test(FAMILY.jimmy.blurb || '')) FAMILY.jimmy.blurb = (FAMILY.jimmy.blurb || '').replace(/\s*$/, '') + ' Loves superheroes, and has done since he was small. He was small once.';

more('jimmy', 'chatter', [
  'Superman wouldn\'t fit through that door either.', 'If I could have one power, it\'d be never banging my head.', 'I\'ve got a costume box at school. The kids think it\'s for them.', 'It\'s Superhero Day at school in January. I\'ve been planning it since LAST January.',
  'Spider-Man\'s never had to change a light bulb with a chair. Nor have I, to be fair.', 'Year Four voted me Best Superhero. It was me or the caretaker. It was close.', 'Is Captain Leftovers on? Nobody turn over. Captain Leftovers is on in a minute.', 'I\'m not saying I\'m a superhero. I\'m just saying you\'ve never seen us in the same room.',
  'Sentry\'s powered by the sun. I\'m powered by roast potatoes.', 'You know who\'s underrated? Nightcrawler. Never late. For anything.', 'I do my own theme tune. In my head. It\'s on now.', 'Capes are a trip hazard. I\'m a scarf man.']);
more('joan', 'chatter', ['Jimmy wants to be a superhero. I said you already are, darling, you did my gutters.', 'I like that programme of Jimmy\'s. The one with the gravy.']);
more('lisa', 'chatter', ['I\'ve been sewing for that boy since I don\'t know when. This year it\'s got a ZIP.']);
more('paul', 'chatter', ['Jimmy\'s after a jet pack. I said I know a bloke.']);
more('michael', 'chatter', ['My lad does a lovely superhero. All in the shoulders.']);
more('tommy', 'chatter', ['If Jimmy\'s having gadgets, I want gadgets.']);
more('sophie', 'chatter', ['Jimmy\'s explaining superheroes again. We\'re on number four. There are hundreds.']);
more('karen', 'chatter', ['Do you know, not ONE of those superheroes ever tidies up after himself.']);
more('charli', 'chatter', ['Jimmy, a cape is a claim waiting to happen.']);

// (the same shape as chats.js. me: only when that's who you're playing as)
export const FAN_CHATS = [
  // ---------------------------------------------------------------- WITH HIM
  { id: 'hz_zips', who: ['lisa', 'jimmy'], L: [
    [0, 'Stand still. I need to see where this zip goes.', 'size:0.5,0.6', 'chin'],
    [1, 'It\'s for Superhero Day, Mum. The kids are going to lose their MINDS.', 'open', 'giggle'],
    [0, 'I was up till two. TWO, Jimmy. Do you know what you do to a sewing machine with legs that long?', 'tall:1.1', 'giggle'],
    [1, 'Has it got pockets?', 'why', '='],
    [0, 'It\'s got FOUR pockets. And a hanky in one. And your name in the collar.', 'fingers:4', 'aww'],
    [1, 'Best. Mum. Ever.', 'heart', 'aww']],
    ask: [0, 'Doesn\'t he look smart, {you}? Tell him he looks smart.'], yes: [0, 'There. TWO people think you\'re smart.'], no: [1, 'It\'s only got pins in it, give it a chance!'] },
  { id: 'hz_laser', who: ['paul', 'jimmy'], L: [
    [1, 'Uncle Paul, if you could have laser eyes, would you?', 'point:it', 'chin'],
    [0, 'What do they cost to run?', 'chin', 'shrug'],
    [1, 'They don\'t... they\'re EYES.', 'why', '='],
    [0, 'Nothing\'s free, Jimmy. That\'ll be eight, nine kilowatts, that. Every time you LOOK at something.', 'count:3', 'facepalm'],
    [1, 'You could do your own soldering.', 'tiny', 'gasp'],
    [0, '...Where do I sign?', 'sign', 'laugh']],
    ask: [0, 'Would YOU have laser eyes, {you}? Be honest. Off-peak?'], yes: [0, 'Get a smart meter first. That\'s all I\'m saying.'], no: [1, 'See, THAT\'S sensible. Boring. But sensible.'] },
  { id: 'hz_shelf', who: ['joan', 'jimmy'], L: [
    [0, 'Jimmy, darling, you know about superheroes.', 'open', 'nod'],
    [1, 'I know EVERYTHING about superheroes, Nan.', 'hip', 'aww'],
    [0, 'Which one does high shelves?', 'reachup', 'giggle'],
    [1, '...That\'s me, Nan. That\'s just me.', 'heart', 'aww'],
    [0, 'I thought so. It\'s the big trifle bowl. And the light bulb. And there\'s a spider, but he\'s no trouble.', 'count:3', 'laugh'],
    [1, 'To the kitchen!', 'pointup', 'giggle']],
    ask: [0, 'Isn\'t he good, {you}? He\'s MY superhero.'], yes: [0, 'I tell everybody at bingo.'], no: [1, 'I haven\'t done the spider yet. Ask me after the spider.'] },
  { id: 'hz_dog', who: ['michael', 'jimmy'], L: [
    [0, 'You want to know about super speed? I\'ll tell you about super speed.', 'point:1', 'nod'],
    [0, 'Number twelve. I\'ve got one letter. ONE. And round the corner he comes. THIS big.', 'tall:1.1', 'gasp'],
    [1, 'Dad. Last time he was THIS big.', 'tall:0.7', 'shake'],
    [0, 'He\'s GROWN. So I\'m off. Over the gate, over the hedge, over a paddling pool...', 'count:3', 'laugh'],
    [1, 'And you posted the letter?', 'post', '='],
    [0, 'Course I posted the letter. Through the letterbox. At a RUN.', 'post', 'laugh'],
    [1, 'My dad\'s faster than the lot of them.', 'heart', 'aww']],
    ask: [0, 'You\'d have run and all, wouldn\'t you, {you}?'], yes: [0, 'Everybody ran. The MILKMAN ran.'], no: [0, 'You never met him. Lovely dog, really. Once you\'d stopped.'] },
  { id: 'hz_film', who: ['sophie', 'jimmy'], L: [
    [0, 'Right, do the landing again. I had my thumb over it.', 'size:0.15,0.2', 'nod'],
    [1, 'I\'ve done it nine times, Soph. My knee\'s gone.', 'why', 'eyeroll'],
    [0, 'And this time, look like you MEAN it. Look like you\'ve saved a bus.', 'wag', 'chin'],
    [1, 'What sort of bus?', 'shrug', 'facepalm'],
    [0, 'A bus, Jimmy! Any bus! Full of... nuns!', 'open', 'laugh'],
    [1, '...I can do nuns.', 'nod', 'giggle']],
    ask: [0, '{You}, who looks more like a superhero? Him, or literally anybody?'], yes: [1, 'YES. Thank you. Put that in the video.'], no: [0, 'We\'ll fix it with music.'] },
  { id: 'hz_gadgets', who: ['tommy', 'jimmy'], L: [
    [0, 'Hang on. So he hasn\'t got ANY powers? He\'s just got a belt?', 'why', 'nod'],
    [1, 'A really GOOD belt.', 'hip', 'chin'],
    [0, 'I\'ve got a belt.', 'point:1', 'giggle'],
    [1, 'What\'s on it?', 'open', '='],
    [0, 'Holes, mate. More than there were in November.', 'count:2', 'laugh'],
    [1, 'I\'ll make you one. It\'ll have a torch. And a biscuit.', 'fingers:2', 'aww']],
    ask: [0, 'I\'d make a good superhero, wouldn\'t I, {you}?'], yes: [0, 'SEE? The Tominator. I\'ve got cards.'], no: [1, 'He can be the one in the van. There\'s always one in the van.'] },
  { id: 'hz_insure', who: ['charli', 'jimmy'], L: [
    [0, 'So Superman throws a car. WHOSE car?', 'why', 'shrug'],
    [1, 'Nobody ever says. It\'s just... a car.', 'shrug', 'gasp'],
    [0, 'It\'s SOMEBODY\'S car, Jimmy! Somebody\'s come out of the shops with four bags and there\'s no CAR!', 'open', 'giggle'],
    [1, 'He saved the world, though.', 'heart', 'chin'],
    [0, 'And who rings me on Monday? The WORLD?', 'wag', 'laugh'],
    [1, 'You\'re the real hero, Charli.', 'open', 'aww'],
    [0, 'THANK you.', 'heart', 'laugh']],
    ask: [0, '{You}, if a superhero threw your car, would you ring me first or the police?'], yes: [0, 'Correct. Ring me first.'], no: [0, 'Fine. It\'s your no-claims.'] },
  { id: 'hz_cape', who: ['karen', 'jimmy'], L: [
    [0, 'I\'ll tell you what I don\'t like. Capes.', 'wag', 'gasp'],
    [1, 'Auntie Karen! Capes are the BEST bit!', 'open', 'shake'],
    [0, 'They DRAG, Jimmy. All that lint. And where do they WASH them?', 'hip', 'chin'],
    [1, 'I\'ve never thought about where they wash them.', 'chin', 'nod'],
    [0, 'Forty degrees, inside out, and don\'t put it in with your whites.', 'count:3', 'giggle'],
    [1, 'That\'s your power, that is. You\'re Captain Clean.', 'heart', 'aww']],
    ask: [0, 'You\'d wash a cape by itself, wouldn\'t you, {you}?'], yes: [0, 'THANK you. Colours run.'], no: [0, 'And that\'s how you end up with pink pants.'] },
  { id: 'hz_whowin', who: ['jimmy', 'tommy', 'michael'], L: [
    [0, 'Who\'d win? Spider-Man or Superman?', 'fingers:2', 'chin|chin'],
    [1, 'Superman. Obviously. He can FLY, mate.', 'plane', 'shake|nod'],
    [0, 'Yeah, but in a LOFT. No room to fly. Spider-Man, every time.', 'size:0.4,0.5', 'gasp|chin'],
    [2, 'The dog at number twelve.', 'tall:1.1', 'laugh|laugh'],
    [1, '...Yeah, all right. The dog.', 'nod', 'nod|laugh']],
    ask: [0, 'Come on, {you}. In a loft. Who\'d win?'], yes: [0, 'It wasn\'t a yes or no, but I\'ll take it.'], no: [2, 'It\'s the dog. It\'s always the dog.'] },
  { id: 'hz_sentry', who: ['joan', 'jimmy'], L: [
    [1, 'My favourite\'s Sentry, Nan. He gets his power from the sun.', 'pointup', 'nod'],
    [0, 'Sentry! With the big furry hat! We saw him outside the palace, he never moved a MUSCLE.', 'hat', 'giggle'],
    [1, 'That\'s... a different one, Nan.', 'shake', 'chin'],
    [0, 'I gave him a toffee. He couldn\'t take it, bless him. He WANTED to, though.', 'tiny', 'laugh'],
    [1, 'You know what? Yours is better.', 'heart', 'aww']],
    ask: [0, 'You like a big furry hat, don\'t you, {you}?'], yes: [0, 'Very smart. Hot in July, mind.'], no: [0, 'No, they\'d never suit everybody.'] },
  { id: 'hz_telly', who: ['jimmy', 'lisa'], L: [
    [0, 'Mum, it\'s Captain Leftovers in a minute. Nobody turn over.', 'point:1', 'eyeroll'],
    [1, 'Is that the one with the gravy or the one with the bins?', 'why', 'gasp'],
    [0, 'The GRAVY. The bins is The Night Bin Man. Completely different.', 'count:2', 'chin'],
    [1, 'And who\'s the old girl with the trolley?', 'chin', 'nod'],
    [0, 'You DO watch them!', 'gasp', 'giggle'],
    [1, 'I\'m only in the ROOM, Jimmy. ...She\'s my favourite.', 'secret', 'laugh']],
    ask: [0, 'You\'re watching it with us, aren\'t you, {you}?'], yes: [0, 'Good. Bagsy the end seat. For my legs.'], no: [1, 'You\'ll have to walk past him, then. Good luck.'] },
  // ---------------------------------------------------------------- ABOUT HIM, WHEN HE'S YOU
  { id: 'hz_proud', me: 'jimmy', who: ['joan', 'lisa'], L: [
    [0, 'I\'ve told everybody at bingo about our Jimmy.', 'open', 'aww'],
    [1, 'Told them what, Mum?', 'why', '='],
    [0, 'That he\'s a superhero. Pat says hers is a dentist. I said well, can he FLY, Pat?', 'plane', 'laugh'],
    [1, 'He can\'t find the washing basket.', 'shrug', 'giggle'],
    [0, 'Nor can Superman, darling. You never see him look for it.', 'wag', 'laugh']],
    ask: [0, 'You ARE my superhero, aren\'t you, {you}?'], yes: [0, 'I know you are. You always were.'], no: [0, 'Yes, you are. Come here.'] },
  { id: 'hz_bill', me: 'jimmy', who: ['paul', 'karen'], L: [
    [0, 'Say he goes through a wall. Just SAY.', 'open', 'gasp'],
    [1, 'He is NOT going through a wall, Paul.', 'hip', 'nod'],
    [0, 'I\'ve got two bags of filler in the car. That\'s all I\'m saying. I got them in the sale.', 'fingers:2', 'facepalm'],
    [1, 'You bought filler. For Christmas. In CASE.', 'count:3', 'nod'],
    [0, 'Half price, Karen. HALF. Price.', 'size:0.3,0.5', 'eyeroll']],
    ask: [1, 'You\'re not going through any walls, are you, {you}?'], yes: [0, 'I\'ll get the bucket.'], no: [1, 'THANK you. Such a good boy.'] },
  { id: 'hz_kick', me: 'jimmy', who: ['tommy', 'charli'], L: [
    [0, 'If Jimmy\'s the superhero, what does that make me?', 'chin', 'chin'],
    [1, 'The bloke he rescues.', 'open', 'gasp'],
    [0, 'Sidekick! I could be the SIDEKICK!', 'hip', 'shake'],
    [1, 'You get out of breath doing your laces, Tom.', 'tiny', 'laugh'],
    [0, 'I\'d do the driving, then. Every hero needs a driver.', 'wheel', 'giggle'],
    [1, 'He FLIES.', 'plane', 'facepalm']],
    ask: [0, '{You}, mate. Sidekick. Yes or no?'], yes: [0, 'YES! I want a hat! Do I get a hat?'], no: [1, 'Kindest thing you\'ve ever done.'] },
  { id: 'hz_vid', me: 'jimmy', who: ['sophie', 'michael'], L: [
    [0, 'Dad, look. Four thousand views. It\'s just Jimmy banging his head on a lampshade.', 'size:0.15,0.2', 'lean'],
    [1, 'I\'ve seen that for nothing. Every day. For YEARS.', 'shrug', 'laugh'],
    [0, 'Somebody\'s put "is he a superhero?"', 'open', 'chin'],
    [1, 'Put yes.', 'nod', 'aww'],
    [0, 'Aww, Dad.', 'heart', '='],
    [1, 'Put yes, but he still owes me a tenner.', 'wag', 'laugh']],
    ask: [0, '{You}, do the lampshade again. For the fans.'], yes: [0, 'He\'s a professional. Watch this.'], no: [1, 'You\'ll do it anyway, son. It\'s on the way to the kitchen.'] },
];
