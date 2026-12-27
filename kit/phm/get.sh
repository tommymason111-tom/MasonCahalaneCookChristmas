# get.sh SECS LABEL...: waits for tests whose waiters went with the restart (got.sh), and fills their logs in
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; T=$1; shift
for i in $(seq 0 15 $T); do n=0; for l in "$@"; do [ -s $S/live109/$l.txt ] && { echo "done: $l"; n=1; continue; }; bash $S/far/got.sh $l > $S/phm/$l.got 2>&1; if ! head -c 200 $S/phm/$l.got | grep -q "still out"; then cp $S/phm/$l.got $S/live109/$l.txt; echo "done: $l"; n=1; fi; done; [ $n = 1 ] && exit; sleep 15; done; echo "not yet"
