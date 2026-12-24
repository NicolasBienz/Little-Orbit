#!/bin/sh
# r.sh eval 'js' | r.sh file x.js | r.sh shot out.jpg (the page as it is) | r.sh errs | r.sh size 1280,720     (UP_PORT: another test browser)
P=${UP_PORT:-8771}
case $1 in shot) curl -s -m 200 -X POST localhost:$P/shot -o "$2";; eval) printf '%s' "$2" | curl -s -m 280 -X POST --data-binary @- localhost:$P/eval;echo;; file) curl -s -m 280 -X POST --data-binary @"$2" localhost:$P/eval;echo;; *) printf '%s' "$2" | curl -s -m 280 -X POST --data-binary @- localhost:$P/$1;echo;; esac
