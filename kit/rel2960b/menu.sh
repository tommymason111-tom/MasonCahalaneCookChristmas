#!/bin/bash
# the menu again, once the real cards are joined on (the rest of the game has had its 50 checks on the hallway itself)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$S/rel2960b
q() { local n=$1 dev=$2 kind=$3; shift 3; (FIRST=1 TO=${TO:-330} DEV=$dev setsid nohup bash $S/far/far.sh $kind $S/t/n7 "$@" > $O/$n.txt 2>&1; echo "exit $?" >> $O/$n.txt) & }
q hall1 quest nodraw ../mt/t_hall.js Ohall1 tommy:sandybay:hangry 2; q hall2 quest nodraw ../mt/t_hall.js Ohall2 lisa:tewkes:roam 2; q hall3 quest nodraw ../mt/t_hall.js Ohall3 joan:sandybay:fling 1
q first quest nodraw ../mt/t_first.js Ofirst tommy:sandybay:hangry 1; q first0 quest nodraw ../mt/t_first.js Ofirst0 tommy:tewkes:roam 0; q late quest nodraw ../mt/t_late.js Olate 1:tommy:sandybay:hangry:20
q exit quest nodraw ../mt/t_exit.js Oexit; q again quest nodraw ../mt/t_again.js Oagain tommy:sandybay:roam; q chg quest nodraw ../mt/t_chg.js Ochg; q bulb quest nodraw ../mt/t_bulb.js Obulb; q title quest nodraw ../mt/t_title.js Otitle
q housequest quest nodraw t_jc_mem.js Ohousequest sandybay hangry house 6; q quick quest nodraw ../mt/t_quick.js OQUICK tommy:sandybay:roam; q pages iphone nodraw t_rss.js ORSS; q wkq quest nodraw t_walkers.js Owk 2
