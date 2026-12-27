#!/bin/bash
# early.sh FILE|FOLDER...   something asked for further up than where it is made (let / const): the page stops there, and node --check does not see it. Silent when there are none. Whole game: 12 seconds
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; node $S/node_modules/eslint/bin/eslint.js -c $S/hr/early.config.mjs --no-ignore --no-warn-ignored "$@"
