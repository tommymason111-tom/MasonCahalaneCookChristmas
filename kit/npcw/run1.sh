S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/npcw/env.sh; cd $DW
for i in hazel jasmine; do nice -n 3 $PY $T/civil.py $i $DW 768 -n > $i.log 2>&1; done; echo done1 > all1.log
for i in basil myrtle rowan alder; do THREADS=2 nice -n 3 $PY $T/civil.py $i $DW 2048 > $i.log 2>&1; done; echo done2 > all2.log
