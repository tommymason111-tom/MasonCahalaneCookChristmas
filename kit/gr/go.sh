# go.sh LABEL dev shots place : pictures, waited for (up to 110 s; call again with only LABEL to wait more)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/gr
[ -n "$2" ] && { rm -f $1.log; setsid bash pics.sh $1 $2 ${ROOT:-$S/t/trees} $3 ${4:-sandybay} > /dev/null 2>&1 & }
for i in $(seq 1 22); do sleep 5; grep -q "PROBLEMS" $1.log 2>/dev/null && break; done; grep -v "^\s*$" $1.log | tail -${N:-6} | cut -c1-700
