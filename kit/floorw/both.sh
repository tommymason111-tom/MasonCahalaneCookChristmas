#!/bin/bash
# both.sh test place N ways : before then after, one at a time
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/floorw; T=$1; shift
for r in snaps/floor_before lag; do TO=${TO:-110} ./run.sh $S/$r $T $(basename $r | cut -c1-9) "$@" > out_$(basename $r)_$T.$1.txt 2>&1; done
