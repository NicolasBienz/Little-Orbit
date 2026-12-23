#!/bin/sh
# load the helpers and go to Atlantis
cd /tmp/tests; for f in start vclock plock pt atl0 atlre; do ./q.sh file $f.js | cut -c1-300; done; ./q.sh errs | head -5
