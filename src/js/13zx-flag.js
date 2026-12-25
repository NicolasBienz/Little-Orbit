/* ---------- the flag ----------
   Rows of its own in Customize (the user's wish): z size of the cloth (FZ), n one or two poles, t how tall the poles are (FT: metres from the ground to the cloth). On one pole it flies free (FREE in the cloth's shader).
   Hung between two poles: American (13 stripes, 50 stars) or Ecuadorian (with its coat of arms), drawn on a canvas; one cloth shape for all, moved by the wind in the vertex shader (FLAGP.t).
   Row p, Picture: every flags/*.png on GitHub is a choice, exactly in the middle of whichever flag you picked (flags/README.md; the user's rule: every picture on every flag). Look at a new picture before it goes in the game.
   A new flag: its painter (x,w,h,bare) in FLD (bare = a picture goes in the middle, so leave out what stands there) and a row in `styles`.
   Poles, feet, cords and rings come from the styles kit (12w8b); the cloth is hung on in `after`. Build menu → House → Garden. */
var FLAGP={t:{value:0},geo:null,W:2.5,H:1.5,Y:.62};
{const PI=Math.PI,{ball}=SHP,W=FLAGP.W,H=FLAGP.H,Y=FLAGP.Y;
const us=(x,w,h)=>{for(let i=0;i<13;i++){x.fillStyle=i&1?'#f4efe4':'#b3142c';x.fillRect(0,Math.round(i*h/13),w,Math.ceil(h/13)+1);}
  const cw=w*.4,ch=Math.round(h*7/13);x.fillStyle='#1c2f66';x.fillRect(0,0,cw,ch);x.fillStyle='#f8f4ea';
  for(let r=0;r<9;r++)for(let k=0;k<(r&1?5:6);k++){const X=cw*((r&1?2:1)+k*2)/12,Z=ch*(r+1)/10,R=h*.0308*1.05;x.beginPath();for(let q=0;q<10;q++){const a=-PI/2+q*PI/5,l=q&1?R*.382:R;x.lineTo(X+Math.cos(a)*l,Z+Math.sin(a)*l);}x.closePath();x.fill();}};
/* Ecuador: yellow (half the height), blue, red, and the coat of arms in the middle: condor, Chimborazo, the steamer on the Guayas, the sun between four signs, four flags, laurel and palm, the fasces */
const ec=(x,w,h,bare)=>{x.fillStyle='#ffd21f';x.fillRect(0,0,w,h/2);x.fillStyle='#0b3f98';x.fillRect(0,h/2,w,h/4+1);x.fillStyle='#d3172b';x.fillRect(0,h*.75,w,h/4+1);if(bare)return;/* a picture takes the place of the coat of arms, as on the plain flag */
  x.save();x.translate(w/2,h*.515);x.scale(h/616*1.2,h/616*1.2);x.lineJoin=x.lineCap='round';const I='#1d1612',P=(f,q,l=3)=>{x.beginPath();q();if(f){x.fillStyle=f;x.fill();}if(l){x.strokeStyle=I;x.lineWidth=l;x.stroke();}},poly=a=>()=>{a.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();};
  /* the flags, two a side, on their poles */for(const s of[-1,1])for(const[r,l]of[[.98,170],[.60,182]]){x.save();x.scale(s,1);x.translate(18,70);x.rotate(r);P('#8a5a2c',()=>x.rect(-3,-l,6,l+20),2);P('#e9c04a',poly([[-6,-l],[0,-l-20],[6,-l]]),2);
      for(const[c,a,b]of[['#ffd21f',0,.5],['#0b3f98',.5,.75],['#d3172b',.75,1]]){const y=u=>-l+8+u*74;P(c,()=>{x.moveTo(3,y(a));x.quadraticCurveTo(34,y(a)+14,60,y(a)+4);x.lineTo(60,y(b)+4);x.quadraticCurveTo(34,y(b)+14,3,y(b));x.closePath();},1.6);}x.restore();}
  /* laurel and palm */for(const s of[-1,1])for(let i=0;i<9;i++){const a=.35+i*.17,X=s*Math.sin(a)*96,Y=20+Math.cos(a)*92;for(const k of[-1,1]){x.save();x.translate(X,Y);x.rotate(s*(-a+PI/2)+k*.7+(s<0?PI:0));P(s<0?'#3f8f3a':'#5aa544',()=>x.ellipse(11,0,13,4.6,0,0,PI*2),1.4);x.restore();}}
  /* the fasces */P('#9b6a35',()=>x.rect(-30,96,60,15),2.4);x.strokeStyle=I;x.lineWidth=1.4;for(const y of[101,106]){x.beginPath();x.moveTo(-30,y);x.lineTo(30,y);x.stroke();}for(const X of[-20,0,20])P('#d3172b',()=>x.rect(X-3,95,6,17),1.4);P('#cfd6dc',()=>{x.moveTo(30,98);x.quadraticCurveTo(50,86,52,104);x.quadraticCurveTo(50,120,30,109);x.closePath();},2);
  /* the oval */const O=()=>x.ellipse(0,14,66,84,0,0,PI*2);x.save();x.beginPath();O();x.clip();x.fillStyle='#8fd0ee';x.fillRect(-70,-75,140,180);x.fillStyle='#fbe9a8';x.fillRect(-70,-8,140,30);
    P('#f7fbff',poly([[-52,34],[-24,0],[-12,-14],[0,-24],[14,-12],[28,2],[56,34]]),2.4);P('#6f8fb0',poly([[-60,36],[-34,12],[-22,20],[-10,8],[4,20],[18,8],[32,20],[42,14],[66,36]]),1.6);
    P('#4b9a46',()=>{x.moveTo(-70,40);x.quadraticCurveTo(-30,22,0,34);x.quadraticCurveTo(40,22,70,40);x.lineTo(70,60);x.lineTo(-70,60);x.closePath();},1.8);
    P('#3d86c9',()=>{x.moveTo(6,38);x.quadraticCurveTo(-18,46,8,54);x.quadraticCurveTo(30,62,70,62);x.lineTo(70,110);x.lineTo(-70,110);x.lineTo(-70,62);x.quadraticCurveTo(-24,58,-14,48);x.quadraticCurveTo(-10,40,6,38);x.closePath();},1.8);
    x.strokeStyle='#cfeaff';x.lineWidth=2;for(const[X,Y,l]of[[-46,74,18],[26,78,22],[-20,92,26],[14,70,12]]){x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+l/2,Y-4,X+l,Y);x.stroke();}
    P('#f6f1e4',poly([[-28,70],[-22,82],[24,82],[32,68]]),2.2);P('#d3172b',()=>x.rect(-14,60,28,9),1.8);P('#3a332e',()=>x.rect(-3,46,7,15),1.6);P('#ececec',()=>{x.arc(4,40,5,0,PI*2);x.moveTo(17,36);x.arc(12,35,6,0,PI*2);},1.2);P('#cfa14e',()=>x.arc(6,75,8,0,PI*2),1.8);
    /* the sun on the belt with its four signs */P('#f4efe2',()=>{x.moveTo(-60,-22);x.quadraticCurveTo(0,-72,60,-22);x.lineTo(54,-12);x.quadraticCurveTo(0,-56,-54,-12);x.closePath();},1.6);P('#ffc21a',()=>{for(let i=0;i<24;i++){const a=i*PI/12,l=i&1?10:19;x.lineTo(Math.cos(a)*l,-42+Math.sin(a)*l);}x.closePath();},1.6);P('#ffdd55',()=>x.arc(0,-42,9,0,PI*2),1.4);
    x.fillStyle=I;x.font='bold 13px serif';x.textAlign='center';x.textBaseline='middle';for(const[t,X,Y]of[['\u2648\ufe0e',-42,-27],['\u2649\ufe0e',-26,-38],['\u264a\ufe0e',26,-38],['\u264b\ufe0e',42,-27]])x.fillText(t,X,Y);x.restore();
  P(null,O,9);x.strokeStyle='#e9b93a';x.lineWidth=5;x.beginPath();O();x.stroke();
  /* the condor, wings spread over it */for(const s of[-1,1]){x.save();x.scale(s,1);P('#2b2422',()=>{x.moveTo(6,-86);x.quadraticCurveTo(30,-128,64,-126);x.quadraticCurveTo(100,-122,122,-94);x.lineTo(110,-93);x.lineTo(113,-80);x.lineTo(98,-83);x.lineTo(98,-68);x.lineTo(84,-76);x.lineTo(80,-62);x.lineTo(66,-73);x.lineTo(58,-60);x.quadraticCurveTo(34,-74,10,-64);x.closePath();},3);P('#f4efe4',()=>{x.moveTo(24,-93);x.quadraticCurveTo(56,-112,96,-93);x.quadraticCurveTo(58,-98,28,-82);x.closePath();},1.4);x.restore();}
  P('#2b2422',()=>{x.moveTo(-15,-94);x.quadraticCurveTo(0,-106,15,-94);x.quadraticCurveTo(16,-72,8,-60);x.lineTo(-8,-60);x.quadraticCurveTo(-16,-72,-15,-94);x.closePath();},3);P('#fbf7ee',()=>x.ellipse(0,-100,13,7,0,0,PI*2),2.2);P('#c8685a',()=>x.ellipse(3,-111,9,8,0,0,PI*2),2.4);P('#f0c24a',()=>{x.moveTo(10,-114);x.quadraticCurveTo(24,-112,20,-102);x.quadraticCurveTo(16,-106,9,-106);x.closePath();},1.8);x.fillStyle='#fff';x.beginPath();x.arc(5,-113,2.6,0,PI*2);x.fill();x.fillStyle=I;x.beginPath();x.arc(5.6,-113,1.3,0,PI*2);x.fill();
  x.restore();};
