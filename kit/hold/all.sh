#!/bin/bash
# all.sh ROOT prefix : the sheets, small
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/hold; O="{cell:170,cols:3,vr:${3:-true}}"
NODE_PATH=$(npm root -g) ROOT=$1 timeout 115 node run.cjs ${2}_a.jpg "mods.then(() => sheet(FOODA,$O))" ${2}_b.jpg "sheet(FOODB,$O)" ${2}_c.jpg "sheet(FAV,$O)" ${2}_d.jpg "sheet(BARA,$O)" ${2}_e.jpg "sheet(BARB,$O)"
