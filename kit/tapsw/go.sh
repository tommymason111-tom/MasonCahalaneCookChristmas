#!/bin/bash
# go.sh out "args..." : one picture test, output to a file
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$1; shift; TO=${TO:-100} bash $S/crew.sh ${DRAW:-draw} $S/t/taps "$@" > $S/tapsw/$O.txt 2>&1
