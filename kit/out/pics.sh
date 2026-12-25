#!/bin/bash
# pics.sh LABEL "devs" only extra : pictures from the same spots on the far computers -> $S/out/pics/LABEL_dev_view.jpg
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; mkdir -p $S/out/log; for d in $2; do (OUT=$1 DEV=$d TO=600 bash $S/far/far.sh draw ${ROOT:-$S/t/outside} $S/out/t_views.js $1$d views.json tewkes "${3:--}" "$4" > $S/out/log/$1_$d.log 2>&1; echo "code $?" >> $S/out/log/$1_$d.log) & done; wait
