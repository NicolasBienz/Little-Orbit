/* ---------- what the players of the Corner Store's city wear ---------- (13zy-cl-9city; the players: 13cp2-players-people, NPL.LOOK)
   W: id → {slot:[id,style,[colours]]}. Without `hat` they keep the hat of their look (hat, hatCol, hatDes there). The two in armour have none. */
if(typeof NPL!=='undefined'&&NPL.LOOK){
const W={
orla:{top:['tee','plain',['#f3f0e6']],bottom:['jeans','cuffed'],shoes:['sneaker','canvas',['#e8b84a']],back:['backpack','canvas',['#5c6647']]},
grit:{coat:['bomber','leather'],bottom:['jeans','black'],shoes:['sneaker','skate'],top:['tee','plain',['#5b5c63']]},
vex:{coat:['bomber','satin',['#23232a','#d8382e']],bottom:['jeans','black'],shoes:['sneaker','basket'],gloves:['gloves','driver']},
boom:{full:['dungarees','paint'],top:['tee','ringer',['#f08030']],shoes:['sneaker','canvas',['#23232a']]},
moss:{top:['tee','vneck',['#d9cdb4']],bottom:['jeans','classic',['#5a3a24']],neck:['scarf','aviator',['#7d4fb0']]},
fizz:{top:['tee','tiedye'],bottom:['jeans','patched'],shoes:['sneaker','slip']},
turn:{full:['dungarees','denim'],top:['tee','breton',['#f6f1e4','#8c1c2c']],gloves:['gloves','garden'],shoes:['sneaker','canvas',['#5a3a24']]},
clover:{top:['tee','plain',['#f6f1e4']],bottom:['skirt','tiers',['#2f6b3a']],shoes:['sneaker','court'],socks:['socks','frill']},
cog:{full:['dungarees','stripe'],top:['tee','plain',['#a9a7a2']],gloves:['gloves','leather'],neck:['scarf','bandana']},
volt:{coat:['bomber','varsity',['#24376e','#f2c230']],bottom:['jeans','classic'],shoes:['sneaker','basket',['#f2c230']]},
gizmo:{top:['tee','raglan',['#f6f1e4','#1f8a86']],bottom:['jeans','cuffed'],shoes:['sneaker','runner'],back:['backpack','rocket'],wrist:['watch','comic']},
plum:{coat:['bomber','open'],top:['tee','plain',['#24376e']],bottom:['jeans','classic'],shoes:['sneaker','court']},
fern:{full:['dungarees','flower'],top:['tee','breton'],shoes:['sneaker','canvas',['#2f6b3a']]},
dabs:{top:['tee','plain',['#ee7fa8']],bottom:['skirt','denim'],socks:['socks','tube'],shoes:['sneaker','skate'],face:['glasses','heart']},
coral:{top:['tee','breton'],bottom:['jeans','white'],shoes:['sneaker','slip'],face:['glasses','sun']},
mamma:{top:['tee','vneck',['#f6f1e4']],bottom:['skirt','swing',['#2f6b3a']],shoes:['sneaker','court'],wrist:['watch','gold']},
syrup:{coat:['bomber','quilt',['#5a3a24']],bottom:['jeans','classic'],neck:['scarf','tartan']},
snooze:{top:['tee','raglan',['#f6f1e4','#7d4fb0']],bottom:['jeans','classic',['#5b5c63']],socks:['socks','slouch'],neck:['scarf','chunky']},
baron:{coat:['bomber','satin',['#23232a','#d8a35a']],bottom:['jeans','black'],gloves:['gloves','leather',['#f6f1e4']],wrist:['watch','gold']},
zed:{full:['dungarees','cord',['#a8703c']],top:['tee','plain',['#d9cdb4']],back:['backpack','hike']},
wool:{top:['tee','plain',['#f6c3cf']],bottom:['skirt','tulle'],gloves:['gloves','wool',['#e8a0c0']],neck:['scarf','striped',['#e8a0c0','#f6f1e4']],socks:['socks','ribbed']},
loop:{top:['tee','tiedye'],bottom:['jeans','bell'],face:['glasses','round'],shoes:['sneaker','canvas',['#7d4fb0']]}};
for(const id in W)if(NPL.LOOK[id])NPL.LOOK[id].wear=W[id];
}
