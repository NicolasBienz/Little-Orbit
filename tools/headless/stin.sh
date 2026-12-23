#!/bin/sh
# Lumbra from the very start, like a new player (first tick starts the prologue)
cd /tmp/tests; for f in start vclock plock pt; do ./q.sh file $f.js >/dev/null; done; ./q.sh eval "profile.mag=undefined;profile.leafDone=1;saveProfile();0"; for f in mag0 own climb cto cway story talk; do ./q.sh file $f.js | cut -c1-60 | tr '\n' ' '; done; ./q.sh eval "enterFP(magP('villa',.2,-13.2),null);SR(3)"
