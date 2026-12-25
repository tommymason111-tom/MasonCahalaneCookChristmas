S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/hm
for i in 1 2 3; do for w in "new n7" "old n4"; do set -- $w; LOCAL=1 TO=170 DEV=quest bash $S/crewQ.sh nodraw $S/t/$2 ../mt/t_hall.js M$1$i lisa:tewkes:roam 1 > tst/M$1$i.txt 2>&1; done; done
