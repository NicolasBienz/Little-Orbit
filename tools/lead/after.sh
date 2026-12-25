#!/bin/sh
# after a merge: lint, build, check the code (about 30 s)
cd "$(dirname "$0")/../.." || exit 1
(sh tools/lead/lint.sh | tail -${1:-3}) & python3 build.py | tail -1; cp game.js /tmp/m.mjs; node --check /tmp/m.mjs && echo syntax ok; wait
