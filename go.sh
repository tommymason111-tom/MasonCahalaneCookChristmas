#!/bin/bash
# go.sh N : keeps this computer's test runner going, and says how it's doing every nine and a half minutes
N=$1; cd "$(dirname "$0")"; pgrep -f "worker.py $N" > /dev/null || (setsid nohup python3 -u worker.py $N >> /tmp/far-worker.log 2>&1 < /dev/null &); sleep ${2:-570}; tail -4 /tmp/far-worker.log | cut -c1-200
