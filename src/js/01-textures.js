/* ---------- textures ---------- */
function cv(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c;}
function tex(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const rnd=(a,b)=>a+Math.random()*(b-a);
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill();}
const draw={
  logw(c,w,h){const n=6;for(let k=0;k<n;k++){const y=k*h/n,g=c.createLinearGradient(0,y,0,y+h/n);g.addColorStop(0,'#2a1d14');g.addColorStop(.35,'#6a5544');g.addColorStop(.6,'#5a4636');g.addColorStop(1,'#1e150e');c.fillStyle=g;c.fillRect(0,y,w,h/n);
    c.strokeStyle='rgba(20,14,10,.55)';c.lineWidth=1.2;for(let q=0;q<6;q++){const yy=y+rnd(4,h/n-4);c.beginPath();c.moveTo(rnd(0,w*.3),yy);c.lineTo(rnd(w*.6,w),yy+rnd(-2,2));c.stroke();}
    const ex=k%2?w-h/n*.5:h/n*.5,ey=y+h/n/2,r=h/n*.46;c.fillStyle='#c8a273';c.beginPath();c.arc(ex,ey,r,0,7);c.fill();c.strokeStyle='rgba(110,78,46,.7)';c.lineWidth=1;for(let q=1;q<4;q++){c.beginPath();c.arc(ex,ey,r*q/4,0,7);c.stroke();}c.strokeStyle='#3a2a1c';c.lineWidth=2;c.beginPath();c.arc(ex,ey,r,0,7);c.stroke();}},
  logf(c,w,h){const n=5;for(let k=0;k<n;k++){const x=k*w/n;c.fillStyle=['#c9ab80','#bf9f73','#d1b489'][k%3];c.fillRect(x,0,w/n,h);c.strokeStyle='rgba(120,88,52,.35)';c.lineWidth=1;
    for(let q=0;q<7;q++){const xx=x+rnd(6,w/n-6);c.beginPath();c.moveTo(xx,0);c.bezierCurveTo(xx+rnd(-6,6),h*.3,xx+rnd(-6,6),h*.7,xx+rnd(-4,4),h);c.stroke();}c.fillStyle='#3a2a1c';c.fillRect(x,0,4,h);}},
 log(c,w,h){const n=7;for(let k=0;k<n;k++){const y=k*h/n,g=c.createLinearGradient(0,y,0,y+h/n);g.addColorStop(0,'#3e2614');g.addColorStop(.5,'#a2703f');g.addColorStop(1,'#3e2614');c.fillStyle=g;c.fillRect(0,y,w,h/n);
   c.fillStyle='rgba(60,35,18,.5)';for(let q=0;q<2;q++){c.beginPath();c.ellipse(rnd(20,w-20),y+h/n/2,8,4,0,0,7);c.fill();}}},
 plank(c,w,h){const n=6;for(let k=0;k<n;k++){c.fillStyle=['#a8794a','#9a6c40','#b0824f'][k%3];c.fillRect(k*w/n,0,w/n,h);c.fillStyle='#3e2716';c.fillRect(k*w/n,0,3,h);c.fillStyle='#2a1a0e';c.fillRect(k*w/n+w/n/2-2,14,4,4);c.fillRect(k*w/n+w/n/2-2,h-18,4,4);}},
 stone(c,w,h){c.fillStyle='#4c4a46';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=36){let x=-rnd(0,30);while(x<w){const sw=rnd(40,70),g=(110+Math.random()*50)|0;c.fillStyle=`rgb(${g},${g-4},${g-10})`;rr(c,x+3,y+3,sw-6,30,8);x+=sw;}}},
 tudor(c,w,h){c.fillStyle='#ece4d2';c.fillRect(0,0,w,h);c.strokeStyle='#4a2f1c';c.lineWidth=20;c.strokeRect(10,10,w-20,h-20);c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.moveTo(10,h-10);c.lineTo(w/2,h/2);c.lineTo(w-10,h-10);c.stroke();},
 oak(c,w,h){const n=5;for(let k=0;k<n;k++){c.fillStyle=['#a0703f','#94663a','#a87a48'][k%3];c.fillRect(0,k*h/n,w,h/n);c.fillStyle='#4a2f1c';c.fillRect(0,k*h/n,w,3);c.fillRect((k*97)%w,k*h/n,3,h/n);}},
 cobble(c,w,h){c.fillStyle='#4e4a44';c.fillRect(0,0,w,h);for(let y=0;y<5;y++)for(let x=0;x<5;x++){const g=(120+Math.random()*50)|0;c.fillStyle=`rgb(${g},${g-6},${g-14})`;c.beginPath();c.ellipse(x*51+26+rnd(-5,5),y*51+26+rnd(-5,5),rnd(19,24),rnd(17,22),rnd(0,3),0,7);c.fill();}},
 dirt(c,w,h){c.fillStyle='#6b4a2e';c.fillRect(0,0,w,h);for(let k=0;k<500;k++){c.fillStyle=Math.random()<.5?'#5a3c24':'#80603e';c.fillRect(rnd(0,w),rnd(0,h),rnd(2,6),rnd(2,6));}},
 terra(c,w,h){c.fillStyle='#e6d8c0';c.fillRect(0,0,w,h);for(let y=0;y<2;y++)for(let x=0;x<2;x++){c.fillStyle=['#b5603a','#a95634','#bf6a40'][(x+y*2)%3];c.fillRect(x*w/2+5,y*h/2+5,w/2-10,h/2-10);}},
 grate(c,w,h){c.fillStyle='#1d212b';c.fillRect(0,0,w,h);c.strokeStyle='#323846';c.lineWidth=3;for(let k=-w;k<w*2;k+=18){c.beginPath();c.moveTo(k,0);c.lineTo(k+h,h);c.stroke();c.beginPath();c.moveTo(k+h,0);c.lineTo(k,h);c.stroke();}},
 neon(c,w,h){const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#141020');g.addColorStop(1,'#07060c');c.fillStyle=g;c.fillRect(0,0,w,h);},
 hex(c,w,h){c.fillStyle='#10242b';c.fillRect(0,0,w,h);c.strokeStyle='#1f4450';c.lineWidth=3;const r=22;for(let y=0;y<h+r;y+=r*1.5)for(let x=0;x<w+r;x+=r*1.732){const ox=(Math.round(y/(r*1.5))%2)*r*.866;c.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;c.lineTo(x+ox+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9);}c.closePath();c.stroke();}},
 deck(c,w,h){for(let k=0;k<6;k++){c.fillStyle=['#3b2519','#33201a','#40281b'][k%3];c.fillRect(0,k*h/6,w,h/6);}c.fillStyle='#1c120d';for(let k=1;k<6;k++)c.fillRect(0,k*h/6-1,w,2);},
};
const glowDraw={grate:(c,w,h)=>{c.strokeStyle='#19f0ff';c.lineWidth=5;c.strokeRect(3,3,w-6,h-6);},neon:(c,w,h)=>{c.strokeStyle='#ff2fb4';c.lineWidth=5;c.strokeRect(3,3,w-6,h-6);c.lineWidth=2;c.strokeRect(w*.3,h*.3,w*.4,h*.4);},
 hex:(c,w,h)=>{c.strokeStyle='rgba(255,212,0,.7)';c.lineWidth=3;c.strokeRect(2,2,w-4,h-4);},deck:(c,w,h)=>{c.fillStyle='#ff8a2a';c.fillRect(0,h-6,w,4);}};

