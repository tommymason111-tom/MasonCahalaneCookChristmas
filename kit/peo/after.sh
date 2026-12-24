S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
while ! grep -q ALLDONE $S/peo/fin.log; do sleep 2; done
bash $S/peo/pic.sh f1 quest medium 0,2 paul,sophie stand,walk,face,hand,aim
bash $S/peo/pic.sh f2 quest medium 1,4 paul,sophie stand,run,aim,face,back
bash $S/peo/pic.sh f3 pc high 1,4 paul,sophie stand,back,face,aim
echo PICSDONE
