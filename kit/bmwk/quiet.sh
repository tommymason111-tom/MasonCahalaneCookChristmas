#!/bin/bash
# quiet.sh LOG file.py args...: as q.sh, on one core and as quiet as it goes (a build's running beside it)
. /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/bmwk/env.sh
L=$1; shift; cd $T/tools/things; export THREADS=1; flock $S/sw/lockb nice -n 19 taskset -c 3 $PY "$@" > $S/bmwk/$L 2>&1; echo "EXIT $?" >> $S/bmwk/$L
