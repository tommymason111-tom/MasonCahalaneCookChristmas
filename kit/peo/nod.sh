S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for t in 1 2 3 4; do TO=120 timeout 900 bash $S/crew.sh nodraw $S/t/people t_pp_tear.js tear 0,1,2,3,4 > $S/peo/tear3.log 2>&1; grep -q "never got" $S/peo/tear3.log || break; done
for t in 1 2 3 4; do TO=280 DEV=quest timeout 900 bash $S/crew.sh nodraw $S/t/people t_pf_game.js g1 medium > $S/peo/g1.log 2>&1; grep -q "never got" $S/peo/g1.log || break; done
