# all.sh ids… : paint, pack, shoulders, astc
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/peo/env.sh; cd $DW
echo "$@" | tr ' ' '\n' | THREADS=2 xargs -P 2 -I{} sh -c "nice -n 3 $PY -I $T/make.py {} $DW 2048 > $DW/{}.log 2>&1; echo made {} \$(date +%T)"
bash $S/peo/build.sh "$@" | grep -v lighter | cut -c1-120; (bash $S/peo/astc.sh "$@" | cut -c1-90) & bash $S/peo/sh.sh "$@" | grep corners; wait; echo ALLDONE $(date +%T)
