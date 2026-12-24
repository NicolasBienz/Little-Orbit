#!/bin/sh
# make the crops and pack them into models/ (run from the repo root): sh blender/crops/build.sh [name,...]
O=${OUT:-/tmp/crops_out}; mkdir -p $O; /tmp/bl/bin/python blender/crops/make_crops.py $O $1 | grep -v "^[0-9:|]\|INFO" || exit 1
for f in $(echo ${1:-wheat,sunflower,carrot,corn,pumpkin,potato,strawberry,tomato,pepper,lettuce,onion,apple,banana,cocoa,soil} | tr , " "); do node tools/pack_plain.mjs $O/$f.glb models/crop_$f.glb; done
ls -la models/crop_*
