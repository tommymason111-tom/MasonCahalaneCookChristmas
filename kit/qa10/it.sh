#!/bin/bash
# it.sh TAG [root] [place] -- env passes through
cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10
R=${2:-/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/wt10}
ROOT=$R TAG=$1 timeout 900 node run.cjs "/index.html?go=1&me=tommy&place=${3:-sandybay}&mode=roam$Q" "" 1280 720 it.js > IT_$1.log 2>&1
grep -E "AGG|PAGEERR|Error" IT_$1.log | grep -v KHR
