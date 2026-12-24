S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
rm -f $S/peo/tear4.log $S/peo/g2.log
TO=200 timeout 2400 bash $S/crewQ.sh nodraw $S/peo/mendroot t_pp_tear.js tear 0,1,2,3,4 > $S/peo/tear4.log 2>&1; echo QDONE $? >> $S/peo/tear4.log
TO=300 DEV=quest timeout 2400 bash $S/crewQ.sh nodraw $S/peo/mendroot t_pf_game.js g2 medium > $S/peo/g2.log 2>&1; echo QDONE $? >> $S/peo/g2.log
