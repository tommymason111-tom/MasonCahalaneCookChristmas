#!/bin/bash
# a quick pack of everything made so far, for looking at and testing (not for the game itself): two at a time
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
. $S/bl/env.sh; cd $S/spl/tools/things; export ASTC=$S/astc/v/bin/python ASTC_Q=${ASTC_Q:-10}
(ONLY="both cars" $S/bl/venv/bin/python pack.py) & (ONLY="sandybay tewkes" $S/bl/venv/bin/python pack.py) & wait; cd $S/spl; python3 tools/stamp.py
