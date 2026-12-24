# r.sh name cmd… : a test sent off, its words in f_name.log, ENDED when it's in
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$1; shift; export SX=$S; rm -f $S/npcw/f_$L.log $S/npcw/f_$L.log.seen; env "$@" > $S/npcw/f_$L.log 2>&1; echo ENDED >> $S/npcw/f_$L.log
