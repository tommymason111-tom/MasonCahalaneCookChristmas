#!/bin/bash
# ov/new.sh NAME BRANCH [commit] : a work folder $S/t/NAME that shares the files of $S/t/fir (never touch that one) and keeps only what's changed
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; N=$1; B=$2; C=${3:-4c1cef177}; W=$S/t/$N; mkdir -p $S/ov/$N/{up,work} $W
mountpoint -q $W || mount -t overlay overlay -o lowerdir=$S/t/fir,upperdir=$S/ov/$N/up,workdir=$S/ov/$N/work $W || exit 1
git -C $S/site worktree add -q --no-checkout -b $B $S/t/.tmp_$N $C || exit 1; G=$(cut -d' ' -f2 $S/t/.tmp_$N/.git); cp $S/t/.tmp_$N/.git $W/.git.new; rm -f $W/.git; mv $W/.git.new $W/.git; echo "$W/.git" > $G/gitdir; rm -rf $S/t/.tmp_$N
git -C $W reset -q --mixed; echo "$N: $(git -C $W branch --show-current) $(git -C $W log -1 --format=%h) $(git -C $W status --short | wc -l) changed"
