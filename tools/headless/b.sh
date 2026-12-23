#!/bin/sh
# build, check, reload the open test browser
cd /home/claude/little-orbit && python3 build.py | tail -1 && python3 tools/test_build.py && node --check /tmp/m.mjs && /tmp/tests/q.sh reload
