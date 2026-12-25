#!/bin/bash
# try.sh NAME [tall w h spp] [wide w h spp] : a trial here, on one thread
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; N=$1; shift
while [ $# -ge 4 ]; do D=$S/ttl/$N$1; rm -rf $D; mkdir -p $D; THR=${THR:-1} nice -n 8 $S/bl/venv/bin/python $S/t/title/tools/hall/title.py $1 $D $2 $3 $4 1 > $D.log 2>&1; bash $S/ttl/pic.sh $D $1 $D.png >> $D.log 2>&1; shift 4; done; echo over > $S/ttl/$N.over
