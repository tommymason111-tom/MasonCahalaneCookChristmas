S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/peo/env.sh; cd $W
DIR=assets/dream BLOCK=6 NRM=1024 PICQ=82 PYTHON=$S/astc/v/bin/python MESHOPT=$MESHOPT nice -n 8 node --no-warnings tools/maketex.mjs "$@"; echo ASTCDONE
