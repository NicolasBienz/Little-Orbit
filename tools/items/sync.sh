#!/bin/sh
# sync.sh      bring the lead's newest work into your branch (commit yours first with save.sh), then run up.sh reload
cd "$(dirname "$0")/../.." || exit 1
git checkout -q -- game.js index.html
git fetch -q origin claude/elegant-bardeen-b8wglg && git merge --no-edit FETCH_HEAD | tail -3
