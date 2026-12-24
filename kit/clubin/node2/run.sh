S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; D=$S/clubin/node2
sed "s#'./clubspec.js'#'./spec.mjs'#" $S/t/club/js/levels/clubballs.js > $D/balls.mjs; cp $S/t/club/js/levels/clubspec.js $D/spec.mjs; node $D/$1 ${@:2}
