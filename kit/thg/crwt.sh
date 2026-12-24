# bash crwt.sh TAG ROOT trace  : all the trips
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; TAG=$1; ROOT=$2; TRC=$3; ONLY=${4:-.}; go() { local l=$1 d=$2; shift 2; echo $l | grep -qE "$ONLY" || return; DEV=$d TO=1700 bash $S/crew.sh nodraw $ROOT crw_tour_t_jc_mem.js $TAG$l "$@" > $S/thg/crwt_$TAG$l.txt 2>&1; echo "exit $?" >> $S/thg/crwt_$TAG$l.txt; }
go QS1 quest sandybay 1 $TRC &
go QS3 quest sandybay 3 $TRC &
go IS1 iphone sandybay 1 $TRC &
go IS3 iphone sandybay 3 $TRC &
go QT1 quest tewkes 1 $TRC &
go QT3 quest tewkes 3 $TRC &
go IT1 iphone tewkes 1 $TRC &
go IT3 iphone tewkes 3 $TRC &
go QF quest sandybay foot $TRC &
go IF iphone sandybay foot $TRC &
wait
