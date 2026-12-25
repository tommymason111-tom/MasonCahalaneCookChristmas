# w.sh SECONDS file...: waits till one of these has something in it that hadn't
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/air/out; n=$1; shift; L=""; for f in "$@"; do [ -s $S/$f.txt ] || L="$L $f"; done
for i in $(seq 1 $n); do for f in $L; do [ -s $S/$f.txt ] && { echo "got $f"; exit; }; done; sleep 1; done; echo "nothing of:$L $(date +%T)"
