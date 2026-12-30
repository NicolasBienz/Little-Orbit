#!/bin/sh
# sheets.sh folder id [style for the poses] : two pictures of a garment, every style from 4 sides (id.jpg) and one style in 16 poses from two sides (id-poses.jpg)
cd "$(dirname "$0")/../.." || exit 1
mkdir -p "$1"; st=${3:-}; [ -z "$st" ] && st=$(sh tools/items/r.sh eval "CLO.L['$2'].styles[0].id" | tr -d '"')
sh tools/items/r.sh eval "CLO.far0||(CLO.far0=CLO.far,CLO.far=T=>CLO.far0(T,window.FAR?true:false));1" >/dev/null # near shapes: the dolls stand far from the game camera
sh tools/clothes/pic.sh "$1/$2.jpg" "SHEET('$2',{wear:{shoes:['sneaker','court']},w:240,h:350,y:.68,dist:4.3})"
sh tools/clothes/pic.sh "$1/$2-poses.jpg" "POSES({[CLO.L['$2'].slot]:['$2','$st'],shoes:['sneaker','court']},{angs:[25,165],w:220,h:290,y:.68,dist:4.9})"
