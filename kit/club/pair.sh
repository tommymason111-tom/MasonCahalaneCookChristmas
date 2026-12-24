#!/bin/bash
# pair.sh OUT : the side-by-sides again from pictures already taken
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$S/club/$1; sed -n "/^import sys,json,os/,/^P$/p" $S/club/shoot.sh | sed '$d' > $S/club/pair_.py; $S/bl/venv/bin/python $S/club/pair_.py $O all
