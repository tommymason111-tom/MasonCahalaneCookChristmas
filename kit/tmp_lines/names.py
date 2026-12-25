import re
p='js/xmas/hero/lines.js'; s=open(p).read()
N={ 'on':{
 'tinsel':{'me':["It's {hero}! No spiders. I checked. TWICE.","{hero}! I don't even LIKE spiders."],'joan':["{tinsel}! Oh, lovely. I was hoping it'd be {tinsel}."],'lisa':["{hero}? I christened you JAMES."],'karen':["{hero}? If he brings ONE spider into this house..."],'paul':["{hero}! Get the cobwebs while you're up there!"],'tommy':["Ladies and gentlemen! He's tall! He's sparkly! He owes me a fiver! It's {hero}!"],'sophie':["{hero}. Did you think of that yourself? You did, didn't you?"],'charli':["There isn't a box on the form for {hero}."],'michael':["Does {hero}'s post come here, then?"]},
 'mighty':{'me':["{hero}! It's Jim. But super."],'joan':["{hero}! Well, I could have told you that, darling. You always WERE super."],'lisa':["{hero}? It says JAMES on your library card."],'karen':["{hero} can take his boots off at the door like everybody else."],'paul':["{hero}. Sounds like a discount warehouse. I like it."],'tommy':["In the burgundy corner! Six foot of scarf! It's {hero}!"],'sophie':["{hero}. It's very... PE teacher."],'charli':["{hero}. Fully comp, is he?"],'michael':["I'm {hero}'s dad, I am. I'll want that on a mug."]},
 'snow':{'me':["{hero}. I've been up past MIDNIGHT before."],'joan':["{hero}? Shouldn't you be in bed, darling?"],'lisa':["{hero}! It's the middle of the AFTERNOON!"],'karen':["{hero} can put a wash on, then. It's cheaper at night."],'paul':["{hero}? Is that time and a half?"],'tommy':["He comes in the night! He goes in the night! He's mostly in the kitchen! It's {hero}!"],'sophie':["{hero}? You're asleep by ten."],'charli':["{hero}. Is that a superhero or a cold remedy?"],'michael':["{hero}? We had one of them at the sorting office. Never SAW him."]},
 'sunny':{'me':["{hero}! It's Jim and Sentry. Jim. Sentry. ...It works better written down.","{hero}. Like Sentry, but it's Jim. No? Nobody? Okay."],'joan':["{hero}! Is that like geometry, darling? You were ever so good at sums."],'lisa':["{hero}? Sounds like something you'd get from the chemist's."],'karen':["{hero}. Is that how you're SPELLING it?"],'paul':["{hero}? Is that where they keep the running machines?"],'tommy':["He's Jim! And he'll TRY! Give it up for {hero}!"],'sophie':["Jim plus Sentry. He's explained it to me four times. FOUR."],'charli':["{hero}. Well. He did try."],'michael':["{hero}. Pantry. {hero}. Pantry. I could do with the pantry."]}},
 'idle':{'':{'me':["I came up with {hero} in the bath. All my best ones are from the bath."],'joan':["Now, are you {tinsel} or {mighty}, darling? I had it written down.","{snow}'s the one who goes missing, and {sunny}'s the warm one. I like the warm one.","I told Pat it's {sunny}. She said bless you."],'lisa':["I am NOT shouting {hero} up those stairs. Dinner, JIMMY!"],'karen':["{hero}, love. Your laces."],'paul':["{hero}! While you're stood there, pass us the crisps."],'michael':["Evening, {hero}. Any post?"],'sophie':["I've put you in my phone as {hero}. Nobody's ringing {hero}."],'tommy':["Stood by the crisps, for one night only... it's {hero}!","I'd be SuperTom. No. TomTry. No. Hang on, I'll get this."],'charli':["Would {hero} like a cup of tea? Or does he run on electric?"],'hettie':["So is that {hero}, or is it Joan's Jimmy? ...Same ears."],'marge':["{hero}. I'd have put a hyphen in that."],'queenie':["What'll it be, {hero}? On the house. OFF the roof."],'harold':["Might {hero} consider joining the committee?"]}},
 'up':{'mighty':{'joan':["That's {hero}! He's my GRANDSON! He's got a different name today!"],'tommy':["{hero} has left the building! And the ground!"]},'sunny':{'joan':["Bye, {hero}! Mind the moon!"]}},
 'swing':{'':{'joan':["There goes {tinsel}! Is it {tinsel}? It's one of them!"],'tommy':["{hero}, everybody! Give him a hand! He's only got the two!"]}},
 'climb':{'':{'joan':["It's {hero}! Do you want a cup of tea passing up, {hero}?"]}},
 'vanish':{'':{'joan':["{hero}? {hero}! Oh, THERE you are, {hero}."],'paul':["{hero}! Over there! No. THERE. No."]}},
 'wall':{'':{'lisa':["I don't care if {hero} did it! JAMES is paying for it!"]}},
 'car.up':{'':{'charli':["\\\"Name of other party?\\\" ...{hero}. They're going to hang up on me."]}},
 'droop':{'':{'joan':["Poor {hero}! He's gone all soft, like a candle."],'lisa':["{hero}'s gone flat."]}},
 'off':{'':{'joan':["Bye-bye, {hero}! Hello, Jimmy, darling."],'lisa':["Bye, {hero}. Now, JIMMY. Bins."]}} }
