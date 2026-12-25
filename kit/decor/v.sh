# v.sh OUT [views] [W H] [js]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
A='long:9.0,1.6,11.5>11.5,1.2,-6;tree:9.6,1.6,1.4>12.9,1.0,-2.2;bar:9.4,1.55,1.6>5.5,1.1,-3;buffet:11.2,1.6,-4.6>13.0,0.75,-7.6;raffle:11.0,1.5,-3.4>12.9,0.7,-3.9;chair:10.9,1.5,5.4>12.8,0.75,6.8;contest:11.2,1.55,8.0>12.9,1.2,8.4;nativity:12.0,1.5,-8.6>12.35,1.3,-9.7;pool:8.6,1.6,7.0>4.5,1.2,11.5;end:9.1,1.6,2.2>12.2,1.3,-8;up:11.6,1.5,-5>9.5,2.5,4;door:12.6,1.6,1.8>7,1.3,1.0'
V=${2:-all}; [ "$V" = all ] && V=$A; cd $S/decor; CDN=/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs NODE_PATH=$(npm root -g) timeout ${TO:-110} nice -n 3 node $S/decor/view.cjs $1 "$V" ${3:-1100} ${4:-733} "$5"
