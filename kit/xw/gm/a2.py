from look import *; import coats, pickle, time
a = time.time(); gs = coats.hung(); print(time.time() - a, 's'); pickle.dump(gs, open('hall.pkl', 'wb')); raw(gs, 'a0.jpg', W=900, look=(0, .5, 0)); raw(gs, 'a0b.jpg', eye=(1.0, .8, 1.2), W=900, look=(0, .5, 0)); raw(gs, 'a0c.jpg', eye=(-.8, .9, .9), W=900, look=(-.05, .7, 0))
for g in gs: print(g.x.min(0).round(3), g.x.max(0).round(3))
