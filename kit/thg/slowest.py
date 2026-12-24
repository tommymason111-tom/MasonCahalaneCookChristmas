import re,sys
f,n,pat=sys.argv[1],int(sys.argv[2]),sys.argv[3] if len(sys.argv)>3 else '.'
s=open(f).read(); B=re.split(r'\n(?=\w+ \d+s (?:stood|getting in|round \d|on foot \d) #)',s)[1:]
L=[(int(re.search(r'(\d+) ms \(game',b).group(1)),b) for b in B]
for m,b in sorted(L,key=lambda e:-e[0])[:99]:
    if re.search(pat,b[:40]) and n>0: n-=1; print('\n'.join(l[:620] for l in b.split('\n')[:5])); print()
