import re
b='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/herolines/js/xmas/hero/'
p=b+'lines.js'; s=open(p,encoding='utf8').read()
def r(a,c):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,c)
r("\n  bang: { gap: 6, me: [\"BANG! Hats on, everybody!\",", "\n  cracked: { gap: 6, me: [\"BANG! Hats on, everybody!\",")
r("\n  bigbang: { gap: 9,", '''
  alone: { gap: 8, me: ["Nobody? Nobody want to pull my cracker?", "It takes two. That's the whole POINT of a cracker.", "I'll just... hold it, then.", "Anyone? I've brought my own bang."], see: { joan: ["I'll come and pull it with you, darling, wait there!"], tommy: ["The saddest sight in show business. A man with one end of a cracker."] } },
  bang: { gap: 9,''')
r("\n  boo: { gap: 5,", '''
  trick: { gap: 10, me: ["HAT TRICK! Do I get to keep the ball?", "Three for three! And I've still got the HAT!", "Thank you! I'm here all week! And there. And over there."], see: { tommy: ["Three in a ROW? I can't even do one in a row."], michael: ["Three deliveries, no knocking. That's class, that is."], joan: ["Oh, bravo, darling! Do the first one again, I was looking at the biscuits!"], paul: ["Get in! Hat trick! What do you mean, there's no ball?"], lisa: ["Lovely. Now do it with the bins."], karen: ["Very clever. And who's walked snow into THREE rooms?"], charli: ["I'd have to put that down as three separate incidents."], sophie: ["Okay, THAT one I got. That's going up."] }, like: 'odd' },
  boo: { gap: 5,''')
r("export const ALSO = { ","export const ALSO = { swapped: 'swap', bigbang: 'bang', ")
open(p,'w',encoding='utf8').write(s)
p=b+'say.js'; s=open(p,encoding='utf8').read()
r("m = ALSO[m] || m; const S = SAY[m]; if (!S) return false; o = o || NONE;","m = ALSO[m] || m; o = o || NONE; if (o.what && SAY[m + '.' + o.what]) m += '.' + o.what; const S = SAY[m]; if (!S) return false;")
i=s.index("//   cracker      "); j=s.index("\n",i); print(s[i:j])
s=s[:i]+"//   cracker      the giant cracker's out, and somebody has the other end (who)                  alone        it's out, and there's nobody to pull it\n//   cracked      it's gone off (who)                              bang         both fists together: wind and confetti               trick        the hat trick: three vanishings, landed"+s[j:]
r("hat.goose, hat.flags, hat.tape, hat.dinner    ...and what's come out of it","hat.goose, hat.flags, hat.tape, hat.dinner    ...and what's come out of it (or 'hat' with { what: 'goose' })")
open(p,'w',encoding='utf8').write(s)
