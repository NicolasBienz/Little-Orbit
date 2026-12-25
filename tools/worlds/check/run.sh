#!/bin/sh
# run.sh OUT.txt 'JS' 'JS' ...   one after the other in the test browser of UP_PORT, results in OUT.txt (start it with setsid nohup; ends with DONE)
O=$1; shift; : > "$O"; for j in "$@"; do timeout 280 sh "$(dirname "$0")/../../items/r.sh" eval "$j" >> "$O" 2>&1; echo >> "$O"; done; echo DONE >> "$O"
