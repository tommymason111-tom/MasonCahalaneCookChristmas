S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; export SX=$S
for n in $(seq 1 600); do grep -q ENDED $S/npcw/meet1.log && break; sleep 2; done
TO=300 DEV=iphone bash $S/npcw/turn.sh $S/npcw/ph1.log nodraw t_npc_phone.js npcph sandybay hettie
TO=420 DEV=quest bash $S/npcw/turn.sh $S/npcw/vr1.log nodraw t_npc_vr.js npcvr sandybay
