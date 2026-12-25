#!/bin/bash
# lg_sh.sh LABEL...: the short of lg_guns.js: ordinary and most, and each long picture with what it went on, the wrappers left out
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
for f in "$@"; do echo "=== $f"; grep -v "^ *$" $S/walkp/lg2_$f.txt | sed -n '/ORDINARY/,$p' | sed -E 's/\+[0-9.]+ (onDevice[^;]*|WebGLRenderer.render 3[^;]*|renderer.render stereo[^;]*|render look.js[^;]*|renderObjects? 3[^;]*|renderScene 3[^;]*|hides occlude[^;]*|\(anon\) xmas\/main.js[^;]*|renderer.renderBufferDirect stereo.js[^;]*|WebGLRenderer.renderBufferDirect[^;]*|update dream.js[^;]*|internalStep[^;]*|step cannon[^;]*)( ;|$)//g; s/^lg2_[a-z0-9]+ +[0-9]+s //' | cut -c1-${W:-460} | head -${N:-30}; done
