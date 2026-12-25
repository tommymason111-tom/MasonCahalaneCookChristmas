S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/gm; id=$1; ME=jimmy; [ $id = jimmy ] && ME=tommy
for v in "side:-1.3,0.35" "back:0.35,1.3" "front:-0.35,-1.3"; do n=${v%%:*}; c=${v#*:}; rm -f W${n}_fw_${id}_*
  timeout 1500 env ROOT=$S/rig SHOTS=8 IDS=$id CAM=$c node gamew2.cjs "/index.html?go=1&me=$ME&place=sandybay&mode=roam" $S/gm/W${n}_ 600 600 feetviewsw.js 2>&1 | grep "FEET\|PAGEERR" | cut -c1-160 & done; wait
