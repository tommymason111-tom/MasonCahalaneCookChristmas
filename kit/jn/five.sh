#!/bin/bash
# five.sh OLDROOT NEWROOT "place mode kind" ...: the whole house, old, old again and new, number by number
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/jn; A=$1; B=$2; shift 2
for k in "$@"; do set -- $k; [ "$3" = phone ] && export UA="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" || unset UA; for r in old:$A old2:$A new:$B; do OUT=/tmp/h_${r%%:*}.txt nice timeout 60 node house.mjs ${r#*:} $1 $2 2>&1 | grep "^files\|Error" | grep -v "no workers\|ERR_MOD" | cut -c1-120 | sed "s/^/$1 $2 $3 ${r%%:*} /"; done; python3 cmp.py /tmp/h_old.txt /tmp/h_new.txt /tmp/h_old2.txt | cut -c1-330; done
