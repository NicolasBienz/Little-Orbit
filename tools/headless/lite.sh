#!/bin/sh
# the helpers without going anywhere
cd /tmp/tests; for f in start vclock plock pt own; do ./q.sh file $f.js | cut -c1-200; done; ./q.sh errs | head -5
