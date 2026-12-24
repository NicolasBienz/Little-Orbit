(()=>{const out=[];const say=s=>out.push(s);
try{if(fp)exitFP();CLR_();BT.h=0;STEP(1);
const S=n=>(n+.5)/3,put=(t,x,y,r=0,o)=>PUT(t,S(x),S(y),r,o),run=(t,m,...p)=>{const[x,y]=p[0];return put(t,x,y,0,{path:{m,P:p.map(q=>[q[0]-x,q[1]-y,q[2]||0])}});};
Object.assign(profile.res,{stone:500,wood:500,iron:300,food:100,planks:0,bricks:0,bolts:0});
/* a loop that never ends, fed by one loader: must not lock up or lose things */
put('floader',4,3,0,{res:'stone'});run('fbelt','r',[4,4],[4,6]);put('fmerge',4,7,0);run('fbelt','r',[4,8],[4,12],[8,12],[8,7],[5,7]);
/* two loaders into a merger with priority behind, out to a counter and a store */
put('floader',14,3,0,{res:'wood'});run('fbelt','r',[14,4],[14,6]);put('floader',18,7,0,{res:'iron'});run('fbelt','r',[17,7],[15,7]);put('fmerge',14,7,0,{pr:0});run('fbelt2','r',[14,8],[14,10]);put('fmeter',14,11,0);
/* smart splitter: wood left, iron ahead, the rest right */
run('fbelt2','r',[14,12],[14,13]);put('fsmart',14,14,0,{fl:['wood','iron','rest']});run('fbelt','r',[15,14],[18,14]);put('fsell',19,14);run('fbelt','r',[14,15],[14,17]);put('fstore',14,18);run('fbelt','r',[13,14],[11,14]);put('fsell',10,14);
say(DONE());say(NODES_());window.T0_=performance.now();say(RUN_(500));
const cnt={};for(const l of FAC.lanes)for(const it of l.items)cnt[it.t]=(cnt[it.t]||0)+1;say('on belts '+JSON.stringify(cnt));
say(RUN_(500));
}catch(e){out.push(e.stack)}return out.join('\n')})()