/* ---------- Ink & Paper: the black-and-white cartoon building style from the noir planet. Drawn like a 1930s cartoon:
   off-white paper, thick wobbly black ink lines, hatching for shade. Unlocked everywhere after your first visit ---------- */
const PAPER='#efebe2',inkLine=(c,pts,w=5)=>{c.lineWidth=w;c.lineCap=c.lineJoin='round';c.strokeStyle='#111';c.beginPath();pts.forEach(([x,y],i)=>{const jx=x+(Math.random()-.5)*1.6,jy=y+(Math.random()-.5)*1.6;i?c.lineTo(jx,jy):c.moveTo(jx,jy);});c.stroke();};
const paperBg=(c,w,h,v=PAPER)=>{c.fillStyle=v;c.fillRect(0,0,w,h);for(let i=0;i<1400;i++){const g=Math.random()*30;c.fillStyle=`rgba(${120+g},${115+g},${105+g},.08)`;c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1);}};
const hatch=(c,x,y,w,h,step=7,ang=1)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle='rgba(17,17,17,.75)';c.lineWidth=1.6;for(let k=-h;k<w+h;k+=step){c.beginPath();c.moveTo(x+k,y);c.lineTo(x+k-h*ang,y+h);c.stroke();}c.restore();};
Object.assign(draw,{
 nbrick:(c,w,h)=>{paperBg(c,w,h);const rows=8,rh=h/rows;for(let r=0;r<rows;r++){const off=r%2?w/8:0;for(let k=-1;k<4;k++){const x=k*w/4+off,y=r*rh;if(Math.random()<.18)hatch(c,x+6,y+6,w/4-12,rh-12,6);inkLine(c,[[x+3,y+3],[x+w/4-3,y+3],[x+w/4-3,y+rh-3],[x+3,y+rh-3],[x+3,y+3]],3.5);}}},
 nplaster:(c,w,h)=>{paperBg(c,w,h);c.fillStyle='#d8d3c8';c.fillRect(0,h*.68,w,h*.32);inkLine(c,[[0,h*.68],[w,h*.68]],5);for(let x=16;x<w;x+=32)inkLine(c,[[x,h*.72],[x,h*.96]],2.5);
   inkLine(c,[[w*.2,h*.1],[w*.26,h*.18],[w*.24,h*.27],[w*.31,h*.33]],2);hatch(c,0,h*.84,w,h*.16,8);},
 npanel:(c,w,h)=>{paperBg(c,w,h,'#d9d3c6');for(let k=0;k<4;k++){const x=k*w/4;inkLine(c,[[x+8,8],[x+w/4-8,8],[x+w/4-8,h-8],[x+8,h-8],[x+8,8]],4);
   for(let g=0;g<5;g++){const gx=x+18+g*(w/4-36)/4;inkLine(c,[[gx,20],[gx+3,h*.4],[gx-2,h*.7],[gx+2,h-20]],1.2);}hatch(c,x+8,h*.82,w/4-16,h*.18-8,6);}},
 nstripe:(c,w,h)=>{paperBg(c,w,h);for(let x=0;x<w;x+=32){c.fillStyle='#1a1a1a';c.fillRect(x+12,0,6,h);}for(let y=20;y<h;y+=40)for(let x=0;x<w;x+=32){c.fillStyle='#111';c.beginPath();c.moveTo(x+28,y-5);c.lineTo(x+32,y);c.lineTo(x+28,y+5);c.lineTo(x+24,y);c.fill();}},
 ncheck:(c,w,h)=>{const n=4,sz=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){c.fillStyle=(i+j)%2?'#151515':PAPER;c.fillRect(i*sz,j*sz,sz,sz);}for(let k=0;k<=n;k++){inkLine(c,[[k*sz,0],[k*sz,h]],3);inkLine(c,[[0,k*sz],[w,k*sz]],3);}},
 nboard:(c,w,h)=>{paperBg(c,w,h,'#e2dccf');const n=5,bw=w/n;for(let k=0;k<n;k++){inkLine(c,[[k*bw+2,0],[k*bw+2,h]],4);for(let g=0;g<3;g++){const x=k*bw+10+g*bw/3.4;inkLine(c,[[x,0],[x+4,h*.5],[x-2,h]],1.2);}const y=(k*97)%h;inkLine(c,[[k*bw+2,y],[k*bw+bw,y]],3);}},
 ncarpet:(c,w,h)=>{c.fillStyle='#2a2a2a';c.fillRect(0,0,w,h);c.strokeStyle='#e8e4da';c.lineWidth=3;for(let k=-w;k<w*2;k+=64){c.beginPath();c.moveTo(k,0);c.lineTo(k+h,h);c.stroke();c.beginPath();c.moveTo(k+h,0);c.lineTo(k,h);c.stroke();}
   c.fillStyle='#e8e4da';for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){c.beginPath();c.arc(x+32,y+32,4,0,6.3);c.fill();}},
 ncobble:(c,w,h)=>{paperBg(c,w,h,'#cfcac0');for(let k=0;k<26;k++){const x=Math.random()*w,y=Math.random()*h,r=18+Math.random()*16;c.fillStyle='#e6e1d6';c.beginPath();c.ellipse(x,y,r,r*.75,Math.random()*3,0,6.3);c.fill();c.lineWidth=3.5;c.strokeStyle='#111';c.stroke();
   if(Math.random()<.35){c.save();c.clip();hatch(c,x-r,y,r*2,r,6);c.restore();}}}});
