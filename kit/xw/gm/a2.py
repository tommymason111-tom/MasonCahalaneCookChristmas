from look import *; import coats, pickle
gs = coats.hung(); pickle.dump(gs, open('hall.pkl', 'wb')); raw(gs, 'a0.jpg', W=900); raw(gs, 'a0b.jpg', eye=(1.0, .8, 1.2), W=900); raw(gs, 'a0c.jpg', eye=(-.8, .9, .9), W=900, look=(-.05, .7, 0))
X = np.concatenate([g.x for g in gs]); print(X.min(0), X.max(0))
