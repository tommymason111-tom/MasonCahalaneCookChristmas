#!/bin/bash
# the live game's own copies of the files the evening changes, for ny_cost.js
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/night; python3 -I - <<P
import json,subprocess as s
g=lambda *a:s.run(['git','-C','$S/t/night',*a],capture_output=True,text=True,check=True).stdout
L=[f for f in g('diff','--name-only','--diff-filter=M','origin/main','HEAD').split() if f.endswith('.js')]
json.dump({f:g('show','origin/main:'+f) for f in L},open('$S/thg/ny_base.json','w')); print(L)
P