const FLOORS=[
 {id:'oak',name:'Oak boards',th:'earth',price:10},{id:'logf',name:'Split-log floor',th:'earth',price:14,logs:true},{id:'cobble',name:'Cobblestone',th:'earth',price:12},{id:'dirt',name:'Packed dirt',th:'earth',price:5},{id:'terra',name:'Terracotta',th:'earth',price:14},
 {id:'grate',name:'Steel grate',th:'cyber',price:15},{id:'neon',name:'Neon tile',th:'cyber',price:15},{id:'hex',name:'Hex plate',th:'cyber',price:15},{id:'deck',name:'Synth deck',th:'cyber',price:15},
 {id:'ffloor',name:'Factory floor',th:'earth',price:16,make:()=>floorFactory()},{id:'fmetal',name:'Metal tread plate',th:'earth',price:18,make:()=>floorMetal()},
 {id:'ncheck',name:'Ink checkerboard',th:'noir',price:14},{id:'nboard',name:'Inked boards',th:'noir',price:12},{id:'ncarpet',name:'Diamond carpet',th:'noir',price:14},{id:'ncobble',name:'Ink cobbles',th:'noir',price:12}];
/* ---------- the factory floors: drawn at 1024 px per tile with a height picture turned into a normal map, so seams,
   bolts and tread stand out in the light; ink outlines keep them cartoon. One canvas pair per floor: colour (C) and
   height (Hh, grey: 128 flat, lighter is higher) ---------- */
