#!/bin/sh
# aim.sh x y : turn the view with the mouse so that what is at screen x,y comes to the crosshair
R=tools/items/r.sh
f=$(sh $R eval 'String(360/Math.tan(camera.fov*Math.PI/360))')
python3 -c "
import math,subprocess,sys
f=$f;a=math.atan(($1-640)/f)/.0025;b=math.atan(($2-360)/f)/.0025
subprocess.run(['python3','tools/newcomer/mm.py',str(a),str(b)])"
