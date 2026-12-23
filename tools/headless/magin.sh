#!/bin/sh
cd /tmp/tests; for f in start vclock plock pt mag0; do ./q.sh file $f.js | cut -c1-300; done; ./q.sh errs | head -5