FO={'hettie','marge','queenie','harold'}
n=0
for m,H in N.items():
    k="  '%s': {"%m if '.' in m else '  %s: {'%m
    i=s.index('\n'+k)+1; e=s.index('\n  ',i+1)
    # a moment can run over several lines: up to the next one that starts a moment or a comment
    q=re.compile(r"\n  (?:'[a-z.]+'|[a-z]+): \{|\n  // ==|\n\};"); e=q.search(s,i+3).start()
    B=s[i:e]
    for h,W in H.items():
        a=B.index('    %s: {'%h) if h else 0
        for w,L in W.items():
            j=B.find(' %s: ["'%w if w!='me' else 'me: ["',a)
            if w=='joan' and j<0: j=B.find('joan: ["',a)
            if j<0: j=B.find('%s: ["'%w,a)
            if j<0: print('no list',m,h,w); continue
            c=B.index('["',j)+1
            B=B[:c]+''.join('"%s", '%x for x in L)+B[c:]; n+=len(L)
    s=s[:i]+B+s[e:]
s=s.replace("// He's always Jimmy: dressed up, given powers and showing off, so that's what everybody calls him. The suits are his own;","// He's always Jimmy: dressed up, given powers and showing off. {hero} in a line is his joke name for the powers he's got on just now, and {tinsel} {mighty} {snow} {sunny} each one's: always out of hero.js WHO, never typed in here.\n// The suits are his own;",1)
open(p,'w').write(s); print(n,'added')
p='js/xmas/hero/say.js'; y=open(p).read()
a="  say(m, o) { if (this.dead) return false;"; assert y.count(a)==1
y=y.replace(a,"  // (his joke names: hero.js has them, and nobody else)\n  named(l) { return l && l.indexOf('{') >= 0 ? l.replace(/\\{(hero|tinsel|mighty|snow|sunny)\\}/g, (_, k) => { const W = this.H.me(k === 'hero' ? undefined : k); return W ? W.name : 'Jimmy'; }) : l; }\n"+a)
a="  speak(c, line, pri, at) { if (!line ||"; assert y.count(a)==1; y=y.replace(a,"  speak(c, line, pri, at) { if (!line ||")
a="if (!line) return; if (this.todo.length > 3)"; assert y.count(a)==1; y=y.replace(a,"line = this.named(line); "+a)
a="const g = this.g; if (!line) return; if (g.hud)"; assert y.count(a)==1; y=y.replace(a,"const g = this.g; line = this.named(line); if (!line) return; if (g.hud)")
a="if (now) this.speak(c, l, 4, at);"; assert y.count(a)==1; y=y.replace(a,"if (now) this.speak(c, this.named(l), 4, at);")
open(p,'w').write(y)
