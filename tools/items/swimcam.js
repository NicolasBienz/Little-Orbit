/* The third-person camera in the water (13zy-swimcam): a path through each water, as numbers and as a film strip.
   sh tools/items/up.sh; r.sh file tools/worlds/go.js; r.sh file tools/items/swimcam.js; then e.g.
     r.sh eval 'SWHOME()'                              New Home with lakes, a river, a jetty, a road bridge and a lot with a deep and a shallow pool (throws the test browser's own New Home away)
     r.sh eval 'SWRUN("lake",0)'                       one path without pictures: a line of numbers and what's wrong (BAD …); SWALL() = all of them
     pic.sh 'SWRUN("lake",1)' /tmp/lake.jpg            the same with a picture every .4 s
   Rules: never within .1 m of the surface for longer than .3 s, never under the ground, no jump of more than .25 m a frame (30 a second) beyond what he moves himself. */
(()=>{const dirOff=(d,a,m)=>{const[e,b]=basisAt(d),v=e.clone().multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));return d.clone().multiplyScalar(Math.cos(m/R)).addScaledVector(v,Math.sin(m/R)).normalize();};
const lakeC=(i=0)=>{const l=state.water.lakes[i];return new V3(l[0],l[1],l[2]).normalize();},shore=(c,a)=>{for(let m=0;m<40;m+=.2)if(waterDist(dirOff(c,a,m))>0)return m;return 40;};
const K=(...k)=>{keys.clear();for(const x of k)keys.add(x);};
const put=(d,face,y=null)=>{keys.clear();fp.kick=null;TPME(d,{y});fp.f.copy(face).addScaledVector(fp.p,-face.dot(fp.p)).normalize();fp.pitch=0;fp.tp=true;fp.front=false;fp.emote=null;fp.vy=0;fp.camL=null;fp.swim=false;fp.under=false;SWC.act=false;try{oxFull();}catch(e){}if(y==null)NODRAW(20,.05);};
const to=(a,b)=>b.clone().sub(a);
window.SWHOME=()=>{/* always the same planet */const mr=Math.random;let sd=77;Math.random=()=>(sd=sd*16807%2147483647)/2147483647;try{return home_();}finally{Math.random=mr;}};const home_=()=>{endIntro();$('title').hidden=true;profile.homeBoom=1;STORE.set(HKEY,null);createNewHome({name:'New Home',size:64,water:2});registerNewHome();profile.visited=profile.visited&&typeof profile.visited==='object'?profile.visited:{};try{if(fp)exitFP();}catch(e){}
 const st=WORLDS.nhome.load();st.visit='nhome';enterWorld(st,active);const c=lakeC(0),land=dirOff(c,2.2,22);if(!fp)enterFP(land,null);document.body.classList.remove('title','flying');
 /* a river out of the first lake */const riv=[];for(let i=0;i<=8;i++){const q=dirOff(c,.6+.05*Math.sin(i),shore(c,.6)-2+i*2.4);riv.push([q.x,q.y,q.z,2.9]);}state.water.rivers.push(riv);state.water.v=(state.water.v||0)+1;
 const P=dirOff(c,3.6,shore(c,3.6)+16);for(const k in state.items){const q=new V3(...state.items[k].p||[0,1,0]).normalize();if(q.angleTo(P)*R<14&&state.items[k].type!=='wreck')delete state.items[k];}
 const hs={},wt={};for(let i=1;i<6;i++)for(let j=1;j<6;j++){hs[i+','+j]=-2.4;wt[i+','+j]=1;}for(let i=7;i<9;i++)for(let j=1;j<4;j++){hs[i+','+j]=-1;wt[i+','+j]=1;}state.lots.swt={c:P.toArray(),ex:basisAt(P)[0].toArray(),w:10,h:8,hs,wt};
 const s=shore(c,5.2),j=dirOff(c,5.2,s-1.2);state.items.swjet={type:'longbridge',p:j.toArray(),f:to(j,c).normalize().toArray()};
 rebuild();commit();SUNUP(.62);return'here '+here()+' R '+R+' lake '+state.water.lakes[0][3]+' deep '+groundH(c).toFixed(1)+' shore '+s;};
