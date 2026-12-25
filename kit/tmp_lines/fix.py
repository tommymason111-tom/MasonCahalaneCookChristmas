import sys
L=sys.argv[1]; Y=sys.argv[2]; s=open(L).read(); y=open(Y).read()
def r(a,b,n=1):
    global s
    if a not in s: print('MISSING',a[:70]); return
    s=s.replace(a,b,n)
r('"THE TINSELATOR is on the tree!"','"Jimmy\'s on the TREE!"'); r('"MIGHTY JIM is IN the building! ...Mind the light. Ow."','"Make way! ...Mind the light. Ow."'); r('"JIMVISIBLE. You won\'t see me for dust. Well. Snow."','"You won\'t see me for dust. Well. Snow."'); r('"JIMSHINE! Morning, all!"','"Morning, all! It\'s ME! I\'m the morning!"')
r('= THE TINSELATOR\n','= SWINGING (tinsel)\n'); r('= JIMVISIBLE\n','= VANISHING (snow)\n'); r('= MIGHTY JIM\n','= FLYING (mighty)\n'); r('= JIMSHINE\n','= SUN POWER (sunny)\n'); r('= STRONG\n','= STRONG (flying and sun power)\n')
r("// They're his own four, made up here, and so's everything said about them.","// He's always Jimmy: dressed up, given powers and showing off, so that's what everybody calls him. The suits are his own; as a fan he may mention the famous four who gave him the idea, by name and in passing, and that's all.")
r('"He was walking at ten months, you know. Now look."','"I told him to get some fresh air. Not THAT much."'); r('"He came out like that. Forty hours."','"He can\'t do ANYTHING by halves."'); r("Eleven years I've been","YEARS I've been")
r("Boing! Boing! I'm THIRTY next! Boing!","Boing! I'm a grown MAN! Boing!"); r("All six foot two of him.","All of him. There's a lot of him."); r("That's exactly how my mum comes in.","That's exactly how your mum comes in.")
r("  tree: { gap: 14,","  bigtree: { gap: 14,")
r("  low: { gap: 5,",'''  tree: { gap: 7, me: ["Pfft. Leaves.", "Hello, squirrel. Sorry, squirrel.", "There's a pine cone in my ear."], see: { lisa: ["You've got half a TREE in your hair!"], karen: ["He'll bring all that IN with him."], paul: ["That wanted trimming anyway. Do the other side!"], joan: ["Mind the birds, darling!"], tommy: ["Tree one, Jimmy nil."], michael: ["Short cut! I used to do that."], charli: ["There's a whole SKY to use!"], sophie: ["Rustic. I like it."] } },
  low: { gap: 5,''')
r("  miss: { gap: 6,",'''  climb: { gap: 14, me: ["Left hand. Right hand. Don't look down. I looked down.", "These gloves are BRILLIANT. I can't let go of my squash.", "Who needs a ladder?", "Spider-Man makes this look SO easy."],
    see: { lisa: ["You are NOT Spider-Man! Come DOWN!", "Mind my hanging BASKET!"], joan: ["Is that Spider-Man? No! It's our Jimmy! Even better!", "While you're up there, darling, is that window dirty?"], paul: ["Is he pointing it? While he's there, he could be pointing it.", "Never pay for scaffolding again!"], karen: ["Handprints. Up my mother's WALL. Handprints."], michael: ["Ivy does that. Takes it about nine years."], tommy: ["I've got a climbing wall at my gym. I've never been ON it. But I've got one."], charli: ["Where's the ROPE? Where's the other ROPE?"], sophie: ["Turn round! I can only see your bum!"] },
    folk: { hettie: ["There's a man going up Joan's WALL! It's all right, he waved."], harold: ["While you're up there: third clip along!"], reg: ["Window cleaner's got taller."], wilf: ["That's how Biscuit does it!"], pam: ["Ten for effort. Mind the trellis."], _: ["Has he lost his key?", "That's one way to do your gutters."] } },
  flip: { gap: 10, me: ["Wheee! Which way's up?", "Did anybody SEE that? Tell me somebody saw that!", "I felt that in my squash."], see: { lisa: ["You've just had your DINNER!"], joan: ["Ooh! Like the ones at the Olympics!"], paul: ["All his change has fallen out! Where did it land?"], tommy: ["I can do that. On a trampoline. In a harness."], sophie: ["YES, Jimmy! Again! Slower!"], charli: ["His NECK! Mind your NECK!"], michael: ["Head over heels! I was, when I met your mum."], karen: ["He's shed ALL over the lawn."] }, folk: { olive: ["Point those TOES! Oh, that's LOVELY!"], pam: ["Nine point eight! I took off for the wobble."], _: ["He'll be giddy after that.", "I went over like that once. There was ice."] } },
  miss: { gap: 6,''')
r('"The hardest bit\'s finding the pockets."]','"The hardest bit\'s finding the pockets.", "I\'ve wanted to do this since I was six.", "Who\'d win, me or Superman? Superman. But I\'d reach the biscuits first.", "Nightcrawler never has to queue. For ANYTHING. Think about it.", "I got the idea off Sentry. I got the zips off my mum."]')
r('"Have you eaten, love? You can\'t save people on an empty tummy."]','"Have you eaten, love? You can\'t save people on an empty tummy.", "Which one are you, darling? Is it Superman? Is it Spider-Man? Is it the one with the hat? Oh, it\'s JIMMY!", "Sentry? Is he one of the ones outside the palace?"]')
r('"You want to get that suit on Marketplace when you\'ve done with it."]','"You want to get that suit on Marketplace when you\'ve done with it.", "I bet Superman doesn\'t pay for parking."]')
r('"I could be a sidekick. I wouldn\'t WANT to. But I could."]','"I could be a sidekick. I wouldn\'t WANT to. But I could.", "I bet Spider-Man hasn\'t got a mum who does zips. Unfair advantage."]')
r('"What\'s your excess? On the outfit. What\'s the EXCESS?"]','"What\'s your excess? On the outfit. What\'s the EXCESS?", "Imagine being the one who insures Superman. IMAGINE it."]')
r('"Proud of you, son. You look daft. But proud."]','"Proud of you, son. You look daft. But proud.", "Nightcrawler? I used those for fishing."]')
r("export const ALSO = { fly: 'up',","export const ALSO = { fly: 'up', crawl: 'climb', wallclimb: 'climb', somersault: 'flip', roll: 'flip', tuck: 'flip', shoot: 'swing', rope: 'swing', leaves: 'tree', christmastree: 'bigtree', carup: 'car.up', liftcar: 'car.up', throwcar: 'car.throw', holdcar: 'car.up',")
open(L,'w').write(s)
def q(a,b):
    global y
    if a not in y: print('MISSING say',a[:60]); return
    y=y.replace(a,b,1)
q("//   past         right past somebody, fast (who)","//   tree         through the leaves of one\n//   past         right past somebody, fast (who)")
q("// THE TINSELATOR\n","// SWINGING (tinsel)\n//   climb        up a wall, hand over hand                        flip         a flip or a roll in the air\n"); q("// JIMVISIBLE\n","// VANISHING (snow)\n"); q("// MIGHTY JIM\n","// FLYING (mighty)\n"); q("// JIMSHINE\n","// SUN POWER (sunny)\n"); q("// STRONG (MIGHTY JIM and JIMSHINE: H.smash)","// STRONG (flying and sun power: H.smash)")
q("//   tree         the big tree up       ","//   bigtree      the big Christmas tree up")
open(Y,'w').write(y)
