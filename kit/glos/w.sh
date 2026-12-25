S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
# w.sh: wait up to 55 s for a new answer, then show what's new
touch -a $S/glos/.seen; for i in $(seq 1 ${1:-10}); do N=$(find $S/glos -maxdepth 1 -name "*.txt" -size +0 -newer $S/glos/.seen); [ -n "$N" ] && break; sleep 5; done; sleep 1; for f in $N; do echo "== $f"; tail -${2:-25} $f | cut -c1-260; done; touch $S/glos/.seen; ls -d $S/glos/*/ | xargs -n1 basename | tr '\n' ' '; date
