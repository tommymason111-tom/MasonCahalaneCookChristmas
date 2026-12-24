#!/bin/bash
# run.sh "name|draw|test.js|args with | between"... all at once, then what they said
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/tapsw; for a in "$@"; do IFS='|' read -r n d t r <<< "$a"; IFS='|' read -ra R <<< "$r"; DRAW=$d bash go.sh $n $t $n "${R[@]}" & done; wait; for a in "$@"; do n=${a%%|*}; echo "=== $n"; grep -vE "GPU stall|404|KHR_par" $n.txt | cut -c1-${W:-420}; done