/* ---- the paths ---- [seconds, keys, pitch at the end, yaw a second, what] */
const swim=[[1,'',0,0,'float'],[1.4,'',.75,0,'look up'],[1.2,'',0,0,'level'],[1.6,'KeyW',-.7,0,'dive'],[2,'KeyW',-.35,.2,'down'],[2.4,'KeyW',0,.5,'along the bed'],[1.6,'',.6,.9,'look up'],[1.6,'',-1.1,0,'look down'],[5,'KeyW Space',.35,0,'up'],[1.4,'',0,0,'top']];
const C={
 lake:()=>{const c=lakeC();put(c,basisAt(c)[0]);return swim;},
 night:()=>{const c=lakeC();SUNUP(-.6,c);put(c,basisAt(c)[0]);return swim;},
 dusk:()=>{const c=lakeC();SUNUP(.03,c);put(c,basisAt(c)[0]);return swim;},
 keys:()=>{const c=lakeC();put(c,basisAt(c)[0]);return[[.8,'',0,0,'float'],[2,'KeyC',0,0,'C'],[.8,'',0,0,'hang'],[2.6,'Space',0,0,'Space'],[1,'',0,0,'top'],[1,'KeyC',-.9,0,'steep'],[2.5,'Space',.2,0,'up']];},
 dip:()=>{const c=lakeC();put(c,basisAt(c)[0]);const L=[];for(let i=0;i<6;i++)L.push([.35,'KeyC',0,0,'dip'],[.5,'Space',0,0,'up']);return L;},
 bank:()=>{const c=lakeC(),a=1.4,m=shore(c,a),p=dirOff(c,a,m-3.2);put(p,to(p,c));return[[1,'',0,0,'back to the bank'],[1.2,'',.6,0,'look up'],[1.6,'KeyC',0,0,'down'],[1.2,'KeyS',0,0,'against it'],[2,'',0,1.6,'turn'],[2,'Space',.2,0,'up'],[2.5,'KeyW Space',0,0,'out']];},
 river:()=>{const r=state.water.rivers.at(-1),p=new V3(...r[4]).normalize(),q=new V3(...r[5]).normalize();put(p,to(p,q));return[[.8,'',0,0,'river'],[1.2,'',.7,0,'look up'],[1.4,'KeyC',0,0,'down'],[2,'KeyW',0,0,'along'],[2,'',0,1.6,'turn'],[2,'Space',0,0,'up']];},
 jetty:()=>{const j=new V3(...state.items.swjet.p).normalize(),f=new V3(...state.items.swjet.f),c=lakeC();const p=j.clone().addScaledVector(f,4.6/R).normalize();put(p,f.clone().negate());return[[.8,'',0,0,'before the jetty'],[1.6,'KeyC',0,0,'down'],[3,'KeyW',0,0,'under it'],[1.4,'',.6,1.2,'look up'],[2.6,'KeyW',0,1.2,'back'],[2,'Space',0,0,'up']];},
 pool:()=>{const F=LF.get('swt'),d=lp(F,3.5,3.5,0).normalize();put(d,F.ex.clone());return[[.8,'',0,0,'pool'],[1.2,'',.7,0,'look up'],[1.4,'KeyC',0,0,'down'],[1.6,'KeyS',0,0,'back to the wall'],[2.4,'KeyW',0,1.4,'round'],[1.2,'',-.9,0,'look down'],[2,'Space',0,0,'up'],[2,'KeyW Space',0,0,'out']];},
 shallow:()=>{const F=LF.get('swt'),d=lp(F,8,2.5,0).normalize();put(d,F.ex.clone());return[[1,'',0,0,'1 m pool'],[1.2,'',.8,1,'look up'],[1.4,'KeyW',-.6,2,'walk']];},
 front:()=>{const c=lakeC();put(c,basisAt(c)[0]);fp.front=true;return swim;},
 emote:()=>{const c=lakeC();put(c,basisAt(c)[0]);return[[.6,'',0,0,'float'],[2.6,'',0,0,'emote',()=>{fp.emote=0;}],[1.6,'KeyC',0,0,'down'],[2.6,'',0,0,'emote',()=>{fp.emote=0;}],[2,'Space',0,0,'up']];},
 fall:()=>{const c=lakeC();put(c,basisAt(c)[0]);fp.y=9;fp.vy=0;fp.swim=false;return[[3,'',0,0,'fall in'],[2.4,'Space',0,0,'up'],[1.2,'KeyW Space',0,0,'jump']];},
 view:()=>{const c=lakeC();put(c,basisAt(c)[0]);return[[1.4,'KeyC',0,0,'down'],[.6,'',0,0,'first person',()=>{fp.tp=false;}],[.8,'',0,0,'third',()=>{fp.tp=true;}],[.8,'',0,0,'front',()=>{fp.front=true;}],[2,'Space',0,0,'up',()=>{fp.front=false;}]];},
 /* after GOTO('store'): the neon lake with the iceberg */
 berg:()=>{const c=BERG.f.c.clone(),p=dirOff(c,window.SWA??1,15.5);put(p,to(p,c));return[[1,'',0,0,'neon lake'],[1.2,'',.7,0,'look up'],[1.6,'KeyC',0,0,'down'],[3,'KeyW',0,0,'to the ice'],[2.6,'',0,1.2,'turn'],[2,'',.5,1.2,'look up'],[2.6,'Space',0,0,'up']];},
 /* after GOTO('mining'): the lake on Level 2 */
 mine:()=>{const L=[];for(const lv of[2]){const X=mnLv(state.mine)[lv];for(const q of X.wet)L.push(q);}L.sort((a,b)=>b.ra-a.ra);const q=L[window.SWM||0],a=new V3(...q.a),b=new V3(...q.b),m=a.clone().lerp(b,.5);put(m.clone().normalize(),to(m,b.clone().add(new V3(.01,.02,.01))),-MN_WAT-1.4);NODRAW(30,.05);return[[1,'',0,0,'mine lake'],[1.2,'',.6,0,'look up'],[1.6,'KeyC',0,0,'down'],[2.4,'KeyW',0,0,'along'],[2,'',0,1.6,'turn'],[2.6,'Space',0,0,'up'],[1,'',0,0,'top']];},
 sea:()=>{const d=new V3(...(window.SWSEA||state.landing)).normalize();let p=d;for(let m=0;m<80;m+=2){p=dirOff(d,.8,m);if(groundH(p)<-7)break;}put(p,basisAt(p)[0]);return swim;}};
