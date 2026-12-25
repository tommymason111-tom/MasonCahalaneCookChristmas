#!/bin/bash
# run.sh <root> <label> <args...>   (env passes through) here, one after another
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=$1; L=$2; shift 2
LOCAL=1 TO=${TO:-170} DEV=${DEV:-quest} bash $S/crewQ.sh nodraw $S/t/$R ../mt/${T:-t_lane.js} $L "$@" > $S/ld/$L.txt 2>&1; echo "exit $?" >> $S/ld/$L.txt
