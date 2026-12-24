#!/bin/bash
# run.sh LOG DEV TO draw|nodraw test label args
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/club; L=$S/clubin/$1.log; rm -f $L; DEV=$2 TO=$3 bash $S/crew.sh $4 $S/t/club "${@:5}" > $L 2>&1; echo ended >> $L
