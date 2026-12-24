#!/bin/bash
# release checks on the laid-out test page: two that don't draw at a time (crew.sh does the queueing)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/site/quest; O=$S/rel274; M=../mt
r() { local out=$1 dev=$2 kind=$3; shift 3; ( [ -n "$THR" ] && export THR; TO=${TO:-110} DEV=$dev bash $S/crew.sh $kind $Q "$@" > $O/$out.txt 2>&1; echo "exit $?" >> $O/$out.txt ) & }
THR=1 r strips quest nodraw $M/t_strips.js STRIPS
THR=1 r quick quest nodraw $M/t_quick.js QUICK
THR=1 r chase quest nodraw $M/t_chase.js CHASE
r rss iphone nodraw t_rss.js RSS
r who pc nodraw t_dream_who.js WHO
r merge3 pc nodraw $M/t_merge3.js M3
r barrier pc nodraw $M/t_barrier.js BAR
wait; echo done > $O/all.txt
