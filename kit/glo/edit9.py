def sub(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('js/xmas/feednan.js',[
 ("  secsToFill0: 240,      // at the start,","  // (all of these at two thirds of what they were, up and down alike: just as easy, half as long again, so there's time for everybody to turn up)\n  secsToFill0: 370,      // at the start,"),
 ("  secsToFill1: 180, ","  secsToFill1: 277, "),("  rampSecs: 180,","  rampSecs: 270,"),
 ("  dropWanted: 0.18, ","  dropWanted: 0.12, "),("  dropGift: 0.12, ","  dropGift: 0.08, "),("  wrongUp: 0.08, ","  wrongUp: 0.055, "),
])
sub('js/xmas/favours.js',[("self: true, emoji: '🐩', max: 30, bonus: 0.05,","self: true, emoji: '🐩', max: 30, bonus: 0.035,"),("self: true, max: 45, bonus: 0.06,","self: true, max: 45, bonus: 0.04,")])
