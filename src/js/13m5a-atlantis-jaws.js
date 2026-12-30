/* ---------- Atlantis: mouths that open, heads that nod, arms that reach (13m5a) ----------
   Every sculpted animal has a mouth with an inside and a hinge (blender/atlantis/seakit.py: body). seaJaw(K, sk) marks once per model which corners belong to the lower and which to the upper jaw (aC's fourth number, unused on bodies) and
   finds the hinge; the shader (SEA_JAW, the first lines of fswim in 13m5) turns them. Two more numbers per animal, the last two of fshPut:
     mo   the mouth: 0 as sculpted, 1 wide open. The anglerfish stands open by itself: -1 closes it. Octopus: an arm stretched out in front. Sea horse: leans forward. Crab: right claw to the mouth
     po   the pose: fish 1 = breast fins spread and forward (braking, showing off), -1 folded · ray 1 = horns unrolled into a funnel · turtle, sea horse, dolphin = head up (+) or down (-)
          · jellyfish 1 = arms drawn up · octopus 1 = arms gathered under the mouth · crab: left claw to the mouth · anglerfish: how hard it wiggles the lure
   SEA_JW: [hinge z (seakit's zc), how far the lower jaw turns (radians), the upper jaw's share of it, how far the mouth is pushed out (lengths)]. */
const SEA_JW={sardine:[.452,.85,.35,.015],clown:[.452,.60,.4,.010],btang:[.472,.55,.5,.008],ytang:[.474,.6,.5,.012],angel:[.462,.55,.5,.008],butter:[.48,.7,.6,.014],idol:[.484,.7,.6,.012],parrot:[.462,.50,.45,.004],lion:[.418,.75,.30,.055],puffer:[.466,.50,.5,.006],grouper:[.392,.62,.22,.045],
  barra:[.386,.42,.30,0],tuna:[.428,.60,.25,.010],anthias:[.452,.70,.4,.020],lantern:[.39,.62,.25,.010],angler:[.205,.62,.18,0],moray:[.388,.42,.30,0],mola:[.395,.30,.5,.004],dolphin:[.392,.34,.12,0],turtle:[.43,.50,.10,0,-.004]};
