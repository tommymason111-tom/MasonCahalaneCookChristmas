S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$S/ppl/sb1
for i in $(seq 1 700); do [ $(grep -l "^exit" $O/m*.txt $O/s*.txt 2>/dev/null | wc -l) = 12 ] && break; sleep 5; done; for f in $O/*.txt; do echo "== $(basename $f .txt): $(tail -n 1 $f)"; grep -v "^\s*$" $f | tail -n 5 | head -4 | cut -c1-220; done
