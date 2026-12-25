#!/bin/sh
# save.sh "message"     commit your work and push it to YOUR branch. The two generated files (game.js, index.html) are put back first: only the lead commits those.
cd "$(dirname "$0")/../.." || exit 1
B=$(git rev-parse --abbrev-ref HEAD)
case $B in main|HEAD|claude/elegant-bardeen-b8wglg) echo "you are on '$B': switch to your own branch first"; exit 1;; esac
git checkout -q -- game.js index.html
git add -A src models images sounds blender tools
git add -u build.py   # the build itself, when you changed it
git commit -q -m "$1" && git push -q -u origin "$B" && git log --oneline -1
