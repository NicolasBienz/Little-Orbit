/* ---------- finding your way below, and what hit you (13g9g) ----------
   The small map in the mine (cmpMap, instead of renderMap while MW.inT): the passages of the level you're on as seen from above, drawn from their own shapes (MN.L[lv].segs), the rails, the veins you have been near (v.sn)
   and the lift, which stays at the map's edge when it's further off. In metres, straight down like mapCam, which is set along with it, because the kit's marks on the big map ask it.
   A mark in the view leads to the lift as well. The pins of the land above are hidden down there (body.cmpin).
   cmpOuch: says what cost you health in the mine; cmpWhy(s, what helps) is set just before hurt() in 13g4, without one it was a fall. */
var CMPB={why:null,n:0,cv:null,on:false};
function cmpWhy(s,up){CMPB.why=[s,up,performance.now()];}
{const h0=hurt;hurt=function(d,o){const w=CMPB.why;CMPB.why=null;const in_=MN.on&&fp&&(MW.inT||fp.y<-2),a=in_?profile.hp:0,r=h0(d,o);if(in_&&!VIT.down&&profile.hp<a-.5){let s=w?w[0]:'';if(!s){if(typeof oxUnder==='function'&&fp.under)s='No air left';else if(d>=2)s='You fell';}if(s)mnHudSay(s+(w&&w[1]&&!mnUp(w[1])?' · '+(w[1]==='helmet'?'a helmet helps':'boots help'):''));}return r;};}
PW.IC.mclift=mcSv('<path d="M7 5h18v22H7z" fill="#ffd84a"/><path d="M16 5v22M7 27h18" fill="none"/><path d="M11.500 18v-6M9 14.500l2.500-3 2.500 3M20.500 12v6M18 15.500l2.500 3 2.500-3" fill="none"/>');
PW.mark('mining',()=>{if(!MN.on||!MW.inT||!fp||MN.held()||!MN.cg||MN.cg.in||!(MN.lv>0))return null;const at=mnLw(0,-MN_FL[MN.lv]+1.5,0,CMPB.lp||(CMPB.lp=new THREE.Vector3()));return[{at,ic:'mclift',c:'#ffe27a',edge:1,dist:1}].filter(()=>at.distanceTo(camera.position)>7);});
const CMP_LVC=['','#9a7658','#6274b4','#8a5450','#a06ac8'],_cbx=new THREE.Vector3(),_cby=new THREE.Vector3(),_cbp=new THREE.Vector3();
function cmpMap(){const el=$('minimap'),w=el.clientWidth,h=el.clientHeight;if(w<10)return;let cv=CMPB.cv;if(!cv){cv=CMPB.cv=document.createElement('canvas');cv.id='cmpMap';cv.setAttribute('aria-hidden','true');el.insertBefore(cv,el.firstChild);}
  const nm=$('mapName'),t=MN_NAME[MN.lv]||MN_NAME[1];if(nm.textContent!==t)nm.textContent=nm.title=t;if((CMPB.n++)%4&&cv.width>10)return;const pr=Math.min(2,devicePixelRatio||1),W=Math.round(w*pr),H=Math.round(h*pr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  cmpDraw(cv,W,H,pr,MN.lv===4?MN_CORE*1.35:mapBig?42:17);}
/* the same picture on any canvas: W x H its pixels, pr pixels per css pixel, sz metres from the middle to the edge */
function cmpDraw(cv,W,H,pr,sz){const k=W/2/sz,U=fp.p,Y=_cby.copy(mapUp()).addScaledVector(U,-mapUp().dot(U)).normalize()/* flat, also just after he was put somewhere else */,X=_cbx.crossVectors(Y,U).normalize(),lv=MN.lv||1,L=MN.L[lv],c=cv.getContext('2d');
  mapCam.left=mapCam.bottom=-sz;mapCam.right=mapCam.top=sz;mapCam.near=.1;mapCam.far=200;mapCam.position.copy(U).multiplyScalar(R+40);mapCam.up.copy(Y);mapCam.lookAt(0,0,0);mapCam.updateProjectionMatrix();mapCam.updateMatrixWorld();
  const to=p=>[W/2+p.dot(X)*k,H/2-p.dot(Y)*k,p.dot(U)>0];c.setTransform(1,0,0,1,0,0);c.fillStyle='#1b1524';c.fillRect(0,0,W,H);c.lineCap=c.lineJoin='round';const S=[];
  if(lv===4){c.fillStyle='#f2dfb8';c.beginPath();c.arc(W/2,H/2,MN_CORE*k+3*pr,0,7);c.fill();c.fillStyle=CMP_LVC[4];c.beginPath();c.arc(W/2,H/2,MN_CORE*k,0,7);c.fill();}
  else{for(const s of L.segs){const a=to(_cbp.set(...s.a)),b=to(_cbp.set(...s.b));if(!a[2]||!b[2])continue;const q=Math.max(s.ra,s.rb||0)*k*.92;if(Math.min(a[0],b[0])-q>W||Math.max(a[0],b[0])+q<0||Math.min(a[1],b[1])-q>H||Math.max(a[1],b[1])+q<0)continue;S.push([a,b,q]);}
    for(const[col,e]of[['#f2dfb8',2.2*pr],[CMP_LVC[lv],0]]){c.strokeStyle=c.fillStyle=col;for(const[a,b,q]of S){c.lineWidth=2*(q+e);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0]+.01,b[1]);c.stroke();}}
    const T=state.mine.cart;if(T){c.strokeStyle='#2a2030';c.lineWidth=2.4*pr;c.setLineDash([3*pr,4*pr]);c.beginPath();let on=0;for(const q of T){_cbp.set(...q);const m=to(_cbp),ok=m[2]&&Math.abs(_cbp.length()-R-fp.y)<8;if(ok&&on)c.lineTo(m[0],m[1]);else if(ok)c.moveTo(m[0],m[1]);on=ok;}c.stroke();c.setLineDash([]);}}
  c.strokeStyle='#14112b';c.lineWidth=1.6*pr;const me=_cbp.copy(U).multiplyScalar(R+fp.y).clone(),dot=(m,r)=>{c.beginPath();c.arc(m[0],m[1],r*pr,0,7);c.fill();c.stroke();};
  for(const v of MND.v[lv]||[]){if(v.gone)continue;if(!v.sn){if(v.c.distanceTo(me)>10)continue;v.sn=1;}const m=to(v.c);if(!m[2])continue;c.fillStyle=v.o.col;if(v.o.gem){c.beginPath();const r=(v.big||v.lode?6:4.6)*pr;c.moveTo(m[0],m[1]-r);c.lineTo(m[0]+r,m[1]);c.lineTo(m[0],m[1]+r);c.lineTo(m[0]-r,m[1]);c.closePath();c.fill();c.stroke();}else dot(m,v.big||v.lode?5.4:4);}
  /* the lift: at the edge when it's further away */{const m=to(mnLw(0,fp.y,0,_cbp)),dx=m[0]-W/2,dy=m[1]-H/2,q=Math.max(Math.abs(dx),Math.abs(dy),1),f=Math.min(1,(W/2-11*pr)/q)*1,x=W/2+dx*(m[2]?f:(W/2-11*pr)/q),y=H/2+dy*(m[2]?f:(W/2-11*pr)/q),r=8*pr;c.fillStyle='#ffd84a';c.lineWidth=2*pr;c.beginPath();c.rect(x-r*.8,y-r,r*1.6,r*2);c.fill();c.stroke();c.beginPath();c.moveTo(x-r*.42,y-r*.12);c.lineTo(x,y-r*.6);c.lineTo(x+r*.42,y-r*.12);c.moveTo(x-r*.42,y+r*.16);c.lineTo(x,y+r*.64);c.lineTo(x+r*.42,y+r*.16);c.stroke();}}
