/* ===================== the Intergalactic Corner Store: a cyberpunk city planet =====================
   A city all the way round, no desert and no water: avenues circling the planet, districts where they cross (plazas ringed
   by tall towers wearing giant LED screens, Times Square style), a skyline of towers filling every block, blade signs and
   screens everywhere, and empty lots of different sizes for sale round the plazas, where players open their own stores. Open to fly to from the start (rocket level 1, like any trip).
   Lots: each has a hologram FOR SALE sign out front; walk up and press E to buy. One lot per player, and you can only
   build on the lot you own: anything else you try to change here is put back (storeCheck, from commit).
   Its items are the city's own (city:1): never in the build menus, never sold or moved */
var SKEY='neon-orbit-store-v1',STORE_POS=new V3(210,-70,150).normalize().multiplyScalar(950);/* far out: it's 300 m across, so it has to be far away not to fill the sky */
var CITY={ads:[],t:0,on:false};
/* ---- the city's look ---- */
const cityCv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;};
const cityTex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
/* the avenues: great circles round the planet (every point a distance |n·axis|·R from one). Towers keep off them; the
   ground shader paints them as roads (CITY_AVE there too). Districts sit where two avenues cross */
var CITY_AVE=[[1,0,0],[0,1,0],[0,0,1],[.577,.577,.577],[-.577,.577,.577]].map(a=>new V3(...a).normalize());
var AVE_ROAD=5,AVE_WALK=3.2;/* half the road's width, then the pavement on each side (metres) */
function aveDist(p){let m=1e9;for(const a of CITY_AVE)m=Math.min(m,Math.abs(p.dot(a))*R);return m;}
/* tower facades, 512 px: floors of dark glass in mullions, lit windows in a few warm and cool tones, blinds, a few
   bright ad strips; the same picture is its glow. One colour scheme per variant */
const TOWER_COL=[['#19f0ff','#0a1622','#86f4ff'],['#ff3fb8','#1d0c22','#ffb3e4'],['#ffc84a','#1f160b','#ffe7a8'],['#9a6bff','#120c26','#d3c0ff'],['#3cff9a','#0a1a14','#b8ffd8']];
const TOWER_TEX=TOWER_COL.map(([lit,bg,pale],v)=>{const c=cityCv(512,512,(x,w,h)=>{let s=v*97+11;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
    x.fillStyle=bg;x.fillRect(0,0,w,h);const fl=8,cols=8,fw=w/cols,fh=h/fl;
    for(let j=0;j<fl;j++){/* a floor slab */x.fillStyle='#05060a';x.fillRect(0,j*fh,w,fh*.12);x.fillStyle='rgba(255,255,255,.06)';x.fillRect(0,j*fh+fh*.12,w,2);
      const zone=rnd();for(let i=0;i<cols;i++){const X=i*fw+fw*.08,Y=j*fh+fh*.2,W=fw*.84,H=fh*.72,r=rnd();
        const g=x.createLinearGradient(X,Y,X+W,Y+H);
        if(r<.42+zone*.25){const warm=rnd()<.5,c1=warm?'#ffd9a0':pale,c2=warm?'#c8782a':lit;g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.globalAlpha=.55+rnd()*.45;x.fillRect(X,Y,W,H);x.globalAlpha=1;
          /* blinds, a plant, a silhouette */if(rnd()<.35){x.fillStyle='rgba(0,0,0,.35)';for(let k=0;k<5;k++)x.fillRect(X,Y+k*H/5,W,H/12);}
          if(rnd()<.15){x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.arc(X+W*.5,Y+H*.45,H*.12,0,7);x.fill();x.fillRect(X+W*.38,Y+H*.55,W*.24,H*.45);}}
        else{g.addColorStop(0,'#1a2230');g.addColorStop(.5,'#0b0f17');g.addColorStop(1,'#141b28');x.fillStyle=g;x.fillRect(X,Y,W,H);x.fillStyle='rgba(120,160,220,.08)';x.beginPath();x.moveTo(X,Y+H);x.lineTo(X+W*.4,Y);x.lineTo(X+W*.6,Y);x.lineTo(X+W*.2,Y+H);x.fill();}
        x.strokeStyle='#06070b';x.lineWidth=3;x.strokeRect(X,Y,W,H);x.beginPath();x.moveTo(X+W/2,Y);x.lineTo(X+W/2,Y+H);x.stroke();}
      /* an AC unit or two hanging under the windows */for(let k=0;k<2;k++)if(rnd()<.4){const X=rnd()*(w-30);x.fillStyle='#3a3f4a';x.fillRect(X,j*fh+fh*.9,26,10);x.fillStyle='#22252c';x.fillRect(X+3,j*fh+fh*.92,20,3);}}
    /* a lit ad strip across one floor */if(v%2===0){x.fillStyle=lit;x.globalAlpha=.85;x.fillRect(0,fh*3+fh*.2,w,fh*.18);x.globalAlpha=1;}
    x.fillStyle='#04050a';for(let i=0;i<=cols;i++)x.fillRect(i*fw-3,0,6,h);});
  const t=cityTex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;});
/* the city is drawn instanced (one shared box, scaled and placed per part), so the facades work out their own texture
   coordinates from each box's size: a window grid that keeps its real size (8 floors to 30 m) on every face */
