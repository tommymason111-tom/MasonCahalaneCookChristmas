# wt.sh LABEL... : up to 55 s for any of them to be back
for i in 1 2 3 4; do for l in "$@"; do [ "$(bash /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/far/mine.sh $l | tail -1 | grep -c WAITING)" = 0 ] && { echo "back: $l"; exit; }; done; sleep 12; done; echo "still out: $@"