function hgtNormal(hc,str){const w=hc.width,h=hc.height,src=hc.getContext('2d').getImageData(0,0,w,h).data,o=new ImageData(w,h),d=o.data,H=(x,y)=>src[(((y+h)%h)*w+((x+w)%w))*4]/255;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(H(x+1,y)-H(x-1,y))*str,dy=(H(x,y+1)-H(x,y-1))*str,l=Math.hypot(dx,dy,1),i=(y*w+x)*4;
    d[i]=(-dx/l*.5+.5)*255;d[i+1]=(dy/l*.5+.5)*255;d[i+2]=(1/l*.5+.5)*255;d[i+3]=255;}
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(o,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;return t;}
function hexBolt(C,Hh,x,y,r){for(const[c,col,hi]of[[C,null,0],[Hh,null,1]]){c.save();c.translate(x,y);c.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+.3;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();
    if(hi){c.fillStyle='#e8e8e8';c.fill();}else{const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#d7dce0');g.addColorStop(1,'#5d636a');c.fillStyle=g;c.fill();c.lineWidth=r*.28;c.strokeStyle='#17181b';c.stroke();
      c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(-r*.25,-r*.25,r*.22,0,7);c.fill();}c.restore();}}
function floorFactory(){const S=1024,C=cv(S,S,()=>{}),Hh=cv(S,S,()=>{}),c=C.getContext('2d'),h=Hh.getContext('2d');
  /* concrete-grey base with speckle */c.fillStyle='#8b8e91';c.fillRect(0,0,S,S);h.fillStyle='#808080';h.fillRect(0,0,S,S);
  for(let i=0;i<9000;i++){const v=Math.random();c.fillStyle=v<.5?`rgba(255,255,255,${rnd(.03,.09)})`:`rgba(0,0,0,${rnd(.03,.1)})`;const s=rnd(1,3.5);c.fillRect(rnd(0,S),rnd(0,S),s,s);}
  /* four panels, each a slightly different shade, chamfered edges, an ink seam between them */
  const P=S/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=i*P,y=j*P;c.fillStyle=`rgba(${[0,20,0,10][i*2+j]},${[0,10,20,10][i*2+j]},20,.06)`;c.fillRect(x,y,P,P);
    const g=c.createLinearGradient(x,y,x+P,y+P);g.addColorStop(0,'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(0,0,0,.08)');c.fillStyle=g;c.fillRect(x,y,P,P);
    c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x+6,y+6,P-12,5);c.fillRect(x+6,y+6,5,P-12);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+6,y+P-11,P-12,5);c.fillRect(x+P-11,y+6,5,P-12);
    h.fillStyle='#909090';h.fillRect(x+8,y+8,P-16,P-16);h.fillStyle='#868686';h.fillRect(x+5,y+5,P-10,P-10);h.fillStyle='#909090';h.fillRect(x+11,y+11,P-22,P-22);
    /* bolts in the corners */for(const[a,b]of[[28,28],[P-28,28],[28,P-28],[P-28,P-28]])hexBolt(c,h,x+a,y+b,11);}
  c.fillStyle='#232428';for(let k=0;k<=2;k++){c.fillRect(k*P-4,0,8,S);c.fillRect(0,k*P-4,S,8);}h.fillStyle='#202020';for(let k=0;k<=2;k++){h.fillRect(k*P-5,0,10,S);h.fillRect(0,k*P-5,S,10);}
  /* a round drain in one panel, an inspection hatch in another, a stencilled arrow, worn yellow walkway paint */
  {const x=P*1.5,y=P*.5,r=82;c.fillStyle='#5d6268';c.beginPath();c.arc(x,y,r+14,0,7);c.fill();c.lineWidth=6;c.strokeStyle='#17181b';c.stroke();c.fillStyle='#1b1c1f';c.beginPath();c.arc(x,y,r,0,7);c.fill();
    h.fillStyle='#a0a0a0';h.beginPath();h.arc(x,y,r+14,0,7);h.fill();h.fillStyle='#303030';h.beginPath();h.arc(x,y,r,0,7);h.fill();
    c.fillStyle='#7c8288';h.fillStyle='#a8a8a8';for(let k=-3;k<=3;k++){const yy=y+k*22,hw=Math.sqrt(r*r-(k*22)**2)-6;c.fillRect(x-hw,yy-5,hw*2,10);h.fillRect(x-hw,yy-5,hw*2,10);}
    for(let k=0;k<6;k++){const a=k*Math.PI/3;hexBolt(c,h,x+Math.cos(a)*(r+7),y+Math.sin(a)*(r+7),6);}}
  {const x=P*.5,y=P*1.5,s=150;c.fillStyle='#7a7f85';rr(c,x-s/2,y-s/2,s,s,14);c.lineWidth=6;c.strokeStyle='#17181b';c.stroke();h.fillStyle='#9a9a9a';rr(h,x-s/2,y-s/2,s,s,14);
    c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x-s/2+10,y-s/2+8,s-20,5);for(let k=0;k<5;k++){c.fillStyle='#5f646a';c.fillRect(x-s/2+18,y-s/2+30+k*22,s-36,8);h.fillStyle='#a6a6a6';h.fillRect(x-s/2+18,y-s/2+30+k*22,s-36,8);}
    c.fillStyle='#c9a23a';c.fillRect(x-30,y+s/2-28,60,14);c.lineWidth=3;c.strokeStyle='#17181b';c.strokeRect(x-30,y+s/2-28,60,14);}
  c.save();c.globalAlpha=.75;c.fillStyle='#c9a23a';c.fillRect(0,P-46,S,14);c.fillRect(0,P+32,S,14);c.globalAlpha=1;
  for(let i=0;i<260;i++){c.fillStyle='#8b8e91';c.fillRect(rnd(0,S),P-46+rnd(0,14)-2+(Math.random()<.5?78:0),rnd(3,16),rnd(2,6));}c.restore();
  c.save();c.translate(P*1.5,P*1.5);c.fillStyle='rgba(235,232,220,.55)';c.beginPath();c.moveTo(0,-90);c.lineTo(60,-20);c.lineTo(24,-20);c.lineTo(24,80);c.lineTo(-24,80);c.lineTo(-24,-20);c.lineTo(-60,-20);c.closePath();c.fill();c.restore();
  /* oil stains, scuffs and a few inked cracks */
  for(let i=0;i<4;i++){const x=rnd(60,S-60),y=rnd(60,S-60),r=rnd(25,60),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(20,18,16,.28)');g.addColorStop(1,'rgba(20,18,16,0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.7,rnd(0,3),0,7);c.fill();}
  c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=2;for(let i=0;i<30;i++){const x=rnd(0,S),y=rnd(0,S);c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd(-40,40),y+rnd(-8,8));c.stroke();}
  c.strokeStyle='#26272b';c.lineWidth=2.5;h.strokeStyle='#606060';h.lineWidth=3;for(let i=0;i<5;i++){let x=rnd(40,S-40),y=rnd(40,S-40);c.beginPath();h.beginPath();c.moveTo(x,y);h.moveTo(x,y);for(let k=0;k<5;k++){x+=rnd(-22,22);y+=rnd(-22,22);c.lineTo(x,y);h.lineTo(x,y);}c.stroke();h.stroke();}
  return{C,Hh,mat:{roughness:.85,metalness:.05,ns:5}};}
