#!/bin/bash
# open.sh car parts views [w h cols] : looked at with its parts open, insides and all
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; OPEN=$2 IN=1 NOMAKE=1 $S/cars2/tools/go.sh $1 $3 ${4:-700} ${5:-467} ${6:-2}
