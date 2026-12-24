# r LABEL DEV draw|nodraw test.js args... (in the background; its words go in bmwk/r_LABEL.log)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
r() { local L=$1 D=$2 K=$3 T=$4; shift 4; rm -f $S/bmwk/r_$L.log; (TO=${TO:-400} DEV=$D timeout 2400 bash $S/crew.sh $K $S/t/bmw $T $L "$@" > $S/bmwk/r_$L.log 2>&1 &) ; }
# w8 LABEL...: waits (up to 95 s) till those have finished
w8() { local i L ok; for i in $(seq 1 47); do ok=1; for L in "$@"; do grep -q "no errors\|PROBLEMS\|TIMED\|Error" $S/bmwk/r_$L.log 2>/dev/null || ok=0; done; [ $ok = 1 ] && return 0; sleep 2; done; echo "(still going)"; }
