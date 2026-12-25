# pics.sh LABEL dev root [extra args]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; L=$1; D=$2; R=$3; shift 3
SH="mid:-2.9,1.6,-2.7>-4.62,1.15,-1.02@62;near:-3.75,1.6,-1.85>-4.62,1.2,-1.0@62;far:-1.7,1.6,-5.0>-4.42,1.1,-0.98@45;low:-3.4,0.7,-1.5>-4.42,0.55,-0.98@62;close:-4.25,1.5,-1.55>-4.8,1.35,-1.05@70;whole:-3.05,1.35,-2.35>-4.86,1.1,-1.08@58"
cd $S/tr; DEV=$D TO=600 bash $S/far/far.sh draw $R ts_pics.js $L out=$L zones=none "shots=${SHOTS:-$SH}" size=900x900 "$@" > $L.log 2>&1; grep -v "^$" $L.log | tail -14 | cut -c1-300