var SEA_JAW=`float mo=iT.z,po=iT.w,jw=id>128.5?(id-128.)/127.:0.,ju=id>.5&&id<128.?id/127.:0.;
    if(uJw.x>0.&&(pt<.5||pt==5.)&&jw+ju>0.&&mo!=0.&&uMv!=2){float a=mo*(jw>0.?uJw.z*jw:-uJw.z*uJw.w*ju),c=cos(a),q=sin(a);vec2 d=p.zy-uJw.xy;p.zy=uJw.xy+vec2(d.x*c+d.y*q,d.y*c-d.x*q);p.z+=uJt.x*max(mo,0.)*max(jw,ju);}
    if(uMv==0){if(pt>2.5&&pt<3.5&&po!=0.){float r=ray*(id<1.5?1.:.6);p.z+=r*.09*po;p.x+=sign(p.x)*r*.07*po;p.y+=r*.02*po;}if(uSp==16&&p.z>.24&&p.y>.2){float w=smoothstep(.22,.60,p.z);p.x+=.09*po*w*sin(uFT*11.);p.y+=.05*po*w*sin(uFT*14.+1.);}}
    else if(uMv==1){float ax=abs(p.x);if(id>.5){float w=smoothstep(.24,.40,p.z);p.y-=.075*po*w;p.z+=.03*po*w;p.x*=1.-.16*po*w;}else if(pt<5.5&&p.z>.08&&p.y<.004){p.y-=.055*mo*smoothstep(.08,.22,p.z)*(1.-smoothstep(.07,.16,ax));}}
    else if(uMv==2){if(id>.5&&pt!=3.){if(jw>0.){float a=mo*uJw.z*jw,c=cos(a),q=sin(a);vec2 d=p.zy-uJw.xy;p.zy=uJw.xy+vec2(d.x*c+d.y*q,d.y*c-d.x*q);}float a=-po*.75*smoothstep(.24,.42,p.z),c=cos(a),q=sin(a);vec2 d=p.zy-vec2(.27,.0);p.zy=vec2(.27,.0)+vec2(d.x*c+d.y*q,d.y*c-d.x*q);}}
    else if(uMv==3){if(pt>6.5)p.y+=ray*.62*po*max(0.,.05-p.y);}
    else if(uMv==5){float w=smoothstep(.20,.29,p.y),a=-po*.7*w,c=cos(a),q=sin(a);vec2 d=p.zy-vec2(.02,.27);p.zy=vec2(.02,.27)+vec2(d.x*c+d.y*q,d.y*c-d.x*q);float l=max(0.,p.y+.35);p.z+=mo*.42*l*l;p.y-=abs(mo)*.10*l*l;}
    else if(uMv==6&&po!=0.){float a=-po*.55*smoothstep(.10,.30,p.z),c=cos(a),q=sin(a);vec2 d=p.zy-vec2(.14,.0);p.zy=vec2(.14,.0)+vec2(d.x*c+d.y*q,d.y*c-d.x*q);}
    else if(uMv==7&&pt>6.5&&k<.5){float a=ray,r2=1.-.58*po*smoothstep(.05,.9,a);p.xz=mix(p.xz,p.xz*r2+vec2(0.,.10*a),clamp(po,0.,1.));p.y+=.07*po*a*(1.-a)*2.;if(id==2.&&mo!=0.){p.z+=mo*.50*a;p.y+=mo*(.16*a*a+.10*a);}}
    else if(uMv==8&&pt>6.5&&id>7.5){float g=p.x>0.?max(po,0.):max(mo,0.);if(g>0.){float sg=sign(p.x),a=sg*g*1.25*smoothstep(.0,.55,ray),c=cos(a),q=sin(a);vec2 b=vec2(sg*.30,.16),d=p.xz-b;p.xz=b+vec2(d.x*c-d.y*q,d.x*q+d.y*c);p.y+=.05*g*ray;}if(p.x<=0.&&mo<0.){p.y-=mo*.55*ray;p.z-=mo*.10*ray;}}
`;
/* which corners turn. The body is one sheet of rows (from the throat round the lips to the tail) by columns (from the belly over the mouth's corner in the middle to the back, or the other way round); teeth and beaks are little patches of their own */
function seaJaw(K,sk){const W=SEA_JW[K.id],U=K.m.userData.U,A=sk.at.aC.array,P=sk.at.position.array,J=sk.J;if(!W&&K.id!=='manta')return;const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
  if(!sk.jaw){sk.jaw=[0,0];let base=0;const L=J.p.map(p=>{const o={p,b:base,m:p.r*p.c,n:p.n*(p.m?2:1)};base+=o.m*o.n;return o;}),put=(i,v)=>{A[i*4+3]=v;};
   if(K.id==='manta'){const o=L[1];for(let i=o.b;i<o.b+o.m*o.n;i++)put(i,1);}
   else if(K.id==='turtle'){const yc=W[4];for(const k of[2,3,4]){const o=L[k];for(let i=o.b;i<o.b+o.m*o.n;i++){const y=P[i*3+1],z=P[i*3+2],w=k===2&&y<yc-(z-.43)*.05?ss(.42,.455,z):0;put(i,w>0?128+Math.round(127*w):1);}}sk.jaw=[W[0],yc];}
   else{const B=L[0],c=B.p.c,mid=(c-1)/2,at=(r,q)=>{const i=(B.b+r*c+q)*3;return[P[i+1],P[i+2]];},yc=at(6,Math.floor(mid))[0],zc=W[0],e=Math.max(.018,.5-zc),wt=z=>ss(zc-.5*e,zc+.25*e,z),fl=at(6,0)[0]<at(6,c-1)[0];/* the upper lip turns in front of the eye only */let ez=0;{const o=L[1];for(let i=o.b;i<o.b+o.m*o.n;i++)ez=Math.max(ez,P[i*3+2]);}const wu=z=>ss(Math.min(.485,Math.max(zc+.2*e,ez+.006)),.5,z);sk.jaw=[zc,yc];
    for(let s=0;s<B.n;s++)for(let r=0;r<B.p.r;r++)for(let q=0;q<c;q++){const i=B.b+s*B.m+r*c+q,z=P[i*3+2],f=ss(.42,.58,fl?1-q/(c-1):q/(c-1)),w=f>.5?wt(z):wu(z);if(w<=0)continue;/* the corner stays where it is */put(i,f>.5?128+Math.round(127*w*(f-.5)*2):Math.round(127*w*(.5-f)*2));}
    /* the line between the lips, for the teeth */const F=[];for(let q=0;q<=Math.floor(mid);q++){const a=at(6,q),b=at(6,c-1-q);F.push([(a[1]+b[1])/2,(a[0]+b[0])/2]);}const ml=z=>{let b=F[0];for(const f of F)if(Math.abs(f[0]-z)<Math.abs(b[0]-z))b=f;return b[1];};
    for(const o of L.slice(1)){if(o.p.t!==0&&o.p.t!==5||o.p.i==='v')continue;for(let s=0;s<o.n;s++){let y=0,z=0,z0=9;for(let i=0;i<o.m;i++){const j=(o.b+s*o.m+i)*3;y+=P[j+1];z+=P[j+2];z0=Math.min(z0,P[j+2]);}y/=o.m;z/=o.m;if(z0<zc-.03||y>.2)continue;const low=y<ml(z),v=Math.round(127*Math.max(.02,low?wt(z):wu(z)));for(let i=0;i<o.m;i++)put(o.b+s*o.m+i,low?128+v:v);}}}
   sk.at.aC.needsUpdate=true;}
  if(W){U.uJw.value.set(sk.jaw[0],sk.jaw[1],W[1],W[2]);U.uJt.value.set(W[3],0);}}
