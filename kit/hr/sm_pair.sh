#!/bin/bash
# sm_pair.sh : hr/sm_new = my branch as it is now, hr/sm_new/_old = the lead's (origin/t-129) it's on top of. The pictures and models are my worktree's
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; W=$S/t/smooth; cd $W
for p in "sm_old $(git merge-base HEAD origin/t-129)" "sm_new HEAD"; do set -- $p; D=$S/hr/$1; mkdir -p $D; rm -rf $D/js; git archive $2 js index.html sw.js version.json | tar -x -C $D; for l in assets tools docs quest; do ln -sfn $W/$l $D/$l; done; done
ln -sfn $S/hr/sm_old $S/hr/sm_new/_old; ls $S/hr/sm_new; du -sh $S/hr/sm_new $S/hr/sm_old
