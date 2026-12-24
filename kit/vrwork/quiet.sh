# waits (up to $1 seconds) for nobody else's browser to be running, runs the rest of the line, and says how much of the time somebody else's was going
W=$1; shift; others() { pgrep -f "node run.cjs" | grep -vxF "${ME:-none}" | wc -l; }
n=0; q=0; while [ $n -lt $W ]; do if [ "$(others)" = 0 ]; then q=$((q+1)); [ $q -ge 3 ] && break; else q=0; fi; sleep 2; n=$((n+2)); done; [ $q -ge 3 ] || { echo "NEVER QUIET in ${W}s"; exit 9; }
"$@" & P=$!; sleep 1; ME=$( (pgrep -f "node run.cjs") | tr '\n' '|' | sed 's/|$//'); t=0; b=0; while kill -0 $P 2>/dev/null; do t=$((t+1)); c=$(pgrep -f "node run.cjs" | grep -vxE "$ME" | wc -l); [ "$c" -gt 0 ] && b=$((b+1)); sleep 1; done; echo "somebody else's browser going for $b of $t seconds"
