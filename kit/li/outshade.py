import sys; sys.argv=['x']; sys.path.insert(0,'tools/light'); import sheds as s, numpy as np
j,b=s.read(sys.path[0]+'/../../assets/light/tewkes_out.lo.lit'); at=np.cumsum([0,*j['rows'][1:]]); im=np.concatenate([s.pic(b[at[i]:at[i+1]]) for i in range(len(at)-1)]); E=s.unsrgb(im[...,:3]/255.)*j['k']; L=E@[.3,.55,.15]
own=np.zeros(L.shape,bool); 
for c in j['charts']: own[c[8]//2:(c[8]+c[10])//2, c[7]//2:(c[7]+c[9])//2]=True
print('all flat things', np.percentile(L[own],[2,5,10,25,50,75,90]).round(2)); n=j['near']; g=L[:n[7]//2,:n[6]//2]; print('ground near', np.percentile(g,[2,5,10,25,50,75,90]).round(2))
big=sorted(((c[9]*c[10],i) for i,c in enumerate(j['charts'])),reverse=True)[:400]
for a,i in big:
    c=j['charts'][i]
    if c[0]==1 and c[1]==1 and c[2]<1: q=L[c[8]//2:(c[8]+c[10])//2, c[7]//2:(c[7]+c[9])//2]; print('level', i, c[2:7], np.percentile(q,[5,50,95]).round(2))