const FLD={stars:us,ecuador:ec};
/* one cloth material for each flag and picture. The pictures are flags/*.png on GitHub (build.py makes them images/fs_*.webp): in the middle of the flag, as big as fits */
const SK=ASSET.names('img').filter(n=>n.startsWith('fs_')).map(n=>n.slice(3)),MT=new Map();
const pic=(s,k)=>{const c=document.createElement('canvas'),w=c.width=1024,h=c.height=616,x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const draw=im=>{(FLD[s]||us)(x,w,h,!!k);if(im){const f=Math.min(w*.86/im.width,h*.9/im.height),a=im.width*f,b=im.height*f;x.imageSmoothingQuality='high';x.drawImage(im,(w-a)/2,(h-b)/2,a,b);}
    /* the hem, sewn all round */x.strokeStyle='rgba(20,14,20,.20)';x.lineWidth=2;x.setLineDash([7,4]);x.strokeRect(11,11,w-22,h-22);x.setLineDash([]);x.strokeStyle='rgba(20,14,20,.16)';x.lineWidth=5;x.strokeRect(2,2,w-4,h-4);t.needsUpdate=true;};
  draw();if(k)ASSET.load('img/fs_'+k).then(b=>createImageBitmap(new Blob([b],{type:'image/webp'}))).then(draw,e=>console.warn('flag picture '+k,e));return t;};
