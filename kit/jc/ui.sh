#!/bin/bash
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; tag=$1; W=${2:-t/joincheck}
A=(roam:pop:toast:ask:hint,roam:sat:ask:dials:toast:mug,person:ask:pop:dials bar:pop:toast,bar:making:toast:ask:dials,drive:toast:dials:hint,drive:chase:toast dream:guns:stars:toast:hint,dream:guns:foot:stars:toast:dials hangry:job:pop:toast:ask:hold:hint,hangry:hold:dials:ask:toast,hangry:job:dials,hangryS:job:toast:hold fling:pop:toast:hold:hint,fling:dials:ask:toast)
i=0; for a in "${A[@]}"; do for ins in no insets; do TO=900 DEV=iphone bash $S/crew.sh nodraw $S/$W t_jc_ui.js ui$i-$ins $a $ins pics > $S/jc/o/ui_${tag}_${i}_$ins.txt 2>&1 & done; i=$((i+1)); done; wait
