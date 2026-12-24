/* the pilot fish leads through a machine: GUIDE('baths') → how many of her knocks it took when somebody does only what she points at (every use through atlReach / atlUse, like solve.js, which must be loaded first) */
window.GUIDE=(id,max=160)=>{const m=ATX.M[id],E=[];if(atxHas(id))return id+' already solved';let n=0;PUTAT(m.c,m.wp(0,1.6,3));NODRAW(2,.05);
 for(;n<max&&m.can();n++){const p=ATX_NEXT[id](m);if(!p){NODRAW(6,.05);continue;}const q=m.sp.find(s=>s.p.distanceTo(p)<.25&&(!s.on||s.on()));
  if(id==='stair'||id==='arena'&&m.go){PUTAT(p,p.clone().addScaledVector(fp.f,-.3));NODRAW(2,.03);continue;}
  if(id==='hill'){PUTAT(m.c,m.wp(0,1.4,3));NODRAW(60,.1);continue;}
  if(id==='obs'){PUTAT(m.E.clone().addScaledVector(m.dirV,5),m.E.clone());for(let i=0;i<50;i++){camera.position.copy(m.E);camera.lookAt(m.E.clone().add(m.dirV));camera.updateMatrixWorld();atxTick(.05);}continue;}
  if(!q){E.push('nothing to use there');NODRAW(4,.05);continue;}if(id==='abyss'){const X=m.S[m.sp.indexOf(q)];const T0=performance.now();while(performance.now()-T0<6000){NODRAW(1,.001);const c=(ATL.t+X.ph)%m.per;if(c>2.7&&c<4)break;}}const e=USEQ(q);if(e)E.push(e);NODRAW(id==='market'?20:8,.05);if(id==='ships')break;}
 NODRAW(60,.05);return id+' '+(atxHas(id)?'SOLVED':id==='ships'&&m.run?'bell rung (then follow him)':'not solved')+' in '+n+(E.length?' · '+[...new Set(E)].join('|')+' ×'+E.length:'');};'GUIDE'
