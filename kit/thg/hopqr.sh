# hopq.sh ROOT DEV LABEL args...  -> thg/hq_LABEL.txt
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=$1; D=$2; L=$3; shift 3; [ $D = iphone ] && export Q=high; rm -f $S/thg/hq_$L.txt
(setsid nohup bash -c "DEV=$D TO=1700 bash $S/crew.sh nodraw $R crw_hopr.js $L $* > $S/thg/hq_$L.txt 2>&1; echo exit \$? >> $S/thg/hq_$L.txt" > /dev/null 2>&1 < /dev/null &)
