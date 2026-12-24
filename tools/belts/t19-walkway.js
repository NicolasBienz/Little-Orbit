/* the walkway: stands beside a belt, a stair up, one coming in at the side; you walk along it, its rails hold you, a joint lets you through, no cargo, what may cross what, what it costs */
(()=>{const out=[];let ok=0,no=0;const is=(n,a,f=v=>v)=>{const g=typeof f==='function'?f(a):a===f;g?ok++:no++;out.push((g?'ok   ':'WRONG ')+n+' '+JSON.stringify(a));};
const S=n=>(n+.5)/3,run=(t,m,...p)=>{const[x,y]=p[0];return PUT(t,S(x),S(y),0,{path:{m,P:p.map(q=>[q[0]-x,q[1]-y,q[2]||0])}});},F=LF.get('tst');
const fit=(t,m,...p)=>{const[x,y]=p[0],r={type:t,lot:'tst',l:0,rot:0,path:{m,P:p.map(q=>[q[0]-x,q[1]-y,q[2]||0])}};r.gx=S(x);r.gy=S(y);r.i=Math.floor(r.gx);r.j=Math.floor(r.gy);return beltFits(F,r,null);};
const at=()=>{const g=lotPlaneAt(F,fp.p,0),A=lotAt(F,fp.p,fp.y);return[+(g.gi*3-.5).toFixed(2),+(g.gj*3-.5).toFixed(2),+(A.H||0).toFixed(2)];},stand=(x,y,h)=>{const d=lp(F,S(x),S(y),h);if(!fp)enterFP(d.clone().normalize(),null);fp.p.copy(d).normalize();fp.y=d.length()-R;fp.vy=0;};
const go=(dx,dy,n)=>{const v=F.ex.clone().multiplyScalar(dx).addScaledVector(F.ez,dy);for(let i=0;i<n;i++){const r0=renderer.render;renderer.render=()=>{};try{STEP(1,.033);}finally{renderer.render=r0;}const q=v.clone().addScaledVector(fp.p,-v.dot(fp.p)).normalize().multiplyScalar(.05),d=fp.p.clone().multiplyScalar(R).add(q).normalize(),b0=fpBlocked(fp.p,fp.y),b1=fpBlocked(d,fp.y);if(!(b1>0&&b1>b0))fp.p.copy(d);}};
CLR_();state.walls={};run('fwalk','r',[5,4],[5,16]);run('fbelt','r',[6,4],[6,16]);run('fwalk','r',[1,10],[4,10]);run('fwalk','s',[12,4],[12,7],[12,14,1.4],[12,18,1.4]);DONE();
STEP(2);facIndex();const N=[...FAC.nodes.values()].filter(n=>n.walk);is('three walkways, none of them a lane for cargo',[N.length,N.reduce((a,n)=>a+n.lanes.length,0)],v=>v[0]===3&&v[1]===0);
is('a gap where one comes in',N.map(n=>(n.gaps||[]).length),v=>v.join()==='1,0,0');
stand(5,5,.4);go(0,0,5);is('stands on it',at()[2],v=>Math.abs(v-.3)<.05);go(0,0,30);is('it doesn\'t carry you',at()[1],v=>Math.abs(v-5)<.1);
go(0,1,40);is('walks along it',at(),v=>v[1]>7.5&&Math.abs(v[2]-.3)<.05);go(1,0,30);is('the rail holds you',at()[0],v=>v<5.5);
stand(5,10,.4);go(0,0,3);go(-1,0,60);is('through the gap onto the other one',at(),v=>v[0]<2&&Math.abs(v[2]-.3)<.05);
stand(12,5,.4);go(0,0,3);go(0,1,150);is('up the stair',at(),v=>v[1]>14&&v[2]>1.6);go(1,0,40);is('the rail holds you up there',at(),v=>v[0]<12.5&&v[2]>1.6);
exitFP();
is('a belt can\'t cross it on the level',fit('fbelt','r',[3,6],[9,6]).ok,false);is('a belt passes under a high one',fit('fbelt','r',[10,16],[14,16]).ok,true);is('a belt at your head is refused',fit('fbelt','r',[3,14,1],[9,14,1]).ok,false);is('a belt over your head is fine',fit('fbelt','r',[3,14,2.1],[9,14,2.1]).ok,true);
is('no belt runs into it',FAC.lanes.filter(l=>l.to&&l.to.N&&l.to.N.walk).length,0);
is('its price',beltUnits(N[0].rec)*ITEM_BY.fwalk.price,195);
AIM_();TAKE_('fwalk');btReset();CK_(16,4);CK_(16,9);const n0=Object.keys(state.items).length;KEY_('Enter');is('laid by hand like a belt',Object.keys(state.items).length-n0,1);setTool('look');
out.push(ok+' right, '+no+' wrong');return out.join('\n')})()
