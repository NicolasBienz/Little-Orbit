#!/bin/sh
# hotone.sh file.js ... : re-evaluate function-only files in the open page
cd /tmp/tests; python3 hot.py "$@" > /tmp/hot1.js && node --check /tmp/hot1.js && ./q.sh file /tmp/hot1.js | cut -c1-600
