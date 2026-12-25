#!/bin/bash
# go.sh car views [w h cols] : made (quickly, if Q=1) and looked at
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; export THINGS_WORK=${WK:-$S/cars2/work}; cd $S/t/title/tools/things; [ -n "$NOMAKE" ] || $S/bl/venv/bin/python auto_$1.py ${ARG:--q} 2>&1 | grep -v "^$" | tail -25; $S/bl/venv/bin/python $S/cars2/tools/look.py $S/cars2/tmp/l.jpg $THINGS_WORK $1 $2 ${3:-640} ${4:-427} ${5:-3}
