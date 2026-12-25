p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/wdr_walk.js'; s=open(p).read()
def e(a,b):
    global s; assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
e("async shot(n) { if (pics) await","cam() { if (J.xr) { P.rig.updateMatrixWorld(true); XM.renderer.xr.updateCamera(XM.camera); } }, async shot(n) { X.cam(); if (pics) await")
e("xrd.position.z = z0 + z * k; await J.run(1 / 30, null, { fine: true });","xrd.position.z = z0 + z * k; await J.run(1 / 30, () => X.cam(), { fine: true });")
e("X.at(1.4, X.G.half + 0.45, X.yawIn + 0.5);","{ const m = X.s0 < -0.1 ? -1 : 1; X.at(1.4, m * (X.G.half + 0.3), X.yawIn + m * 0.5); }")
open(p,'w').write(s)