function sizedUV(m,sx,sy,podium){m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  {vec3 isc=vec3(1.);
  #ifdef USE_INSTANCING
  isc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  #endif
  vec3 lp=position*isc,an=abs(normal);vec2 fu=an.x>.5?vec2(lp.z,lp.y):an.y>.5?vec2(lp.x,lp.z):vec2(lp.x,lp.y);fu/=vec2(${sx.toFixed(1)},${sy.toFixed(1)});
  ${podium?'fu.y=position.y+.5;':''}
  #ifdef USE_MAP
  vMapUv=fu;
  #endif
  #ifdef USE_EMISSIVEMAP
  vEmissiveMapUv=fu;
  #endif
  }`);};m.customProgramCacheKey=()=>'sizeduv'+sx+sy+(podium?1:0);return m;}
const TOWER_M=TOWER_TEX.map(t=>sizedUV(new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.9,roughness:.25,metalness:.55}),15,20));
const NEON_M=TOWER_COL.map(([c])=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.4),toneMapped:false}));
const ROOF_M=std(0x1b1e28,.6,.5),FRAME_M=std(0x0d0f16,.45,.7),POLE_M=std(0x2a2f3c,.4,.7),CITY_INK=new THREE.MeshBasicMaterial({color:0x07060a,side:THREE.BackSide}),
  CONC_M=std(0x3a3d46,.85,.1),RED_LAMP=new THREE.MeshBasicMaterial({color:new THREE.Color(0xff2a2a).multiplyScalar(2.5),toneMapped:false});
/* shop fronts along the bottom of every tower: lit windows, shutters, a sign band */
const SHOP_TEX=(()=>{const c=cityCv(512,128,(x,w,h)=>{x.fillStyle='#0b0d14';x.fillRect(0,0,w,h);const hues=['#ff3fb8','#19f0ff','#ffc84a','#3cff9a','#ff7a2a','#9a6bff'];
    for(let i=0;i<4;i++){const X=i*128+6;x.fillStyle=hues[i%6];x.fillRect(X,8,116,22);x.fillStyle='#05060a';x.font='900 15px system-ui';x.textAlign='center';x.fillText(['NOODLES','24/7','PARTS','BAR'][i],X+58,25);
      if(i===2){x.fillStyle='#2b2f38';x.fillRect(X,36,116,86);x.fillStyle='#1c1f26';for(let k=0;k<9;k++)x.fillRect(X,40+k*9,116,4);}
      else{const g=x.createLinearGradient(0,36,0,122);g.addColorStop(0,'#ffe2b0');g.addColorStop(1,'#b8662a');x.fillStyle=g;x.fillRect(X,36,116,86);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(X+10,70,30,52);x.fillRect(X+60,90,40,6);}
      x.strokeStyle='#05060a';x.lineWidth=5;x.strokeRect(X,36,116,86);}});const t=cityTex(c);t.wrapS=THREE.RepeatWrapping;return t;})();
const SHOP_M=sizedUV(new THREE.MeshStandardMaterial({map:SHOP_TEX,emissiveMap:SHOP_TEX,emissive:0xffffff,emissiveIntensity:1,roughness:.4,metalness:.3}),8,3.6,true);
/* vertical blade signs hanging off tower corners: one atlas of neon lettering, 8 signs side by side */
const BLADE_N=8,BLADE_TEX=(()=>{const words=['ホテル','ラーメン','BAR','バー','CLUB','寿司','ZORP','カラオケ'],cols=['#ff3fb8','#19f0ff','#ffc84a','#3cff9a','#ff5a3a','#9a6bff','#ff3fb8','#19f0ff'];
  const c=cityCv(128*BLADE_N,512,(x,w,h)=>{for(let i=0;i<BLADE_N;i++){const X=i*128;x.fillStyle='#0a0b12';x.fillRect(X,0,128,512);x.strokeStyle=cols[i];x.lineWidth=6;x.shadowColor=cols[i];x.shadowBlur=14;x.strokeRect(X+10,10,108,492);
    x.fillStyle=cols[i];x.textAlign='center';const wd=[...words[i]],n=wd.length,fs=Math.min(92,440/n);x.font=`900 ${fs}px "Hiragino Sans","Noto Sans JP",system-ui,sans-serif`;
    wd.forEach((ch,k)=>{x.shadowBlur=22;x.fillText(ch,X+64,40+(k+.8)*(460/n));x.shadowBlur=0;x.fillStyle='#fff';x.globalAlpha=.55;x.fillText(ch,X+64,40+(k+.8)*(460/n));x.globalAlpha=1;x.fillStyle=cols[i];});x.shadowBlur=0;}});
  return cityTex(c);})();
/* one material per sign, each showing its slice of the atlas */
const BLADE_MS=[...Array(BLADE_N)].map((_,i)=>{const t=BLADE_TEX.clone();t.repeat.set(1/BLADE_N,1);t.offset.set(i/BLADE_N,0);t.needsUpdate=true;const m=new THREE.MeshBasicMaterial({map:t,toneMapped:false});m.color.setScalar(1.6);return m;});
const PLANE1=new THREE.PlaneGeometry(1,1);
/* a box whose window texture keeps its real size (8 floors of windows to 30 m) on every face */
function towerBox(g,w,h,d,m,x,y,z){return bx(g,w,h,d,m,x,y,z);}
/* ---- the giant screens: animated adverts on canvases, redrawn a few at a time; their material makes them look like
   real LED walls up close (a grid of red, green and blue sub-pixels with dark gaps, which melts into a smooth picture
   further away), bright enough to bloom ---- */
const AD_W=640,AD_H=360,ADP_W=320,ADP_H=576;
const adGlow=(x,t,X,Y,font,col,blur=18)=>{x.font=font;x.shadowColor=col;x.shadowBlur=blur;x.fillStyle=col;x.fillText(t,X,Y);x.shadowBlur=0;x.fillStyle='rgba(255,255,255,.75)';x.fillText(t,X,Y);};
const bokeh=(x,w,h,t,cols,n=26,seed=1)=>{for(let i=0;i<n;i++){const s=Math.sin(i*12.9898+seed*78.233)*43758.5453,f=s-Math.floor(s),X=(f*w+t*(8+i%5*4))%w,Y=(Math.sin(i*4.1+seed)*.5+.5)*h,r=8+(i%7)*6;
  const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,cols[i%cols.length]);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.35;x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.globalAlpha=1;}};
const ADS=[
  (x,t,W,H)=>{/* the Corner Store */const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#16052e');g.addColorStop(1,'#5a0a48');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(let i=0;i<18;i++){const a=i/18*6.283+t*.4;x.fillStyle=i%2?'rgba(255,216,74,.12)':'rgba(25,240,255,.1)';x.beginPath();x.moveTo(W/2,H/2);x.arc(W/2,H/2,700,a,a+.17);x.fill();}
    bokeh(x,W,H,t,['#ff3fb8','#19f0ff','#ffd84a'],30,2);
    x.fillStyle='rgba(8,4,18,.75)';x.beginPath();x.roundRect(60,96,520,168,22);x.fill();x.strokeStyle='#19f0ff';x.lineWidth=4;x.stroke();
    x.textAlign='center';adGlow(x,'INTERGALACTIC',W/2,166,'900 60px system-ui','#ffd84a',26);adGlow(x,'CORNER STORE',W/2,228,'900 50px system-ui','#19f0ff',26);
    x.globalAlpha=Math.sin(t*5)>0?1:.35;adGlow(x,'OPEN 24/7 · ALL GALAXIES',W/2,320,'800 26px system-ui','#ff3fb8',14);x.globalAlpha=1;},
  (x,t,W,H)=>{/* Space Cola: a glossy bottle turning, bubbles, a slogan */const g=x.createRadialGradient(W*.7,H*.5,10,W*.7,H*.5,420);g.addColorStop(0,'#ff3a2e');g.addColorStop(1,'#5a0408');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(let i=0;i<40;i++){const b=(t*60+i*53)%(H+40),X=360+((i*97)%240);x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=2;x.beginPath();x.arc(X,H+20-b,3+i%4*2,0,7);x.stroke();}
    x.save();x.translate(470,190+Math.sin(t*2)*8);x.rotate(Math.sin(t*1.3)*.1);const bg=x.createLinearGradient(-48,0,48,0);bg.addColorStop(0,'#1a0503');bg.addColorStop(.25,'#6a1a0c');bg.addColorStop(.45,'#ffb07a');bg.addColorStop(.55,'#8a2a12');bg.addColorStop(1,'#120302');
    x.fillStyle=bg;x.beginPath();x.moveTo(-20,-150);x.lineTo(20,-150);x.lineTo(22,-110);x.quadraticCurveTo(50,-80,48,-30);x.lineTo(48,130);x.quadraticCurveTo(48,150,28,150);x.lineTo(-28,150);x.quadraticCurveTo(-48,150,-48,130);x.lineTo(-48,-30);x.quadraticCurveTo(-50,-80,-22,-110);x.closePath();x.fill();
    x.fillStyle='#f4f0ea';x.fillRect(-48,-6,96,52);x.fillStyle='#d8141e';x.font='italic 900 26px Georgia,serif';x.textAlign='center';x.fillText('Cola',0,30);x.fillStyle='#c8c8c8';x.fillRect(-22,-168,44,20);
    x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<14;i++){x.beginPath();x.ellipse(-30+(i*37)%60,-80+(i*53)%200,2,3.5,0,0,7);x.fill();}x.restore();
    x.textAlign='left';adGlow(x,'Space',40,130,'italic 900 78px Georgia,serif','#ffffff',20);adGlow(x,'Cola!',70,210,'italic 900 78px Georgia,serif','#ffe08a',20);
    x.fillStyle='#fff';x.font='700 24px system-ui';x.fillText('Tastes like a supernova',44,270);x.font='600 16px system-ui';x.globalAlpha=.7;x.fillText('★★★★★  now with 30% more gravity',44,300);x.globalAlpha=1;},
  (x,t,W,H)=>{/* Neon Noodles: a steaming bowl */x.fillStyle='#07130f';x.fillRect(0,0,W,H);bokeh(x,W,H,t,['#3cff9a','#ff5fd2','#ffc84a'],22,3);
    for(let i=0;i<4;i++){x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=8;x.beginPath();const sx=420+i*36;x.moveTo(sx,170);for(let k=0;k<6;k++)x.quadraticCurveTo(sx+18*Math.sin(t*2+k+i),150-k*20,sx,140-k*20);x.stroke();}
    const bg=x.createLinearGradient(330,0,610,0);bg.addColorStop(0,'#6a1a10');bg.addColorStop(.5,'#e84a2a');bg.addColorStop(1,'#5a120a');x.fillStyle=bg;x.beginPath();x.ellipse(470,220,140,90,0,0,Math.PI);x.fill();
    x.fillStyle='#ffd48a';x.beginPath();x.ellipse(470,220,140,30,0,0,7);x.fill();x.strokeStyle='#e8b060';x.lineWidth=3;for(let i=0;i<10;i++){x.beginPath();x.moveTo(350+i*24,214);x.bezierCurveTo(370+i*24,230,380+i*24,200,400+i*24,222);x.stroke();}
    x.fillStyle='#fff';x.beginPath();x.ellipse(430,214,28,12,0,0,7);x.fill();x.fillStyle='#ffb020';x.beginPath();x.arc(430,214,9,0,7);x.fill();x.fillStyle='#3a8a3a';for(let i=0;i<6;i++){x.beginPath();x.arc(500+i*12,206+i%2*6,5,0,7);x.fill();}
    x.save();x.translate(520,120);x.rotate(-.55+Math.sin(t*3)*.06);x.fillStyle='#c88a4a';x.fillRect(-3,-100,7,190);x.fillRect(14,-100,7,190);x.restore();
    x.textAlign='left';adGlow(x,'NEON',36,110,'900 70px system-ui','#3cff9a',24);adGlow(x,'NOODLES',36,180,'900 70px system-ui','#ff5fd2',24);adGlow(x,'ラーメン',40,250,'900 44px "Hiragino Sans","Noto Sans JP",system-ui','#ffc84a',16);
    x.fillStyle='#fff';x.font='700 20px system-ui';x.fillText('slurp at light speed · ₵9',40,300);},
  (x,t,W,H)=>{/* lots for sale */const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ff8a1a');g.addColorStop(1,'#ffd84a');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#1a0f2e';for(let i=0;i<16;i++){const bw=30+(i*17)%30,bh=60+(i*53)%150;x.fillRect(i*42,H-bh,bw,bh);}x.fillStyle='#ffd84a';for(let i=0;i<60;i++)x.fillRect((i*37)%W,H-20-(i*61)%140,4,6);
    x.textAlign='center';x.fillStyle='#1a0f2e';x.font='900 72px system-ui';x.fillText(Math.sin(t*4)>0?'LOTS FOR SALE':'BUILD YOUR STORE',W/2,110);
    x.font='800 28px system-ui';x.fillText('walk up to a FOR SALE sign · press E',W/2,160);x.font='900 34px ui-monospace,monospace';x.fillText('FROM ₵'+fmt(LOT_PRICE(2,2)),W/2,210);},
  (x,t,W,H)=>{/* Zorp's Parts: a robot arm and a winking alien */x.fillStyle='#0e1636';x.fillRect(0,0,W,H);x.strokeStyle='rgba(25,240,255,.18)';x.lineWidth=1;for(let i=0;i<W;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();}for(let i=0;i<H;i+=32){x.beginPath();x.moveTo(0,i);x.lineTo(W,i);x.stroke();}
    const a1=Math.sin(t*1.5)*.6-.6,a2=Math.sin(t*2.1)*.8+.6;x.save();x.translate(470,320);x.strokeStyle='#ffd84a';x.lineWidth=18;x.lineCap='round';x.beginPath();x.moveTo(0,0);const p1=[Math.cos(a1-1.2)*120,Math.sin(a1-1.2)*120];x.lineTo(...p1);x.lineTo(p1[0]+Math.cos(a1+a2-1.2)*100,p1[1]+Math.sin(a1+a2-1.2)*100);x.stroke();
    x.fillStyle='#19f0ff';x.beginPath();x.arc(0,0,16,0,7);x.arc(...p1,12,0,7);x.fill();x.restore();
    x.fillStyle='#7cf06a';x.beginPath();x.ellipse(110,190,70,82,0,0,7);x.fill();const bl=(t%3)<.18;x.fillStyle='#fff';x.beginPath();x.ellipse(86,176,20,bl?3:24,0,0,7);x.fill();x.beginPath();x.ellipse(136,176,20,24,0,0,7);x.fill();
    x.fillStyle='#000';if(!bl){x.beginPath();x.arc(90+Math.sin(t)*5,182,9,0,7);x.fill();}x.beginPath();x.arc(140+Math.sin(t)*5,182,9,0,7);x.fill();x.strokeStyle='#000';x.lineWidth=5;x.beginPath();x.arc(112,218,22,.2,2.9);x.stroke();
    x.textAlign='left';adGlow(x,"ZORP'S",220,120,'900 60px system-ui','#ffd84a',20);adGlow(x,'PARTS',220,184,'900 60px system-ui','#ffd84a',20);x.fillStyle='#fff';x.font='700 20px system-ui';x.fillText('robots fixed · no questions asked',222,226);},
  (x,t,W,H)=>{/* Orbit News: an anchor, a chart, a ticker */x.fillStyle='#04060d';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#0a2a4a');g.addColorStop(1,'#02060c');x.fillStyle=g;x.fillRect(0,0,W,H-46);
    x.fillStyle='#19f0ff';x.fillRect(0,0,W,40);x.fillStyle='#04060d';x.font='900 26px system-ui';x.textAlign='left';x.fillText('ORBIT NEWS · LIVE',16,30);x.fillStyle='#ff2a4a';x.beginPath();x.arc(W-28,20,9*(Math.sin(t*6)>0?1:.5),0,7);x.fill();
    x.fillStyle='#1d2a3a';x.beginPath();x.arc(150,180,54,0,7);x.fill();x.fillRect(80,230,140,90);x.fillStyle='#e8c8a8';x.beginPath();x.arc(150,175,40,0,7);x.fill();x.fillStyle='#2a1a10';x.beginPath();x.arc(150,160,42,Math.PI,0);x.fill();
    x.strokeStyle='#3cff9a';x.lineWidth=4;x.beginPath();for(let i=0;i<=40;i++){const X=300+i*8,Y=250-60*Math.sin(i*.35+t)*Math.exp(-i*.01)-i*2;i?x.lineTo(X,Y):x.moveTo(X,Y);}x.stroke();
    for(let i=0;i<3;i++){const up=Math.sin(t*.7+i*2)>0;x.fillStyle=up?'#3cff9a':'#ff4f6a';x.font='800 20px ui-monospace,monospace';x.fillText(['BIRDSEED','SPACE COLA','ROCKETS'][i]+(up?' ▲ ':' ▼ ')+(3+Math.abs(Math.sin(t*.3+i))*9).toFixed(1)+'%',300,80+i*28);}
    x.fillStyle='#ffd84a';x.fillRect(0,H-46,W,46);x.fillStyle='#04060d';x.font='800 24px system-ui';const msg='  ★ NEW LOTS FOR SALE DOWNTOWN ★ VISIT THE CORNER STORE ★ PIP SAYS HI ★ SMOG LEVEL: CRUNCHY ★';const w=x.measureText(msg).width,o=(t*90)%w;x.fillText(msg,-o,H-15);x.fillText(msg,w-o,H-15);},
  (x,t,W,H)=>{/* NEXUS optics: an eye, its iris turning, scan rings */x.fillStyle='#020308';x.fillRect(0,0,W,H);const cx=420,cy=H/2;
    const eg=x.createRadialGradient(cx,cy,10,cx,cy,170);eg.addColorStop(0,'#fff');eg.addColorStop(.7,'#dfe6f0');eg.addColorStop(1,'#3a4252');x.fillStyle=eg;x.beginPath();x.ellipse(cx,cy,190,110,0,0,7);x.fill();
    const ig=x.createRadialGradient(cx,cy,8,cx,cy,90);ig.addColorStop(0,'#000');ig.addColorStop(.25,'#0a3a4a');ig.addColorStop(.7,'#19f0ff');ig.addColorStop(1,'#063848');x.fillStyle=ig;x.beginPath();x.arc(cx,cy,90,0,7);x.fill();
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;for(let i=0;i<24;i++){const a=i/24*6.283+t*.5;x.beginPath();x.moveTo(cx+Math.cos(a)*30,cy+Math.sin(a)*30);x.lineTo(cx+Math.cos(a)*86,cy+Math.sin(a)*86);x.stroke();}
    x.fillStyle='#000';x.beginPath();x.arc(cx,cy,26+Math.sin(t*1.7)*6,0,7);x.fill();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(cx-30,cy-30,12,0,7);x.fill();
    x.strokeStyle='#ff3fb8';x.lineWidth=3;for(let k=0;k<3;k++){x.beginPath();x.arc(cx,cy,110+k*26,t*(k+1)*.6,t*(k+1)*.6+2.2);x.stroke();}
    const sy=(t*120)%H;x.fillStyle='rgba(25,240,255,.18)';x.fillRect(0,sy,W,6);
    x.textAlign='left';adGlow(x,'NEXUS',30,120,'900 64px system-ui','#19f0ff',22);x.fillStyle='#fff';x.font='700 22px system-ui';x.fillText('OPTICS',34,156);x.font='600 18px system-ui';x.globalAlpha=.8;x.fillText('see further.',34,300);x.fillText('zoom ×40 · night mode',34,326);x.globalAlpha=1;},
  (x,t,W,H)=>{/* Hover Grand Prix: speed lines and a racer */x.fillStyle='#120018';x.fillRect(0,0,W,H);for(let i=0;i<40;i++){const y=(i*37)%H,l=80+(i*53)%200,X=(W-((t*900+i*97)%(W+l)));x.fillStyle=i%3?'rgba(255,63,184,.6)':'rgba(25,240,255,.6)';x.fillRect(X,y,l,3);}
    x.save();x.translate(400+Math.sin(t*2)*20,200+Math.sin(t*3)*8);x.rotate(-.08);x.fillStyle='#ffd84a';x.beginPath();x.roundRect(-150,-10,300,26,13);x.fill();x.fillStyle='#ff3fb8';x.fillRect(-120,16,40,10);x.fillRect(80,16,40,10);
    x.fillStyle='rgba(25,240,255,.7)';x.fillRect(-120,26,40,8+Math.random()*10);x.fillRect(80,26,40,8+Math.random()*10);x.fillStyle='#1a1030';x.beginPath();x.ellipse(-10,-60,26,44,0,0,7);x.fill();x.beginPath();x.arc(-6,-118,20,0,7);x.fill();x.restore();
    x.textAlign='left';x.save();x.transform(1,0,-.2,1,0,0);adGlow(x,'HOVER',70,90,'italic 900 64px system-ui','#19f0ff',22);adGlow(x,'GRAND PRIX',70,330,'italic 900 52px system-ui','#ff3fb8',22);x.restore();},
  (x,t,W,H)=>{/* Synth Sushi: a conveyor of sushi */x.fillStyle='#1a0a06';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,220,0,300);g.addColorStop(0,'#3a2418');g.addColorStop(1,'#120804');x.fillStyle=g;x.fillRect(0,230,W,70);
    for(let i=0;i<6;i++){const X=((i*130+t*60)%(W+140))-70;x.fillStyle='#f4f2ea';x.beginPath();x.roundRect(X,214,90,34,10);x.fill();x.fillStyle=['#ff7a5a','#ffb08a','#e84a3a'][i%3];x.beginPath();x.roundRect(X-4,200,98,24,12);x.fill();
      x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=3;for(let k=0;k<4;k++){x.beginPath();x.moveTo(X+10+k*20,204);x.lineTo(X+22+k*20,220);x.stroke();}}
    x.textAlign='center';adGlow(x,'SYNTH SUSHI',W/2,100,'900 62px system-ui','#ff7a5a',22);adGlow(x,'寿司 · 100% real fish-ish',W/2,150,'700 26px "Hiragino Sans","Noto Sans JP",system-ui','#ffd8b0',10);},
  (x,t,W,H)=>{/* a holo idol concert: a singer in light beams, an equaliser */const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0636');g.addColorStop(1,'#050212');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(let i=0;i<6;i++){const a=Math.sin(t*1.2+i)*.4;x.save();x.translate(80+i*100,0);x.rotate(a);const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,['rgba(255,63,184,.5)','rgba(25,240,255,.5)'][i%2]);bg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=bg;x.beginPath();x.moveTo(-8,0);x.lineTo(8,0);x.lineTo(60,H);x.lineTo(-60,H);x.fill();x.restore();}
    x.fillStyle='rgba(180,240,255,.85)';x.save();x.translate(W/2,150);const sw=Math.sin(t*3)*.15;x.rotate(sw);x.beginPath();x.arc(0,-40,28,0,7);x.fill();x.beginPath();x.moveTo(-34,-6);x.lineTo(34,-6);x.lineTo(46,110);x.lineTo(-46,110);x.fill();
    x.lineWidth=10;x.strokeStyle='rgba(180,240,255,.85)';x.beginPath();x.moveTo(30,0);x.lineTo(70,-50+Math.sin(t*4)*10);x.stroke();x.restore();
    for(let i=0;i<32;i++){const h=20+Math.abs(Math.sin(t*5+i*.7)*Math.sin(t*2.3+i))*90;x.fillStyle=i%2?'#ff3fb8':'#19f0ff';x.fillRect(16+i*19.5,H-h,14,h);}
    x.textAlign='left';adGlow(x,'STELLA ✦ LIVE',24,60,'900 40px system-ui','#ff8ad8',20);x.fillStyle='#fff';x.font='700 18px system-ui';x.fillText('tonight · orbit arena',26,88);}];
const ADSP=[
  (x,t,W,H)=>{/* hotel, vertical */x.fillStyle='#0a0612';x.fillRect(0,0,W,H);x.textAlign='center';adGlow(x,'HOTEL',W/2,110,'900 72px system-ui','#ff3fb8',26);for(let i=0;i<5;i++){x.globalAlpha=Math.sin(t*3+i)>-.3?1:.3;adGlow(x,'★',W/2-100+i*50,180,'900 40px system-ui','#ffd84a',14);}x.globalAlpha=1;
    adGlow(x,'ホテル',W/2,300,'900 70px "Hiragino Sans","Noto Sans JP",system-ui','#19f0ff',24);x.fillStyle='#fff';x.font='700 26px system-ui';x.fillText('ROOMS ₵40',W/2,400);x.fillText('VACANCY',W/2,450);adGlow(x,Math.sin(t*2)>0?'OPEN':'',W/2,530,'900 40px system-ui','#3cff9a',18);},
  (x,t,W,H)=>{/* cola can, vertical */const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ff3a2e');g.addColorStop(1,'#3a0204');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.save();x.translate(W/2,290);x.rotate(Math.sin(t)*.12);const cg=x.createLinearGradient(-70,0,70,0);cg.addColorStop(0,'#5a0a08');cg.addColorStop(.3,'#ff6a4a');cg.addColorStop(.45,'#fff0e0');cg.addColorStop(.6,'#d8141e');cg.addColorStop(1,'#3a0204');x.fillStyle=cg;x.beginPath();x.roundRect(-70,-150,140,300,18);x.fill();
    x.fillStyle='#d8d8d8';x.fillRect(-60,-162,120,16);x.fillStyle='#fff';x.font='italic 900 34px Georgia,serif';x.textAlign='center';x.fillText('Cola',0,10);x.restore();x.textAlign='center';adGlow(x,'ICE COLD',W/2,70,'900 44px system-ui','#ffffff',16);adGlow(x,'₵3',W/2,520,'900 60px system-ui','#ffe08a',18);},
  (x,t,W,H)=>{/* a bar: cocktail */x.fillStyle='#06101a';x.fillRect(0,0,W,H);x.textAlign='center';adGlow(x,'BAR',W/2,120,'900 96px system-ui','#19f0ff',28);
    x.strokeStyle='#ff3fb8';x.lineWidth=8;x.shadowColor='#ff3fb8';x.shadowBlur=20;x.beginPath();x.moveTo(W/2-80,200);x.lineTo(W/2+80,200);x.lineTo(W/2,300);x.closePath();x.moveTo(W/2,300);x.lineTo(W/2,400);x.moveTo(W/2-50,400);x.lineTo(W/2+50,400);x.stroke();x.shadowBlur=0;
    x.fillStyle='#ffd84a';x.beginPath();x.arc(W/2+40+Math.sin(t*2)*4,190,14,0,7);x.fill();adGlow(x,'バー',W/2,500,'900 64px "Hiragino Sans","Noto Sans JP",system-ui','#ffd84a',20);},
  (x,t,W,H)=>{/* noodles, vertical with kanji */x.fillStyle='#120a04';x.fillRect(0,0,W,H);x.textAlign='center';['ラ','ー','メ','ン'].forEach((c,i)=>adGlow(x,c,W/2,110+i*110,'900 100px "Hiragino Sans","Noto Sans JP",system-ui',i%2?'#ffc84a':'#ff5a3a',26));
    x.globalAlpha=.6+.4*Math.sin(t*4);x.strokeStyle='#ffc84a';x.lineWidth=4;x.strokeRect(14,14,W-28,H-28);x.globalAlpha=1;}];
function adObj(i,port){const L=port?ADSP:ADS,key=(port?'p':'l')+(i%L.length);let a=CITY.ads.find(q=>q&&q.key===key);if(a)return a;
  const W=port?ADP_W:AD_W,H=port?ADP_H:AD_H,c=cityCv(W,H,()=>{}),tex=cityTex(c);tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;
  a={key,c,x:c.getContext('2d'),tex,W,H,draw:L[i%L.length]};a.draw(a.x,0,W,H);tex.needsUpdate=true;
  /* the LED look: a sub-pixel grid (about one LED per 2.5 cm on a 10 m screen) that fades into a smooth picture with distance */
  const m=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});m.color.setScalar(1.55);
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {vec2 px=vMapUv*vec2(${(W/1.4).toFixed(1)},${(H/1.4).toFixed(1)});vec2 f=fract(px);float w=max(fwidth(px.x),fwidth(px.y));float near=1.-smoothstep(.25,.75,w);
     float sb=floor(f.x*3.);vec3 mk=vec3(sb==0.?1.:0.,sb==1.?1.:0.,sb==2.?1.:0.)*2.2+.12;float gap=smoothstep(.0,.14,f.y)*smoothstep(1.,.86,f.y)*smoothstep(.0,.05,fract(f.x*3.))*smoothstep(1.,.95,fract(f.x*3.));
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mk*gap,near*.9);
     /* a faint sheen of glass across it and slightly darker edges */vec2 e=abs(vMapUv-.5)*2.;diffuseColor.rgb*=1.-.18*pow(max(e.x,e.y),6.);diffuseColor.rgb+=vec3(.04,.05,.07)*smoothstep(.2,.0,abs(vMapUv.x-vMapUv.y*.6-.35));}`);};
  m.customProgramCacheKey=()=>'cityled'+W;a.m=m;CITY.ads.push(a);return a;}
