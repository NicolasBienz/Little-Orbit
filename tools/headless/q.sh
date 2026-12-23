#!/bin/sh
# q.sh eval 'js' | q.sh shot out.jpg | q.sh reload | q.sh errs
case $1 in shot) curl -s -m 200 -X POST localhost:8770/shot -o $2;; eval) printf '%s' "$2" | curl -s -m 400 -X POST --data-binary @- localhost:8770/eval;echo;; file) curl -s -m 500 -X POST --data-binary @$2 localhost:8770/eval;echo;; *) printf '%s' "$2" | curl -s -m 400 -X POST --data-binary @- localhost:8770/$1;echo;; esac
