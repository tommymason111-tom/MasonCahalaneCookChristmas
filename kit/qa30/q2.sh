#!/bin/bash
cd $(dirname $0)
while pgrep -f "_c05g.js" > /dev/null; do sleep 5; done
for c in c04g c11g c14 c18 c19 c20 c29 c12 c13 c21 c23 c24 c25 c28 c30; do ./run.sh A $c.js > $c.log 2>&1; done
echo done > q2.done