function adMat(i,port){return adObj(i,port).m;}
/* the screens play while you're on the planet: a few redrawn each frame, so every one moves about 10 times a second */
function cityTick(dt){skyTick();if(theme!=='desert'||!CITY.ads.length)return;CITY.t+=dt;CITY.acc=(CITY.acc||0)+dt;if(CITY.acc<.03)return;CITY.acc=0;
  const n=CITY.ads.length,k=Math.max(1,Math.ceil(n/3));for(let i=0;i<k;i++){const a=CITY.ads[(CITY.rr=((CITY.rr||0)+1)%n)];if(!a)continue;a.draw(a.x,CITY.t,a.W,a.H);a.tex.needsUpdate=true;}}
/* a screen on a wall: a dark bezel of LED panels with seams, brackets, a little catwalk with spotlights under big ones */
function cityScreen(g,w,h,ad,x,y,z,ry,port){const s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=ry;g.add(s);
  bx(s,w+.5,h+.5,.35,FRAME_M,0,0,-.18);const k=new THREE.Mesh(BOX,CITY_INK);k.scale.set(w+.66,h+.66,.5);k.position.z=-.18;s.add(k);
  const p=new THREE.Mesh(PLANE1,adMat(ad,port));p.scale.set(w,h,1);p.position.z=.005;s.add(p);
  for(let i=1;i<Math.round(w/2.5);i++)bx(s,.03,h,.02,FRAME_M,-w/2+i*w/Math.round(w/2.5),0,.012);for(let j=1;j<Math.round(h/2.5);j++)bx(s,w,.03,.02,FRAME_M,0,-h/2+j*h/Math.round(h/2.5),.012);
  for(const sx of[-1,1])bx(s,.25,h*.8,.5,FRAME_M,sx*w*.42,0,-.45);
  if(w>5){bx(s,w,.08,.9,POLE_M,0,-h/2-.6,.35);bx(s,w,.5,.04,POLE_M,0,-h/2-.36,.78);for(let i=0;i<4;i++){const lx=-w*.38+i*w*.25;cy(s,.12,.25,FRAME_M,lx,-h/2-.45,.6);sp(s,NEON_M[2],lx,-h/2-.32,.62,.09);}}
  return s;}
