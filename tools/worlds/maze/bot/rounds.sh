#!/bin/sh
# A scripted player fights the Maze's mini bosses with key and mouse events (hand.js), DEV=0. "W72" = won after 72 s, "L56:12" = lost, he had 12 health left.
#   sh tools/worlds/maze/bot/rounds.sh "king cook bones nest boxer" N weapon '{options}' 'JS run first'
#   weapon: mace, nodachi, cowboy (pistol), gc_pump...; none = water shot. Shooting: '{near:7,back:5,far:3,hold:1,cd:.3}'. Armour: 'profile.res.arknight=1;profile.clOn.ar="arknight"'
cd "$(dirname "$0")/../../../.." || exit 1
export DEV=0 UP_DIR=/tmp/t3 UP_WEB=8767 UP_PORT=8773; R="sh tools/items/r.sh"; D=tools/worlds/maze/bot
load(){ sh tools/items/up.sh reload | tail -1; n=0; until $R eval 1 2>/dev/null | grep -q 1 || [ $n -gt 60 ]; do sleep 2; n=$((n+1)); done; sleep 3
 for f in tools/worlds/go.js $D/b.js $D/walk.js $D/keys.js $D/face.js $D/play.js $D/aimn.js $D/hand.js $D/start.js $D/round.js; do $R file $f >/dev/null 2>&1; done; $R eval 'GOTO("maze",{fresh:1})' >/dev/null; [ -n "$1" ] && $R eval "$1" >/dev/null; }
load "$5"
for k in $1; do w=0; T=""; for i in $(seq $2); do x=$($R eval "ROUND('$k','$3',200,${4:-{\}})" | head -1)
 case "$x" in *DEAD*) w=$((w+1)); T="$T W$(echo "$x"|sed 's/.*"t":\([0-9.]*\).*/\1/')"; load "$5";; *EXC*) T="$T E"; load "$5";; *) T="$T L$(echo "$x"|sed 's/.*"t":\([0-9.]*\).*"boss":"[a-z]* \([0-9-]*\).*/\1:\2/')";; esac; done; echo "$k $3 wins $w/$2 $T"; done
