# w.sh LABEL...: waits up to 55 s for the first of them, then what each says
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for i in $(seq 1 9); do r=$(bash $S/far/mine.sh $1 2>&1 | tail -1 | cut -c1-120); case "$r" in *WAITING*|*about*) sleep 6;; *) break;; esac; done
for l in "$@"; do bash $S/far/mine.sh $l 2>&1 | tail -1 | cut -c1-120; grep -v SAYS $S/hr/$l.txt | cut -c1-${W:-900}; done
