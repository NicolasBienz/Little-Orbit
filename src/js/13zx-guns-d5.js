/* ---------- the big guns, 5: standing, walking, running, and what moves by itself ----------
   GBG.move[id].idle = {breath:[metres, degrees, seconds], fidget: TRACK (now and then, every 7-14 s; anything breaks it off)} · walk / run = {pose: where it's held, bob:[side, up, roll, seconds a step], …}: gunGait(id,run,phase) → offset, phase in steps.
   GBG.tick[id](dt, g, S) after the tracks: barrels, the plate, the kettle. S = {on: the trigger is held, shot: a shot left this frame, n rounds left, mag, t}; it may set S.wait = 0..1, how far it is from being ready to fire (the barrels must turn first), and S.puff(point name, kind). */
{
const M=GBG.move,O=[0,0,0,0,0,0],GR=[[0,'grip','trigger']],R0=[[0,'grip','grip']],cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,T=(d,k,ev=[])=>({d,k:{R:GR,...k},ev});
const L=(...a)=>[[0,'fore','grip'],...a];
const F={
 /* he gives the plate a flick and watches it go round */
 lmgpan:T(2.6,{gun:[[0,O],[.5,[-.01,-.012,0,-3,4,14]],[1.7,[-.01,-.010,0,-3,5,15]],[2.6,O]],L:L([.25,'fore','grip'],[.62,'rim','point'],[.76,[.02,.17,.30],'point','out'],[1.0,[.10,.16,.36],'open'],[1.5,'fore','grip'],[2.6,'fore','grip']),mag:[[0,0],[.66,0],[1.9,720,'out'],[2.6,720]]},[[.66,'whirr']]),
 /* a pat on the ammunition bag, a shrug of the shoulder */
 lmgbelt:T(2.4,{gun:[[0,O],[.4,[0,-.014,0,3,0,-6]],[.55,[0,-.006,0,1,0,-4]],[.7,[0,-.014,0,3,0,-6]],[.85,[0,-.006,0,1,0,-4]],[1.4,[0,.012,-.02,-3,0,3]],[1.9,[0,-.006,0,1,0,0]],[2.4,O]],L:L([.36,[.08,-.10,.10],'flat'],[.52,[.09,-.13,.10],'flat'],[.67,[.08,-.10,.10],'flat'],[1.1,'fore','grip'],[2.4,'fore','grip']),carry:[[0,0],[1.3,0],[1.42,22,'out'],[1.6,0,'in'],[1.72,8],[1.84,0]]},[[.40,'pat'],[.68,'pat'],[1.6,'clack']]),
 /* he presses the magazine to be sure it sits */
 lmgtop:T(2.0,{gun:[[0,O],[.42,[0,-.004,0,-2,0,8]],[.60,[0,-.018,0,-1,0,5],'out'],[.9,[0,-.002,0,-2,0,7]],[2.0,O]],L:L([.40,'mag','open'],[.58,'mag','grip'],[.95,'mag','grip'],[1.4,'fore','grip'],[2.0,'fore','grip']),mag:[[0,0],[.58,0],[.68,-4],[.80,3],[.90,0]]},[[.60,'tick'],[.80,'tick']]),
 /* the wheel gets a spin, like a bicycle's */
 lmgsaw:T(2.6,{gun:[[0,O],[.5,[0,-.016,0,4,-6,-10]],[1.8,[0,-.014,0,4,-7,-11]],[2.6,O]],L:L([.45,[.05,.17,.20],'point'],[.60,[.04,.17,.30],'point','out'],[.95,[.12,.12,.34],'open'],[1.4,'fore','grip'],[2.6,'fore','grip']),saw:[[0,0],[.48,0],[2.2,1080,'out'],[2.6,1080]]},[[.48,'whirr']]),
 /* a tap on the glass: the needle jumps and falls back */
 lmgwater:T(2.6,{gun:[[0,O],[.5,[.01,-.012,0,3,8,12]],[1.8,[.01,-.010,0,3,8,13]],[2.6,O]],L:L([.50,[.10,.17,.12],'point'],[.62,[.07,.15,.12],'point','in'],[.72,[.10,.17,.12],'point'],[.84,[.07,.15,.12],'point','in'],[.96,[.11,.18,.13],'point'],[1.5,'fore','grip'],[2.6,'fore','grip']),needle:[[0,0],[.62,0],[.68,46,'out'],[.84,14],[.90,58,'out'],[1.3,-6],[1.6,4],[1.9,0]]},[[.62,'glass'],[.84,'glass'],[1.4,'gurgle']]),
 /* six clicks while he waits */
 lmgsix:T(2.4,{gun:[[0,O],[.5,[0,-.01,0,1,0,-3]],[.62,[0,-.004,0,0,0,0]],[1.6,[0,-.008,0,1,0,2]],[2.4,O]],barrels:[[0,0],[.40,0],[.50,60,'out'],[.74,60],[.84,120,'out'],[1.08,120],[1.18,180,'out'],[1.42,180],[1.9,360,'out']]},[[.46,'click'],[.80,'click'],[1.14,'click'],[1.5,'whirr']]),
 /* the stove pipe's flap squeaks: open, shut, looks at it, shut again */
 rktube:T(2.8,{gun:[[0,O],[.5,[0,.004,0,2,3,4]],[1.6,[0,.002,0,1,3,5]],[2.1,[0,-.012,0,0,0,0]],[2.8,O]],damper:[[0,0],[.5,40],[.8,28],[1.1,62],[1.5,62],[1.62,0,'in'],[1.72,9],[1.82,0]]},[[.3,'squeak'],[.95,'squeak'],[1.62,'clank']]),
 rkpoint:T(2.2,{gun:[[0,O],[.4,[0,.022,-.02,-4,0,0],'out'],[.62,[0,-.016,0,3,0,0],'in'],[.80,[0,.004,0,-1,0,0]],[2.2,O]],rocket:[[0,O],[.62,O],[.70,[0,0,0,5,0,0]],[.80,[0,0,0,-4,0,0]],[.90,[0,0,0,2.5,0,0]],[1.0,[0,0,0,-1.5,0,0]],[1.15,O]],body:[[0,{lean:0}],[.4,{lean:-5}],[.7,{lean:3}],[2.2,{lean:0}]]},[[.62,'thud']]),
 /* a little scale on the valves */
 rkfour:T(2.6,{gun:[[0,O],[.5,[0,.006,.02,-4,3,3]],[1.7,[0,.008,.02,-5,3,2]],[2.6,O]],v0:[[0,0],[.5,0],[.56,.022,'out'],[.70,0],[1.1,0],[1.16,.022,'out'],[1.4,0]],v1:[[0,0],[.7,0],[.76,.022,'out'],[.90,0],[1.1,0],[1.16,.022,'out'],[1.4,0]],v2:[[0,0],[.9,0],[.96,.022,'out'],[1.10,0]]},[[.56,'valve'],[.76,'valve'],[.96,'valve'],[1.16,'valve']]),
 /* the dish looks for something and finds it */
 rksteer:T(3.0,{gun:[[0,O],[.6,[0,-.006,0,1,4,3]],[2.2,[0,-.004,0,1,4,3]],[3.0,O]],dish:[[0,0],[.3,0],[.8,70],[1.1,70],[1.7,-60],[1.95,-60],[2.05,-52],[2.15,-60],[2.6,0]],stick:[[0,0],[.5,0],[.65,14],[.8,-12],[.95,0]]},[[.3,'servo'],[1.15,'servo'],[2.0,'blip']]),
 /* he shakes it: is there still some in there? */
 rkdrum:T(2.0,{gun:[[0,O],[.35,[0,.01,0,10,0,-8]],[.47,[0,-.012,.01,4,0,6]],[.59,[0,.012,0,11,0,-9]],[.71,[0,-.012,.01,4,0,6]],[.83,[0,.012,0,11,0,-9]],[1.1,[0,.0,0,6,0,0]],[2.0,O]],cyl:[[0,0],[1.1,0],[1.22,60,'out'],[2.0,60]]},[[.47,'rattle'],[.71,'rattle'],[1.16,'click']]),
 rkonce:T(2.4,{gun:[[0,O],[.5,[0,.0,0,2,-10,-6]],[1.6,[0,.002,0,2,-11,-7]],[2.4,O]],sight:[[0,0],[.7,0],[.80,-70,'in'],[1.0,-70],[1.14,0,'out'],[1.2,-10],[1.28,0]]},[[.80,'tick'],[1.14,'tick']]),
 /* the shark yawns, looks round to see who saw it */
 rkshark:T(3.2,{gun:[[0,O],[.6,[-.05,-.03,.22,6,52,2]],[2.5,[-.05,-.028,.22,6,56,-2]],[3.2,O]],jaw:[[0,0],[.3,0],[.9,32,'io'],[1.3,34],[1.6,0,'in'],[1.7,5],[1.78,0]],eyes:[[0,0],[1.8,0],[1.92,16],[2.3,16],[2.42,-16],[2.8,-16],[2.95,0]]},[[.4,'yawn'],[1.6,'chomp']])};
/* w = how heavy it is, 0..1: heavy ones breathe deep, swing wide and slow */
const W={lmgpan:.45,lmgbelt:.55,lmgtop:.4,lmgsaw:.5,lmgwater:.85,lmgsix:1,rktube:.6,rkpoint:.45,rkfour:.95,rksteer:.6,rkdrum:.4,rkonce:.3,rkshark:.75};
for(const id in F){const w=W[id],b=!!GBG.rockets[id];M[id].w=w;M[id].idle={breath:[.003+.004*w,.5+.7*w,3.4+w],fidget:F[id]};
 M[id].walk={pose:[0,-.006*w,0,-1.5*w,0,0],bob:[.008+.008*w,.006+.007*w,1+1.6*w,.50+.06*w]};
 M[id].run={pose:b?[-.03,-.075,-.05,26,-6,18]:[-.05,-.075,-.02,-14,46-18*w,12],bob:[.020+.012*w,.018+.012*w,3+3*w,.34+.05*w]};}
/* the step: he sways to the side of the foot that's down, twice as often up and down, and the heavy end arrives a little late */
window.gunGait=(id,run,ph,k=1)=>{const G=M[id][run?'run':'walk'],[x,y,r]=G.bob,a=ph*Math.PI,late=a-.5-.5*(M[id].w||0),s=Math.sin(a),u=Math.abs(Math.cos(a)),p=G.pose;return[p[0]+x*s*k,p[1]+y*(u*u*1.6-.8)*k,p[2]+(run?.008*Math.cos(2*a)*k:0),p[3]+r*.8*Math.cos(2*late)*k,p[4]+r*.7*Math.sin(late)*k,p[5]-r*Math.sin(late)*k];};
/* ---- by themselves ---- */
const st=(g,o)=>g.userData.tk||(g.userData.tk=o),part=(g,n,v)=>gunPart(g,n,v);
GBG.tick={
 /* one notch a shot, and the plate wobbles as it stops */
 lmgpan(dt,g,S){const s=st(g,{a:0,v:0,to:0});if(S.shot)s.to+=360/24;const d=s.to-s.a;s.v+=(d*900-s.v*34)*dt;s.a+=s.v*dt;if(S.free)return;if(Math.abs(d)>.05||S.on)part(g,'mag',s.a%360);},
 /* the wheel at the back is driven by the shots and runs on for a while */
 lmgsaw(dt,g,S){const s=st(g,{a:0,v:0});if(S.shot)s.v=Math.min(1500,s.v+260);s.v*=Math.exp(-dt*(S.on?.3:1.3));if(s.v<8)s.v=0;s.a+=s.v*dt;if(!S.free&&s.v)part(g,'saw',s.a%360);},
 /* it boils: the more he shoots the higher the needle, over 1 it steams and whistles, and he can go on (it's only tea) */
 lmgwater(dt,g,S){const s=st(g,{h:0,p:0,c:0,cv:0});if(S.shot)s.h=Math.min(1.25,s.h+.011);else if(!S.on)s.h=Math.max(0,s.h-dt*.10);s.p-=dt;if(s.h>.45&&s.p<0&&S.puff){s.p=.42-.30*cl((s.h-.45)/.7);S.puff('steam',s.h);}S.whistle=cl((s.h-.85)/.3);if(!S.free)part(g,'needle',cl(s.h/1.25)*250+(s.h>.6?Math.sin(S.t*47)*7*s.h:0));},
 /* half a second to get going, two to stop; they only fire when they turn fast enough, and the pitch of the hum is S.spin */
 lmgsix(dt,g,S){const s=st(g,{a:0,v:0});const w=S.on||S.aim;s.v+=((w?1:0)-s.v)*(1-Math.exp(-dt*(w?6.5:1.5)));if(!w&&s.v<.02)s.v=0;s.a=(s.a+s.v*1500*dt)%360;S.wait=cl((.86-s.v)/.86);S.spin=s.v;if(!S.free||s.v)part(g,'barrels',s.a);},
 /* the bird in the tube looks where you look */
 rksteer(dt,g,S){const s=st(g,{a:0});if(!S.free){s.a+=dt*(S.view?160:26);part(g,'dish',S.view?Math.sin(S.t*5)*30:Math.sin(s.a/40)*24);if(S.view)part(g,'stick',cl((S.bank||0)*40,-24,24));}},
 /* its eyes follow what's in front of it, and it blinks its jaw when somebody comes near */
 rkshark(dt,g,S){const s=st(g,{e:0,to:0,t:1});s.t-=dt;if(s.t<0){s.t=.7+Math.random()*2.4;s.to=S.foe!=null?cl(S.foe*40,-18,18):Math.random()<.5?0:(Math.random()*2-1)*16;}s.e+=(s.to-s.e)*Math.min(1,dt*16);if(!S.free)part(g,'eyes',s.e);}};
}
