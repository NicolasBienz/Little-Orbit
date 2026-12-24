#!/bin/sh
# bgsheet.sh port out.jpg cols from to : the pictures the bot took, as a sheet
cd /home/user/Little-Orbit; export UP_PORT=$1; set -- $2 $3 $4 $5; L=""; for i in $(seq $3 $4); do L="$L BGET($i)"; done; timeout 50 sh tools/items/war/bsheet.sh $1 $2 $L
