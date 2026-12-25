S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
while pgrep -f peo/chkQ.sh > /dev/null; do sleep 3; done
TO=200 timeout 2400 bash $S/crewQ.sh nodraw $S/peo/nmix t_pp_tear.js nt0 0,1,2,3,4 'medium&nomend' > $S/peo/nt0.log 2>&1; echo QDONE $? >> $S/peo/nt0.log
TO=200 timeout 2400 bash $S/crewQ.sh nodraw $S/peo/nmix t_pp_tear.js nt1 0,1,2,3,4 > $S/peo/nt1.log 2>&1; echo QDONE $? >> $S/peo/nt1.log
