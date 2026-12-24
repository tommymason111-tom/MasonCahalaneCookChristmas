#!/bin/bash
# release checks on the laid-out test page: two that don't draw at a time (crew.sh does the queueing)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/site/quest; O=$S/rel275; M=../mt
N=0
r() { local out=$1 dev=$2 kind=$3; shift 3; N=$((N + 1)); local lk=$((N % 3 + 1)); ( [ -n "$THR" ] && export THR; TO=${TO:-400} DEV=$dev LK=$lk bash $S/far/far.sh $kind $Q "$@" > $O/$out.txt 2>&1; echo "exit $?" >> $O/$out.txt ) & }
THR=1 r strips quest nodraw $M/t_strips.js STRIPS
THR=1 r quick quest nodraw $M/t_quick.js QUICK tommy:sandybay:roam
THR=1 r chase quest nodraw $M/t_chase.js CHASE
r rss iphone nodraw t_rss.js RSS
r who pc nodraw t_dream_who.js WHO
r merge3 pc nodraw $M/t_merge3.js M3 1 tommy:sandybay:roam
r barrier pc nodraw $M/t_barrier.js BAR
r story pc nodraw t_story.js STORY quick
r jumph iphone nodraw t_jump.js JH phone tewkes hangry
r dpool iphone nodraw t_dk_pool.js POOL
r smokt iphone nodraw t_smoke.js SMT tewkes hangry
r ride pc draw t_ridedraw.js RIDE
r storyvr quest nodraw t_story_vr.js STORYVR
r smoks iphone nodraw t_smoke.js SMS sandybay roam
r smokq quest nodraw t_smoke.js SMQ sandybay hangry
r swing pc draw t_swing.js SWR rel joan,paul,jimmy
wait; echo done > $O/all.txt
