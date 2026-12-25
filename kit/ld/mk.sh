#!/bin/bash
# mk.sh NAME [oldref]: a test copy of t/shade as it stands, stamped, with _old = oldref
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; M=$S/ld/$1; O=${2:-origin/t-next}; rm -rf $M; mkdir -p $M/_old; cd $S/t/shade
cp -r js index.html sw.js version.json $M/; git archive $O js index.html sw.js version.json | tar -x -C $M/_old
for D in $M $M/_old; do for f in assets docs tools quest CLAUDE.md README.md; do [ -e $S/t/shade/$f ] && ln -s $S/t/shade/$f $D/$f; done; done
rm $M/tools; cp -r $S/t/shade/tools $M/tools; cd $M && python3 tools/stamp.py | tail -1
