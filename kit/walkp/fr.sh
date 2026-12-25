#!/bin/bash
# fr.sh DEV LABEL test args...: one on the test computers, in the background, all it says kept in walkp/LABEL.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; D=$1; L=$2; T=$3; shift 3
TO=${TO:-400} DEV=$D FIRST=1 setsid nohup bash $S/far/far.sh ${DRAW:-nodraw} ${ROOT:-$S/t/walk} $S/thg/$T $L "$@" > $S/walkp/$L.txt 2>&1 < /dev/null &
