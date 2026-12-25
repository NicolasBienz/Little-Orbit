/* ---------- which shapes there are (13oma) ----------
   Hold the left button with the wand and keep still for LXGW seconds: the shapes of the spells you know stand in a ring round the crosshair (the dot = where the stroke starts), with their names. They fade as soon as the pen moves. Drawn on 13om's own canvas (LXV), so nothing is added to the page. */
const LXGW=.28;let _lgK=0;
{const d0=luxDraw;luxDraw=function(dt){d0(dt);const want=LXC.down&&LXC.t>LXGW&&LXC.len<innerHeight*.05?1:0;_lgK+=(want-_lgK)*Math.min(1,dt*(want?9:7));if(!LXC.down&&!want&&_lgK<.02||_lgK<.01){_lgK=want?_lgK:0;if(!_lgK)return;}
 if(!LXV){const c=document.createElement('canvas');c.id='luxC';c.setAttribute('aria-hidden','true');document.body.appendChild(c);LXV={c,x:c.getContext('2d'),on:0,sp:[]};}const c=LXV.c,W=innerWidth,H=innerHeight,x=LXV.x;if(!LXV.on){if(c.width!==W||c.height!==H){c.width=W;c.height=H;}LXV.on=1;c.hidden=false;LXV.sp.length=0;x.clearRect(0,0,W,H);}
 const K=Object.keys(LUX).filter(luxKnows),n=K.length;if(!n)return;const two=n>10,cur=lxP().cur,sz=H*(two?.074:.088),e=_lgK*_lgK*(3-2*_lgK);x.lineCap=x.lineJoin='round';x.textAlign='center';
 for(let i=0;i<n;i++){const ro=two?i%2:0,a=-Math.PI/2+i/n*Math.PI*2,r=H*((two?.27:.27)+ro*.135)*(.82+.18*e),px=W/2+Math.cos(a)*r*1.25,py=H/2+Math.sin(a)*r,P=LXGL[K[i]],col=LUX[K[i]].c;if(!P||P.length<2)continue;
  x.globalAlpha=e*.86;x.fillStyle=K[i]===cur?'#4a3690':'#1e1440';x.strokeStyle='#14112b';x.lineWidth=3;x.beginPath();x.arc(px,py,sz*.74,0,7);x.fill();x.stroke();x.globalAlpha=e;const X=p=>px+(p[0]-.5)*sz*.92,Y=p=>py+(p[1]-.5)*sz*.92;
  x.beginPath();x.moveTo(X(P[0]),Y(P[0]));for(let j=1;j<P.length;j++)x.lineTo(X(P[j]),Y(P[j]));x.strokeStyle='#14112b';x.lineWidth=9;x.stroke();x.strokeStyle=col;x.lineWidth=5;x.stroke();x.beginPath();x.arc(X(P[0]),Y(P[0]),5,0,7);x.fillStyle='#fff';x.fill();x.strokeStyle='#14112b';x.lineWidth=2;x.stroke();
  x.font='600 15px Fredoka,sans-serif';x.lineWidth=5;x.strokeStyle='#14112b';x.fillStyle='#fff';x.strokeText(LUX[K[i]].n,px,py+sz*.74+16);x.fillText(LUX[K[i]].n,px,py+sz*.74+16);}x.globalAlpha=1;};}
/* ---------- where the story goes on ----------
   Marks for every step of the story (the planet hides most of the beams): Ambrosio, the towers still dark (the arrow at the edge for the nearest; from close by the first step of the way up, on top the brass door), the foot of the candle's path, the chains, and Farolito until you have flown with him once. */
{const sv=(d,c)=>`<svg viewBox="0 0 32 32" width="1em" height="1em" style="font-size:1.15em" aria-hidden="true"><g stroke="#14112b" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="${c}">${d}</g></svg>`,
 hat=sv('<path d="M8 23 L16 4 L24 23Z"/><path d="M3 24q13-5 26 0q-13 6-26 0Z"/>','#b79bff'),flame=c=>sv('<path d="M16 3c1 6 8 9 8 17a8 8 0 0 1-16 0c0-5 4-6 4-10 2 1 3 3 3 5 2-3 2-8 1-12Z"/>',c),cand=sv('<path d="M10 14h12v15H10Z"/><path d="M16 3c1 3 3 4 3 6a3 3 0 0 1-6 0c0-2 2-3 3-6Z" fill="#ffb238"/>','#fff3d6'),drg=sv('<path d="M5 20q4-11 13-11l3-5 2 5q5 2 5 7l-8 2q-2 7-9 9-6 0-6-7Z"/>','#ffb238');
 const hx=MAG_HEX.map(c=>'#'+c.toString(16).padStart(6,'0')),fl=hx.map(flame),up=(p,h)=>p.clone().addScaledVector(p.clone().normalize(),h);let foot=null,near=-1,nt=0;
 PW.mark('magic',()=>{const L=[];if(!MAG.on||!MAG.done||BOS.on||CIN.on||!fp)return L;const P=magPro(),me=_mrP.copy(fp.p).multiplyScalar(R+(fp.y||0));
  if(P.st===1){const A=MAG.ac.ambrosio;if(A)L.push({at:up(A.P.g.position,3.4),ic:hat,c:'#b79bff',edge:true});}
  else if(P.st===2){if(!(near>=0)||P.lit[near]||performance.now()>nt){nt=performance.now()+900;let b=near>=0&&!P.lit[near]?near:-1,bd=b<0?1e9:MAG.tow[b].p.angleTo(fp.p)*R-12;for(let i=0;i<4;i++)if(!P.lit[i]){const d=MAG.tow[i].p.angleTo(fp.p)*R;if(d<bd){bd=d;b=i;}}near=b;}
   for(let i=0;i<4;i++){if(P.lit[i])continue;const T=MAG.tow[i],d=T.p.angleTo(fp.p)*R;const y=fp.y||0;if(d<30&&y>T.y-2.5){L.push({at:up(T.s,1.7),ic:fl[i],c:hx[i],edge:true});continue;}if(d<30&&y>2)continue;const w=d<30&&MAG.way[i][0],q=w&&wayP(w,me);L.push({at:q?up(q,1.1):up(T.p,1.5),ic:fl[i],c:hx[i],edge:i===near});}}
  else if(P.st===4&&(fp.y||0)>30)L.push({at:bosP(0,0,3),ic:cand,c:'#fff3d6',edge:true});
  else if((P.st===3||P.st===4)&&(fp.y||0)<3){if(!foot){const a=MCA.at(.004);foot=magP('vela',Math.sin(a[0])*a[2],Math.cos(a[0])*a[2]).multiplyScalar(R+a[1]+1.6);}L.push({at:foot,ic:cand,c:'#fff3d6',edge:true});}
  else if(P.st===5){for(let i=0;i<4;i++)if(!(P.cut||[])[i])L.push({at:up(magPost(i,0),2.6),ic:fl[i],c:hx[i],edge:true});}
  else if(P.free&&!P.rid&&DRG.mode&&DRG.mode!=='film'&&!DRG.on){const q=new THREE.Vector3();if(DRG.mode==='sleep'||DRG.mode==='rest')drgN(0,0,3,q);else drgAt(1,q);if(q.lengthSq()>1)L.push({at:q,ic:drg,c:'#ffb238',edge:true});}
  return L;});}
