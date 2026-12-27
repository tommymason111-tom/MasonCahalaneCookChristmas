# cygo.sh ROOT TEST LABEL args...      one of mine off, on the headset's settings
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; R=$S/hr/$1; T=$S/thg/$2; shift 2; cd $S; python3 $S/hr/cysize.py $R || exit 1; (RELEASE=1 FIRST=1 TO=${TO:-500} DEV=${DEV:-quest} setsid nohup bash $S/far/far.sh nodraw $R $T "$@" > $S/hr/$1.txt 2>&1 &)
