#!/bin/sh
# names used but never defined, and names declared twice (13 s): sh tools/lead/lint.sh
exec node --max-old-space-size=3000 "$(dirname "$0")/lint.mjs"