/* p.xy across and up the cloth (metres from its middle); held along both sides, so it bellies in between and ripples run along it */
const GL=`uniform float uFt;float fz(vec2 p,float s){float u=clamp(p.x/${W.toFixed(2)}+.5,0.,1.),v=clamp(p.y/${H.toFixed(2)}+.5,0.,1.),e=4.*u*(1.-u),g=.6+.4*sin(uFt*.55+s);
  return e*(.075*g*(1.-.45*v)+.040*sin(p.x*5.2-uFt*2.6+p.y*1.4+s)*(1.1-.5*v)+.018*sin(p.x*10.5-uFt*4.3-p.y*2.2+s*2.));}
`;
/* on one pole: held at the left edge only, blown out to the right; the ripples grow towards the free end, which hangs a little and tugs in and out */
const GL1=`uniform float uFt;vec3 fw(vec2 p,float s){float u=clamp(p.x/${W.toFixed(2)}+.5,0.,1.),q=uFt*3.4+s,a=smoothstep(0.,.35,u)*(.35+.65*u);
  return vec3(p.x-.10*u*u*(1.+.5*sin(q*.31)),p.y-.16*u*u+.035*u*sin(q*.8-u*3.),a*(.20*sin(u*7.2-q+p.y*.7)+.060*sin(u*15.-q*1.7-p.y*1.6)+.10*u*sin(q*.23)));}
`;
const cloth=(st,k,free)=>{const id=st+'|'+k+(free?'|1':'');let m=MT.get(id);if(m)return m;if(!FLAGP.geo){FLAGP.geo=new THREE.PlaneGeometry(W,H,48,22);FLAGP.geo.computeBoundingSphere();FLAGP.geo.boundingSphere.radius+=.2;}
  MT.set(id,m=new THREE.MeshStandardMaterial({map:(MT.get(st+'|'+k+(free?'':'|1'))||{}).map||pic(st,k),roughness:.86,side:THREE.DoubleSide}));
  m.onBeforeCompile=s=>{s.uniforms.uFt=FLAGP.t;if(free){s.vertexShader=GL1+s.vertexShader.replace('#include <beginnormal_vertex>',`float fS=modelMatrix[3].x*1.7+modelMatrix[3].z*2.3;vec3 f0=fw(position.xy,fS);
      vec3 objectNormal=normalize(cross(fw(position.xy+vec2(.02,0.),fS)-f0,fw(position.xy+vec2(0.,.02),fS)-f0));`).replace('#include <begin_vertex>','vec3 transformed=f0;');return;}s.vertexShader=GL+s.vertexShader
    .replace('#include <beginnormal_vertex>',`float fS=modelMatrix[3].x*1.7+modelMatrix[3].z*2.3;vec2 fP=position.xy;float fE=.02,f0=fz(fP,fS);
      vec3 objectNormal=normalize(vec3(-(fz(fP+vec2(fE,0.),fS)-f0)/fE,-(fz(fP+vec2(0.,fE),fS)-f0)/fE,1.));`)
    .replace('#include <begin_vertex>','vec3 transformed=vec3(position.xy,f0);');};m.customProgramCacheKey=()=>free?'flagcloth1f':'flagcloth1';return m;};
