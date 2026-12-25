# quick.sh id: the front, and his own two hands
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/suitsw; export NODE_PATH=$(npm root -g); id=$1
P="LOOK.S.uni.uGlow.value = 0.8; LOOK.cam.aspect = innerWidth / innerHeight; window.PRE = { f: () => { LOOK.see(false); LOOK.stand({ wind: [1.6, 0.2, -2.2] }) }, hb: () => LOOK.see(true), hp: () => LOOK.see(true, 'palms'), hf: () => LOOK.see(true, 'fist') }"
PRE="$P" SIZE=640x1180 timeout 55 node run.cjs "tools/suits/look.html?suit=$id" shots.js t_$id f:0.45,1.05,4.3,0.03,0.95,0,27.5 2>&1 | grep -i "err\|failed" | grep -v simplifier
PRE="$P" SIZE=640x640 timeout 55 node run.cjs "tools/suits/look.html?suit=$id" shots.js t_$id hb:0,0.03,1.0,0,-0.022,0,23.5 hp:0,0.03,1.0,0,-0.022,0,23.5 hf:0,0.03,1.0,0,-0.022,0,23.5 2>&1 | grep -i "err\|failed" | grep -v simplifier
