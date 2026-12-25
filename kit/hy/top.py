import sys,re
f=sys.argv[1];n=int(sys.argv[2]);skip=set((sys.argv[3] if len(sys.argv)>3 else '').split(','))
for l in open(f):
    if ' | ' in l and re.search(r'\d+(\.\d+)?k \w',l):
        parts=l.strip().split(' | ');h=parts[0];print('##',h[:150]);print('   '+' | '.join(parts[1:n])[:3000])
