import sys; sys.argv=['x',sys.argv[1],sys.argv[2]]; exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/teddy/tools/teddy/shape.py').read().split("if __name__")[0])
EARL=[(0.337,0.658,-0.088),(0.325,0.62,-0.089),(0.32,0.60,-0.09),(0.312,0.555,-0.081),(0.27,0.53,-0.084),(0.235,0.55,-0.087),(0.205,0.60,-0.078),(0.205,0.638,-0.09)]
EARR=[(0.333,0.662,0.085),(0.342,0.62,0.082),(0.335,0.60,0.086),(0.33,0.55,0.076),(0.27,0.535,0.083),(0.235,0.55,0.083),(0.213,0.60,0.077),(0.205,0.645,0.086)]
TAIL=[(-0.335,0.455,-0.052),(-0.337,0.42,-0.048),(-0.345,0.35,-0.058),(-0.335,0.325,-0.05),(-0.32,0.29,-0.015),(-0.332,0.35,0.018),(-0.34,0.42,0.027),(-0.335,0.455,0.034)]
import bpy
R={}
for n,m,b in (('EARL',EARL,lambda p:p[1]>0.5 and 0.18<p[0]<0.37 and p[2]<-0.05),('EARR',EARR,lambda p:p[1]>0.5 and 0.18<p[0]<0.37 and p[2]>0.05),('TAIL',TAIL,lambda p:p[0]<-0.27 and 0.22<p[1]<0.5)):
    r=crease(M,m,b); q=M.V[r]; R[n]=q; print(n,len(r)); print(q[::max(1,len(q)//18)].round(3).tolist())
np.savez(sys.argv[2]+'/paths.npz',**R)