/* the inventory's map */{const i0=invMapFrame;invMapFrame=function(){if(!CMPB.on||IVP.k||$('inv').hidden||!document.body.classList.contains('invopen'))return i0();const c=$('invMapPins'),W=c.width,H=c.height,pr=W/Math.max(20,c.clientWidth),el=$('invWorld'),t=MN_NAME[MN.lv]||MN_NAME[1];if(el.textContent!==t)el.textContent=el.title=t;
  cmpDraw(c,W,H,pr,MN.lv===4?MN_CORE*1.35:26);const x=c.getContext('2d');x.save();x.translate(W/2,H/2);x.rotate(mapUp.a||0);x.scale(pr,pr);x.fillStyle='#fff';x.strokeStyle='#0b1220';x.lineWidth=2;x.beginPath();x.moveTo(0,-9);x.lineTo(6,6);x.lineTo(0,3);x.lineTo(-6,6);x.closePath();x.stroke();x.fill();x.restore();};}
{const m0=renderMap;renderMap=function(){const on=!!(MN.on&&MW.inT&&fp&&MN.L&&MN.lv>0&&!flight&&!CIN.on);if(on!==CMPB.on){CMPB.on=on;document.body.classList.toggle('cmpin',on);if(on)CMPB.n=0;else if(CMPB.cv)CMPB.cv.width=1;}if(!on)return m0();try{cmpMap();}catch(e){if(!CMPB.err){CMPB.err=1;console.error('mine map',e);}}};}
/* once Level 2 is open: what there is still to reach, one after the other */
{const n=k=>PW.n('mining',k),lv2=()=>n('ore_silver')+n('ore_gold')+n('ore_amethyst');
PW.goal('mining',[{id:'ore2',t:'Dig on Level 2',s:()=>PW.up('mining','pick')<1&&PW.up('mining','drill')<1&&!CREATIVE?"Silver needs a better pickaxe: Olga's workshop":'Silver, gold or amethyst',done:()=>lv2()>0,pts:40},
 {id:'gem1',t:'Cut a gem',s:'The gem wheel in the assay office',on:()=>PW.rank('mining')>=3,done:()=>n('cuts')>0,pts:40},
 {id:'claim',t:'Buy a claim',s:'The roped-off rocks outside the camp',on:()=>PW.rank('mining')>=3,done:()=>n('claims')>0,pts:60},
 {id:'find3',t:'Find 3 things for the museum',s:'They glitter in quiet corners',n:()=>[Math.min(3,n('finds')),3],done:()=>n('finds')>=3,pts:60},
 {id:'lv3',t:'Drill down to Level 3',s:'Six repairs',n:()=>[Math.min(6,mcS().drill|0),6],done:()=>(mcS().drill|0)>=6,pts:150},
 {id:'boom',t:'Use dynamite',s:'On a rockfall or one giant lump of ore',done:()=>n('blasts')>0,pts:80},
 {id:'heart',t:'Drill down to the Heart',s:'Ten repairs',n:()=>[Math.min(10,mcS().drill|0),10],done:()=>(mcS().drill|0)>=10,pts:400},
 {id:'star1',t:'Dig up a starstone',s:'In the Heart',done:()=>n('ore_starstone')>0,pts:400}]);
Object.assign(MC_GOAL,{ore2:['lift','pickaxe'],gem1:['gem','mccut'],claim:null,find3:null,lv3:['drill','mcdrill'],boom:['lift','mcdyn'],heart:['drill','mcdrill'],star1:['lift','star']});PW.IC.mccut=MC_IC.cut('#5fe0f0');}
/* the crate with the drill, till you've opened it */
PW.mark('mining',()=>{if(!mcOK()||MCG.on||CREATIVE||!mcS().met||drillBoxTaken())return null;if(CMPB.bs!==state){CMPB.bs=state;const r=Object.values(state.items).find(i=>i.type==='mdrillbox');CMPB.bp=r?new THREE.Vector3(...r.p).normalize():null;if(CMPB.bp)CMPB.bp.multiplyScalar(R+Math.max(0,groundH(CMPB.bp))+1.1);}return CMPB.bp?[{at:CMPB.bp,ic:'mcdrill',c:'#a5ec9a',far:34}]:null;});
