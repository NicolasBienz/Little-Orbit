#!/bin/sh
cd /tmp/tests; (timeout 100 ./menter.sh | tail -1); for f in climb cto story talk bossbot; do ./q.sh file $f.js | tr '\n' ' '; done
