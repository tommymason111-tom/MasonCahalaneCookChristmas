#!/bin/bash
# six.sh OUT : six rooms of Tewkes Road as they are now
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
DEV=quest bash $S/far/far.sh draw ${ROOT:-$S/t/furnb} fb_pics.js $1 out=$1 place=tewkes size=1200x960 "shots=dine:-4.55,1.6,-9.9>-6.6,0.6,-11.8@82;fire:-2.0,1.6,-2.2>-3.9,1.0,-5.6@84;kitch:-2.35,1.6,-7.3>-2.9,1.0,-10.6@84;nan:1.7,1.6,-9.6>4.2,0.4,-8.8@76;spare:0.3,1.6,-3.2>2.4,0.5,-5.6@76;study:-5.8,1.6,-4.2>-7.5,0.6,-6.2@72" > $S/furnb/$1.log 2>&1; tail -2 $S/furnb/$1.log
