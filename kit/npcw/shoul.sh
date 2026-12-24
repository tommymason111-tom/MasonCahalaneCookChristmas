S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/npcw/env.sh; export W DW SX=$S; cd $W
TO=300 DEV=pc bash $S/npcw/turn.sh $S/npcw/dump.log nodraw t_npc_dump.js npcdump $DW/sh basil myrtle hazel jasmine rowan alder
for i in basil myrtle hazel jasmine rowan alder; do nice -n 5 $PY $T/civil.py shoulders $DW/sh $i 2>&1 | tail -n 2 | cut -c1-200; done; echo ALLDONE
