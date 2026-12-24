#!/bin/sh
# batk.sh port size out.jpg ['{options}'] : the attack of that size as a strip of six pictures
cd /home/user/Little-Orbit; export UP_PORT=$1; timeout 40 sh tools/items/r.sh eval "BATS($2)"; O=${4:-\{\}}; timeout 50 sh tools/items/war/bsheet.sh $3 3 "BATP(-.8,$O)" "BATP(-.4,$O)" "BATP(-.12,$O)" "BATP(0,$O)" "BATP(.12,$O)" "BATP(.5,$O)"
