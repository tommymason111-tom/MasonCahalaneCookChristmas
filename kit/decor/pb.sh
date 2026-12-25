# pb.sh places...: makes the park's files again
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/decor/tools/decor; . $S/bl/env.sh; export PYTHONDONTWRITEBYTECODE=1; timeout ${TO:-115} $THINGS_PY park.py ../../assets/park $S/decor/ground.json "$@" 2>&1 | cut -c1-400