function floorMetal(){const S=1024,C=cv(S,S,()=>{}),Hh=cv(S,S,()=>{}),c=C.getContext('2d'),h=Hh.getContext('2d');
  /* brushed steel, two plates per tile with a welded seam down the middle */
  const g=c.createLinearGradient(0,0,S,S);g.addColorStop(0,'#a9b0b7');g.addColorStop(.5,'#8f969e');g.addColorStop(1,'#a2a9b0');c.fillStyle=g;c.fillRect(0,0,S,S);h.fillStyle='#808080';h.fillRect(0,0,S,S);
  for(let i=0;i<1400;i++){c.strokeStyle=`rgba(255,255,255,${rnd(.02,.07)})`;c.lineWidth=1;const y=rnd(0,S),x=rnd(0,S);c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd(30,140),y+rnd(-1,1));c.stroke();}
  /* diamond tread: little raised lozenges, alternating directions, each with a lit edge, a shaded edge and an ink line */
  const step=44;for(let j=0;j*step<S+step;j++)for(let i=0;i*step<S+step;i++){const x=i*step+(j%2)*step/2,y=j*step,a=((i+j)%2?1:-1)*Math.PI/4;
    for(const[ctx,hi]of[[c,0],[h,1]]){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.ellipse(0,0,17,5.2,0,0,7);
      if(hi){ctx.fillStyle='#d8d8d8';ctx.fill();}else{const gg=ctx.createLinearGradient(0,-5,0,5);gg.addColorStop(0,'#e4e9ee');gg.addColorStop(.5,'#a3aab2');gg.addColorStop(1,'#5f666e');ctx.fillStyle=gg;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='rgba(23,24,27,.75)';ctx.stroke();}
      ctx.restore();}}
  /* the plate edges: a bevelled border, a welded seam, countersunk rivets */
  c.lineWidth=10;c.strokeStyle='#5e656c';c.strokeRect(5,5,S-10,S-10);c.lineWidth=4;c.strokeStyle='#17181b';c.strokeRect(2,2,S-4,S-4);
  c.fillStyle='rgba(255,255,255,.35)';c.fillRect(10,10,S-20,4);c.fillRect(10,10,4,S-20);h.lineWidth=12;h.strokeStyle='#5a5a5a';h.strokeRect(6,6,S-12,S-12);
  c.fillStyle='#6d747b';c.fillRect(S/2-9,0,18,S);h.fillStyle='#9c9c9c';h.fillRect(S/2-9,0,18,S);
  for(let y=0;y<S;y+=9){c.fillStyle=y%18?'#7f868d':'#596067';c.beginPath();c.ellipse(S/2,y,8,4.5,0,0,7);c.fill();}c.strokeStyle='#17181b';c.lineWidth=2.5;c.beginPath();c.moveTo(S/2-10,0);c.lineTo(S/2-10,S);c.moveTo(S/2+10,0);c.lineTo(S/2+10,S);c.stroke();
  for(let k=0;k<12;k++){const t=34+k*(S-68)/11;for(const[x,y]of[[t,26],[t,S-26],[26,t],[S-26,t],[S/2-34,t],[S/2+34,t]]){
    c.fillStyle='#5b6168';c.beginPath();c.arc(x,y,8,0,7);c.fill();c.fillStyle='#c4cad0';c.beginPath();c.arc(x-1,y-1,5.5,0,7);c.fill();c.lineWidth=1.8;c.strokeStyle='#17181b';c.beginPath();c.arc(x,y,8,0,7);c.stroke();
    h.fillStyle='#707070';h.beginPath();h.arc(x,y,8,0,7);h.fill();h.fillStyle='#a0a0a0';h.beginPath();h.arc(x,y,5,0,7);h.fill();}}
  /* wear: worn bright patches where feet go, a few dark scratches */
  for(let i=0;i<5;i++){const x=rnd(100,S-100),y=rnd(100,S-100),r=rnd(60,130),gg=c.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,'rgba(255,255,255,.14)');gg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gg;c.fillRect(x-r,y-r,r*2,r*2);}
  c.strokeStyle='rgba(30,30,34,.35)';c.lineWidth=1.5;for(let i=0;i<40;i++){const x=rnd(0,S),y=rnd(0,S);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+rnd(-30,30),y+rnd(-30,30),x+rnd(-60,60),y+rnd(-60,60));c.stroke();}
  return{C,Hh,mat:{roughness:.42,metalness:.55,ns:7}};}