const it={id:'flag',name:'Flag',cat:'home',th:'earth',price:120,make(){return new THREE.Group();}};ITEMS.push(it);ITEM_BY.flag=it;RAD.flag=1.3;BPCOST.flag={sticks:4,leaves:4,rope:2};
for(const r of BROOMS.house)if(r[0]==='garden')r[2].push('flag');
const FZ={s:.6,m:1,l:1.6,xl:2.4},FT={low:.25,mid:Y,high:1.8,top:3.6,max:6.5},dimOf=L=>{const z=FZ[L.z]||1,y=FT[L.t]??Y;return{z,y,w:W*z,h:H*z,one:L.n==='one',px:W*z/2+.10,top:y+H*z+.10};};
styled('flag',{sz:[.4,2,{h:2.3}],fins:[...(SK.length?[['p','Picture',Object.fromEntries([['none','None'],...SK.map(k=>[k,k[0].toUpperCase()+k.slice(1).replace(/-/g,' ')])]),'none']]:[]),['z','Flag size',{s:'Small',m:'Medium',l:'Large',xl:'Huge'},'m'],['n','How many poles',{two:'Two poles',one:'One pole'},'two'],['t','Pole height',{low:'Low',mid:'Medium',high:'Tall',top:'Very tall',max:'Giant'},'mid'],['h','Poles','MET,W','bsteel']],
  styles:[{id:'stars',name:'American flag'},{id:'ecuador',name:'Ecuadorian flag'}],build(K,L){const F=K.F,m=K.h,D=dimOf(L),c=K.mat('flagcord',{color:0xe8dfc8,roughness:.9}),q=Math.max(1,Math.min(2.2,Math.sqrt(D.top/2.22))),r0=.024*q,r1=.020*q,J=D.top*.55;
    /* one pole stands in the middle of its place, the cloth flies off to its right */for(const s of D.one?[-1]:[-1,1]){const x=D.one?0:s*D.px,cl0=D.one?D.px:0,V=a=>a.map(([r,y])=>[r*q,y*q]);
      /* the foot: a plate, a collar and four splayed legs on rubber pads */K.turn(F,V([[0,0],[.10,0],[.105,.008],[.10,.018],[.045,.024],[.038,.05],[.034,.12],[.026,.13]]),m,x,0,0,{n:24});
      for(let i=0;i<4;i++){const a=PI/4+i*PI/2,cx=Math.cos(a)*q,cz=Math.sin(a)*q;K.rod(F,[[x+cx*.03,.115*q,cz*.03],[x+cx*.13,.085*q,cz*.13],[x+cx*.235,.016*q,cz*.235]],.0125*q,m,{n:12});K.put(F,ball(.020*q,10,8),K.mat('flagpad',{color:0x1c1a1a,roughness:.95}),x+cx*.238,.014*q,cz*.238).scale.y=.7;}
      /* the pole in two lengths, a sleeve where they meet, a ball on top */K.tube(F,[x,.10*q,0],[x,J+.04,0],r0,m);K.tube(F,[x,J,0],[x,D.top,0],r1,m);K.turn(F,V([[.0205,0],[.030,.004],[.031,.05],[.0205,.056]]),m,x,J,0,{n:20});
      K.turn(F,V([[0,0],[.030,0],[.032,.010],[.018,.018],[.016,.028],[.030,.040],[.036,.058],[.030,.078],[.014,.090],[0,.092]]),m,x,D.top-.005,0,{n:24});
      /* cords from the hem's eyelets round the pole */const N=Math.max(4,Math.round(D.h/.30));for(let i=0;i<N;i++){const y=D.y+.05+i*(D.h-.10)/(N-1),ex=cl0+s*(D.w/2-.028),e=r1+.004;K.rod(F,[[ex,y,.006],[x-s*e*1.25,y+.004,e*.92],[x+s*e*.83,y+.006,e*.75],[x+s*e,y+.002,-e*.5],[x-s*e*.83,y-.003,-e],[ex,y,-.006]],.0045*q,c,{n:22,s:6});
        K.put(K.fine,new THREE.TorusGeometry(.014,.004,8,18),K.fin('brass'),ex,y,.003);K.put(K.fine,ball(.009,8,6),c,x+s*(e+.005),y+.003,.004);}}},
  after(g,rec,L,G){const m=cloth(L.s,L.p&&L.p!=='none'?L.p:'',dimOf(L).one),D=dimOf(L),o=new THREE.Mesh(FLAGP.geo,m);o.position.set(D.one?D.px:0,D.y+D.h/2,0);o.scale.setScalar(D.z);/* walk through under a cloth that hangs high */if(D.y>1.6||D.one){const s=rec.sz||1;(G||g).userData.posts=(D.one?[0]:[-D.px,D.px]).map(x=>[x*s,0,.05*s]);}o.castShadow=o.receiveShadow=true;g.add(o);},
  anim(){return t=>{FLAGP.t.value=t%3600;};}});
/* the room it takes: from pole to pole; one pole hardly any */it.radBy=rec=>{const D=dimOf(styLook(it,rec));return D.one?.45:D.px-.05;};
}
