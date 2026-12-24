import json,glob,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/'
for f in sorted(glob.glob(S+sys.argv[1])):
    t=open(f).read()
    if '[\n' not in t: print(f[-10:],'not yet'); continue
    d=json.JSONDecoder().raw_decode(t[t.index('[\n'):])[0]
    for q in d:
        print(f.split('/')[-1],'longest',q['longestInOneSpot'],q['spots'],'km',q['km'],'backs',q.get('backs'),'out',q.get('longestToGetOut'),'hops',q.get('hops'),'big',q.get('big'),'lifts',q.get('lifts'),[(k.split('|')[0],v['n'],v['worst']) for k,v in q['jumps'].items()])
        for l in q.get('R',[])[:int(sys.argv[2])]: print('     ',l)