function floorMake(fl,f){const{C,Hh,mat}=f(),small=cv(256,256,c=>c.drawImage(C,0,0,256,256));
  FMATS[fl.id]=new THREE.MeshStandardMaterial({map:tex(C),normalMap:hgtNormal(Hh,mat.ns),normalScale:new THREE.Vector2(1,1),roughness:mat.roughness,metalness:mat.metalness,side:THREE.DoubleSide});
  fl.icon=small.toDataURL();}
const FMATS={};
for(const fl of FLOORS){if(fl.make){floorMake(fl,fl.make);continue;}const b=cv(256,256,draw[fl.id]);
  if(glowDraw[fl.id]){const g=cv(256,256,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);glowDraw[fl.id](c,w,h);});
    FMATS[fl.id]=new THREE.MeshStandardMaterial({map:tex(b),emissiveMap:tex(g),emissive:0xffffff,emissiveIntensity:1.5,roughness:.35,metalness:.55});
    fl.icon=cv(128,128,c=>{c.drawImage(b,0,0,128,128);c.globalCompositeOperation='lighter';c.drawImage(g,0,0,128,128);}).toDataURL();}
  else{FMATS[fl.id]=new THREE.MeshStandardMaterial({map:tex(b),roughness:.9,metalness:0});fl.icon=b.toDataURL();}FMATS[fl.id].side=THREE.DoubleSide;}
/* ceilings: drag over tiles like floors; they sit at the top of the walls, facing down */
const CEILS=[{id:'plaster',name:'Smooth plaster',th:'earth',price:8},{id:'beams',name:'Timber beams',th:'earth',price:14},{id:'pineboard',name:'Pine boards',th:'earth',price:10},
 {id:'coffer',name:'Coffered',th:'earth',price:18},{id:'tin',name:'Pressed tin',th:'earth',price:16},{id:'reed',name:'Reed thatch',th:'earth',price:7},
 {id:'cpanel',name:'Light panels',th:'cyber',price:16},{id:'cgrid',name:'Cable grid',th:'cyber',price:14}];
