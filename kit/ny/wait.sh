#!/bin/bash
# wait.sh N : till N of my tests have come back, nine and a half minutes at most
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; N=$1; shift; L="$@"; [ -z "$L" ] && L="ny_crq ny_crqt ny_cri ny_crp ny_ccs1 ny_ccs2 ny_cct1 ny_cct2 ny_cci ny_ccit ny_cv2 ny_cv4 ny_brq ny_brqt ny_bri ny_brp ny_bv1 ny_bv2 ny_bv3 ny_bv4"
for i in $(seq 1 ${M:-18}); do n=$(bash $S/far/mine.sh $L | grep -c "finished"); [ "$n" -ge $N ] && break; sleep 31; done; bash $S/far/mine.sh $L | grep "finished\|lost" | cut -c1-200; date
