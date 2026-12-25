#!/bin/bash
# light.sh <tewkes|sandybay> <the game's folder> [final|rough] : A HOUSE'S LIGHT WORKED OUT AGAIN, START TO FINISH. Run it in the background (about 15 minutes; rough: about 6).
#   the house written down as it stands in that folder (this computer, a minute), planned (a minute), 19 bakes on the far computers (ten minutes), sent again if any's lost, and packed into that folder:
#   assets/light/<place>.lit and js/lightpacks.js, and nothing else. How it's going, and what's wrong if it stops: $S/li/light_<place>.log (the last line says DONE or STOPPED)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; P=$1; R=$2; Q=${3:-final}; T=lt_$P; PY=$S/bl/venv/bin/python; W=$R/tools/light/work; G=$S/li/light_$P.log; exec > $G 2>&1; stop() { echo "STOPPED: $*"; exit 1; }; say() { echo "$(date +%H:%M:%S) $*"; }
[ -f $R/tools/light/bake.py ] || stop "no tools/light in $R"
case $P in tewkes) BOX="-24 24 -0.6 7 -32 22";; sandybay) BOX="-20 20 -0.6 7 -20 18";; *) stop "which house?";; esac
if [ -z "$SKIPDUMP" ]; then
say "writing the house down"; rm -f $S/li/dump/$P.*; mkdir -p $W; (cd $S/vrwork; OUT=dump DEV=pc NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$R NODRAW=1 NOTRACK=1 timeout 280 node run.cjs $S/li/t_dump.js dump $P $BOX) | cut -c1-200; [ -f $S/li/dump/$P.0.bin ] || stop "the house wasn't written down"
rm -f $W/$P.*; cp $S/li/dump/$P.* $W/; fi
[ -n "$ONLY" ] && [ -f $W/$P.plan.npz ] || { say "planning"; (cd $R/tools/light; THR=2 nice -n 3 $PY bake.py plan $P) || stop "no plan"; }
say "baking"; O=$S/li/$T; mkdir -p $O; if [ -n "$ONLY" ]; then for q in $ONLY; do rm -f $O/${q}_*.np?; done; else rm -f $O/*.np?; fi; rm -f $O/done.txt; if [ $Q = rough ]; then K="lamps:8:1 sky:12:1 sky:12:2 tables:8:1 glow:8:1 sun:12:1"; else K=$(for q in lamps:16:5 sky:24:4 tables:24:3 glow:16:4 sun:24:3; do IFS=: read l n k <<< $q; for s in $(seq 1 $k); do echo $l:$n:$s; done; done); fi
one() { IFS=: read l n s <<< $1; J=${T}_${l}_$s; rm -rf $S/hm/farm/$J; TO=2400 FIRST=1 bash $S/hm/farpy.sh $J $R tools/light/bake.py lit $P $l $n $s @OUT; mv $S/hm/farm/$J/*.np? $O/ 2>/dev/null; rmdir $S/hm/farm/$J 2>/dev/null; echo "$(date +%H:%M:%S) $1 $(tail -n 1 $S/hm/farm/$J.log 2>/dev/null)" >> $O/done.txt; }
for go in 1 2 3; do M=""; for k in $K; do IFS=: read l n s <<< $k; [ -f $O/${l}_${s}_flat.npz ] && [ -f $O/${l}_${s}_air.npz ] || M="$M $k"; done; [ -z "$M" ] && break; [ $go = 3 ] && stop "these never came back:$M"; [ $go = 2 ] && say "again:$M"; for k in $M; do one $k & sleep 0.4; done; wait; done
say "packing"; (cd $R/tools/light; SEE=$S/li/$T nice -n 3 $PY pack.py $P $O) || stop "not packed"; (cd $R; git status --short | cut -c1-120); say "DONE $(ls -la $R/assets/light/$P.lit | awk '{print $5}') bytes"
