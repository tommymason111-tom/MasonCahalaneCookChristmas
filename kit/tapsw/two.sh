#!/bin/bash
# two.sh: both kitchens (or whatever's asked), then one sheet
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/tapsw; rm -f pics/*; for a in "$@"; do IFS='|' read -r n pl nm hi sh cam fov <<< "$a"; bash go.sh $n t_tp_pic.js $n "$pl" "$nm" "$hi" "$sh" "$cam" "$fov" & done; wait; for a in "$@"; do n=${a%%|*}; grep -vE "GPU stall|404|KHR_par|^\w+( [-a-z]+)* \|" $n.txt | cut -c1-260; done; python3 sheet.py out.jpg 900 $(ls pics/*.jpg | sort); echo done
