S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; export LOCAL=1
( LK=1 TO=200 bash $S/crewQ.sh nodraw $S/t/people t_pp_tear.js tear 0,1,2,3,4 > $S/peo/tear5.log 2>&1; echo QDONE $? >> $S/peo/tear5.log ) &
( LK=2 DEV=quest TO=300 bash $S/crewQ.sh nodraw $S/t/people t_pf_game.js g3 medium > $S/peo/g3.log 2>&1; echo QDONE $? >> $S/peo/g3.log ) & wait
