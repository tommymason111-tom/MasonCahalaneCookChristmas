import sys; sys.argv=['x',sys.argv[1],sys.argv[2]]; exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/teddy/tools/teddy/shape.py').read().split("if __name__")[0])
EA=[(-.0270,.6225),(-.031,.6268),(-.035,.631),(-.040,.633),(-.045,.6335),(-.050,.632),(-.055,.628),(-.058,.624),(-.0605,.6195),(-.0597,.6145),(-.057,.610),(-.052,.607),(-.047,.6055),(-.040,.605),(-.034,.605),(-.030,.607),(-.0262,.610),(-.0258,.617)]
EB=[(.0555,.6225),(.052,.6275),(.048,.630),(.044,.632),(.040,.6325),(.036,.632),(.032,.629),(.028,.6255),(.025,.622),(.0235,.617),(.0235,.612),(.026,.609),(.030,.6075),(.036,.606),(.042,.606),(.047,.608),(.051,.610),(.054,.6125),(.056,.6165)]
for nm,E in (('A',EA),('B',EB)):
    pg=shapely.Polygon(E); c=np.array(E).mean(0); v=M.V; ins=shapely.contains_xy(pg,v[:,2],v[:,1])&(v[:,0]>0.35); q=v[ins]; print(nm,ins.sum(),'x range',q[:,0].min().round(4),q[:,0].max().round(4))
    A=np.c_[2*q,np.ones(len(q))]; s=np.linalg.lstsq(A,(q**2).sum(1),rcond=None)[0]; r=math.sqrt(s[3]+s[:3]@s[:3]); d=np.linalg.norm(q-s[:3],axis=1); print(' sphere',s[:3].round(4),'r',round(r,4),'resid',(d-r).min().round(4),(d-r).max().round(4))
    for zz in np.linspace(q[:,2].min(),q[:,2].max(),7): 
        m=abs(q[:,2]-zz)<0.003; print('  z%.3f'%zz, sorted([(round(a,4),round(b,4)) for a,b in q[m][:,[1,0]]])[::max(1,m.sum()//7)])
