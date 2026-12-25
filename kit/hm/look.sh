# look.sh <lit> [full] : every picture made again, then a look from five places
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/hm; rm -f look.log
$S/bl/venv/bin/python $S/t/n7/tools/hall/pack.py $1 $S/t/n7/assets/hall $2 > $1/pack.log 2>&1; cd $S/t/n7; python3 tools/stamp.py > /dev/null; cd $S/hm; NODE_PATH=$(npm root -g) timeout 90 node see.cjs $S/t/n7 $S/hm/ big,-,0,-5,78,2000,1500 t3,-,38,-8,60,900,900 t4,-,-38,-12,60,900,900 t5,-,180,-5,78,1200,900 t6,start,0,0,95,1200,1000 > $S/hm/look.log 2>&1; echo LOOKED >> $S/hm/look.log
