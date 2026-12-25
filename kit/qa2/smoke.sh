cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa2
for cfg in "390 844" "1280 800" "1280 800 XR"; do set -- $cfg; for p in sandybay tewkes; do
 (if [ "$3" = XR ]; then export XR=1; fi; ROOT=../wt timeout 900 node ../me/game.cjs "/index.html?go=1&me=tommy&place=$p&mode=roam" shots/smk_${1}_${3}_${p}_ $1 $2 smoke.js 2>&1 | grep -v "THREE\|GPU stall" | sed "s/^/[$1 $3 $p] /" | head -12) &
done; done; wait
