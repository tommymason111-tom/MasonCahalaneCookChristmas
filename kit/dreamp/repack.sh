#!/bin/bash
# repack.sh ids : packed again from what make.py left
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/dreamp/env.sh
for id in $1; do nice -n 5 $PY -I $T/pack.py $id $DW $DW/raw_$id | cut -c1-120 && node --no-warnings $T/pack.mjs $DW/raw_$id ${OUT:-$S/sw/d-people/assets/dream}/$id.glb; done
