#!/bin/bash
# go.sh out "args..." : one test, output to a file (the headset ones as a Quest, with longer)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$1; shift; case $1 in *_ph.js) export DEV=iphone TO=${TO:-200};; *vr*) export DEV=quest TO=${TO:-280};; esac; : > $S/tapsw/$O.txt; TO=${TO:-240} bash $S/crew.sh ${DRAW:-draw} $S/t/taps "$@" > $S/tapsw/$O.txt 2>&1
