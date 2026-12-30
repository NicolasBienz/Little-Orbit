#!/bin/sh
b=${1:-left}; sh tools/items/r.sh do "[[\"down\",\"$b\"],[\"js\",\"STEP(2)\"],[\"up\",\"$b\"],[\"js\",\"STEP(${2:-10})\"]]" >/dev/null