const ceilDraw={
 plaster:(c,w,h)=>{c.fillStyle='#ece6da';c.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=200+Math.random()*55;c.fillStyle=`rgba(${v},${v-6},${v-14},.35)`;c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*4,1+Math.random()*3);}c.strokeStyle='rgba(150,140,125,.25)';c.lineWidth=2;c.strokeRect(1,1,w-2,h-2);},
 beams:(c,w,h)=>{c.fillStyle='#e9e1d0';c.fillRect(0,0,w,h);for(let i=0;i<2500;i++){c.fillStyle=`rgba(190,180,160,.3)`;c.fillRect(Math.random()*w,Math.random()*h,3,2);}
   for(const y of[0,h/2]){const g=c.createLinearGradient(0,y,0,y+44);g.addColorStop(0,'#3e2614');g.addColorStop(.5,'#6b4423');g.addColorStop(1,'#3a2212');c.fillStyle=g;c.fillRect(0,y,w,44);
     for(let k=0;k<30;k++){c.strokeStyle=`rgba(30,15,5,${.2+Math.random()*.3})`;c.lineWidth=1;c.beginPath();const yy=y+4+Math.random()*36;c.moveTo(0,yy);for(let x=0;x<=w;x+=16)c.lineTo(x,yy+Math.sin(x*.05+k)*1.5);c.stroke();}}},
 pineboard:(c,w,h)=>{const n=6,bw=w/n;for(let k=0;k<n;k++){const t=180+Math.random()*30;c.fillStyle=`rgb(${t+20},${t-25},${t-90})`;c.fillRect(k*bw,0,bw,h);
     for(let i=0;i<14;i++){c.strokeStyle=`rgba(120,70,30,${.15+Math.random()*.25})`;c.lineWidth=1+Math.random();c.beginPath();const x0=k*bw+4+Math.random()*(bw-8);c.moveTo(x0,0);for(let y=0;y<=h;y+=12)c.lineTo(x0+Math.sin(y*.04+i)*2.5,y);c.stroke();}
     if(Math.random()<.5){c.fillStyle='rgba(90,50,20,.7)';c.beginPath();c.ellipse(k*bw+bw/2,Math.random()*h,3,6,0,0,6.3);c.fill();}
     c.fillStyle='rgba(60,35,15,.6)';c.fillRect(k*bw,0,2,h);}},
 coffer:(c,w,h)=>{c.fillStyle='#efe9de';c.fillRect(0,0,w,h);const m=26;c.fillStyle='#d9d0c0';c.fillRect(m,m,w-2*m,h-2*m);c.fillStyle='#e6dfd2';c.fillRect(m+14,m+14,w-2*m-28,h-2*m-28);
   c.strokeStyle='rgba(120,110,95,.6)';c.lineWidth=2;c.strokeRect(m,m,w-2*m,h-2*m);c.strokeRect(m+14,m+14,w-2*m-28,h-2*m-28);c.strokeStyle='rgba(255,255,255,.7)';c.strokeRect(m+2,m+2,w-2*m-4,h-2*m-4);},
 tin:(c,w,h)=>{c.fillStyle='#b9b4a8';c.fillRect(0,0,w,h);const n=4,s=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=i*s+s/2,y=j*s+s/2;
     c.strokeStyle='rgba(255,255,250,.55)';c.lineWidth=2;c.beginPath();c.arc(x-1,y-1,s*.32,0,6.3);c.stroke();c.strokeStyle='rgba(70,65,55,.5)';c.beginPath();c.arc(x+1,y+1,s*.32,0,6.3);c.stroke();
     for(let k=0;k<8;k++){const a=k*Math.PI/4;c.fillStyle=k%2?'rgba(255,255,250,.45)':'rgba(70,65,55,.4)';c.beginPath();c.ellipse(x+Math.cos(a)*s*.17,y+Math.sin(a)*s*.17,s*.07,s*.03,a,0,6.3);c.fill();}
     c.fillStyle='rgba(255,255,250,.5)';c.beginPath();c.arc(x,y,s*.06,0,6.3);c.fill();c.strokeStyle='rgba(60,55,45,.4)';c.strokeRect(i*s+2,j*s+2,s-4,s-4);}},
 reed:(c,w,h)=>{c.fillStyle='#8c7340';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=Math.random()*w,y=Math.random()*h,l=20+Math.random()*50,t=150+Math.random()*70;c.strokeStyle=`rgba(${t},${t-30},${t-100},.7)`;c.lineWidth=1+Math.random()*1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+(Math.random()-.5)*6,y+l);c.stroke();}
   c.fillStyle='rgba(70,50,25,.6)';for(const y of[h*.25,h*.75])c.fillRect(0,y,w,4);},
 cpanel:(c,w,h)=>{c.fillStyle='#1c1f29';c.fillRect(0,0,w,h);c.fillStyle='#2b3040';c.fillRect(8,8,w-16,h-16);c.fillStyle='#e8f6ff';c.fillRect(40,40,w-80,h-80);c.strokeStyle='#0d0f15';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16);},
 cgrid:(c,w,h)=>{c.fillStyle='#1a1d26';c.fillRect(0,0,w,h);c.strokeStyle='#3a4152';c.lineWidth=6;for(let k=0;k<=4;k++){c.beginPath();c.moveTo(k*w/4,0);c.lineTo(k*w/4,h);c.stroke();c.beginPath();c.moveTo(0,k*h/4);c.lineTo(w,k*h/4);c.stroke();}
   c.strokeStyle='rgba(255,60,200,.8)';c.lineWidth=2;c.beginPath();c.moveTo(0,h*.3);c.bezierCurveTo(w*.3,h*.5,w*.6,h*.1,w,h*.4);c.stroke();c.strokeStyle='rgba(40,220,255,.8)';c.beginPath();c.moveTo(0,h*.7);c.bezierCurveTo(w*.4,h*.9,w*.7,h*.5,w,h*.8);c.stroke();}};
for(const ce of CEILS){const b=cv(256,256,ceilDraw[ce.id]);ce.ceil=true;ce.icon=b.toDataURL();const t=tex(b);
  FMATS[ce.id]=new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:ce.id==='tin'||ce.id==='coffer'?2.5:1,roughness:ce.id==='tin'?.45:.85,metalness:ce.id==='tin'?.5:0,side:THREE.DoubleSide,
    emissive:ce.id==='cpanel'?0xbfe8ff:0x000000,emissiveMap:ce.id==='cpanel'?t:null,emissiveIntensity:ce.id==='cpanel'?.9:0});}
