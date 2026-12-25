# over.sh LABEL <root> shotsfile place [more]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/gr; DEV=quest TO=900 bash $S/far/far.sh draw $2 gr_over.js $1 out=$1 "shots=$(sed 's/@[0-9]*/@100/g' $3 | tr -d '\n')" size=${SZ:-640x640} place=$4 $5 > $1.log 2>&1
