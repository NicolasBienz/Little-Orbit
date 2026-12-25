/* the big machines over a reload (reload-big.sh), first half: every one of the seven at work, heaps of parts inside, stopped at an odd moment. RAWS_() = raw pieces in everything there is */
(()=>{CLR_();delete profile.facCargo;for(const k in PRAW)profile.res[k]=0;const S=n=>(n+.5)/3,B=(x,y,...p)=>PUT('fbelt2',S(x),S(y),0,{path:{m:'r',P:[[0,0,0],...p.map(q=>[q[0],q[1],0])]}});
PUT('bdrill',S(4),S(2),0,{recipe:'iron',sty:1});B(4,5,[0,2],[-1,2],[-1,3]);PUT('bsmelt',S(4),S(12),0,{recipe:'ibar',sty:2});B(4,16,[0,2]);PUT('bfab',S(4),S(22),0,{recipe:'screws'});B(4,26,[0,1]);PUT('fstore',S(4),S(28),0,{});
PUT('bpump',S(12),S(3),0,{});B(12,7,[0,2],[-1,2],[-1,4]);PUT('brefi',S(13),S(15),0,{recipe:'rubber',sty:1});B(13,19,[0,2]);PUT('fstore',S(13),S(23),0,{});
PUT('bcomb',S(23),S(4),0,{recipe:'mplate',sty:2});B(23,8,[0,1],[-3,1],[-3,4]);PUT('bmanu',S(23),S(18),0,{recipe:'vengine',sty:1});
DONE();FAC.dirty=true;facIndex();const G=k=>[...FAC.nodes.values()].find(N=>N.kind===k);
/* heaps: 700 sheets and 650 screws for the Combiner, all but the plate for the V8 */
G('bcomb').R.inv={plate:700,screws:650};G('manu').R.inv={sframe:1,hydcyl:2,gear:140};STEP(2);RAN_(300);
if(!profile.styles||!profile.styles.length)profile.styles=[PLAYSTYLES[0].id];
const c={};for(const N of FAC.nodes.values())if(facMakes(N.kind))c[N.kind]=[facRec(N.kind,N.rec).id,N.rec.sty||0,N.R.busy>0,N.R.out||0,N.R.inv];
sessionStorage.setItem('re3',JSON.stringify({w:FAC.world,raw:RAWS_(),c,snap:RSNAP_(),n:FAC.nodes.size}));return JSON.stringify({raw:RAWS_(),c});})()
