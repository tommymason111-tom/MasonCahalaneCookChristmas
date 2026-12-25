#!/bin/bash
# snap.sh NAME: a copy of the wood tree as it is now (links to what hasn't changed)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; D=$S/wdr/$1; rm -rf $D; mkdir -p $D; cd $S/t/wood; for e in $(ls -A | grep -v '^\.git$'); do cp -as $S/t/wood/$e $D/; done; for f in js/xmas/book.js js/xmas/extras/{away,wardrobe,wood_folk,wood_look,wood_play}.js; do rm $D/$f; cp $f $D/$f; done
