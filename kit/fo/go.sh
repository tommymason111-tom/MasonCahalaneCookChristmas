#!/bin/bash
# go.sh LABEL DEV PLACE TEST args
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$1; D=$2; P=$3; T=$4; shift 4
(RELEASE=1 FIRST=1 TO=400 DEV=$D setsid nohup bash $S/far/far.sh draw $S/t/cars $T $L $P "$@" > $S/fo/$L.txt 2>&1; echo "exit $?" >> $S/fo/$L.txt) > /dev/null 2>&1 &
