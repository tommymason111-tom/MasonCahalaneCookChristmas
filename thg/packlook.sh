#!/bin/bash
# packs what's modelled so far, then pictures of it in both houses
S=/tmp/xm
. $S/bl/env.sh; cd $S/spl/tools/things; ASTC=$S/astc/v/bin/python $S/bl/venv/bin/python pack.py > $S/bl/pack.txt 2>&1; cat $S/bl/pack.txt | cut -c1-120
W=${W:-all} RE="${RE:-.}" H="$H" $S/thg/both.sh
