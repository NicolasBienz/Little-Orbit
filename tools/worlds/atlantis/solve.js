/* plays the machines like somebody who knows the answer: SOLVE('market') → what happened; every use goes through atlReach / atlUse from a spot in the water in front of it */
window.PUTAT=(p,from)=>{/* stand him at 'from' (world point: his middle), looking at p */const d=from.clone().normalize();fp.p.copy(d);fp.y=from.length()-R-.8;fp.vy=0;fp.swim=true;const v=p.clone().sub(from).addScaledVector(d,-.8),f=v.clone().addScaledVector(d,-v.dot(d));if(f.lengthSq()>1e-6)fp.f.copy(f.normalize());fp.pitch=Math.asin(Math.max(-1,Math.min(1,v.normalize().dot(d))));OX.t=0;OX.held=0;OX.free=2;NODRAW(1,.02);};
window.USEQ=(q,back=1.5)=>{const m=ATX.L.find(m=>m.sp.includes(q)),c=m?m.wp(0,1.4,2.2):q.p,dir=c.clone().sub(q.p);if(dir.length()<.5)dir.copy(fp.f);const u=q.p.clone().normalize();dir.addScaledVector(u,-dir.dot(u)).normalize();let r=null;for(const[a,h]of[[0,0],[.6,0],[-.6,0],[1.4,0],[-1.4,0],[3.1,0],[0,.8]]){const f=q.p.clone().addScaledVector(dir.clone().applyAxisAngle(u,a),back).addScaledVector(u,h-.2);PUTAT(q.p,f);ATX.rf=-1;r=atlReach();if(r&&r.q===q)break;}if(!r||r.q!==q)return'!reach '+(r&&(typeof r.t==='string'?r.t:''));atlUse();NODRAW(1,.03);return'';};
const W=(s)=>{for(let i=0;i<s/.05;i+=20)NODRAW(Math.min(20,Math.ceil(s/.05)),.05);};
window.SOLVE=id=>{const m=ATX.M[id],S=m.sp,E=[];if(!fp)return'no fp';const u=(q)=>{const e=USEQ(q);if(e)E.push(e);};PUTAT(m.c,m.wp(0,1.6,3));NODRAW(2,.05);
 const go=(p)=>{PUTAT(p,p.clone().addScaledVector(fp.f,-.3));NODRAW(2,.03);};
 ({stair(){for(const l of m.L)go(l.p);},
  gate2(){const Q=e=>((Math.round(e.to/(Math.PI/4))%8)+8)%8;/* inner first (drags the middle...), as M(i): i and i+1 */for(let i=0;i<3;i++)for(let g=0;g<8&&Q(m.R[i]);g++)u(S[2-i]);W(2);},
  avenue(){for(let i=0;i<4;i++)for(let g=0;g<8&&((m.H[i].k%8)+8)%8!==m.W[i];g++)u(S[i]);W(3);},
  acro(){for(const N of m.N)if(N.o){const q=S.find(s=>s.p.distanceTo(N.w(0,1.5,0))<.1);for(let g=0;g<16&&N.s%16!==N.sol;g++)u(q);}W(2);},
  market(){for(let i=0;i<5;i++)if(((m.want>>i)&1)!==m.J[i].to){u(S[i]);W(1);}W(9);},
  arena(){u(S[0]);for(const r of m.R)go(r.p);},
  obs(){PUTAT(m.E.clone().addScaledVector(m.dirV,5),m.E.clone());for(let i=0;i<50;i++){camera.position.copy(m.E);camera.lookAt(m.E.clone().add(m.dirV));camera.updateMatrixWorld();atxTick(.05);}},
  hill(){const p=m.wp(0,1.4,3);PUTAT(m.c,p);W(30);},
  baths(){for(const k of[0,2,5,2,0,2])u(S[k]);W(3);},
  palace(){for(let i=0;i<6;i++){const j=m.O.indexOf(i);if(j!==i){u(S[i]);u(S[j]);W(.6);}}W(2);},
  heart(){u(S[5]);for(let r=0;r<9&&m.can();r++){for(let g=0;g<60&&m.st!==2;g++)NODRAW(4,.05);const q=m.seq.slice();for(const k of q)u(S[k]);NODRAW(2,.05);}},
  aqua(){const T=m.T,seen=new Set(),go=(x,y,f)=>{if(x===4&&y===2&&f===3)return[];const t=T.find(e=>e.x===x&&e.y===y);if(!t||seen.has(t))return null;seen.add(t);for(let r=0;r<4;r++){const cn=t.c.map(e=>(e+r)%4);if(cn.includes(f))for(const e of cn)if(e!==f){const q=go(x+[0,1,0,-1][e],y+[-1,0,1,0][e],(e+2)%4);if(q)return[[t,r],...q];}}seen.delete(t);return null;};const P=go(0,0,3);for(const[t,r]of P)for(let g=0;g<4&&t.r%4!==r;g++)u(S.find(s=>s.p===t.p));W(2);},
  wall(){for(const s of S)u(s);W(1);},
  light(){m.code.forEach((c,i)=>{if(m.set[i]!==c)u(S[i]);});u(S[6]);W(1);},
  tombs(){for(const i of m.sol)u(S[i]);W(1);},
  ships(){u(S[0]);for(let i=0;i<700&&m.run;i++){const p=m.C.position.clone();PUTAT(p,p.clone().addScaledVector(fp.f,-2));NODRAW(2,.08);}},
  abyss(){for(const s of S){if(m.S[S.indexOf(s)].on)continue;const T0=performance.now();while(performance.now()-T0<6000){NODRAW(1,.001);const X=m.S[S.indexOf(s)],c=(ATL.t+X.ph)%m.per;if(c>2.7&&c<4)break;}u(s);}W(.5);}})[id]();
 return id+' '+(atxHas(id)?'SOLVED':'not solved')+' ₵'+state.credits+(E.length?' '+[...new Set(E)].join('|')+' ×'+E.length:'');};'SOLVE'
