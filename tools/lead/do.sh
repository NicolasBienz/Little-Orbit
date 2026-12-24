#!/bin/sh
# do.sh PORT file.json : real mouse and keys, steps read from a file
curl -s -m 100 -X POST --data-binary @"$2" localhost:$1/do; echo
