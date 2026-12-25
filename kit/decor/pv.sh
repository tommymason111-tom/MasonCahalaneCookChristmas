S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
cd $S/decor; CDN=/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs NODE_PATH=$(npm root -g) timeout ${TO:-115} nice -n 3 node $S/decor/pview.cjs $1 "$2" ${3:-1100} ${4:-733} "$5"