/* towers are built from many small parts: they're merged into one mesh per material, so a planet full of them stays quick */
function cityMerge(g,into){g.updateMatrixWorld(true);const by=into||new Map();
  g.traverse(o=>{if(!o.isMesh)return;let geo=o.geometry.clone().applyMatrix4(o.matrixWorld);if(geo.index)geo=geo.toNonIndexed();for(const k of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(k))geo.deleteAttribute(k);
    if(!geo.attributes.uv)geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
    const l=by.get(o.material)||[];l.push(geo);by.set(o.material,l);});
  if(into)return into;const out=new THREE.Group();for(const[m,l]of by){const geo=mergeGeometries(l,false);if(!geo)continue;out.add(new THREE.Mesh(geo,m));}return out;}
/* ---- one tower, in its own frame (y up, base at 0): a lit shop podium, a shaft of glowing windows that steps back once or
   twice, neon on its corners and ledges, roof clutter (AC units, a water tank, masts with red lights, sometimes a helipad),
   a vertical blade sign on a corner, and its screens. o: {w,d,h,v,seed,scr:[{side,y,w,h,ad,port}],blade} ---- */
function towerBuild(g,o){let s=(o.seed|0)*7919+13;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const v=(o.v||0)%TOWER_M.length,m=TOWER_M[v],ne=NEON_M[v],W=o.w,D=o.d,H=o.h,pod=3.6;
  if(o.lite){/* far away (another planet's sky): just the blocks and their neon */const h1=pod+(H-pod)*(.55+r()*.2),w2=W*(.72+r()*.12),d2=D*(.72+r()*.12);
    towerBox(g,W,h1,D,m,0,h1/2,0);towerBox(g,w2,H-h1,d2,m,0,(h1+H)/2,0);bx(g,W+.25,.3,D+.25,ne,0,h1,0);return;}
  towerBox(g,W+1,pod,D+1,SHOP_M,0,pod/2,0);bx(g,W+1.4,.3,D+1.4,CONC_M,0,pod+.15,0);bx(g,W+1.5,.12,D+1.5,ne,0,pod+.36,0);
  for(const sx of[-1,1]){bx(g,W+1.2,.12,.9,POLE_M,0,pod-.4,sx*(D/2+.9));}/* awnings */
  const h1=pod+(H-pod)*(.55+r()*.2),h2=h1+(H-h1)*(.55+r()*.2),w2=W*(.72+r()*.12),d2=D*(.72+r()*.12),w3=w2*(.7+r()*.1),d3=d2*(.7+r()*.1);
  towerBox(g,W,h1-pod,D,m,0,(pod+h1)/2,0);towerBox(g,w2,h2-h1,d2,m,0,(h1+h2)/2,0);towerBox(g,w3,H-h2,d3,m,0,(h2+H)/2,0);
  /* neon on the corners and on every ledge, a dark parapet */
  for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){bx(g,.18,h1-pod,.18,ne,a*(W/2+.03),(pod+h1)/2,b*(D/2+.03));if(r()<.6)bx(g,.14,h2-h1,.14,ne,a*(w2/2+.03),(h1+h2)/2,b*(d2/2+.03));}
  for(const[w,d,y]of[[W,D,h1],[w2,d2,h2],[w3,d3,H]]){bx(g,w+.25,.18,d+.25,ne,0,y,0);bx(g,w+.1,.7,d+.1,FRAME_M,0,y+.35,0);bx(g,w-.3,.1,d-.3,ROOF_M,0,y+.05,0);
    /* roof clutter */for(let k=0;k<2+(r()*3|0);k++){const ax=(r()-.5)*(w-1.6),az=(r()-.5)*(d-1.6);bx(g,.9+r(),.8,.7+r()*.6,ROOF_M,ax,y+.45,az);bx(g,.5,.06,.5,FRAME_M,ax,y+.88,az);}}
  if(r()<.5){cy(g,.9,1.6,POLE_M,w3*.2,H+.85,-d3*.15);cy(g,.95,.1,FRAME_M,w3*.2,H+1.7,-d3*.15);}
  const masts=1+(r()*2|0);for(let k=0;k<masts;k++){const mx=(r()-.5)*w3*.6,mz=(r()-.5)*d3*.6,mh=3+r()*7;cy(g,.08,mh,POLE_M,mx,H+mh/2,mz);sp(g,RED_LAMP,mx,H+mh,mz,.2);}
  if(r()<.2&&w3>5){cy(g,Math.min(w3,d3)*.42,.15,CONC_M,0,H+.2,0);bx(g,.3,.02,2,NEON_M[2],0,H+.29,0);bx(g,1.3,.02,.3,NEON_M[2],0,H+.29,0);}
  /* a blade sign hanging off a corner, both sides lit */
  if(o.blade!=null){const bi=o.blade%BLADE_N,bh=Math.min(14,(h1-pod)*.7),by=pod+1.5+bh/2,c1=r()<.5?1:-1;
    const bxp=c1*(W/2+1.4),bz=D/2-1.2;bx(g,2.4,bh+.3,.35,FRAME_M,bxp,by,bz);for(const sd of[1,-1]){const p=new THREE.Mesh(PLANE1,BLADE_MS[bi]);p.scale.set(2.2,bh,1);p.position.set(bxp,by,bz+sd*.19);if(sd<0)p.rotation.y=Math.PI;g.add(p);}
    for(const yy of[by+bh*.35,by-bh*.35])bx(g,1.4,.12,.12,POLE_M,c1*(W/2+.4),yy,bz);}
  /* screens on its faces */
  for(const q of o.scr||[]){const a=[0,Math.PI/2,Math.PI,-Math.PI/2][q.side],half=(q.side%2?W:D)/2,face=q.y>h2?(q.side%2?w3:d3)/2:q.y>h1?(q.side%2?w2:d2)/2:half;
    cityScreen(g,q.w,q.h,q.ad,Math.sin(a)*(face+.45),q.y,Math.cos(a)*(face+.45),a,q.port);}}
