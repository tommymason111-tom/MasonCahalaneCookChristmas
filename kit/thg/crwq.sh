# bash crwq.sh: the before (B: a copy of t-next as it was) and after (A) trips, never more than three out at once. Lines of: LABEL ROOT DEV args...
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
one() { local l=$1 r=$2 d=$3; shift 3; [ $d = iphone ] && export Q=high; DEV=$d TO=1700 bash $S/crew.sh nodraw $r crw_tour_t_jc_mem.js $l "$@" > $S/thg/crwt_$l.txt 2>&1; echo "exit $?" >> $S/thg/crwt_$l.txt; }
while read -r l; do [ -z "$l" ] && continue; while [ $(pgrep -fc "far/far.sh nodraw .*_t_jc_mem.js [AB]") -ge 3 ]; do sleep 5; done; one $l & sleep 25; done
wait
