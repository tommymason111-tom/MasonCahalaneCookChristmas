S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/joina; T="$(cat $S/trailer.txt)"
m() { printf '%s\n\n%s\n' "$2" "$T" > $S/rel2990/mm.txt; echo "### $1"; git merge --no-ff -q -F $S/rel2990/mm.txt $1 2>&1 | grep -v "^Auto-merging\|preimage\|resolution" | tail -6; ! git status --short | grep -E "^(UU|AA|DU|UD|DD|AU|UA)"; }
