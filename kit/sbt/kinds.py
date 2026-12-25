import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sbt'); from count import count
f=sys.argv[1]; NAMES=['plain','paint','paint y','paint z','wood','wood y','wood z','metal','gloss','cloth','plaster']
t=open(f).read(); a='int k = int( vFin.w + 0.5 );'; assert a in t
print('all of it, every branch', count(f))
for k in (0,1,2,4,7,8,9,10): print(NAMES[k], count(f,[(a,f'const int k = {k};')],tag='k'))
