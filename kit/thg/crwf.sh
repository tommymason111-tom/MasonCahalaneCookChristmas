S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=${R:-$S/t/_next}; go() { local d=$1 l=$2 t=$3; shift 3; DEV=$d TO=330 bash $S/crew.sh nodraw $R $t $l "$@" > $S/thg/crwf_$l.txt 2>&1; echo "exit $?" >> $S/thg/crwf_$l.txt; }
go pc over crw_over.js sandybay &
go pc hitS crw_hits.js sandybay &
go pc hitT crw_hits.js tewkes &
go pc tover crw_tover.js &
go quest xrS crw_xr.js sandybay &
go quest xrT crw_xr.js tewkes &
go pc van tr_van.js &
go pc block tr_block.js &
go pc wreck tr_wreck.js &
go pc cops t_cops_run.js 40 drive &
go quest perfQS crw_perf.js sandybay &
go quest perfQT crw_perf.js tewkes &
go iphone perfIS crw_perf.js sandybay &
go iphone shoveI crw_shove.js &
go pc hedge crw_hedge.js &
go pc show1 crw_show2.js sandybay over1 &
wait
