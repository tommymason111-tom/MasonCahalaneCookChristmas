# pack.sh <ids> : the new shapes (and pictures) into the game's files
S=/path/to/work; LIB=/path/to/libs; cd $S/lisa
for p in "$@"; do x=""; case $p in tommy|paul|sophie|joan|michael|lisa|charli|karen|jimmy) x="${p}_col90.webp ${p}_nrm90.webp";; esac; MESHOPT=$LIB/meshoptimizer/package node --no-warnings enc.mjs src/$p.glb ${D:-p}_$p out_$p.glb $x && cp out_$p.glb $S/fix/assets/family/$p.glb; done