window.SWP=C;const dbg=()=>window.SWDBG?' {k'+SWC.k.toFixed(2)+' to'+SWC.to+' L'+(SWC.L==null?'-':SWC.L.toFixed(2))+' cL'+fp.camL.toFixed(2)+' px'+SWC.px.toFixed(2)+' cam'+(camera.position.length()-R-SWC.S).toFixed(2)+' y'+fp.y.toFixed(2)+(fp.swim?' sw':'')+'}':'';const lab=(x,s,l,t)=>{x.font='bold 15px sans-serif';x.fillStyle='rgba(0,0,0,.6)';x.fillRect(l,t,x.measureText(s).width+10,20);x.fillStyle='#fff';x.fillText(s,l+5,t+15);};
window.SWRUN=(n,pics=0,w=400,h=225,every=.4)=>{const S=C[n](),dt=1/30,F=[],BAD=[],L=[];keys.clear();const size=()=>{renderer.setPixelRatio(1);renderer.setSize(w,h,false);composer.setPixelRatio(1);composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};
 let T=0,nx=0,near=0,was=null,wasE=null,jm=0,nm=0,gm=9;const cd=new V3(),off=new V3();for(const[secs,k,pt,yaw,say,fn]of S){if(fn)fn();K(...k.split(' ').filter(Boolean));const N=Math.round(secs/dt),p0=fp.pitch;let a=[9,-9];
  for(let i=1;i<=N;i++){const u=Math.min(1,i/Math.min(N,18));fp.pitch=p0+(pt-p0)*u*u*(3-2*u);if(yaw)fp.f.applyAxisAngle(fp.p,yaw*dt).normalize();const shot=pics&&T>=nx;if(shot){size();STEP(1,dt);}else NODRAW(1,dt);T+=dt;
   const c=camera.position,l=c.length(),sf=oxSurf(cd.copy(fp.p)),hs=l-R-sf,g=l-R-groundH(cd.copy(c).divideScalar(l)),br=bridgeAt(cd);a=[Math.min(a[0],hs),Math.max(a[1],hs)];
   if(fp.tp&&sf>-1e3&&fp.swim){near=Math.abs(hs)<.1?near+dt:0;nm=Math.max(nm,near);}else near=0;if(fp.tp&&br==null){gm=Math.min(gm,g);if(g<.05)BAD.push(say+' in the ground '+g.toFixed(2)+' at '+T.toFixed(1));}
   off.copy(tpEye);const E=off.clone();if(was&&fp.tp&&was.tp&&!was.fn&&!(fn&&i===1)&&sf>-1e3&&fp.emote==null){/* what the camera does by itself: height and distance, his own way and the player's turning taken out */const di=c.distanceTo(E),j=Math.max(Math.min(Math.abs(hs-was.hs),Math.abs((hs-was.hs)-(E.length()-was.E))),Math.min(Math.abs(di-was.di),c.distanceTo(was.c))),lk=Math.abs(pt-p0)/Math.min(N,18)*(i<=18?1.5:0)*3.5;if(j-lk>jm)jm=j-lk;if(j-lk>.25)BAD.push(say+' jump '+j.toFixed(2)+' at '+T.toFixed(2)+dbg());}
   was={c:c.clone(),hs,E:E.length(),di:c.distanceTo(E),tp:fp.tp,fn:fn&&i===1&&/first|third|front|up/.test(say)};
   if(shot){nx+=every;const v=document.createElement('canvas');v.width=w;v.height=h;const x=v.getContext('2d');x.drawImage(renderer.domElement,0,0,w,h);lab(x,say+' '+T.toFixed(1)+'  cam '+hs.toFixed(2)+'  head '+(fp.y+1.6-sf).toFixed(2),0,0);F.push(v);}}
  L.push(say+' '+a.map(q=>q.toFixed(2)).join('..'));}
 keys.clear();if(nm>.3)BAD.push('at the surface for '+nm.toFixed(2)+' s');const out=n+' | '+L.join(' | ')+' | ground '+gm.toFixed(2)+' jump '+jm.toFixed(2)+' at the surface '+nm.toFixed(2)+' s '+(BAD.length?'BAD '+BAD.slice(0,6).join('; ')+(BAD.length>6?' +'+(BAD.length-6):''):'OK');window.SWOUT=out;if(!pics)return out;
 const q=5,v=document.createElement('canvas');v.width=w*q;v.height=h*Math.ceil(F.length/q);const x=v.getContext('2d');F.forEach((f,i)=>x.drawImage(f,(i%q)*w,Math.floor(i/q)*h));return v.toDataURL('image/jpeg',.82);};
window.SWALL=(L=Object.keys(C).filter(k=>!/sea|berg|mine/.test(k)))=>L.map(n=>{try{return SWRUN(n);}catch(e){return n+' '+e.stack.slice(0,300);}}).join('\n');
return'SWHOME SWRUN SWALL '+Object.keys(C).join(' ');})()
