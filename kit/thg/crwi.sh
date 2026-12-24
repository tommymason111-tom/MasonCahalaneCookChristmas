S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; go() { local r=$1 d=$2 l=$3 t=$4; shift 4; DEV=$d TO=330 bash $S/crew.sh nodraw $r $t $l "$@" > $S/thg/crwi_$l.txt 2>&1; echo "exit $?" >> $S/thg/crwi_$l.txt; }; rm -f $S/thg/crwi_*.txt
go $S/t/crash quest perfQS crw_perf.js sandybay &
go $S/t/crash iphone perfIS crw_perf.js sandybay &
go $S/t/crash pc over crw_over.js sandybay &
go $S/t/crash pc hitS crw_hits.js sandybay &
wait
