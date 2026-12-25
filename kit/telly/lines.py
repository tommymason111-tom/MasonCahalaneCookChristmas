import re,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
o=['NEW LINES, for the new shows on the telly: said in a bubble by whoever is in the room (no voices recorded).','']
for f in 'abcd':
    s=open(S+'t/telly/js/xmas/extras/telly_%s.js'%f).read()
    for m in re.finditer(r"id: '(\w+)', who: \[\], name: (\"[^\"]*\"|'(?:[^'\\]|\\.)*').*?say: \{(.*?)\}, jingle",s,re.S):
        o.append(m.group(1)+'  '+m.group(2)[1:-1].replace("\\'","'"))
        for q in re.finditer(r"(\w+): (\"(?:[^\"\\]|\\.)*\"|'(?:[^'\\]|\\.)*')",m.group(3)): o.append('   %-8s %s'%(q.group(1),q.group(2)[1:-1].replace("\\'","'")))
        o.append('')
open(S+'telly/newlines.txt','w').write('\n'.join(o)); print('\n'.join(o))
