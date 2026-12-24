S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S
go() { d=$1; o=$2; shift 2; for k in 1 2 3 4 5; do TO=420 DEV=$d bash $S/crew.sh nodraw $S/t/crash crw_all.js $o "$@" > $S/thg/crw_$o.txt 2>&1; grep -q "never got" $S/thg/crw_$o.txt || break; done; }
go quest A crw_perf:sandybay crw_xr:sandybay &
( go pc B crw_tover: crw_hits:sandybay crw_over:sandybay crw_show:sandybay,show crw_show2:tewkes,over2; go pc D t_cops_run:40,drive ) &
go iphone C crw_perf:sandybay &
wait
