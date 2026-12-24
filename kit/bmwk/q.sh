#!/bin/bash
# q.sh LOG file.py args...: one Blender run, waiting its turn
. /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/bmwk/env.sh
L=$1; shift; cd $T/tools/things; flock $S/sw/lockb nice -n 5 $PY "$@" > $S/bmwk/$L 2>&1; echo "EXIT $?" >> $S/bmwk/$L
