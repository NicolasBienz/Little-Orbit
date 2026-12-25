/* the first minutes of the career, played: window.ATCAR() (the game has a CAR of its own) → what happened */
window.ATCAR=()=>{const o=[],S0=profile.pw&&profile.pw.atlantis;if(S0)delete profile.pw.atlantis;const S=()=>PW.S('atlantis'),run=(n,dt=.05)=>{for(let i=0;i<n;i++){ATX.t=ATL.t+=dt;atxTick(dt);}},end=()=>{if(dlg)closeDlg();};
 profile.res.seaweed=profile.res.seashell=0;profile.res.dvcamera=0;const st=atxCP(ATXB.x,ATXB.z+1.6);fp.p.copy(st).normalize();fp.y=st.length()-R;camera.position.copy(atxCP(ATXB.x,ATXB.z+1.6,1.6));camera.lookAt(atxCP(ATXB.x,ATXB.z,1.2));camera.updateMatrixWorld(true);ATX.fr++;ATX.rf=-1;
 const q=atlReach();o.push(['reach',q&&q.t,q&&q.s]);atlUse();o.push(['met',S().met,dlg&&dlg.lines[0]]);end();ATX.rf=-1;atxTalk();o.push([dlg.lines[0]]);end();profile.res.seaweed=5;profile.res.seashell=3;atxTalk();o.push(['jr',S().jr,profile.res.seaweed,profile.res.seashell]);end();
 /* chart */run(12);o.push(['chart',atxChartN(),atxChartPc()]);for(let i=0;i<60;i++){const d=atlDir(0,-140+i*3);fp.p.copy(d);fp.y=ATL_R-atlDepth(d)-R+1;run(11);}o.push(['chart',atxChartN(),atxChartPc(),Object.keys(S().seen),'deep',S().dmax]);
 /* watch a fish */const F=FSH.sc.find(s=>s.kind==='ytang');atxTalk();end();return JSON.stringify([o,PW.rank('atlantis'),S().k.p,S().k.c]);};
/* stand before the nearest of a kind and look at it, l metres off */
window.LOOKK=(k,l=2)=>{const s=FSH.sc.find(s=>s.kind===k);if(!s)return'none';s.on=true;const p=new THREE.Vector3(s.P[0],s.P[1],s.P[2]);const u=p.clone().normalize();for(let i=0;i<16;i++){const a=i*.4,x=new THREE.Vector3(1,0,0).cross(u).normalize().applyAxisAngle(u,a).multiplyScalar(l).add(p);if(atlRay(x,p.clone().sub(x).normalize(),l)>1e8){camera.position.copy(x);break;}}camera.up.copy(u);camera.lookAt(p);camera.updateMatrixWorld(true);return p;};
window.WATCHK=(k,l=2)=>{for(let i=0;i<200;i++){if(LOOKK(k,l)==='none')return'none';atxWatch(.05);}return[k,PW.S('atlantis').note[k],ATXH.sub&&ATXH.sub.k];};
1;
