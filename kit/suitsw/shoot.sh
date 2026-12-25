# shoot.sh id : the pictures for the sheet
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/suitsw; export NODE_PATH=$(npm root -g); id=$1
P="LOOK.S.uni.uGlow.value = 0.8; LOOK.cam.aspect = innerWidth / innerHeight; window.PRE = { f0: () => { LOOK.see(false); LOOK.stand({ wind: [1.6, 0.2, -2.2] }) }, f: () => { LOOK.see(false); LOOK.stand({ wind: [1.6, 0.2, -2.2] }) }, b: () => LOOK.stand({ wind: [0.9, 0.2, -2.6] }), hb: () => LOOK.see(true), hp: () => LOOK.see(true, 'palms') }"
PRE="$P" SIZE=640x1180 timeout 110 node run.cjs "tools/suits/look.html?suit=$id" shots.js t_$id f:0.45,1.05,4.3,0.03,0.955,0,25.5 b:0.9,1.05,-4.2,-0.03,0.955,0,25.5 2>&1 | grep -i "err\|fail" ; 
PRE="$P" SIZE=640x640 timeout 110 node run.cjs "tools/suits/look.html?suit=$id" shots.js t_$id f0:0.45,1.05,4.3,0,0.94,0,25.5 c:0.22,1.40,1.75,0,1.335,0,21 hb:0,0.03,1.0,0,-0.022,0,23.5 hp:0,0.03,1.0,0,-0.022,0,23.5 2>&1 | grep -i "err\|fail\|calls"
