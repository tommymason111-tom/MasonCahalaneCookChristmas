#!/bin/bash
# go.sh place 'views' [w] [h]: takes them (with the drawing lock)
S=/tmp/xm; mkdir -p $S/cards/out; exec 9>$S/sw/lock3; flock -w 100 9 || { echo no turn; exit 1; }; cd $S/vrwork; PO=$S/cards/out NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$S/sw/${TREE:-all} DEV=pc NODRAW=1 NOTRACK=1 nice -n -8 timeout ${TO:-100} node run.cjs $S/cards/t_card.js C "$@" 9>&9 2>&1 | cut -c1-2000
