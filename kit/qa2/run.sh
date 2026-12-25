# run.sh TAG ROOT PLACE SCEN ids...   (one browser per id, in background, waits)
T=$1; R=$2; PL=$3; S=$4; shift 4; cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa2
for p in "$@"; do ROOT=$R IDS=$p SCEN=$S TAG=${T}_$p BV=$BV SEAT=$SEAT node ../me/game.cjs "/index.html?go=1&me=tommy&place=$PL&mode=roam$Q" '' 640 640 dr.js > ${T}_$p.log 2>&1 & done; wait
