#!/bin/bash
# The game's testing kit, set up on a fresh machine:  bash setup.sh /path/to/the/repo
# It's put in /tmp/xm (that's $S in the notes). After it:  TO=100 DEV=quest bash /tmp/xm/crew.sh nodraw /path/to/the/repo t_err.js E1 sandybay
set -e; H=$(cd "$(dirname "$0")" && pwd); mkdir -p /tmp/xm/sw /tmp/xm/libs; cp -r "$H"/* /tmp/xm/; cd /tmp/xm/libs
get() { [ -d "$2/package" ] && return; npm pack "$1" --silent > /dev/null; mkdir -p "$2"; tar xzf "$2"*.tgz -C "$2" 2>/dev/null || tar xzf "$3" -C "$2"; }
get three@0.170.0 three-0.170.0 three-0.170.0.tgz; get cannon-es@0.20.0 cannon-es-0.20.0 cannon-es-0.20.0.tgz; get meshoptimizer@0.22.0 meshoptimizer meshoptimizer-0.22.0.tgz; get iwer@2.8.0 iwer iwer-2.8.0.tgz
mkdir -p /tmp/xm/bl; [ -d /tmp/xm/bl/venv ] || { python3 -m venv /tmp/xm/bl/venv && /tmp/xm/bl/venv/bin/pip -q install pillow numpy; }; ls /tmp/xm/libs
