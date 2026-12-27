# snap.sh NAME [REF]   a copy of the game's code to test ($S/hr/NAME): of REF, or of the work folder as it is. Its pictures and models are the work folder's; its _old is hr/nbase
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; D=$S/hr/$1; cd $S/t/round; rm -rf $D/js; mkdir -p $D
if [ -n "$2" ]; then git archive $2 js index.html sw.js version.json | tar -x -C $D; else git ls-files js index.html sw.js version.json | tar -c -T - | tar -x -C $D; git ls-files -o --exclude-standard js | grep -v "selfie\|statues" | tar -c -T - 2>/dev/null | tar -x -C $D 2>/dev/null; fi
for f in assets docs quest tools README.md CLAUDE.md; do ln -sfn $S/t/round/$f $D/$f; done; [ "$1" = nbase ] || ln -sfn $S/hr/nbase $D/_old
