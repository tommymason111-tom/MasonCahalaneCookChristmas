S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
TO=200 DEV=quest timeout 2400 bash $S/crewQ.sh draw $S/peo/grip t_pp_grip.js $1 $S/peo/pics/$1.jpg $2 > $S/peo/$1.log 2>&1; echo QDONE $? >> $S/peo/$1.log
