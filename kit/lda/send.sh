#!/bin/bash
# send.sh ROOT n…: the swinging and the held-still pairs for this version, both houses, both orders
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S; V=$S/ld/$1; shift; export TO=560
for k in "$@"; do for h in T:tewkes S:sandybay; do K=karen:${h#*:}:hangry; h=${h%:*}
SLOWN=16 bash lda/go.sh v$k${h}a $V ../mt/t_hallway.js old/$K $K $K old/$K; SLOWN=16 bash lda/go.sh v$k${h}b $V ../mt/t_hallway.js $K old/$K old/$K $K
MARKS=1 THR=1 WAIT=1500 BET=2500 bash lda/go.sh w$k${h}a $V ../mt/t_lane.js old/$K $K $K old/$K; MARKS=1 THR=1 WAIT=1500 BET=2500 bash lda/go.sh w$k${h}b $V ../mt/t_lane.js $K old/$K old/$K $K; done; done
