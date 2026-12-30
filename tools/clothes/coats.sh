#!/bin/sh
# coats.sh : numbers of every coat of 13zy-cl-4coats.js in the test browser (tools/items/up.sh): corners, fabrics, ms, errors; "!" = over 12,000 corners or 24 fabrics
# coats.sh pics [id ..] : contact sheets (styles x 4 sides, and 8 poses x 2) to tools/lead/open/cl-coats/
# coats.sh fit id style : hidden skin sticking out, pixels per pose
cd "$(dirname "$0")/../.."
IDS="denimjacket biker trench raincoat puffer duffle parka blazer tweed woolcoat varsity aviator windbreaker labcoat capecoat kimono explorer"
O=tools/lead/open/cl-coats
R="sh tools/items/r.sh"
case "$1" in
pics) shift; mkdir -p $O; $R eval "(CLO.far=()=>{},1)" >/dev/null
 for i in ${@:-$IDS}; do
  sh tools/clothes/pic.sh $O/$i.jpg "WEAR(CLO.L['$i'].styles.flatMap(s=>[20,-90,180].map(ang=>({wear:{coat:['$i',s.id],top:['tee','breton'],bottom:['jeans','classic']},skin:'#e8b98a',ang}))),{cols:6,w:250,h:310,y:.64,dist:3.7})"
  sh tools/clothes/pic.sh $O/$i-poses.jpg "POSES({coat:['$i',CLO.L['$i'].styles[0].id],top:['tee','breton'],bottom:['jeans','classic']},{poses:['stand','run1','sit','crouch','walk3','up'],angs:[25,205],w:230,h:270,dist:4.0,y:.62})"
 done;;
fit) $R eval "JSON.stringify(FIT({coat:['$2','$3'],top:['tee','plain'],bottom:['jeans','classic']}))";;
*) for i in $IDS; do $R eval "(()=>{const E=console.error;return CLO.L['$i'].styles.map(s=>{let m='';console.error=(...a)=>m+=a.map(x=>x&&x.message||x).join(' ').slice(0,160);const g=CLO.geo('$i',s.id);console.error=E;return '$i '+s.id+' '+g.n+' '+g.F.length+' '+(g.ms|0)+(g.n>12000||g.F.length>24?' !':'')+(m?' ERROR '+m:'');}).join('\n');})()"; done;;
esac
