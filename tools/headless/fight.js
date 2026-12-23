(()=>{gfxSet('medium');renderer.render=()=>{};const out=[];
const cv=document.createElement('canvas');cv.width=1600;cv.height=960;const x=cv.getContext('2d');let k=0;const snap=(e,t,n)=>{avatar.visible=true;const c=GSHOT(e,t,800,480,55);x.drawImage(c,(k%2)*800,Math.floor(k/2)*480);x.fillStyle='#fff';x.font='bold 14px sans-serif';x.fillText(n,(k%2)*800+6,Math.floor(k/2)*480+16);k++;};
const face=G=>{const me=fp.p.clone().multiplyScalar(R+fp.y+.9),t=G.p.clone().sub(me).normalize(),u=fp.p.clone();fp.f.copy(t).addScaledVector(u,-t.dot(u)).normalize();fp.pitch=Math.asin(Math.max(-1,Math.min(1,t.dot(u))));};
for(const kind of['croc','sword','asquid','mega']){const G=GNT.list.find(G=>G.kind===kind&&G.mode!=='dead');if(!G){out.push(kind+' none');continue;}
 ANOON(G.p.clone().normalize(),.8);GMEET(G,kind==='mega'?16:11);const hp0=G.hp,x0=profile.xp||0,xt=JSON.stringify([profile.level,profile.xp]);let t=0,n0=0,minhp=100;fp.tp=false;
 while(t<40&&G.mode!=='dead'){face(G);WGUN.hold=true;WGUN.idle=0;STEP(1,.05);t+=.05;minhp=Math.min(minhp,hpNow());if(profile.hp<30)profile.hp=100;if(k<4&&kind==='croc'&&(Math.abs(t-1)<.026||Math.abs(t-2.4)<.026)){fp.tp=true;STEP(1,.05);const me=fp.p.clone().multiplyScalar(R+fp.y+.8),X=new V3().crossVectors(fp.p,fp.f);snap(me.clone().addScaledVector(fp.f,-3).addScaledVector(X,1.6).addScaledVector(fp.p,.8),me.clone().addScaledVector(fp.f,6),'shooting '+t.toFixed(1)+' orbs '+WGUN.orbs.length+' hp '+G.hp.toFixed(1));fp.tp=false;}}
 WGUN.hold=false;out.push(kind+' hp '+hp0+' -> '+G.hp.toFixed(1)+' '+G.mode+' after '+t.toFixed(1)+' s, my lowest '+minhp.toFixed(0)+' xp '+xt+' -> '+JSON.stringify([profile.level,profile.xp]));
 if(kind==='croc'||kind==='mega'){STEP(kind==='mega'?30:20,.05);const me=G.p;snap(me.clone().addScaledVector(new V3().crossVectors(G.u,G.f),G.L*.9).addScaledVector(me.clone().normalize(),G.L*.35),me,kind+' dead');}
}
window.__o=out;return cv.toDataURL('image/jpeg',.9);})()
