/* ---------- the big guns, 7: numbers ----------
   GBG.num[id] = the fields GUN.add wants besides the model and the tracks. dmg a round, rate rounds a second, reach [all of it to, half of it at] metres, kick degrees up / side, metres back, seconds to settle, pattern = side steps of a long burst (the same every time: it can be learned),
   slow = how much of his walking speed is left, wait = seconds before the first shot. A rocket's dmg is in the middle of R metres; v m/s, g fall, turn radians a second for the one you steer.
   All machine guns give about 12 a second. What sets them apart is everything else: rounds, how steady, how fast he walks, how long the reload takes. */
{
const lmg=(n,rank,price,dmg,rate,mag,slow,up,hip,reach,pattern,o={})=>({n,cls:'lmg',ammo:'belt',auto:1,load:'belt',rank,price,dmg,rate,mag,slow,reach,pellets:1,pierce:1,spread:{hip,aim:hip*.32,move:hip*1.5},kick:{up,side:up*.45,back:.018,settle:.16,pattern},aim:{fov:48},...o});
const rk=(n,rank,price,dmg,Rm,rate,mag,slow,v,o={})=>({n,cls:'rocket',ammo:'rocket',auto:0,load:'rocket',rank,price,dmg,R:Rm,rate,mag,slow,v,g:0,reach:[60,60],spread:{hip:1.1,aim:.25,move:2.2},kick:{up:5,side:.6,back:.09,settle:.5,pattern:[0]},aim:{fov:46},...o});
GBG.num={
 lmgtop:lmg('Banana Clip',4,41000,1.70,7.1,30,.74,.62,1.5,[34,70],[0,.4,-.3,.5,-.5,.2],{load:'mag'}),
 lmgpan:lmg('Dinner Plate',5,49000,1.55,7.7,47,.70,.55,1.9,[30,60],[0,.3,.6,.3,-.3,-.6,-.3],{load:'mag'}),
 lmgbelt:lmg('Carry-On',6,60000,1.20,10,100,.68,.50,2.2,[28,58],[0,.5,.5,-.5,-.5,.2]),
 lmgsaw:lmg('Table Saw',7,71000,.85,14.3,120,.66,.44,2.3,[22,46],[0,-.3,-.6,-.3,.4,.7,.3]),
 lmgwater:lmg('Kettle',8,90000,1.45,8.3,200,.50,.30,1.6,[36,75],[0,.2,-.2]),
 lmgsix:lmg('Merry-go-round',10,140000,.60,20,300,.42,.22,1.9,[24,50],[0,.2,.3,.2,-.2,-.3],{wait:.35}),
 rkonce:rk('One-Shot Wonder',4,29500,16,3.5,1,1,.86,26),
 rktube:rk('Stovepipe',5,45000,16,3.5,1.2,1,.76,24),
 rkpoint:rk('Turnip',6,53000,18,3.2,1.3,1,.80,30,{g:2.2}),
 rkdrum:rk('Popcorn',6,60000,7,2.4,2.4,6,.78,17,{load:'one',g:11,reach:[26,26]}),
 rkshark:rk('Big Bite',8,88000,24,3.8,1,1,.66,20),
 rksteer:rk('Carrier Pigeon',9,110000,18,3.5,1,1,.72,13,{turn:2.1,T:9}),
 rkfour:rk('Quartet',10,125000,11,2.8,2.4,4,.56,25,{load:'one'})};
/* the name is written once, with the model */
for(const id in GBG.num){const N=GBG.num[id],D=GBG.def[id];if(D&&D.n)N.n=D.n;const M=GBG.move[id];if(M)N.reloadTime=[M.reload.d,M.empty.d];N.dps=+(N.cls==='lmg'?N.dmg*N.rate:N.dmg*N.mag/(N.mag/N.rate+M.reload.d)).toFixed(1);}
/* somebody pulls the trigger of a bazooka: the engine calls this at the event 'shot' */
GBG.launch=(id,p,dir,o={})=>{const N=GBG.num[id];return RKT.fire({k:id,p,v:dir.clone().normalize().multiplyScalar(N.v).addScaledVector(p.clone().normalize(),N.g>6?3.4:0),dmg:N.dmg,R:N.R,g:N.g,turn:N.turn,T:N.T||6,...o});};
}
