#!/bin/bash
# two.sh log "ids" args : made in turn
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/dreamp/env.sh; L=$1; ids=$2; shift 2
(for i in $ids; do echo "== $i"; bash $DW/go.sh $i "$@"; done; echo ALLDONE) > $DW/$L.log 2>&1