/* a tower's screens: big landscape ones and tall portrait ones, on one or two faces */
function towerScreens(H,W,D,seed,big){let s=seed*9301+7;const r=()=>(s=(s*16807+3)%2147483647)/2147483647,out=[];
  const n=big?2+(r()*2|0):(r()<.55?1:0)+(r()<.25?1:0);for(let i=0;i<n;i++){const side=big&&i===0?0:(r()*4)|0,face=side%2?D:W,port=r()<.3;
    const w=port?Math.min(face*.55,4+r()*3):Math.min(face*.9,6+r()*(big?10:6)),h=port?w*1.8:w*.5625,y=4.2+h/2+r()*Math.max(0,H*.5-h);
    if(y+h/2>H-1)continue;if(out.some(q=>q.side===side&&Math.abs(q.y-y)<(q.h+h)/2+.6))continue;out.push({side,y,w,h,ad:(r()*(port?ADSP.length:ADS.length))|0,port});}
  return out;}
var TOWER_C=new Map();
/* ---- the city's things ---- */
const CITY_ITEMS=[
  /* a tower round a plaza: rec.h height, rec.w/rec.d size, rec.v colours, rec.scr screens, rec.blade a sign */
  {id:'ctower',name:'Tower',cat:'city',th:'desert',city:1,price:0,make(rec){/* drawn with the rest of the skyline (skyGroup), instanced */return new THREE.Group();}},
  /* a giant billboard on a truss tower */
  {id:'cboard',name:'Billboard',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group(),w=rec?.w||10,h=rec?.h||5.6,y=rec?.by||6;
    for(const x of[-w*.3,w*.3]){bx(g,.5,y,.5,POLE_M,x,y/2,-.4);for(let k=0;k<Math.floor(y/1.5);k++){const b=bx(g,.06,1.9,.06,POLE_M,x,k*1.5+.75,-.4);b.rotation.z=k%2?.7:-.7;}const kk=new THREE.Mesh(BOX,CITY_INK);kk.scale.set(.62,y,.62);kk.position.set(x,y/2,-.4);g.add(kk);}
    cityScreen(g,w,h,rec?.ad||0,0,y+h/2,0,0);return cityMerge(g);}},
  /* a hologram sign in front of an empty lot: its size and price, glowing */
  {id:'csale',name:'For sale sign',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group();cy(g,.06,1.3,POLE_M,0,.65,0);
    const c=cityCv(256,160,(x,w,h)=>{x.fillStyle='rgba(6,20,26,.92)';x.fillRect(0,0,w,h);x.strokeStyle='#3cff9a';x.lineWidth=6;x.strokeRect(5,5,w-10,h-10);
      x.fillStyle='#3cff9a';x.font='900 36px system-ui';x.textAlign='center';x.fillText('FOR SALE',w/2,50);x.fillStyle='#fff';x.font='800 26px system-ui';
      x.fillText(`${rec?.w||3} × ${rec?.hh||3} lot · ₵${fmt(rec?.price||0)}`,w/2,92);x.fillStyle='#ffd84a';x.font='700 20px system-ui';x.fillText('press E to buy',w/2,130);});
    /* readable from both sides (a double-sided plane would show it mirrored from behind) */const sm=new THREE.MeshBasicMaterial({map:cityTex(c),toneMapped:false,transparent:true,opacity:.95});
    for(const r of[0,Math.PI]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),sm);p.position.set(0,1.75,r?-.045:.005);p.rotation.y=r;g.add(p);}
    const k=new THREE.Mesh(BOX,CITY_INK);k.scale.set(1.66,1.06,.03);k.position.set(0,1.75,-.02);g.add(k);return g;}},
  /* (old saves only: the desert's cacti) */
  {id:'cactus',name:'Cactus',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group();return g;}}];
