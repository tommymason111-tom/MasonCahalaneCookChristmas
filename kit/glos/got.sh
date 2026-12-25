S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
# got.sh label...: each test's answer straight from the box, whoever was waiting
for l in "$@"; do f=$(grep -l "^$l " $(find $S/far/res -name log.txt -mmin -90) 2>/dev/null | head -1); [ -n "$f" ] && { echo "== $l"; cut -c1-330 $f; }; done
