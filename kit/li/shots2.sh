#!/bin/bash
# shots.sh LABEL "devs" only extra : pictures of the rooms on the far computers -> $S/li/out/LABEL_dev_room.jpg
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; for d in $2; do (FIRST=${FIRST:-1} OUT=$1 DEV=$d TO=600 bash $S/far/far.sh draw ${ROOT:-$S/t/light} $S/li/t_rooms.js $1$d ${V:-views_tewkes.json} ${PL:-tewkes} "${3:--}" "$4" > $S/li/$1_$d.log 2>&1; echo "code $?" >> $S/li/$1_$d.log) & done; wait
