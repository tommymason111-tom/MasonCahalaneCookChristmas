S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; go() { local r=$1 d=$2 l=$3 t=$4; shift 4; DEV=$d TO=330 bash $S/crew.sh nodraw $r $t $l "$@" > $S/thg/crwh_$l.txt 2>&1; echo "exit $?" >> $S/thg/crwh_$l.txt; }; rm -f $S/thg/crwh_*.txt
go $S/t/_next pc van tr_van.js &
go $S/t/_next pc wreck tr_wreck.js &
go $S/t/_next iphone shoveI crw_shove.js &
wait
