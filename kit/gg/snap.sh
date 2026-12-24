#!/bin/bash
# snap.sh NAME: this moment's code to test (js copied, everything else linked), so the worktree can go on being changed
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=$S/gg/root_$1; rm -rf $R; mkdir -p $R; for f in $S/t/guns/* ; do b=$(basename $f); [ $b = js ] && cp -r $f $R/js || ln -s $f $R/$b; done; echo $R
