/* you and the belts: carried along at the belt's speed (straight, curve, up and down a slope), walking against it, things on it don't push you, under a high one, sitting on a chair beside it, stepping off */
(()=>{const out=[];let ok=0,no=0;const is=(n,a,f=v=>v)=>{const g=typeof f==='function'?f(a):a===f;g?ok++:no++;out.push((g?'ok   ':'WRONG ')+n+' '+JSON.stringify(a));};
const S=n=>(n+.5)/3,put=(t,x,y,r=0,o)=>PUT(t,S(x),S(y),r,o),run=(t,m,...p)=>{const[x,y]=p[0];return put(t,x,y,0,{path:{m,P:p.map(q=>[q[0]-x,q[1]-y,q[2]||0])}});};
const F=()=>LF.get('tst'),at=()=>{const g=lotPlaneAt(F(),fp.p,0);return[+(g.gi*3-.5).toFixed(2),+(g.gj*3-.5).toFixed(2),+(lotAt(F(),fp.p,fp.y).H||0).toFixed(2)];},stand=(x,y,h)=>{const d=lp(F(),S(x),S(y),h);if(!fp)enterFP(d.clone().normalize(),null);fp.p.copy(d).normalize();fp.y=d.length()-R;fp.vy=0;},r0=renderer.render,go=n=>{renderer.render=()=>{};try{STEP(n,.033);}finally{renderer.render=r0;}};
CLR_();state.walls={};run('fbelt','r',[5,4],[5,20]);run('fbelt3','r',[9,4],[9,20]);run('fbelt','r',[13,4],[13,12],[20,12]);run('fbelt','s',[23,4],[23,7],[23,14,1.4],[23,18,1.4]);run('fbelt','s',[26,18,1.4],[26,15,1.4],[26,8],[26,4]);run('fbelt','r',[2,8,2.1],[12,8,2.1]);DONE();
stand(5,5,.5);go(20);const a=at();go(60);const b=at();is('stands on it, '+FAC_Y+' m up',a[2],v=>Math.abs(v-.3)<.06);is('carried at the belt\'s speed',(b[1]-a[1])*BSQ/(60*.033),v=>Math.abs(v-.85)<.12);is('stays in the middle',b[0],v=>Math.abs(v-5)<.25);
stand(9,5,.5);go(10);{const a=at();go(30);is('express carries faster',(at()[1]-a[1])*BSQ/(30*.033),v=>Math.abs(v-3.2)<.5);}
stand(13,6,.5);go(10);go(330);is('round the corner',at(),v=>v[0]>14.5&&Math.abs(v[1]-12)<.35);
stand(23,5,.5);go(10);go(300);is('up the slope',at(),v=>v[1]>13.5&&v[2]>1.6);
stand(26,17,1.9);go(10);go(420);is('down the slope',at(),v=>v[1]<9&&v[2]<.6);
stand(3.4,8,.05);go(10);{const f=lp(F(),S(9),S(8),0).normalize();is('nothing blocks you under a high belt',fpBlocked(lp(F(),S(4),S(8),0).normalize(),lp(F(),S(4),S(8),0).length()-R),v=>!(v>0));}
is('one at your chest is in the way',(()=>{CLR_();run('fbelt','r',[2,8,.7],[12,8,.7]);DONE();const q=lp(F(),S(6),S(8),0);return fpBlocked(q.clone().normalize(),q.length()-R);})(),v=>v>0);
exitFP();out.push(ok+' right, '+no+' wrong');return out.join('\n')})()
