#!/bin/bash
# r.sh NAME DEV KIND test.js LABEL args... : one test of the joined folder on the far computers, into steps/NAME.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$S/rel2990/steps; n=$1 dev=$2 kind=$3; shift 3; cd $S; export FIRST=1
(TO=${T:-330} DEV=$dev setsid nohup bash $S/far/far.sh $kind ${R:-$S/t/joina} "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) > /dev/null 2>&1 &
