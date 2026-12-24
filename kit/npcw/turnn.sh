# turn.sh log draw|nodraw test label args… : crew.sh, asked again if it never got a turn
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$1; K=$2; shift 2; export SX=$S
for i in 1 2 3 4 5 6 7 8; do bash $S/crew.sh $K $S/t/_next "$@" > $L 2>&1; grep -q "never got a turn" $L || break; done; echo ENDED >> $L
