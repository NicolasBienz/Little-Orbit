/* ---------- Mecharis' goods out in the world ----------
   MCT_ORD: what other planets order from your works, on their own boards (kit PW). An order only comes up when you have a plot and the rank to make the thing, and it pays more than a Sell box: worth x 1.7 plus a delivery fee. [good, how many at least, at most, how it's called, icon]
   Penny's shop (MSHOPS.mecharis) also sells what goes into your machines, as far as your rank opens it (tiers 1 to 3): dear, for when a line is short of a few. */
var MCT_ORD={
 mining:[['tube',8,24,'Pipes for the pump'],['lantern',4,12,'Lanterns for the tunnels'],['bolts',40,120,'Bolts for the pit props'],['cable',8,24,'Cable for the lift']],
 store:[['plate',20,60,'Metal sheets for a facade'],['glass',20,60,'Glass for shop windows'],['frame',4,14,'Frames for a tower'],['cable',10,30,'Cable for the neon'],['circuit',6,18,'Circuits for a screen']],
 pip:[['gear',4,12,'Gears for the tractor'],['tube',8,20,'Pipes for the garden'],['spring',8,24,'Springs for the henhouse door'],['lube',10,24,'Oil for the squeaky mill']],
 bolon:[['plate',10,30,'Trays for the kitchen'],['glass',12,36,'Glasses for the bar'],['spring',10,24,'Springs for hotel beds'],['rubber',12,30,'Rubber for the go-karts']],
 atlantis:[['prism',6,18,'Glass eyes for the lighthouse'],['rubber',10,28,'Rubber for diving suits'],['tube',8,24,'Pipes for the air pump']],
 noir:[['clock',2,8,'Clocks that are never late'],['lantern',4,12,'Lamps for dark corners'],['wire',30,80,'Wire for the telephones']],
 sparta:[['steel',12,40,'Steel for shields'],['spring',10,30,'Springs for the catapult'],['bolts',50,150,'Bolts for the barracks']],
 maze:[['lantern',4,12,'Lanterns for lost people'],['clock',2,8,'Clocks for the timekeeper']],
 magic:[['prism',6,18,'Cut quartz for a wand'],['glass',12,40,'Bottles for potions'],['clock',2,8,'A clock for the endless night']]};
var mctCan=k=>{const g=MCF_GOODS[k];return!!g&&!!profile&&(CREATIVE||!!(mcfS().own.length&&mcfRank()>=g.r));};
for(const w in MCT_ORD){const D=PW.W[w];if(!D||!D.board)continue;PW.def(w,{board:{tpl:[{id:'mech',r:1,w:.7,on:()=>MCT_ORD[w].some(o=>mctCan(o[0])),make(rnd){const L=MCT_ORD[w].filter(o=>mctCan(o[0])),[k,a,b,t]=L[Math.floor(rnd()*L.length)]||MCT_ORD[w][0],up=CREATIVE?1:Math.min(1,.25+(mcfRank()-MCF_GOODS[k].r)*.25),n=Math.max(a,Math.round(a+(b-a)*up*(.6+.4*rnd()))),f=PW.fair(w,1.5);return{t,ic:k,need:{[k]:n},pay:{cr:Math.round((FAC_GOODS[k].w*n*1.7+f.cr)/10)*10,pts:f.pts}};}}]}});}
{const S=MSHOPS.mecharis,own=S.res.slice();Object.defineProperty(S,'res',{configurable:true,enumerable:true,get(){return[...own,...Object.keys(MCF_GOODS).filter(k=>MCF_GOODS[k].tier>=1&&MCF_GOODS[k].tier<=3&&!own.includes(k)&&mctCan(k))];}});}
