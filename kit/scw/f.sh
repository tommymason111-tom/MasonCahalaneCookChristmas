#!/bin/bash
# f.sh DEV TO test.js LABEL args : on the other computers; log -> scw/LABEL.log
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; D=$1; T=$2; shift 2; TO=$T DEV=$D bash $S/crew.sh nodraw $S/t/xpark "$@" > $S/scw/$2.log 2>&1; echo "code $?" >> $S/scw/$2.log; cut -c1-3500 $S/scw/$2.log | tail -40
