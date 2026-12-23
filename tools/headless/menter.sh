#!/bin/sh
# straight to Lumbra with all the helpers; story at 'towers', nothing starts by itself
cd /tmp/tests; ./magin.sh | tail -1; for f in own cto pp mprep; do ./q.sh file $f.js; done; ./q.sh size 1280,720
