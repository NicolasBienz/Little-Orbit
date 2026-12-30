#!/bin/sh
# keep.sh dir id bottom,style posestyle : a garment's two contact sheets into dir (id.jpg: styles x 4 sides, id-poses.jpg)
cd "$(dirname "$0")/../.." || exit 1
B=$(echo "${3:-jeans,classic}" | sed "s/,/','/");mkdir -p "$1"
sh tools/clothes/pic.sh "$1/$2.jpg" "SHEET('$2',{wear:{bottom:['$B']},w:220,h:300,y:.80,dist:3.6})"
sh tools/clothes/pic.sh "$1/$2-poses.jpg" "POSES({[CLO.L['$2'].slot]:['$2','$4'],bottom:['$B']},{w:210,h:290})"
