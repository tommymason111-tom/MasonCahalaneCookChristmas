cd $(dirname $0) && timeout 100 node --preserve-symlinks --preserve-symlinks-main c.mjs "$@" 2>&1 | grep -v "^    at \|simplifier\|ERR_MODULE\|^}" | cut -c1-${W:-420} | head -${N:-80}
