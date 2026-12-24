import sys; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
sys.path[:0]=[S+'/sw/club/tools/parkmap',S+'/sw/club/tools/park']
from lay import layout; import club, clubspec as cs; from shapely.geometry import Point
Q=layout(S+'/map/m.json',S+'/map/w/bbox.html'); L=Q['L']
def who(t):
    for n,x,z in (('46,-22',46,-22),('55,-25',55,-25),('66,-24.5',66,-24.5),('63,-26',63,-26),('29.3,21.5',29.3,21.5)):
        p=Point(*cs.world(x,z)); print(t,n,[k for k in L if L[k].buffer(.01).contains(p)],[k for k in ('builds','whites') for b in Q[k] if b.contains(p)])
who('before'); print('pool parts',[round(g.area) for g in getattr(L['pool'],'geoms',[L['pool']])]); club.place(L,Q); who('after')
