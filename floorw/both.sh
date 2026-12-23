#!/bin/bash
# both.sh test place N ways : before then after, one at a time
S=/tmp/xm; cd $S/floorw; T=$1; shift
for r in snaps/floor_before lag; do TO=${TO:-110} ./run.sh $S/$r $T $(basename $r | cut -c1-9) "$@" > out_$(basename $r)_$T.$1.txt 2>&1; done
