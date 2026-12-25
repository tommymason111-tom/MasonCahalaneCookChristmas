from look import *; import coats, pickle, time
a = time.time(); gs = coats.hung(); print(time.time() - a, 's'); pickle.dump(gs, open('hall.pkl', 'wb')); raw(gs, 'a0.jpg', W=900, look=(0, .5, 0)); raw(gs, 'a0b.jpg', eye=(1.0, .8, 1.2), W=900, look=(0, .5, 0)); raw(gs, 'a0c.jpg', eye=(-.8, .9, .9), W=900, look=(-.05, .7, 0))
for g, L in zip(gs, (.125, .205, .005, .185)): print("hem", [round(float(np.median(g.x[g.edge(k, "hem")][:, 1])), 3) for k in ("FL", "FR", "B")], "wanted", L, "cuff", round(float(g.x[g.edge("SL", "cuff")][:, 1].mean()), 3), g.x.min(0).round(3), g.x.max(0).round(3))
