import re
R=re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',re.S)
p='js/xmas/main.js'; s=open(p).read()
def f(m):
    o,t=m[1],m[2]
    if t.startswith('let mum = null;'): return t.split('\n')[0]+'\n'+o
    if "calmly(wakeMum, 7000, gone);" in t: a="calmly(wakeHero, 2000, gone);"; assert o.count(a)==1; return o.replace(a,a+" calmly(wakeMum, 7000, gone);")
    if t.startswith('function outOfVR'): a="if (extras) extras.clear();"; assert o.count(a)==1; return o.replace(a,a+" if (mum) mum.clear();")
    raise SystemExit('? '+t[:200])
s=R.sub(f,s); assert '<<<<<<<' not in s; open(p,'w').write(s)
p='js/xmas/extras/telly_shows.js'; s=open(p).read()
def g(m):
    o,t=m[1],m[2]
    if t.startswith('import MUM'): return o+t
    if t.startswith('const ORDER'): assert o.count(' oven jimmy ')==1 and o.count('...HEROES];')==1; return o.replace(' oven jimmy ',' oven mum jimmy ').replace('...HEROES];','...HEROES, MUM];')
    raise SystemExit('? '+t[:200])
s=R.sub(g,s); assert '<<<<<<<' not in s; open(p,'w').write(s)
p='js/xmas/gadgets.js'; s=open(p).read()
s=s.rstrip('\n')+"""

// (and Michael's always pleased when his mum rings (mumcalls.js), so two older lines of his about her are put this way now: here for the same reason)
const M = FAMILY.michael.banks.chatter, now = [[/^My mum rang this morning\\. I let it ring/, 'My mum rang this morning. And at lunch. And just now.'], [/^My mum's doing Christmas on her own/, "My mum's having Christmas with her sister. She's rung to tell me twice."]];
for (const [was, is] of now) { const i = M.findIndex(t => was.test(t)); if (i >= 0) M[i] = is; }
"""; open(p,'w').write(s)
p='js/xmas/menu.js'; s=open(p).read(); a="coats by the hanger']],\n"; assert s.count(a)==1
s=s.replace(a,"coats by the hanger', '📞 Michael\\'s mum keeps ringing him, and there\\'s a new programme about it on Nan\\'s telly']],\n"); open(p,'w').write(s)
