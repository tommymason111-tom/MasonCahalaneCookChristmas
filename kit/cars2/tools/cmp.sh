#!/bin/bash
# cmp.sh car cam photo w h : ours and the photo from the same spot, one above the other (to look at only)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; $S/bl/venv/bin/python $S/cars2/tools/look.py $S/cars2/tmp/c1.jpg ${WK:-$S/cars2/work} $1 @$2 $4 $5 1 && python3 $S/cars2/tools/sheet.py $S/cars2/tmp/c.jpg 1 $4 $5 $3 $S/cars2/tmp/c1.jpg
