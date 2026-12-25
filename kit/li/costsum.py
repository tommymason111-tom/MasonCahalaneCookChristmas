import re,statistics as st,collections
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/li/'
D=collections.defaultdict(list); T={}
for f in ('sbcost_a.log','sbcost_b.log','sbcost.log'):
    for l in open(S+f):
        m=re.match(r'(old|new) \d+s (\w+) (\d+) ms (\d+) draws (\d+)',l)
        if m: D[m[1],m[2]].append(int(m[3])); T[m[1],m[2]]=(int(m[4]),int(m[5]))
q=[]
for v in 'lounge_a lounge_b lounge_c kitchen_a kitchen_b dining red_b bath deck_out deck_rail lawn'.split():
    a,b=D['old',v],D['new',v]; x,y=st.median(a),st.median(b); q.append(y/x); print(f'{v:10} old {x:.0f} new {y:.0f} {100*(y/x-1):+.1f}%  runs {len(a)}/{len(b)}  draws {T["old",v][0]}->{T["new",v][0]}  triangles {T["old",v][1]//1000}k->{T["new",v][1]//1000}k')
print('middle',f'{100*(st.median(q)-1):+.1f}%')
