S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S
TO=330 DEV=pc bash $S/crewP.sh nodraw $S/t/crash crw_all.js E crw_over:sandybay crw_hits:sandybay > $S/thg/crw_E.txt 2>&1 &
TO=330 DEV=pc bash $S/crewP.sh nodraw $S/t/crash crw_all.js B crw_tover: crw_hits:tewkes > $S/thg/crw_B.txt 2>&1 &
TO=330 DEV=quest bash $S/crewP.sh nodraw $S/t/crash crw_all.js A crw_perf:sandybay crw_xr:sandybay > $S/thg/crw_A.txt 2>&1 &
wait
