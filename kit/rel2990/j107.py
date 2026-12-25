import re,sys
R=re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',re.S)
def do(p,f):
    s=open(p).read(); s=R.sub(f,s); assert '<<<<<<<' not in s; open(p,'w').write(s)
do('js/player.js',lambda m:m[2]); do('js/xmas/extras/extras.js',lambda m:m[2])
def n(m):
    a=m[2].split('\n'); assert 'brawlAsked' in a[0] and 'partyAsked' in m[1] and 'brawl' not in m[1]; return a[0]+'\n'+m[1]
do('js/xmas/npc.js',n)
do('js/xmas/menu.js',lambda m:m[2])
p='js/xmas/menu.js'; s=open(p).read(); s=s.replace("GAME_VERSION = '2.106.0'","GAME_VERSION = '2.107.0'"); a="const GAME_WHEN = { "; assert s.count(a)==1; s=s.replace(a,a+"'2.107.0': '2026-12-25T15:20', ")
a="const GAME_UPDATES = [\n"; assert s.count(a)==1
s=s.replace(a,a+"""  ['2.107.0', ['🎉 The clubhouse is packed: arm-wrestling, toasts, dancing and plenty going on', '🏘️ People out on their porches and in their gardens, dog walkers, a jogger and carol singers', '🎄 Christmas has come to Sandy Bay: lights on the homes, a tall tree on the green, and the clubhouse decorated from end to end']],\n"""); open(p,'w').write(s)
