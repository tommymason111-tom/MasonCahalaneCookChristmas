#!/bin/bash
# look.sh NAME... : what's back of those steps, short
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/rel2990/steps
for f in "$@"; do if [ -s $S/$f.txt ]; then echo "== $f $(tail -1 $S/$f.txt | cut -c1-60)"; grep -hE "VISIT|steps \(middle|first visit|trials|out to in|in to out|into the wall|^ {8}|asked for|PROBLEMS|FAILED|ended|STUCK|moves|PAGE|ERR|MEMORY|\"ms\"|NO ANSWER" $S/$f.txt | cut -c1-${W:-330} | head -${H:-30}; else echo -n "$f- "; fi; done; echo
