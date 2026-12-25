S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/peo/env.sh; cd $DW
for i in "$@"; do THREADS=2 nice -n 3 $PY -I $T/make.py $i $DW 2048 > $DW/$i.log 2>&1; echo made $i $? $(date +%T); done
