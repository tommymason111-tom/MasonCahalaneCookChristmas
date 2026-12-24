S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; N=$#
for i in $(seq 1 46); do c=0; for l in "$@"; do grep -q "no errors\|PROBLEMS\|TIMED\|HALF" $S/bmwk/r_$l.log 2>/dev/null && c=$((c+1)); done; [ $c = $N ] && exit 0; sleep 2; done; echo "(still going: $c of $N)"
