/* ---------- the flag ----------
   Stars and stripes hung between two poles (the user's picture, only the flag). 13 stripes, 50 stars, drawn on a canvas; one cloth shape and one material for every flag, moved by the wind in the vertex shader (FLAGP.t).
   Poles, feet, cords and rings come from the styles kit (12w8b); the cloth is hung on in `after`. Build menu → House → Garden. */
var FLAGP={t:{value:0},geo:null,mat:null,W:2.5,H:1.5,Y:.62};
{const PI=Math.PI,{ball}=SHP,W=FLAGP.W,H=FLAGP.H,Y=FLAGP.Y;
const pic=()=>{const c=document.createElement('canvas'),w=c.width=1024,h=c.height=616,x=c.getContext('2d');
  for(let i=0;i<13;i++){x.fillStyle=i&1?'#f4efe4':'#b3142c';x.fillRect(0,Math.round(i*h/13),w,Math.ceil(h/13)+1);}
  const cw=w*.4,ch=Math.round(h*7/13);x.fillStyle='#1c2f66';x.fillRect(0,0,cw,ch);x.fillStyle='#f8f4ea';
  for(let r=0;r<9;r++)for(let k=0;k<(r&1?5:6);k++){const X=cw*((r&1?2:1)+k*2)/12,Z=ch*(r+1)/10,R=h*.0308*1.05;x.beginPath();for(let q=0;q<10;q++){const a=-PI/2+q*PI/5,l=q&1?R*.382:R;x.lineTo(X+Math.cos(a)*l,Z+Math.sin(a)*l);}x.closePath();x.fill();}
  /* the hem, sewn all round */x.strokeStyle='rgba(20,14,20,.20)';x.lineWidth=2;x.setLineDash([7,4]);x.strokeRect(11,11,w-22,h-22);x.setLineDash([]);x.strokeStyle='rgba(20,14,20,.16)';x.lineWidth=5;x.strokeRect(2,2,w-4,h-4);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
/* p.xy across and up the cloth (metres from its middle); held along both sides, so it bellies in between and ripples run along it */
const GL=`uniform float uFt;float fz(vec2 p,float s){float u=clamp(p.x/${W.toFixed(2)}+.5,0.,1.),v=clamp(p.y/${H.toFixed(2)}+.5,0.,1.),e=4.*u*(1.-u),g=.6+.4*sin(uFt*.55+s);
  return e*(.075*g*(1.-.45*v)+.040*sin(p.x*5.2-uFt*2.6+p.y*1.4+s)*(1.1-.5*v)+.018*sin(p.x*10.5-uFt*4.3-p.y*2.2+s*2.));}
`;
const cloth=()=>{if(FLAGP.mat)return;FLAGP.geo=new THREE.PlaneGeometry(W,H,48,22);FLAGP.geo.computeBoundingSphere();FLAGP.geo.boundingSphere.radius+=.2;
  const m=FLAGP.mat=new THREE.MeshStandardMaterial({map:pic(),roughness:.86,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uFt=FLAGP.t;s.vertexShader=GL+s.vertexShader
    .replace('#include <beginnormal_vertex>',`float fS=modelMatrix[3].x*1.7+modelMatrix[3].z*2.3;vec2 fP=position.xy;float fE=.02,f0=fz(fP,fS);
      vec3 objectNormal=normalize(vec3(-(fz(fP+vec2(fE,0.),fS)-f0)/fE,-(fz(fP+vec2(0.,fE),fS)-f0)/fE,1.));`)
    .replace('#include <begin_vertex>','vec3 transformed=vec3(position.xy,f0);');};m.customProgramCacheKey=()=>'flagcloth1';};
const it={id:'flag',name:'Flag',cat:'home',th:'earth',price:120,make(){return new THREE.Group();}};ITEMS.push(it);ITEM_BY.flag=it;RAD.flag=1.3;BPCOST.flag={sticks:4,leaves:4,rope:2};
for(const r of BROOMS.house)if(r[0]==='garden')r[2].push('flag');
styled('flag',{sz:[.4,2,{h:2.3}],fins:[['h','Poles','MET,W','bsteel']],styles:[{id:'stars',name:'Stars and stripes',build(K){const F=K.F,m=K.h,X=W/2+.10,c=K.mat('flagcord',{color:0xe8dfc8,roughness:.9});
    for(const s of[-1,1]){const x=s*X;
      /* the foot: a plate, a collar and four splayed legs on rubber pads */K.turn(F,[[0,0],[.10,0],[.105,.008],[.10,.018],[.045,.024],[.038,.05],[.034,.12],[.026,.13]],m,x,0,0,{n:24});
      for(let i=0;i<4;i++){const a=PI/4+i*PI/2,cx=Math.cos(a),cz=Math.sin(a);K.rod(F,[[x+cx*.03,.115,cz*.03],[x+cx*.13,.085,cz*.13],[x+cx*.235,.016,cz*.235]],.0125,m,{n:12});K.put(F,ball(.020,10,8),K.mat('flagpad',{color:0x1c1a1a,roughness:.95}),x+cx*.238,.014,cz*.238).scale.y=.7;}
      /* the pole in two lengths, a sleeve where they meet, a ball on top */K.tube(F,[x,.10,0],[x,1.24,0],.024,m);K.tube(F,[x,1.20,0],[x,2.22,0],.020,m);K.turn(F,[[.0205,0],[.030,.004],[.031,.05],[.0205,.056]],m,x,1.20,0,{n:20});
      K.turn(F,[[0,0],[.030,0],[.032,.010],[.018,.018],[.016,.028],[.030,.040],[.036,.058],[.030,.078],[.014,.090],[0,.092]],m,x,2.215,0,{n:24});
      /* five cords from the hem's eyelets round the pole */for(let i=0;i<5;i++){const y=Y+.05+i*(H-.10)/4,ex=s*(W/2-.028);K.rod(F,[[ex,y,.006],[x-s*.03,y+.004,.022],[x+s*.020,y+.006,.018],[x+s*.024,y+.002,-.012],[x-s*.02,y-.003,-.024],[ex,y,-.006]],.0045,c,{n:22,s:6});
        K.put(K.fine,new THREE.TorusGeometry(.014,.004,8,18),K.fin('brass'),ex,y,.003);K.put(K.fine,ball(.009,8,6),c,x+s*.029,y+.003,.004);}}}}],
  after(g,rec,L){cloth();const o=new THREE.Mesh(FLAGP.geo,FLAGP.mat);o.position.set(0,Y+H/2,0);o.castShadow=o.receiveShadow=true;g.add(o);},
  anim(){return t=>{FLAGP.t.value=t%3600;};}});
}
