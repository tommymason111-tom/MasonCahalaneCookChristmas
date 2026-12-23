S=/tmp/xm; cd $S/vrwork; export NODE_PATH=$(npm root -g) WORK=$S/vrwork DEV=quest NODRAW=1 NOTRACK=1
for i in 1 2; do for v in v3 s4; do ROOT=$S/snaps/$v timeout 110 node run.cjs $S/mt/t_hall.js $v-$i tommy:sandybay:hangry > $S/mt/hab_$v$i.txt 2>&1; done; done; echo done
