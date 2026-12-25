/* ---------- Inkwell: the stake-out (13s9j) ----------
   A fourth kind of case (C.kind 'watch', from rank 3): something's gone, and at night somebody comes back and tries the door. The trace is their build ('shape', like the ransom's), so the engine (13s6) stays as fair as it is.
   A dark doorway across from the door → you look out through the blinds: they open where the mouse is. People come by one after another (ACT: walk past, do up a shoe, lean on the lamp, knock and are let in); one of them ('try') shines a torch round first and then tries the handle.
   Click on them at the handle. If the blinds stand open near them while they look round they walk on; a click on somebody else closes the blinds for a moment. Either way they come back: nobody can lose this, only wait longer.
   SKO.R = what's running {t, W walker, n, k how wide open, shut}; tests: SKO.test=true stops the clock, SKO.step(dt), SKO.R. */
var SKO={R:null,test:false};
INRT.gone_watch=['!worry {ob}. Gone. And that’s not the worst. At night somebody comes and tries my door. I hear the handle.','!shock They took {ob}, and now they come back! Every night! The handle goes down, and up, and then nothing. I’ve stopped sleeping. I just listen.'];
INR.KN.watch=()=>' And if you want to see who tries the door: there’s a dark doorway just over there.';
{const{S:st,F,K,P,W,H}=INRD.kit,S=()=>INR.S(),DX=470,DW=112,GY=452,KIND=['tall','broad','round','slim','short'];let bg=null,raf=0,last=0;
/* the street from the doorway: a wall, the door, the lamp, wet cobbles */
const back=()=>{if(bg)return bg;bg=document.createElement('canvas');bg.width=W;bg.height=H;const x=bg.getContext('2d'),r=INRC.rnd(71);x.lineJoin=x.lineCap='round';x.fillStyle='#8f8b84';x.fillRect(0,0,W,GY);
 for(let j=0;j*30<GY;j++)for(let i=-1;i*74<W;i++)if(r()<.34){x.beginPath();x.rect(i*74+(j%2)*37+4,j*30+4,64,21);st(x,1.6,'#6d6a66');}
 for(const a of[140,770]){x.beginPath();x.rect(a-62,96,124,170);F(x,K);for(const[p,q]of[[-52,106],[4,106],[-52,186],[4,186]]){x.beginPath();x.rect(a+p,q,48,70);F(x,'#2b2b31');}x.beginPath();x.rect(a-76,266,152,14);F(x,P);st(x,4);}
 /* the lamp's light */x.beginPath();x.moveTo(652,60);x.lineTo(430,GY);x.lineTo(880,GY);x.closePath();F(x,'rgba(242,239,230,.5)');
 x.beginPath();x.rect(DX-DW/2-16,176,DW+32,GY-176);F(x,P);st(x,5);x.beginPath();x.rect(DX-DW/2-30,158,DW+60,20);F(x,P);st(x,5);
 x.fillStyle='#5d5c60';x.fillRect(0,GY,W,H-GY);for(let j=0;j<5;j++)for(let i=0;i<22;i++){x.beginPath();x.ellipse(i*48+(j%2)*24,GY+22+j*24,20,8,0,0,7);st(x,2,'#2b2b31');}
 x.beginPath();x.moveTo(0,GY);x.lineTo(W,GY);st(x,6);x.beginPath();x.rect(645,52,13,GY-46);F(x,K);x.beginPath();x.moveTo(622,54);x.lineTo(682,54);x.lineTo(668,22);x.lineTo(636,22);x.closePath();F(x,K);x.beginPath();x.ellipse(652,58,22,7,0,0,7);F(x,'#fff');return bg;};
/* the door: o 0 shut .. 1 open, h how far the handle's down */
const door=(x,o,h)=>{const a=DX-DW/2,w=DW*(1-o*.72);x.beginPath();x.rect(a,180,DW,GY-180);F(x,o>0?'#fff':K);x.beginPath();x.rect(a,180,w,GY-180);F(x,'#3a3a41');st(x,5);if(o<.5){for(const q of[196,320]){x.beginPath();x.rect(a+14,q,w-28,104);st(x,3,'#8f8b84');}}const u=a+w-20;x.beginPath();x.arc(u,316,6,0,7);F(x,P);x.beginPath();x.moveTo(u,316);x.lineTo(u-20,316+h*13);st(x,6,P);};
const Z=1.62,fig=(x,k,a,o={})=>{x.save();x.translate(a,GY+22-78*Z*(o.sq||1));x.scale(Z,Z*(o.sq||1));if(o.lean){x.translate(0,78);x.rotate(o.lean);x.translate(0,-78);}for(let i=0;i<8;i++){x.save();x.translate(Math.cos(i*.785)*1.8,Math.sin(i*.785)*1.8);INRD.shape(x,k,'#d8d4ca');x.restore();}INRD.shape(x,k,'#1f1f24');
 if(o.arm){x.beginPath();x.moveTo(6,8);x.lineTo(...o.arm);st(x,13,'#d8d4ca');st(x,9,'#1f1f24');}
 x.restore();};
/* what they do when they've reached their place: [seconds, where they stop] */
const ACT={pass:[0,DX],lace:[3.2,DX+20],lamp:[3.6,712],knock:[2.6,DX],try:[5.2,DX+4]};
const next=()=>{const R=SKO.R,r=R.r,C=R.C,t=R.wait>=R.due;let a=t?'try':['pass','lace','lamp','knock'][Math.floor(r()*4)];if(a===R.was&&a!=='try')a=a==='pass'?'lace':'pass';R.was=a;R.wait=t?0:R.wait+1;if(t)R.due=1+Math.floor(r()*2);const s=r()<.5?1:-1;R.W={a,k:a==='try'?C.S.shape[0]:KIND[Math.floor(r()*5)],s,x:s>0?-70:W+70,v:120+r()*50,p:0,t:0,ph:r()*6};};
const say=(t,s=2.6)=>{const R=SKO.R;R.ft=t;R.ftt=s;foot();},foot=()=>{const f=$('inrLens')?.querySelector('.ft');if(f)f.innerHTML=SKO.R?.ft||'Move the blinds with the mouse · click on whoever tries the door';};
SKO.step=dt=>{const R=SKO.R;if(!R)return;const M=INR.lens.M();R.t+=dt;if(R.ftt>0&&(R.ftt-=dt)<=0){R.ft='';foot();}if(R.won){R.k=Math.min(1,R.k+dt*2);return;}
 if(R.shut>0)R.shut-=dt;R.k+=((R.shut>0?0:1)-R.k)*Math.min(1,dt*9);const w=R.W;if(!w){if((R.gap-=dt)<=0)next();return;}
 const[T,to]=ACT[w.a];if(w.p===0){w.x+=w.s*w.v*dt;if(T&&(to-w.x)*w.s<=0){w.x=to;w.p=1;w.t=0;}}else if(w.p===1){w.t+=dt;
  if(w.a==='try'){if(w.t<2.2&&w.t>.5&&R.k>.5&&Math.hypot(M.mx-w.x,M.my-330)<150){w.p=2;w.v=210;R.wait=0;say('They saw the blinds move. Mouse away when the torch comes round');}else if(w.t>2.2&&Math.floor((w.t-dt)*1.6)!==Math.floor(w.t*1.6)){try{sample('foley-paper-slide',{g:.22,rate:.6});}catch(e){}}}
  if(w.a==='knock'&&!w.kn&&w.t>.4){w.kn=1;try{for(let i=0;i<3;i++)sample('pop-large-in',{g:.12,rate:.55,at:(actx?.currentTime||0)+i*.22});}catch(e){}}
  if(w.t>=T){if(w.a==='knock')R.W=null,R.gap=1;else w.p=2;}}else w.x+=w.s*w.v*dt;
 if(R.W&&(w.x<-90||w.x>W+90)){R.W=null;R.gap=.7+R.r()*.8;}};
const paint=x=>{const R=SKO.R;if(!R)return;const M=INR.lens.M(),w=R.W;x.save();x.lineJoin=x.lineCap='round';x.drawImage(back(),0,0);const tr=w?.a==='try'&&w.p===1&&w.t>2.2,kn=w?.a==='knock'&&w.p===1;door(x,kn&&w.t>1.2?Math.min(1,(w.t-1.2)*3):0,tr||R.won?.5+.5*Math.sin(R.t*9):0);
 if(w&&!(kn&&w.t>2.2)){const o={},y=w.p!==1?Math.abs(Math.sin(w.x*.055+w.ph))*7:0;if(w.p===1){if(w.a==='lace')o.sq=1-.3*Math.min(1,w.t*4,(ACT.lace[0]-w.t)*4);if(w.a==='lamp')o.lean=-.13*Math.min(1,w.t*3);if(w.a==='knock')o.arm=[24,-20+(w.t<1.1?Math.sin(w.t*20)*5:0)];if(w.a==='try'){if(w.t<2.2)o.arm=[20,2];else o.arm=[20,-18+Math.sin(R.t*9)*3];}}x.save();x.translate(0,-y);fig(x,w.k,w.x,o);x.restore();}
 for(let i=0;i<70;i++){const p=(i*137.5+R.t*-60)%W,q=(i*71.3+R.t*620)%H;x.beginPath();x.moveTo((p+W)%W,q);x.lineTo((p+W)%W-5,q+20);st(x,1.3,'rgba(20,20,24,.4)');}
 /* the blinds: wide open round the mouse */const k=R.won?1:R.k,N=20,h=H/N;for(let i=0;i<N;i++){const y=(i+.5)*h;x.beginPath();for(const e of[-1,1])for(let j=0;j<=24;j++){const p=e<0?j*W/24:W-j*W/24,d=R.won?0:Math.hypot(p-M.mx,(y-M.my)*1.15),c=Math.max(0,1-d/215),q=Math.max(2,h*(.47-.4*Math.min(1,c*2.2)*k)-(R.won?h*.3*R.k:0));x.lineTo(p,y+e*q);}x.closePath();F(x,'#17171b');st(x,1.4,'#5d5c60');}
 /* their torch goes over the blinds while they look round */if(!R.won&&w?.a==='try'&&w.p===1&&w.t<2.3){const f=Math.min(1,w.t*4,(2.3-w.t)*4),a=w.x+30+Math.sin(w.t*2.9-1.2)*190,g=x.createRadialGradient(a,330,8,a,330,150);g.addColorStop(0,`rgba(255,253,244,${.8*f})`);g.addColorStop(.45,`rgba(242,239,230,${.34*f})`);g.addColorStop(1,'rgba(242,239,230,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}
 for(const a of[180,780]){x.beginPath();x.moveTo(a,0);x.lineTo(a,H);st(x,3,'#8f8b84');}x.restore();};
const hit=()=>{const R=SKO.R,M=INR.lens.M(),w=R?.W;if(!R||R.won||!w||R.shut>0)return;if(Math.abs(M.mx-w.x)>62||M.my<GY-230||M.my>GY+40)return;if(w.a==='try'&&(w.p===1&&w.t>2.2||w.p===2&&w.t>2.2)){w.p=1;w.t=3;R.won=1;R.ftt=0;try{sample('pop-large-in',{g:.35,rate:1.25});}catch(e){}INR.learn('s:shape');const q=INR.sp.find(q=>q.a==='Wait and watch');if(q)q.a='Look again';R.ft=`<b>Whoever tried the door: ${INR.TN.shape[w.k]}.</b>`;foot();return;}
 R.shut=2.2;say(w.a==='knock'?'They’re expected. Look, there’s soup':w.a==='lace'&&w.p?'A shoe. It was only ever a shoe':w.a==='lamp'&&w.p?'They’re waiting for somebody. Aren’t we all':w.a==='try'?'Not yet. Wait for the hand on the handle':'Only passing. You close the blinds for a bit');};
const loop=t=>{raf=0;if(!SKO.R)return;const c=$('inrLens')?.querySelector('canvas');if(!c||!INR.lens.open())return;if(!SKO.test)SKO.step(Math.min(.05,(t-last)/1000||0));last=t;if(SKO.R){paint(c.getContext('2d'));raf=requestAnimationFrame(loop);}};
SKO.start=C=>{if(S().cs?.K.includes('s:shape'))return INR.lens.scene('shape');SKO.R={C,r:INRC.rnd(C.seed*7+3+Math.floor(performance.now())),t:0,W:null,gap:.8,wait:0,due:2,k:0,shut:0,ft:'',ftt:0,won:0};INR.lens.show('Through the blinds',{th:[],paint,down:hit,end:()=>{SKO.R=null;if(raf)cancelAnimationFrame(raf);raf=0;}});foot();last=performance.now();if(!raf)raf=requestAnimationFrame(loop);};
SKO.paint=paint;
/* the doorway, a few metres from where it happened */
const flask=x=>{x.beginPath();x.rect(-30,-46,42,104);F(x,'#8f8b84');st(x,6);x.beginPath();x.rect(-24,-66,30,22);F(x,P);st(x,5);x.beginPath();x.moveTo(24,20);x.lineTo(62,20);x.lineTo(56,58);x.lineTo(30,58);x.closePath();F(x,P);st(x,5);};
{const f0=INR.far;INR.far=C=>C.kind!=='watch'?f0(C):{k:'shape',d:INR.beside(C.at,5),draw:flask,n:'A dark doorway',a:S().cs?.K.includes('s:shape')?'Look again':'Wait and watch',on:()=>!INR.T&&!!S().cs?.K.includes('v'),goal:`Watch the door: ${INR.pl(C.at)}`,use:()=>SKO.start(C)};
 const p0=INRD.PIC.shape;INRD.PIC.shape=(x,r,C)=>{if(C.kind!=='watch')return p0(x,r,C);x.drawImage(back(),0,0);door(x,0,1);fig(x,C.S.shape[0],ACT.try[1],{arm:[20,-18]});return[{x:DX,y:340,r:120,k:'s:shape',n:'Whoever tried the door: '+INR.TN.shape[C.S.shape[0]]}];};
 const k0=INR.kind;/* every fourth plain theft is one, from rank 3 on */INR.kind=(n,rk)=>rk>2&&((n%8)+8)%8===3?'watch':k0(n,rk);}
}
