import sys; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; sys.path.insert(0,'tools/light'); sys.argv=['tools/light/pack.py','tewkes',S+'/li/b3']
t=open('tools/light/pack.py').read(); __file__=S+'/t/light/tools/light/pack.py'; exec(t[:t.index("B = whole(F)")])
k=L[108]; s=np.s_[k['y']:k['y']+k['h'],k['x']:k['x']+k['w']]
print('A',A[s].max(-1)[:,::16]); print('F',F[s].max(-1)[:,::16]); B=whole(F); print('B',B[s].max(-1)[:,::16]); print(np.isnan(A).sum(), np.isnan(V).sum(), np.isnan(F).sum(), np.isinf(V).sum())
bad=[i for i,k in enumerate(L) if np.isnan(F[k['y']:k['y']+k['h'],k['x']:k['x']+k['w']]).any()]; print(len(bad),bad[:20])