const FLOOR_BY=Object.fromEntries([...FLOORS,...CEILS].map(x=>[x.id,x]));

const wallBase=cv(256,256,(c,w,h)=>{c.fillStyle='#9aa0ab';c.fillRect(0,0,w,h);c.fillStyle='#6d727d';c.fillRect(0,h*.82,w,h*.18);
  c.strokeStyle='#3c4049';c.lineWidth=4;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h*.82);c.stroke();c.strokeRect(2,2,w-4,h-4);
  c.fillStyle='#4a4e58';for(let i=0;i<6;i++)c.fillRect(22+i*36,h*.88,24,6);});
const wallGlow=cv(256,256,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(0,h*.3,w,3);c.fillRect(w*.08,h*.36,w*.32,2);c.fillRect(w*.6,h*.36,w*.12,2);});
const WALL_T=tex(wallBase),WALL_G=tex(wallGlow);
const WALLS=[
 {id:'log',name:'Log cabin',th:'earth',price:25,top:0x4a2f1c,bot:0x6d6a66},
 {id:'logw',name:'Log wall',th:'earth',price:30,top:0x3a2a1c,bot:0x4a3a2c,logs:true},
 {id:'plank',name:'Plank wall',th:'earth',price:20,top:0x5a3a22,bot:0x6d6a66},
 {id:'stone',name:'Fieldstone',th:'earth',price:35,top:0x4a2f1c,bot:0x55524e},
 {id:'tudor',name:'Timber frame',th:'earth',price:30,top:0x3a2414,bot:0x6d6a66},
 {id:'chrome',name:'Chrome panel',th:'cyber',price:40,body:0x3a4150,glow:0x19f0ff},
 {id:'magenta',name:'Club magenta',th:'cyber',price:40,body:0x4c2a54,glow:0xff2fb4},
 {id:'hazard',name:'Hazard yellow',th:'cyber',price:40,body:0x55502a,glow:0xffd400},
 {id:'glass',name:'Smart glass',th:'cyber',price:40,body:0x66ccff,glow:0x19f0ff,glass:true},
 {id:'nbrick',name:'Ink brick',th:'noir',price:30,top:0x111111,bot:0x2a2a2a},{id:'nplaster',name:'Paper plaster',th:'noir',price:25,top:0x111111,bot:0x1e1e1e},
 {id:'npanel',name:'Inked panelling',th:'noir',price:30,top:0x111111,bot:0x2a2a2a},{id:'nstripe',name:'Pinstripe paper',th:'noir',price:28,top:0x111111,bot:0x1e1e1e}];
const WMATS={},hex=n=>'#'+n.toString(16).padStart(6,'0');
for(const s of WALLS){
  if(s.th!=='cyber'){const c=cv(256,256,draw[s.id]);s.icon=`background-image:url(${c.toDataURL()})`;
    WMATS[s.id]={body:new THREE.MeshStandardMaterial({map:tex(c),roughness:.85,metalness:0}),top:new THREE.MeshStandardMaterial({color:s.top,roughness:.8}),bot:new THREE.MeshStandardMaterial({color:s.bot,roughness:.95})};}
  else{const strip=new THREE.MeshStandardMaterial({color:0,emissive:s.glow,emissiveIntensity:2.4});
    s.icon=`background:linear-gradient(#0000 0 18%,${hex(s.glow)} 18% 24%,#0000 24% 78%,${hex(s.glow)} 78% 84%,#0000 84%),${s.glass?'rgba(102,204,255,.25)':hex(s.body)};box-shadow:0 0 12px ${hex(s.glow)}55 inset`;
    WMATS[s.id]={body:s.glass?new THREE.MeshStandardMaterial({color:s.body,transparent:true,opacity:.2,roughness:.05,metalness:.9,depthWrite:false})
      :new THREE.MeshStandardMaterial({color:s.body,map:WALL_T,emissive:s.glow,emissiveMap:WALL_G,emissiveIntensity:1.3,roughness:.45,metalness:.6}),top:strip,bot:strip};}}
const WALL_BY=Object.fromEntries(WALLS.map(x=>[x.id,x]));
const signC=cv(256,104,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.strokeStyle='#19f0ff';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);c.font='bold 54px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ff2fb4';c.fillText('NOODLE',w/2,h/2+3);});
const termC=cv(128,80,(c,w,h)=>{c.fillStyle='#020';c.fillRect(0,0,w,h);c.fillStyle='#3dff8a';for(let y=8;y<h-6;y+=8)c.fillRect(8,y,10+Math.random()*90,3);});
const ledC=cv(64,128,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);const cols=['#3dff8a','#19f0ff','#ff2fb4','#3dff8a'];for(let y=4;y<h;y+=8)for(let x=4;x<w;x+=10)if(Math.random()<.55){c.fillStyle=cols[(Math.random()*4)|0];c.fillRect(x,y,4,3);}});
const TEX={sign:tex(signC),term:tex(termC),led:tex(ledC)};

