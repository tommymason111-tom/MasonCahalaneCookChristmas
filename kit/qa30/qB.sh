#!/bin/bash
# full pass B on the pushed version
cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa30
P=${P:-B}; mkdir -p $P/logs
U='/index.html?go=1&me=tommy&place=tewkes'
streamA() {
  for c in c01 c02 c03 c04g c05g c06g c08 c09 c10; do ./run.sh $P $c.js > $P/logs/$c.log 2>&1; done
  for q in low medium high ultra; do QQ=$q ./run.sh $P c15k.js 1280 720 "$U&mode=roam&q=$q" > $P/logs/c15k_$q.log 2>&1; done
  XR=1 ./run.sh $P c16.js 1280 720 "$U&mode=roam&q=medium" > $P/logs/c16.log 2>&1
  ./run.sh $P c17.js 390 844 > $P/logs/c17.log 2>&1
  touch $P/A.done; }
streamB() {
  for c in c11g c14 c18 c19 c20 c29 c12 c21 c25 c30; do ./run.sh $P $c.js > $P/logs/$c.log 2>&1; done
  INIT='window.__boxes=[]' TAG=c13b ./run.sh $P c13b.js 1280 720 "$U&mode=roam&audit=1" > $P/logs/c13b.log 2>&1
  for c in c23 c24 c28; do WAITCAST=8 ./run.sh $P $c.js > $P/logs/$c.log 2>&1; done
  for m in hangry fling roam; do MODE=$m WAITCAST=1 ./run.sh $P c27.js 1280 720 "$U&mode=$m" > $P/logs/c27_$m.log 2>&1; done
  touch $P/B.done; }
streamA & streamB & wait
