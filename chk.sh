#!/bin/bash
# a real syntax check of modules: as .mjs (node --check on a .js here lets mistakes through)
t=$(mktemp -d); r=0; for f in "$@"; do cp "$f" $t/x.mjs; node --check $t/x.mjs 2>&1 | head -6 && [ ${PIPESTATUS[0]} -eq 0 ] || { echo "BAD $f"; r=1; }; done; rm -r $t; exit $r
