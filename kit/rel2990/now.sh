#!/bin/bash
# [T=secs] now.sh NAME DEV KIND test.js LABEL args... : as r.sh, but first in the line
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; n=$1 dev=$2 kind=$3; shift 3; cd $S
(TO=${T:-330} DEV=$dev setsid nohup bash $S/rel2990/now_far.sh $kind ${R:-$S/t/joina} "$@" > $S/rel2990/steps/$n.txt 2>&1; echo "exit $?" >> $S/rel2990/steps/$n.txt) > /dev/null 2>&1 &
