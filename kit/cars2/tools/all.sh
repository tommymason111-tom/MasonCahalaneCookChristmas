#!/bin/bash
# all.sh car : baked in full, its inside's daylight, the pack; the end of the log says done
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; export THINGS_WORK=$S/cars2/work; cd $S/t/title/tools/things; L=$S/cars2/logs/all.txt; : > $L
for c in $*; do $S/bl/venv/bin/python auto_$c.py >> $L 2>&1; $S/bl/venv/bin/python cabin.py $c >> $L 2>&1; done; $S/cars2/tools/pack.sh >> $L 2>&1; echo done >> $L
