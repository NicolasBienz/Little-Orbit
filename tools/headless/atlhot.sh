#!/bin/sh
# atlhot.sh file.js ... : re-evaluate Atlantis files and build the city again
cd /tmp/tests; python3 hot.py "$@" > /tmp/hot.js && node --check /tmp/hot.js && ./q.sh eval "ATL_BLD.length=0;ATL_WR.length=0;ATL_PADS.length=0;1" >/dev/null && ./q.sh file /tmp/hot.js | cut -c1-600 && ./q.sh file atlre.js | cut -c1-900
