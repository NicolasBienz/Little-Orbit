#!/bin/sh
# pic.sh out.jpg 'WEAR(...)' : one picture; loads the viewer first when it isn't there
cd "$(dirname "$0")/../.." || exit 1
sh tools/items/r.sh file tools/clothes/view.js >/dev/null; rm -f "$1"; python3 tools/items/ltl.py "$1" "$2"
