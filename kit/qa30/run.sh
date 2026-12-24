#!/bin/bash
# run.sh <pass> <script> [w h] [extra url]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
P=$1; SC=$2; W=${3:-1280}; H=${4:-720}; URL=${5:-'/index.html?go=1&me=tommy&place=tewkes&mode=roam'}
mkdir -p $S/qa30/$P; cat $S/qa30/lib.js $S/qa30/$SC > $S/qa30/$P/_$SC
cd $S/tw && TAG=${TAG:-${SC%.js}$QQ$MODE} OUTD=$S/qa30/$P W=$W H=$H ROOT=${ROOT:-$S/twt} timeout ${TO:-6000} node $S/qa30/game.cjs "$URL" $S/qa30/$P $W $H $S/qa30/$P/_$SC 2>&1 | grep -v "simplifier\|parallel_shader\|ERR_FAILED"
