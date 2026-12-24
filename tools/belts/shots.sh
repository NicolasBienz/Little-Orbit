#!/bin/sh
# shots.sh out.jpg 'eye;target;fov|...' : pictures of the test lot, points in tiles across, tiles deep, metres up
python3 "$(dirname "$0")/../items/shots.py" "$1" "$(python3 -c "
import sys,json
print(json.dumps([[[float(n) for n in p.split(',')] for p in v.split(';')[:2]]+[float(v.split(';')[2])] for v in sys.argv[1].split('|')]))" "$2")" $3
