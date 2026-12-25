/* ---------- painted paths: what the ground's shader needs (03 uses it; the tool, the map of what's painted and the edges are in 12w8) ----------
   PATH_M: the materials, in the order of their layers. t: metres a picture covers, h: how high its bumps are, al: 1 = laid along the path (bricks, boards; the
   others are the same whichever way the path runs), av: average colour (linear light; what you see from far away and until the pictures are here).
   Pictures: images/pt_<id>.webp and pt_<id>_n.webp, painted by tools/paths/make_paths.py */
const PATH_M=[{id:'dirt',name:'Packed earth',t:2.4,h:.035,av:[.290,.143,.055]},{id:'gravel',name:'Gravel',t:1.8,h:.030,av:[.244,.201,.161]},{id:'sand',name:'Sand',t:2.4,h:.022,av:[.648,.466,.217]},
  {id:'bark',name:'Wood chips',t:1.8,h:.035,av:[.185,.074,.025]},{id:'flag',name:'Mossy flagstones',t:2.8,h:.045,av:[.300,.290,.200]},{id:'cobble',name:'Cobblestones',t:2.2,h:.042,av:[.160,.140,.110]},
  {id:'slate',name:'Dark slate',t:2.4,h:.026,av:[.120,.125,.125]},{id:'slab',name:'Cut stone slabs',t:3,h:.024,al:1,av:[.480,.420,.330]},{id:'herring',name:'Herringbone brick',t:1.6,h:.020,al:1,av:[.316,.085,.041]},
  {id:'terra',name:'Terracotta tiles',t:1.8,h:.016,al:1,av:[.563,.234,.113]},{id:'planks',name:'Wooden boards',t:2.4,h:.022,al:1,av:[.316,.170,.074]},{id:'checker',name:'Checkered marble',t:1.6,h:.012,al:1,av:[.380,.348,.300]},
  /* roads: one picture for the three; mk = the paint on it (pMark): 1 a line of dashes down the middle and one along each side, 2 a crossing (painted across the road), 3 parking bays */
  {id:'road',name:'Road',t:3,h:.010,al:1,mk:1,av:[.066,.062,.070]},{id:'zebra',name:'Crossing',pic:'road',t:3,h:.010,al:1,mk:2,av:[.30,.29,.27]},{id:'bays',name:'Parking bays',pic:'road',t:3,h:.010,al:1,mk:3,av:[.09,.085,.092]}];
const PATH_LAY=PATH_M.filter(m=>!m.pic);/* the pictures: a layer each */
const PATH_BY=Object.fromEntries(PATH_M.map((m,i)=>[m.id,{...m,i}]));
/* uPm: a cube round the planet: red+green = the piece of path nearest (1 on, 0 none), blue = metres inside the path's edge (128 + 100 a metre), alpha = how soft that edge is.
   uPs: the pieces, four texels each: A + metres walked there, B + the same, the way at A + material + 16 side + 64 straight pattern, the way at B + which stroke */
const PATH_U={uPm:{value:null},uPs:{value:null},uPa:{value:null},uPn:{value:null},uPOn:{value:0},uPOk:{value:0},uPx:{value:1},uPK:{value:0},uPN:{value:256},uPbD:{value:new THREE.Vector4(0,1,0,0)},uPbI:{value:new THREE.Vector4(-1,0,0,0)},
  uPAv:{value:PATH_M.map(m=>new THREE.Vector3(...m.av))},uPT:{value:PATH_M.map(m=>new THREE.Vector3(m.t,m.h,m.al?1+(m.mk||0):0))}};
