S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; Q=$S/t/_next; O=$S/rel2860; export FIRST=1
t() { local n=$1; shift; touch $O/$n.txt; ( bash $S/far/far.sh nodraw $Q "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt ) & }
for d in iphone quest pc; do
TO=400 DEV=$d t wk_$d $S/thg/t_walkers.js wk_$d 2
TO=400 DEV=$d t ro_$d $S/thg/t_ranover.js ro_$d sandybay 2,6,10,13.4
TO=400 DEV=$d t rt_$d $S/thg/t_ranover.js rt_$d tewkes 2,6,12
TO=400 DEV=$d t iw_$d $S/thg/t_inway.js iw_$d
done
for a in "a iphone 90 9" "b quest 90 13" "c iphone 90 4" "d pc 60 9"; do set -- $a; TO=400 DEV=$2 t dt_$1 $S/thg/t_drivethru.js dt_$1 $3 $4; done
wait
