/* TABLE(ids) a row for each weapon (after go.js, dummy.js, SPOT()): click = damage a second at one dummy · far = the same with the dummy 4 m off · crowd = at five round him (60 degrees apart, 1.3 m) · reach = the furthest a light blow lands (from his chest to the skin of a dummy .45 thick)
   heavy = damage of the fully charged blow / seconds of charging and striking, and its damage a second · st = stamina a second while clicking (he gets back 3 or so) · air, dash = damage of one */
window.TABLE=(ids=WPN.ids)=>{const r=renderer.render;renderer.render=()=>{};const D=1/60,sum=()=>DUM.L.reduce((a,x)=>a+x.dmg,0),out=[];const calm=()=>{SWH.on=false;WPN.A=null;for(let i=0;i<25;i++)STEP(1,D);};
 const run=(P,secs=6)=>{calm();DUM(P);const q=fp.p.clone(),f=fp.f.clone();let st=0;for(let t=0;t<secs;t+=D){NEED.st=staMax();PRESS(1);SWH.on=false;STEP(1,D);st+=Math.max(0,staMax()-NEED.st);fp.p.copy(q);}const s=sum()/secs;fp.f.copy(f);TABLE.st=st/secs;return s;};
 try{for(const id of ids){const W=WPN.W[id];if(!W.combo)continue;HOLD(id);const one=run([[0,1.3]]),st=TABLE.st,far=run([[0,4]]),crowd=run([[0,1.3],[60,1.3],[-60,1.3],[120,1.3],[-120,1.3]]);
  let reach=0;for(let m=.8;m<8;m+=.1){calm();DUM([[0,m]]);const q=fp.p.clone(),n=W.many;let k=0;NEED.st=staMax();WPN.start('c0');if(!n)WPN.A.at.noStep=1;for(let t=0;t<.9;t+=D){STEP(1,D);}fp.p.copy(q);if(DUM.L.length)reach=m-.45;else if(m>reach+1.1)break;}
  const one1=kind=>{const o=WPLAY(id,kind,{P:[[0,1.3]],hold:Math.round(((W.heavy&&W.heavy.charge||.4)+.35)*60*2)});return[DUM.L.reduce((a,x)=>a+x.dmg,0),o];};
  let H=['-','-'];if(W.heavy){const[d,o]=one1('heavy'),t=.12+(W.heavy.max||1)+o.dur;H=[d.toFixed(1)+' / '+t.toFixed(2)+' s',(d/t).toFixed(1)];}
  const X={};for(const k of['air','dash'])X[k]=W[k]?one1(k)[0].toFixed(1):'-';
  out.push([id,one.toFixed(1),far.toFixed(1),crowd.toFixed(1),reach.toFixed(1),H[0],H[1],st.toFixed(1),X.air,X.dash].join(' | '));}}finally{renderer.render=r;SWH.on=false;DUM([]);}
 return'weapon | click | far | crowd | reach | heavy | heavy a second | st | air | dash\n'+out.join('\n');};'TABLE'
