#!/bin/bash
# show.sh FILE [chars]: the numbers, short
sed -E 's#https://cdn[^ ]*/three.module.js#3#g; s#https://cdn[^ ]*cannon[^ ]*#cannon#g; s# (renderer.render stereo.js:87|WebGLRenderer.render 3:29998|renderObjects 3:30446|renderScene 3:30298|sm.render quality.js:503|base quality.js:502)##g' "$1" | cut -c1-${2:-900}