for(const x of CITY_ITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}
Object.assign(RAD,{ctower:.2,cboard:.6,csale:.3,cactus:.01});
/* ---- the skyline: all the towers that fill the planet between the avenues. They aren't things in the world's list
   (there are over a thousand): st.sky holds them compactly, they're built into a few merged meshes per patch of the planet
   when you arrive, and you bump into them through cityPen (11's fpBlocked). Towers round the plazas are ordinary
   'ctower' things, and bump the same way ---- */
var CSKY={g:null,for:null,grid:new Map(),cell:14};
function skyUnpack(t){return{p:new V3(t[0],t[1],t[2]).normalize(),a:t[3],w:t[4],d:t[5],h:t[6],v:t[7],seed:t[8],scr:t[9]?towerScreens(t[6],t[4],t[5],t[8],false):[],blade:t[10]};}
/* the merged skyline of a world's towers (on its own planet's frame); cull: leave out what faces away (far-off copies) */
function skyGroup(sky,Rr,cull,lite,items){const bins=new Map(),mw=new THREE.Matrix4();
  const specs=(sky||[]).map(skyUnpack);
  /* the plaza towers ('ctower' things) are drawn the same way */
  for(const it of Object.values(items||{}))if(it.type==='ctower'){const p=new V3(...it.p).normalize(),f=new V3(...it.f),e0=basisAt(p)[0];
    specs.push({p,a:Math.atan2(new V3().crossVectors(e0,f).dot(p),e0.dot(f))-Math.PI/2,w:it.w||8,d:it.d||it.w||8,h:it.h||30,v:it.v||0,seed:it.seed||0,scr:it.scr||[],blade:it.blade});}
  for(const o of specs){if(cull&&o.p.y<MINI_CULL-.05)continue;if(lite){o.lite=1;o.scr=[];}const g=new THREE.Group();towerBuild(g,o);
    const e=basisAt(o.p)[0].applyAxisAngle(o.p,o.a),ez=new V3().crossVectors(e,o.p).normalize();g.matrix.makeBasis(e,o.p,ez).setPosition(o.p.clone().multiplyScalar(Rr-.05));g.matrixAutoUpdate=false;g.updateMatrixWorld(true);
    /* six patches of the planet (by its biggest axis), so the far side can be skipped */
    const ax=Math.abs(o.p.x)>Math.abs(o.p.y)?(Math.abs(o.p.x)>Math.abs(o.p.z)?0:2):(Math.abs(o.p.y)>Math.abs(o.p.z)?1:2),ck=ax*2+(o.p.getComponent(ax)>0?1:0);
    g.traverse(m=>{if(!m.isMesh)return;const k=ck+'|'+m.geometry.uuid+'|'+m.material.uuid;let b=bins.get(k);if(!b){b={geo:m.geometry,mat:m.material,a:[]};bins.set(k,b);}
      for(const v of m.matrixWorld.elements)b.a.push(v);});}
  const out=new THREE.Group();for(const b of bins.values()){const n=b.a.length/16,im=new THREE.InstancedMesh(b.geo,b.mat,n);im.instanceMatrix.array.set(b.a);im.instanceMatrix.needsUpdate=true;
    im.computeBoundingSphere();im.receiveShadow=true;out.add(im);}return out;}
