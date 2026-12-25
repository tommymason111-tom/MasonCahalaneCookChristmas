#!/bin/bash
# game.sh out cars views [DEV] : looked at in the real game on the pretend Quest, and a sheet made
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S; DEV=${4:-quest} FIRST=1 TO=900 bash $S/far/far.sh draw $S/t/title cr_look.js c$1 out=$1 car=$2 views=$3 size=900x600 place=sandybay > $S/cars2/logs/$1.txt 2>&1
cd $S/cars2/pics/$1; L=; for c in ${2//,/ }; do for v in ${3//,/ }; do L="$L ${c}_$v.jpg"; done; done; python3 $S/cars2/tools/sheet.py $S/cars2/tmp/$1.jpg 3 660 440 $L
