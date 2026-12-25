import numpy as np
W='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/suitsw/'
d=np.load(W+'jimmy.npz'); P=d['pos'].astype(float); F=d['ix']; U=d['under'][:,0]>0; c=np.load(W+'vcol.npy').astype(int); nm=d['names']; b=nm[d['si'][np.arange(len(P)),d['sw'].argmax(1)]]
white=(c.min(1)>120)&(c.max(1)-c.min(1)<35)
for y in np.arange(1.5,1.72,.01):
    m=(abs(P[:,1]-y)<0.005)&~U; q=P[m&white]; print(round(y,3),'white',len(q),(q.min(0).round(3),q.max(0).round(3)) if len(q) else '', 'other',(m&~white).sum(), 'under',((abs(P[:,1]-y)<0.005)&U).sum())
m=~U&~white&(P[:,1]>1.5)&(P[:,1]<1.66); print('nonwhite nonunder low', [(p.round(3).tolist(),c[i].tolist()) for i,p in zip(np.where(m)[0][:25],P[m][:25])])
print('under colours',c[U][::400], 'under r by y')
for y in np.arange(1.52,1.65,.02):
    q=P[U&(abs(P[:,1]-y)<.01)]; print(round(y,2),q.min(0).round(3),q.max(0).round(3))
