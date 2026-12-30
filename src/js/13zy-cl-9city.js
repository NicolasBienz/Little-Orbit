/* ---------- what the players of the Corner Store's city wear ---------- (13zy-cl-9city; the players: 13cp2-players-people, NPL.LOOK)
   W: id → {slot:[id,style,[colours]]}. The old hat of their look (hat, hatCol, hatDes there) comes off. TinTank is a smith, NoodleKnight a page with a cook's headband: nobody wears armour in the city. */
if(typeof NPL!=='undefined'&&NPL.LOOK){
const W={
orla:{full:['overalls','road'],hat:['hardhat','miner'],shoes:['boots','work'],gloves:['workgloves','rigger'],back:['backpack','canvas',['#5c6647']]},
grit:{top:['flannel','plain'],coat:['denimjacket','sherpa'],bottom:['cargo','worker'],shoes:['boots','hiking'],gloves:['fingerless','worn'],hat:['cowboy','dusty']},
vex:{coat:['biker','studs'],top:['tank','plain',['#23232a']],bottom:['leather','studs'],shoes:['boots','black'],gloves:['fingerless','studs'],hat:['headscarf','bandana',['#23232a','#d8d2c4']]},
boom:{full:['overalls','aviator'],neck:['scarf','aviator',['#f08030']],shoes:['boots','black'],gloves:['driving','holes'],hat:['trapper','pilot']},
tank:{top:['henley','rolled'],bottom:['leather','laced'],shoes:['boots','steel'],gloves:['gauntlets','knight'],face:['beard','braid']},
moss:{coat:['capecoat','plum'],top:['turtle','fine',['#43206b']],bottom:['knickers','classic'],socks:['kneesocks','diamonds'],shoes:['loafer','velvet'],hat:['wizard','moss']},
fizz:{coat:['labcoat','splash'],top:['tee','tiedye'],bottom:['jeans','patched'],shoes:['sneaker','slip'],face:['eyegog','lab'],hat:['bucket','check']},
turn:{full:['dungarees','denim'],top:['flannel','plain'],gloves:['gardengloves','claws'],shoes:['welly','garden'],hat:['cowboy','straw']},
clover:{full:['dress','gingham'],shoes:['clogs','wood'],socks:['anklesocks','scallop'],hat:['sunhat','bonnet']},
cog:{full:['overalls','mechanic'],gloves:['workgloves','mechanic'],shoes:['boots','steel'],face:['moustache','brush'],hat:['newsboy','stripe']},
volt:{coat:['varsity','bolt'],top:['tee','plain',['#23232a']],bottom:['track','classic'],shoes:['sneaker','basket',['#f2c230']],hat:['headphones','studio']},
gizmo:{top:['waistcoat','plain'],bottom:['shorts','classic'],socks:['kneesocks','diamonds'],shoes:['smart','brogue'],face:['monocle','cogs'],back:['backpack','rocket'],wrist:['watch','comic'],hat:['silkhat','gear']},
plum:{top:['flannel','big'],bottom:['cargo','straps'],shoes:['boots','moc'],neck:['strapped','tape'],hat:['hardhat','yellow']},
fern:{full:['work','garden'],shoes:['welly','flower'],gloves:['gardengloves','leaves'],hat:['sunhat','garden']},
dabs:{full:['overalls','painter'],hat:['beret','painter'],gloves:['barehands','paint'],shoes:['clogs','painted']},
coral:{full:['work','fisher'],hat:['souwester','yellow'],shoes:['welly','yellow'],face:['beard','round']},
nood:{full:['story','page'],shoes:['fancyshoes','elf'],gloves:['gauntlets','knight'],hat:['chef','sushi']},
mamma:{full:['work','chef'],hat:['chef','pizza'],shoes:['clogs','leather']},
syrup:{full:['suit','checks'],shoes:['smart','spats'],face:['monocle','gold'],hat:['boater','candy']},
snooze:{full:['pyjamas','moons'],hat:['nightcap','moon'],shoes:['slippers','rabbit']},
baron:{full:['evening','tails'],shoes:['smart','patent'],gloves:['gloves','leather',['#f6f1e4']],hat:['silkhat','silk'],face:['moustache','curl']},
zed:{full:['work','explorer'],hat:['hardhat','dive'],shoes:['boots','hiking'],neck:['strapped','bino']},
wool:{top:['jumper','fairisle'],bottom:['longskirt','tiers'],socks:['woolsocks','fluffy'],shoes:['snowboots','pompon'],gloves:['woolgloves','pompon'],neck:['scarf','striped',['#e8a0c0','#f6f1e4']],hat:['beanie','flaps',['#e8a0c0','#f6f1e4','#f6f1e4']]},
loop:{full:['evening','ring'],shoes:['boots','black'],face:['cheeks','star'],hat:['silkhat','magic',['#b8202c','#201c2c','#f6f1e6']]}};
/* over a tall hat the name hangs higher: the hat's height over his head less .16 */const HT={moss:.12,snooze:.21,loop:.29,baron:.08,gizmo:.08,grit:.04,turn:.04,mamma:.03};
for(const id in HT)if(NPL.LOOK[id])NPL.LOOK[id].ht=HT[id];
for(const id in W)if(NPL.LOOK[id]){NPL.LOOK[id].wear=W[id];NPL.LOOK[id].hat='none';}
}