const PATH_GLSL=`
 uniform highp samplerCube uPm;uniform highp sampler2D uPs;uniform highp sampler2DArray uPa,uPn;uniform float uPOn,uPOk,uPx,uPK,uPN;uniform vec4 uPbD,uPbI;uniform vec3 uPAv[${PATH_M.length}],uPT[${PATH_M.length}];
 vec4 pSeg(int s,int k){return texelFetch(uPs,ivec2((s&255)*4+k,s>>8),0);}
 /* the middle of a texel of the map: c in texels on the face n lies on */
 vec3 pFace(vec3 n,vec3 m,vec2 c){c=(clamp(c,0.,uPN-1.)+.5)/uPN*2.-1.;return m.x>=m.y&&m.x>=m.z?vec3(sign(n.x),c):m.y>=m.z?vec3(c.x,sign(n.y),c.y):vec3(c,sign(n.z));}
 float pD,pFw,pRd;/* pRd: how clear of snow it's kept here, 1 a road's lanes (ssnGround) */
 /* one look at a material: colour + height, and the ground's normal. uv in metres, eu and ev the two ways it runs, V towards your eye */
 vec4 pLook(int m,vec2 uv,vec2 gx,vec2 gy,vec3 eu,vec3 ev,vec3 n,vec3 V,float nr,out vec3 no){float L=uPT[m].x,l=min(float(m),${PATH_LAY.length-1}.);uv/=L;gx/=L;gy/=L;
  if(nr>0.){vec2 vt=vec2(dot(V,eu),dot(V,ev))/max(dot(V,n),.30)*uPT[m].y/L*nr;vec2 u0=uv;for(int i=0;i<3;i++)uv=u0-vt*(1.-textureGrad(uPn,vec3(uv,l),gx,gy).b);}
  vec4 c=textureGrad(uPa,vec3(uv,l),gx,gy);vec3 q=textureGrad(uPn,vec3(uv,l),gx,gy).rgb;vec2 t=(q.rg*2.-1.)*1.15;no=n+eu*t.x+ev*t.y;return vec4(c.rgb,q.b);}
 /* a material anywhere on the ball: seen from the three sides, the higher stones of two sides win where they meet */
 vec4 pBall(int m,vec3 p,vec3 n,vec3 dx,vec3 dy,vec3 V,float nr,out vec3 no){vec3 w=pow(abs(n),vec3(9.));w/=w.x+w.y+w.z;vec4 c=vec4(0.);no=vec3(0.);float s=0.;vec3 q;
  if(w.x>.02){vec4 a=pLook(m,p.yz,dx.yz,dy.yz,vec3(0.,1.,0.),vec3(0.,0.,1.),n,V,nr,q);float k=pow(w.x*(.25+a.a),3.);c+=a*k;no+=q*k;s+=k;}
  if(w.y>.02){vec4 a=pLook(m,p.xz,dx.xz,dy.xz,vec3(1.,0.,0.),vec3(0.,0.,1.),n,V,nr,q);float k=pow(w.y*(.25+a.a),3.);c+=a*k;no+=q*k;s+=k;}
  if(w.z>.02){vec4 a=pLook(m,p.xy,dx.xy,dy.xy,vec3(1.,0.,0.),vec3(0.,1.,0.),n,V,nr,q);float k=pow(w.z*(.25+a.a),3.);c+=a*k;no+=q*k;s+=k;}
  no/=s;return c/s;}
 /* the paint on a road. q: metres along it and across from its middle, hw half its width, a: the asphalt there (a.a its height: worn off the high stones) */
 void pMark(int k,vec2 q,float hw,inout vec4 a){float e=max(.010,pFw*.75),y=abs(q.y),L=hw-y,f=0.;
  if(k==1){if(hw>.95&&pD<hw+.12){float x=abs(fract(q.x/2.4)-.5)*2.4;f=(1.-smoothstep(.065-e,.065+e,y))*(1.-smoothstep(.62-e,.62+e,x));}
   if(pD<L+.12)f=max(f,1.-smoothstep(.05-e,.05+e,abs(L-.24)));}
  else if(k==2){float x=abs(fract(q.x/.96)-.5)*.96;f=(1.-smoothstep(.25-e,.25+e,x))*smoothstep(.10-e,.10+e,L);}
  else{float x=abs(fract(q.x/2.5+.5)-.5)*2.5,v=abs(q.x-2.5*floor(q.x/2.5+.5));f=(1.-smoothstep(.05-e,.05+e,x))*smoothstep(.12-e,.12+e,L);f=max(f,(1.-smoothstep(.26-e,.26+e,v))*(1.-smoothstep(.05-e,.05+e,abs(L-.17))));}
  f*=1.-.55*smoothstep(.62,.80,a.a+.25*vn3(vec3(q*2.3,4.)))*(1.-smoothstep(.01,.05,pFw));f*=.93;
  a.rgb=mix(a.rgb,vec3(.80,.76,.66)*(.86+.28*a.a),f);a.a=mix(a.a,.75,f*.6);}
 /* the material of piece s, laid the way its path runs */
 vec4 pPiece(int s,vec3 p,vec3 n,vec3 dx,vec3 dy,vec3 V,float nr,out vec3 no){vec4 C=pSeg(s,2);int f=int(C.w+.5),m=f&15;
  if(uPOk<.5){no=n;return vec4(uPAv[m],.5);}
  if(uPT[m].z<.5)return pBall(m,p,n,dx,dy,V,nr,no);
  vec4 A=pSeg(s,0),B=pSeg(s,1);vec3 S=normalize(cross(A.xyz,B.xyz)),eu,ev;vec2 uv;
  if((f&64)!=0){vec3 e1=cross(S,A.xyz);float c=clamp(dot(n,A.xyz),-1.,1.),k=c>.9999?1.:acos(c)/sqrt(1.-c*c);uv=vec2(dot(n,e1),dot(n,S))*k*uR;eu=normalize(e1-n*dot(n,e1));ev=normalize(cross(eu,n));if(dot(ev,S)<0.)ev=-ev;}
  else{vec3 tB=pSeg(s,3).xyz;float a=dot(n,C.xyz),b=dot(n,tB),t=a/max(a-b,1e-6);uv=vec2(mix(A.w,B.w,t),asin(clamp(dot(n,S),-1.,1.))*uR);eu=normalize(mix(C.xyz,tB,clamp(t,0.,1.)));ev=S;}
  vec4 c=pLook(m,uv,vec2(dot(dx,eu),dot(dx,ev)),vec2(dot(dy,eu),dot(dy,ev)),eu,ev,n,V,nr,no);if(uPT[m].z>1.5){float hw=float(f>>7)*.05;pMark(int(uPT[m].z-.5),uv,hw,c);pRd=max(pRd,smoothstep(.10,.62,hw-abs(uv.y)));}return c;}
 /* what's painted here: colour (unlit) and how much of it covers the ground; no: the normal; gd: how much to darken the ground at the edge */
 vec4 pathAt(vec3 p,vec3 w,vec3 n,vec3 tn,vec3 dx,vec3 dy,float fw,out vec3 no,out float gd){no=tn;gd=0.;pRd=0.;vec4 R=vec4(0.);vec4 M=texture(uPm,n);float D=(M.b*255.-128.)*.01;pD=D;pFw=fw;
  vec3 V=normalize(uCamP-w);float nr=uPx*(1.-smoothstep(.006,.022,fw));
  if(D>-1.25){vec3 m=abs(n);vec2 q=m.x>=m.y&&m.x>=m.z?n.yz/m.x:m.y>=m.z?n.xz/m.y:n.xy/m.z;
   /* neighbouring strokes meet along a slightly ragged line */vec2 c=(q*.5+.5)*uPN-.5+(vec2(vn3(p*9.),vn3(p*9.+31.))-.5)*.5,b=floor(c);vec2 g=c-b;int id[4];float wt[4];wt[0]=(1.-g.x)*(1.-g.y);wt[1]=g.x*(1.-g.y);wt[2]=(1.-g.x)*g.y;wt[3]=g.x*g.y;
   int S1=-1,S2=-1;float k1=-1.,k2=-1.,w1=0.,w2=0.,b1=0.,b2=0.;
   for(int i=0;i<4;i++){vec4 t=textureLod(uPm,pFace(n,m,b+vec2(float(i&1),float(i>>1))),0.);id[i]=int(t.r*255.+.5)+256*int(t.g*255.+.5)-1;if(id[i]<0)continue;float k=pSeg(id[i],3).w;
    if(k1<0.||k==k1){k1=k;w1+=wt[i];if(S1<0||wt[i]>b1){b1=wt[i];S1=id[i];}}else if(k2<0.||k==k2){k2=k;w2+=wt[i];if(S2<0||wt[i]>b2){b2=wt[i];S2=id[i];}}}
   if(S1>=0){if(w2>w1){int s=S1;S1=S2;S2=s;float t=w1;w1=w2;w2=t;}
    vec4 a=pPiece(S1,p,n,dx,dy,V,nr,no);float h=a.a;int side=(int(pSeg(S1,2).w+.5)>>4)&3;
    if(S2>=0&&w2>.02){vec3 n2;vec4 a2=pPiece(S2,p,n,dx,dy,V,nr,n2);float t=smoothstep(-.10,.10,w2-w1+(a2.a-a.a)*.35);a=mix(a,a2,t);no=mix(no,n2,t);h=a.a;}
    a.rgb*=.74+.26*vn3(p*.55+vec3(3.));
    if(side>0&&M.a<.02){R=vec4(a.rgb,smoothstep(-.03,.03,D));R.rgb*=1.-.28*smoothstep(.34,.10,D);
     /* far copies have no edges of their own: a band of their colour */float kb=uPK;if(kb>0.){float hw=.10+fw*.4,k=(1.-smoothstep(hw,hw+max(fw,.02),abs(D)))*kb;R=mix(R,vec4(side==1?vec3(.62,.56,.45):vec3(.25,.13,.06),1.),k);no=mix(no,tn,k);}}
    else{float s=M.a,W=mix(.05,.80,s),e=(vn3(p*2.1)-.5)*.34+(vn3(p*6.7+vec3(7.))-.5)*.20,x=D+e*mix(.35,1.7,s)+(h-.5)*mix(.16,.62,s)*(1.-smoothstep(.05,.3,fw));R=vec4(a.rgb,smoothstep(-W,W,x));gd=.34*smoothstep(-.22-W,.0,D);}}}
  /* the brush: what it would paint, and its ring */
  if(uPbD.w>0.){float r=acos(clamp(dot(n,uPbD.xyz),-1.,1.))*uR,rd=uPbD.w;if(r<rd+.5){vec3 q2=tn;int m=int(uPbI.x);
    if(m>=0){vec4 a=uPOk>.5?pBall(m,p,n,dx,dy,V,nr,q2):vec4(uPAv[m],.5);float W=mix(.03,.8,uPbI.y),k=.72*smoothstep(-W,W,rd-r);R=vec4(mix(R.rgb,a.rgb,k/max(k+R.a*(1.-k),.001)),k+R.a*(1.-k));no=mix(no,q2,k);}
    else if(m==-2){float k=.38*step(r,rd)*(.6+.4*step(.5,fract(dot(gl_FragCoord.xy,vec2(.06)))));R=vec4(mix(R.rgb,vec3(.95,.25,.12),k),max(R.a,k));}
    float l=max(.022,fw*1.3),a1=1.-smoothstep(l,l+fw,abs(r-rd)),a2=(1.-smoothstep(l*2.2,l*2.2+fw,abs(r-rd)))*.75;R=mix(R,vec4(.05,.04,.06,1.),a2);R=mix(R,vec4(m==-2?vec3(1.,.42,.18):vec3(1.6),1.),a1);}}
  no=normalize(no);return R;}
`;
/* the tool's and the map's own state (12w8); here because the build menu asks for the tool's picture early */
var PMAP=null,PB={mode:'paint',m:'flag',w:2,s:0,f:.35,g:0,sel:-1,raw:null,live:null,on:false,hov:null},PKERB={g:null,loops:[],hash:new Map(),env:'',cost:0,t:0};
var PTEX={job:null,size:0};
var PATH_MINI=new Map();
