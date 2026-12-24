S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; go() { local d=$1 l=$2 t=$3; shift 3; DEV=$d TO=330 bash $S/crew.sh nodraw $S/t/_next $t $l "$@" > $S/thg/crwk_$l.txt 2>&1; echo "exit $?" >> $S/thg/crwk_$l.txt; }
go quest perfQS crw_perf.js sandybay &
go pc over crw_over.js sandybay &
go pc hitS crw_hits.js sandybay &
go pc hitT crw_hits.js tewkes &
go pc tover crw_tover.js &
go quest xrS crw_xr.js sandybay &
wait
