# pics.sh LABEL quest|iphone|pc <root> shotsfile place
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/gr; DEV=$2 TO=900 bash $S/far/far.sh draw $3 ts_pics.js $1 out=$1 zones=none clean=1 "shots=$(cat $4 | tr -d '\n')" size=800x640 place=$5 > $1.log 2>&1