function skyAddBox(c,a,w,d){/* a footprint for bumping into: centre, its axis along the ground, half sizes */const e=basisAt(c)[0].applyAxisAngle(c,a),ez=new V3().crossVectors(c,e).normalize();
  const B={c:c.clone(),e,ez,hw:w/2+.6,hd:d/2+.6},s=CSKY.cell,k=(v)=>Math.floor(v*R/s);
  const key=[k(c.x),k(c.y),k(c.z)].join(',');const l=CSKY.grid.get(key)||[];l.push(B);CSKY.grid.set(key,l);}
function skyMount(){skyUnmount();CSKY.for=state;CSKY.grid.clear();if(!state.sky)return;
  CSKY.g=skyGroup(state.sky,R,false,false,state.items);scene.add(CSKY.g);for(const t of state.sky){const p=new V3(t[0],t[1],t[2]).normalize();skyAddBox(p,t[3],t[4]+1,t[5]+1);}
  for(const it of Object.values(state.items))if(it.type==='ctower'){const p=new V3(...it.p).normalize(),f=new V3(...it.f),e0=basisAt(p)[0];let a=Math.atan2(new V3().crossVectors(e0,f).dot(p),e0.dot(f))-Math.PI/2;skyAddBox(p,a,(it.w||8)+1,(it.d||it.w||8)+1);}}
function skyUnmount(){if(CSKY.g){scene.remove(CSKY.g);CSKY.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}CSKY.g=null;CSKY.for=null;CSKY.grid.clear();}
function skyTick(){const on=storeHere();if(on&&CSKY.for!==state)skyMount();else if(!on&&CSKY.for)skyUnmount();}
/* how far d (a direction) is inside a tower, 0 if outside. The grid cells are bigger than any tower's half size, so the
   neighbouring cells are enough */
function cityPen(d){if(!CSKY.for||!CSKY.grid.size)return 0;const s=CSKY.cell,k=v=>Math.floor(v*R/s),x0=k(d.x),y0=k(d.y),z0=k(d.z);let pen=0;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let q=-1;q<=1;q++){const l=CSKY.grid.get((x0+i)+','+(y0+j)+','+(z0+q));if(!l)continue;
    for(const B of l){if(d.dot(B.c)<.9)continue;const v=d.clone().sub(B.c).multiplyScalar(R),x=Math.abs(v.dot(B.e)),z=Math.abs(v.dot(B.ez));if(x<B.hw&&z<B.hd)pen=Math.max(pen,Math.min(B.hw-x,B.hd-z));}}
  return pen;}
/* ---- making the planet ---- */
function storeState(){let st=null;try{st=fixUp(JSON.parse(localStorage.getItem(SKEY)||'null'));}catch(e){}if(!st||!st.storeV||st.storeV<4){/* v4: the desert became a city all round; it's made anew. A lot you'd bought is paid back, and your credits there carry over */
  const old=st;st=makeStoreWorld();if(old){const mine=Object.values(old.lots||{}).find(L=>L.owner==='you'),back=mine?.price||0;st.credits=(old.credits||0)+back;if(back)setTimeout(()=>toast(`The Corner Store planet was rebuilt as a city · your lot is gone and its ₵${fmt(back)} were paid back`,true),2500);}
  if(profile.storeLot){delete profile.storeLot;saveProfile();}try{localStorage.setItem(SKEY,JSON.stringify(st));}catch(e){}}return st;}
function LOT_PRICE(w,h){return w*h*120;}
/* a big planet, 300 m across (STORE_SIZE), a city all the way round: five avenues circle it, districts sit where two cross
   (a plaza ringed by tall towers wearing giant screens, Times Square style, with lots for sale round it), and towers fill
   every block in between. The first district is downtown, where you land, with the most lots */
