#!/bin/bash
# q.sh kind out test args...: try till there's a turn
K=$1; O=$2; shift 2; for i in $(seq 1 20); do bash /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/crew.sh $K /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/trouble "$@" > $O 2>&1; grep -q "never got a turn" $O || break; done; echo FINISHED >> $O
