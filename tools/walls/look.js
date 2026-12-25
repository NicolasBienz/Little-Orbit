/* Pictures of walls (test browser: up.sh, then lot.js and sun.js, then this file).
   WSHEET('wbarn')            one contact sheet: a corner from outside with a door and a window · the same from inside · close, 1 m away · the foot · cut low · night · half and third heights and lengths · curved, outside and inside
   WSHEET('wbarn',{only:[0,2]})   just some of them; {w:640} wider; {door:'dplank', win:'wsq'} other ones
   WROW(['wship','wbarn'],{dist:6})   pieces of several walls side by side, 2 pieces each
   WICON('wbarn')             what tools/walls/icons.py photographs for the menu
   WTRI('wbarn')              triangles of a piece: near, far
   Write a design without building: put WL.add('id',{...}) in a file, r.sh file it, WSHEET('id') again (it draws anew each time)
   sh tools/items/pic.sh "WSHEET('wbarn')" /tmp/a.jpg */
(()=>{const id0=k=>k;const setW=(i,j,d,style,l=0)=>{const r={lot:'tst',i,j,d,l,style};state.walls[wk('tst',i,j,d,l)]=r;return r;},P=(a,b,y)=>lp(LF.get('tst'),a,b,y);
const clear=()=>{state.walls={};state.doors={};state.windows={};for(const k in state.floors)if(state.floors[k].lot==='tst')delete state.floors[k];for(const k in state.items)if(state.items[k].lot==='tst')delete state.items[k];};
const pics=async s=>{for(const m of Object.values(WMATS))if(m.body?.userData?.load&&s.includes(m.body))await m.body.userData.load();};
const settle=async ids=>{WL.sync=1;seasonDev('summer');STEP(3,.4);await pics(ids.map(i=>WMATS[i]?.body));rebuild();commit();STEP(4,.12);};
const sheet=async(V,W,H,cols)=>{const cv=document.createElement('canvas');cols=Math.min(cols,V.length);cv.width=cols*W;cv.height=Math.ceil(V.length/cols)*H;const x=cv.getContext('2d');let i=0;for(const f of V){const im=new Image();im.src=f();await im.decode();const s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s,X=i%cols*W,Y=Math.floor(i/cols)*H;x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.drawImage(im,X+(W-w)/2,Y+(H-h)/2,w,h);x.restore();i++;}return cv.toDataURL('image/jpeg',.9);};
/* an L shaped house: i 3..7, j 3..6, with an inner corner */
const house=(id,o)=>{clear();const F=[[3,3],[4,3],[5,3],[3,4],[4,4],[5,4],[3,5],[4,5]];for(const[i,j]of F)state.floors[fk('tst',i,j,0)]={lot:'tst',i,j,l:0,style:o.floor||'oak'};
  for(const i of[3,4,5])setW(i,3,0,id);for(const j of[3,4,5])setW(3,j,1,id);for(const j of[3,4])setW(6,j,1,id);setW(5,5,0,id);setW(5,5,1,id);for(const i of[3,4])setW(i,6,0,id);
  const D=o.door||(DOORS.find(d=>d.id==='dplank')||DOORS.find(d=>!d.gate&&!d.open)).id,W=o.win||(WINDOWS.find(d=>d.id==='wsq')||WINDOWS[0]).id;state.doors[wk('tst',3,6,0,0)]={lot:'tst',i:3,j:6,d:0,l:0,type:D};state.windows[wk('tst',4,6,0,0)]={lot:'tst',i:4,j:6,d:0,l:0,type:W};state.windows[wk('tst',6,4,1,0)]={lot:'tst',i:6,j:4,d:1,l:0,type:W};};
window.WCLEAR=clear;window.WSET=setW;
window.WSHEET=async(id,o={})=>{const w=o.w||640,h=Math.round(w*.66),S=(a,b,f)=>()=>__t.shot(P(...a),P(...b),f);house(id,o);await settle([id]);if(fp)fp.tp=false;const sv=viewMode;
  const V=[S([6.9,8.3,1.8],[4.75,5.6,1.3],56),S([3.5,3.6,1.6],[4.9,5.9,1.25],70),S([4.95,6.95,1.45],[4.98,6.0,1.35],58),S([6.4,6.0,.75],[5.2,5.3,.35],58),
    ()=>{const f=fp,ca=cutaway,vm=viewMode,sa=showAll;cutaway=true;viewMode='down';fp=null;rebuild();STEP(0);const u=__t.shot(P(7.2,8.6,2.6),P(4.6,4.9,.3),50);cutaway=ca;viewMode=vm;fp=f;rebuild();return u;},
    ()=>{const h=ORB.hold,t=profile.skyT;ORB.hold=0;const c=LF.get('tst').c;let b=[9,0];for(let k=0;k<96;k++){profile.skyT=t+k*6;const s=orbSun().clone().normalize().dot(c);if(Math.abs(s+.5)<b[0])b=[Math.abs(s+.5),k];}profile.skyT=t+b[1]*6;ORB.hold=orbNow();STEP(6,.2);const u=__t.shot(P(6.9,8.3,1.8),P(4.75,5.6,1.3),56);profile.skyT=t;ORB.hold=h;STEP(6,.2);return u;},
    ()=>{clear();for(const[i,j,d,o]of[[2,3,0,{h:2}],[3,3,0,{h:2}],[4,3,1,{h:2}],[4,4,0,{h:3}],[5,4,0,{h:3,b:3}],[6,3,0,{b:3}],[7,3,0,{b:2}]])Object.assign(setW(i,j,d,id),o);rebuild();STEP(2);return __t.shot(P(5.2,7.4,2.3),P(4.9,3.6,.75),60);},
    ()=>{clear();for(const[a,b,K]of[[[2,5],[4,3],90],[[4,3],[6,5],90],[[6,5],[8,5],-60]])for(const w of cvLay('tst',0,a,b,K,id))state.walls[wk('tst',w.i,w.j,4,0)]={...w,style:id};rebuild();STEP(2);return __t.shot(P(5.6,.9,2.2),P(4.9,3.9,1.2),68);},
    ()=>__t.shot(P(4.4,6.9,1.7),P(4.3,3.6,1.3),80)];
  return sheet((o.only||V.map((_,i)=>i)).map(i=>V[i]),w,h,3);};
window.WROW=async(ids,o={})=>{clear();ids=ids.slice(0,5);ids.forEach((id,k)=>{setW(k*2,4,0,id);setW(k*2+1,4,0,id);});await settle(ids);return sheet([()=>__t.shot(P(ids.length,4+(o.dist||6)/2,1.7),P(ids.length,4,1.4),o.fov||60)],o.w||1500,o.h||520,1);};
/* the card in the build menu: three metres of the wall square on, a door's width of it in the sun */
window.WICON=async id=>{clear();const o=WL.by[id]?0:1;for(let i=3;i<7;i++)setW(i,4,0,id);await settle([id]);/* the side the sun shines on */const F=LF.get('tst'),q=orbSun().clone().normalize().dot(F.ez)>0?1:-1;return __t.shot(P(5+.5*q,4+3.6*q,1.9),P(5,4,1.47),23.5);};
window.WTRI=id=>{const D=WL.by[id],r={lot:'tst',i:2,j:2,d:0,l:0,style:id};return[0,2,1].map(f=>{const g=WL.piece(r,D,f);return["near ","far ","middle "][f]+g.userData.tris+' in '+g.children.length+' meshes';}).join(' · ');};return'ok';})()
