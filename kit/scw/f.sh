#!/bin/bash
# f.sh DEV TO test.js LABEL args : on the other computers; log -> scw/LABEL.log. (an empty answer isn't a pass: ask again)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; D=$1; T=$2; shift 2; L=$S/scw/$2.log
for k in 1 2 3; do TO=$T DEV=$D bash $S/crew.sh nodraw $S/t/xpark "$@" > $L.t 2>&1; c=$?; [ -s $L.t ] && break; done; [ -s $L.t ] || echo "EMPTY ANSWER three times" > $L.t; echo "code $c" >> $L.t; mv $L.t $L; cut -c1-4000 $L | tail -40