var STORE_SIZE=300;
function makeStoreWorld(){const size=STORE_SIZE,s={v:2,storeV:4,size,theme:'desert',name:'Intergalactic Corner Store',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},
    water:{v:6,lakes:[],rivers:[],target:0},sky:[]},keep=R;R=size/2;
  try{let n=0;let seed=4242;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const put=(type,p,f,extra={})=>{const ff=f.clone().addScaledVector(p,-f.dot(p)).normalize();s.items['c'+(n++)]={type,p:p.toArray(),f:ff.toArray(),placed:1,...extra};};
    const move=(p,dirT,m)=>{const ax=new V3().crossVectors(p,dirT).normalize();return p.clone().applyAxisAngle(ax,m/R).normalize();};
    const toward=(p,q)=>{const t=q.clone().sub(p);t.addScaledVector(p,-t.dot(p));return t.lengthSq()<1e-12?basisAt(p)[0]:t.normalize();};
    const dist=(a,b)=>a.angleTo(b)*R,road=AVE_ROAD+AVE_WALK;
    const around=(c,r0,r1,step)=>{const e=basisAt(c)[0],out=[];for(let r=r0;r<=r1;r+=step){const k=Math.max(6,Math.round(2*Math.PI*r/step));for(let i=0;i<k;i++)out.push(move(c,e.clone().applyAxisAngle(c,(i+(r%2)*.5)/k*Math.PI*2),r));}return out;};
    const towers=[],lots=[];let lid=0;
    /* districts: where two avenues cross, well apart */
    const cross=[];for(let i=0;i<CITY_AVE.length;i++)for(let j=i+1;j<CITY_AVE.length;j++){const c=new V3().crossVectors(CITY_AVE[i],CITY_AVE[j]).normalize();cross.push(c,c.clone().negate());}
    const centres=[];for(const c of cross){if(centres.length>=7)break;if(centres.some(q=>dist(q,c)<95))continue;centres.push(c);}
    const ringR=24,SIZES=[[[5,5],[4,5],[4,4],[3,5],[3,4],[3,4],[3,3],[3,3],[2,4],[2,3],[2,3],[2,2],[2,2]],[[4,5],[4,4],[3,4],[3,3],[3,3],[2,4],[2,3],[2,2]]];
    centres.forEach((P0,di)=>{/* the gate faces down one of the avenues through it */let ax0=null;for(const a of CITY_AVE)if(Math.abs(P0.dot(a))<.02){ax0=new V3().crossVectors(a,P0).normalize();break;}if(!ax0)ax0=basisAt(P0)[0];
      /* Times Square: tall towers round the plaza wearing giant screens, leaving the avenues open */
      for(let k=0;k<16;k++){const dirT=ax0.clone().applyAxisAngle(P0,(k+.5)/16*Math.PI*2),p=move(P0,dirT,ringR+5);if(aveDist(p)<road+5)continue;if(towers.some(([q,r])=>dist(q,p)<r+5))continue;
        const W=8+rnd()*3,H=34+rnd()*22,sd=(di*31+k*7)|0,scr=towerScreens(H,W,W,sd,true);put('ctower',p,toward(p,P0),{v:(k+di)%TOWER_M.length,w:W,d:W,h:H,seed:sd,scr,blade:rnd()<.6?(k+di)%BLADE_N:null});towers.push([p,W*.75]);}
      /* billboards on truss towers either side of the way in */
      {const gate=move(P0,ax0,ringR-6);for(const sgn of[-1,1]){const side=new V3().crossVectors(P0,ax0).normalize().multiplyScalar(sgn),p=move(gate,side,AVE_ROAD+AVE_WALK+2);
        put('cboard',p,toward(p,P0).negate().applyAxisAngle(p,sgn*.5),{ad:(sgn<0?0:3+di)%ADS.length,w:11,h:6.2,by:7});towers.push([p,2]);}
        if(di===0)s.landing=move(P0,ax0,ringR+16).toArray();}
      for(let k=0;k<8;k++){const dirT=ax0.clone().applyAxisAngle(P0,(k+.5)/8*Math.PI*2+.3),p=move(P0,dirT,9);if(aveDist(p)<AVE_ROAD+1)continue;put(k%3===0?'vend':k%3===1?'lamp':'holo',p,toward(p,P0));}
      /* its lots for sale, biggest first, between the plaza towers and the blocks round them */
      const cand=around(P0,ringR+12,ringR+50,3.2).sort((a,b)=>dist(a,P0)-dist(b,P0));
      for(const[w,h]of SIZES[di?1:0]){const rl=T*Math.hypot(w,h)/2;
        for(const c of cand){if(dist(c,P0)<ringR+8+rl)continue;if(lots.some(([q,r])=>dist(q,c)<r+rl+3.5)||towers.some(([q,r])=>dist(q,c)<r+rl+2))continue;if(aveDist(c)<road+rl+1)continue;
          const ez=toward(c,P0),ex=new V3().crossVectors(c,ez).normalize();const sign=move(c,ez,h*T/2+1.3);if(aveDist(sign)<AVE_ROAD+.5)continue;
          const id='plot'+(++lid);s.lots[id]={c:c.toArray(),ex:ex.toArray(),w,h,sale:1,price:LOT_PRICE(w,h)};lots.push([c,rl]);
          put('csale',sign,ez,{sale:id,w,hh:h,price:LOT_PRICE(w,h)});break;}}});
    /* the skyline: blocks of towers everywhere else, off the avenues, the plazas and the lots; taller near the districts */
    const N=2600;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,rr=Math.sqrt(1-y*y),a=i*2.39996,p=new V3(Math.cos(a)*rr,y,Math.sin(a)*rr);
      const W=6+rnd()*3.5,D=6+rnd()*3.5,half=Math.hypot(W,D)/2;if(aveDist(p)<road+half)continue;
      if(centres.some(c=>dist(c,p)<ringR+12+half))continue;if(lots.some(([q,r])=>dist(q,p)<r+half+3))continue;if(towers.some(([q,r])=>dist(q,p)<r+half+1))continue;
      if(s.landing&&dist(new V3(...s.landing),p)<10)continue;
      const near=Math.min(...centres.map(c=>dist(c,p))),H=14+rnd()*16+Math.max(0,24-near*.25)*rnd();
      /* face along the nearest avenue */let best=null,bd=1e9;for(const q of CITY_AVE){const dd=Math.abs(p.dot(q));if(dd<bd){bd=dd;best=q;}}const along=new V3().crossVectors(best,p).normalize(),e0=basisAt(p)[0],ang=Math.atan2(new V3().crossVectors(e0,along).dot(p),e0.dot(along));
      const r4=v=>Math.round(v*1e4)/1e4,sd=(i*13+7)|0;s.sky.push([r4(p.x),r4(p.y),r4(p.z),r4(ang),r4(W),r4(D),Math.round(H*10)/10,i%TOWER_M.length,sd,rnd()<.45?1:0,rnd()<.3?(i%BLADE_N):null]);}
  }finally{R=keep;}return s;}
/* ---- owning a lot ---- */
function storeHere(){return typeof state!=='undefined'&&!!state&&state.visit==='store';}
function storeMine(){return storeHere()?Object.keys(state.lots||{}).find(k=>state.lots[k].owner==='you')||null:null;}
/* building is only for your own lot here */
function storeBlocks(lot){return storeHere()&&(!lot||state.lots[lot]?.owner!=='you');}
var storeBypass=false,storeLen=0;
/* after each change on this planet: anything that touched something other than your lot is put back */
function storeCheck(){if(!storeHere()||storeBypass){storeLen=undoStack.length;return true;}
  if(undoStack.length<=storeLen){storeLen=undoStack.length;return true;}storeLen=undoStack.length;
  let prev;try{prev=JSON.parse(undoStack[undoStack.length-1]);}catch(e){return true;}
  const mine=storeMine(),lotOfKey=k=>k.split('|')[0],okRec=(r,k,kind)=>{if(!r)return true;if(kind==='lots')return false;
    if(kind==='items'){if(!r.lot){const d=ITEM_BY[r.type];return r.type==='wreck'||(d&&d.cat==='wild'&&!d.city);}return r.lot===mine;}
    return (r.lot||lotOfKey(k))===mine;};
  let bad=false;for(const kind of['lots','walls','floors','items','doors','windows']){const A=prev[kind]||{},B=state[kind]||{};
    for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[k],b=B[k];if(JSON.stringify(a)===JSON.stringify(b))continue;
      if(kind==='doors'||kind==='windows'){if(lotOfKey(k)!==mine)bad=true;}else if(!okRec(a,k,kind)||!okRec(b,k,kind))bad=true;if(bad)break;}if(bad)break;}
  if(!bad)return true;
  const visit=state.visit;Object.assign(state,prev,{visit});undoStack.pop();storeLen=undoStack.length;rebuild();
  toast(mine?'You can only build on your own lot':'Buy a lot first · walk up to a FOR SALE sign and press E');return false;}
/* walking up to a FOR SALE sign and pressing E */
function storeSignNear(){if(!storeHere()||!fp)return false;let best=null,bd=3.2;
  for(const[k,it]of Object.entries(state.items)){if(it.type!=='csale')continue;const d=new V3(...it.p).distanceTo(fp.p)*R;if(d<bd){bd=d;best=[k,it];}}
  if(!best)return false;const[k,it]=best,L=state.lots[it.sale];if(!L){return false;}
  const mine=storeMine();if(mine){toast(`You already own a lot here · one each (yours is the ${state.lots[mine].w} × ${state.lots[mine].h})`);return true;}
  try{document.exitPointerLock();}catch(e){}
  $('buyTxt').innerHTML=`A <b>${L.w} × ${L.h}</b> lot (${L.w*L.h} tiles) for <b>₵${fmt(L.price)}</b>.<br>You can own one lot on this planet, and build your store on it.`;
  $('buyLot').hidden=false;$('buyYes').onclick=()=>{$('buyLot').hidden=true;storeBuy(it.sale,k);try{lockPointer();}catch(e){}};$('buyNo').onclick=()=>{$('buyLot').hidden=true;try{lockPointer();}catch(e){}};$('buyYes').focus();return true;}
function storeBuy(lid,signKey){const L=state.lots[lid];if(!L||L.owner||storeMine())return;
  if(!DEV_CREDITS&&state.credits<L.price)return toast(`Not enough credits · this lot costs ₵${fmt(L.price)}`);
  storeBypass=true;try{begin();changed();if(!DEV_CREDITS)state.credits-=L.price;L.owner='you';delete L.sale;delete state.items[signKey];removeObj('items',signKey);profile.storeLot=lid;saveProfile();try{xpGain(20);}catch(e){}rebuild();commit();}finally{storeBypass=false;storeLen=undoStack.length;}
  try{[523,659,784,1046].forEach((f,i)=>tone(f,f,.14,'square',.05,i*.09));}catch(e){}toast(`The ${L.w} × ${L.h} lot is yours! Press B to build your store on it`,true);}
/* do you own a lot there (for the rocket screen's card), without loading the planet */
function storeLotOwned(){if(storeHere())return!!storeMine();return!!profile.storeLot;}
