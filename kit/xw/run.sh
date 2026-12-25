S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
rm -f $S/$1.log; (LOCAL=1 TO=500 DEV=$2 bash $S/crew.sh draw $S/t/xworlds $3 $4 $5 $6 > $S/$1.log 2>&1; echo "[ended $?]" >> $S/$1.log) &
