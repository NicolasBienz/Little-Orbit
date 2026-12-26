/* ---------- main menu backdrop: the planets you've already been to drift past the cruising rocket, as if it were
   passing through your own little galaxy. Built when the menu opens, taken away when it closes. The planet the rocket
   just left is behind the camera, so it isn't repeated; Provisional Home, once it has exploded, shows as its debris. ---------- */
var GAL={on:false,list:[],t:0};
const GAL_SPEED=4.5;
function galVisited(){const v=new Set(Object.keys(profile.visited||{}));v.add('home');
  if(profile.homeBoom||profile.newHome)v.add('nhome');if(profile.loc)v.add(profile.loc);
  let cur='home';try{cur=here();}catch(e){}v.delete(cur);
  return[...v].filter(id=>id==='home'||WORLDS[id]);}
/* each planet sits at its own depth in front of the camera and slides across the view from left to right, the way the scenery goes by the left-pointing rocket, nearer ones
   faster (parallax), then comes round again off screen. Spaced out so they turn up one after another */
function galBuild(){galOff();GAL.on=true;GAL.t=0;GAL.list=[];
  const ids=galVisited(),n=ids.length;if(!n)return;
  ids.forEach((id,i)=>{let g=null,R0=10,deb=false;
    if(id==='home'&&profile.homeBoom){deb=true;if(!DEB.g)debrisBuild();R0=DEB.Rh*3.3;}
    else{try{const st=loadWorld(id);if(!st)return;g=buildMini(st,false);R0=g.userData.R;scene.add(g);}catch(e){console.warn('menu planet',id,e);return;}}
    const size=deb?24:R0*2,D=80+((i*41)%5)*14,want=(5+2.4*Math.sqrt(size/20))*D/90,sc=want/R0,span=3.2*D;
    const P={id,g,deb,sc,D,span,x0:.12*D+i*(span/n),y:((i%3)-1)*.16*D+(i%2?.05:-.05)*D,spin:new V3(Math.sin(i*2.1)*.3,1,Math.cos(i*1.3)*.3).normalize(),ang:i*1.7,w:.05+.03*(i%3)};
    if(g){g.scale.setScalar(sc);g.traverse(o=>{o.frustumCulled=false;});}
    GAL.list.push(P);});}
function galOff(){if(!GAL.on)return;GAL.on=false;for(const P of GAL.list)if(P.g)scene.remove(P.g);GAL.list=[];DEB.at=null;DEB.sc=null;}
const _gq=new THREE.Quaternion(),_gp=new V3(),_gF=new V3(),_gU=new V3(),_gR=new V3();
/* called every frame while the title menu shows, with the menu camera's position and aim */
function galStep(dt,camPos,look,up){if(!GAL.on)galBuild();GAL.t+=dt;
  for(const m of minis.values()){if(m.imp)m.imp.visible=false;if(m.g.parent===scene)scene.remove(m.g);}/* the fixed sky copies would show twice */
  _gF.copy(look).sub(camPos).normalize();_gR.crossVectors(_gF,up).normalize();_gU.crossVectors(_gR,_gF).normalize();
  for(const P of GAL.list){const S=P.span;let x=((P.x0+GAL.t*GAL_SPEED+S/2)%S+S)%S-S/2;/* off screen at both ends, so the wrap is never seen */
    _gp.copy(camPos).addScaledVector(_gF,P.D).addScaledVector(_gR,x).addScaledVector(_gU,P.y);
    if(P.deb){DEB.at=_gp.clone();DEB.sc=P.sc;continue;}
    const g=P.g;g.position.copy(_gp);P.ang+=dt*P.w;g.quaternion.setFromAxisAngle(P.spin,P.ang);
    const U=g.userData.U;if(U){g.updateMatrixWorld(true);g.getWorldQuaternion(_gq).invert();U.uLight.value.copy(sunDir).applyQuaternion(_gq).normalize();U.uTime.value=WU.uTime.value;}
    for(const o of g.userData.anims||[])try{o.userData.anim(clock.elapsedTime);}catch(e){}}}
function galCheck(){if(GAL.on&&!(intro&&(intro.menu||intro.land||intro.takeoff)))galOff();}/* on the way down the film (12j2) lets them go */
