/* a stand-in for CO and LINE (PLAN.md): plays through everything the screens can show, without a line, a second computer or the real 13zy-co-1core.js.
   In the test copy:  sh tools/items/r.sh file tools/friends/fake-co.js   (again after each reload), then  sh tools/items/r.sh eval 'FAKE.set("open")'
   FAKE.set(name, more)  puts one state there at once (FAKE.S = the list); more = fields of see() to change.   FAKE.gone(id) FAKE.come(id) FAKE.write(id,text)
   Its buttons work too (CO.open(), CO.visit(code)...): they go through the states with timers, as fast as FAKE.T (ms a step). FAKE.calls = what the screens asked for */
{
const AB='23456789ABCDEFGHJKMNPQRSTUVWXYZ',L={tidy(t){t=String(t||'').toUpperCase();/* a code on its own, or inside a sentence */const m=t.match(new RegExp('(?:^|[^A-Z0-9])(['+AB+']{4})[ -]?(['+AB+']{4})(?![A-Z0-9])'));return m?m[1]+m[2]:null;},show:c=>c.slice(0,4)+'-'+c.slice(4),can:()=>true,code(){let s='';for(let i=0;i<8;i++)s+=AB[Math.random()*AB.length|0];return s;}};
const LK=[{lskin:'#28272b',lshoe:'#d3222a',pupil:'pie'},{lskin:'#7a4fb0',lshoe:'#f2c230',leye:'white',wear:{hat:['oldtophat','stripes',['#8c1c2c']]}},{lskin:'#2f7a4a',lshoe:'#f6f1e4',wear:{hat:['oldstraw','plain',['#d8a35a']]}},{lskin:'#c8523a',lshoe:'#24376e',leye:'white',pupil:'heart'},{lskin:'#3a6fc4',lshoe:'#d8382e',wear:{hat:['oldbeanie','stripes',['#f2c230']]}},{lskin:'#e8e2d0',lshoe:'#23232a'},{lskin:'#d98a2a',lshoe:'#5a3a24',wear:{hat:['oldcap','propeller',['#3a7bd5']]}}];
const NM=['Nico','Mia','Jonas','Lea','Finn','Ben','Paul'];
const F=window.FAKE={T:900,calls:[],n:{},off:0};let S,fn=[],tm=[],mid=0;
const row=(i,o)=>({id:i<0?'me':String(i+1),n:i<0?S.me.n||'You':NM[i],me:i<0,host:false,ms:i<0?0:[24,95,260,40,60,150,400][i],here:true,...o});
const fresh=()=>({can:true,role:null,st:null,why:null,k:0,code:null,me:{n:'Tom'},host:null,who:[],max:8,may:{open:null,visit:null},away:false,friends:[{code:'KMTQ7HX4',n:'Nico',pl:'New Home',t:Date.now()-864e5},{code:'B4RWPZ2C',n:'Mia',pl:'Mialand',t:Date.now()-3*864e5},{code:'X9FD3JTS',n:'Jonas',pl:'Jonas Planet 2',t:Date.now()-9*864e5}],log:[]});
const P=new Map();const put=()=>{P.clear();for(const w of S.who)if(!w.me)P.set(w.id,{id:w.id,n:w.n,l:LK[(+w.id||1)%LK.length]});CO_.role=S.role;for(const f of fn)try{f();}catch(e){console.error('fake',e);}},later=(k,f)=>tm.push(setTimeout(f,k*F.T)),stop=()=>{for(const t of tm)clearTimeout(t);tm=[];};
const host=(a,o)=>{S.role='host';S.st='open';S.code=S.code||'KMTQ7HX4';S.host={n:S.me.n,pl:'New Home',size:100};S.who=[row(-1,{host:true}),...a.map(i=>row(i))];Object.assign(S,o||{});};
const guest=(st,a,o)=>{S.role='guest';S.st=st;S.code='B4RWPZ2C';S.host=st==='searching'?null:{n:'Mia',pl:'Mialand',size:100};S.who=st==='there'||st==='lost'?[row(1,{host:true}),row(-1),...a.map(i=>row(i))]:[];Object.assign(S,o||{});};
F.S={idle(){},first(){S.me.n='';S.friends=[];},none(){S.friends=[];},many(){S.friends=[...'ABCDEFGHJK'].map((c,i)=>({code:c+'MTQ7HX'+(i%8+2),n:NM[i%7],pl:['New Home','Mialand','Jonas Planet 2','Schlumpfhausen am See','Zuckerwatte','X','Der sehr lange Planetenname','Nordpol'][i%8],t:0}));},
 fight(){S.may={open:'fight',visit:'fight'};},flight(){S.may={open:'flight',visit:'flight'};},party(){S.may={open:'party',visit:'party'};},new(){S.may={open:'new',visit:null};S.friends=[];},
 opening(){host([],{st:'opening',who:[]});},open(){host([]);},three(){host([0,1]);},full(){host([0,1,2,3,4,5,6]);},alone(){host([0],{st:'alone'});},coming(){host([0,1]);S.who[2].here=false;},hostout(){host([0,1]);S.who[0].here=false;},
 searching(){guest('searching',[]);},found(){guest('found',[]);},loading(){guest('loading',[],{k:.42});},flying(){guest('flying',[],{k:1});},there(){guest('there',[0,3]);},away(){guest('there',[0],{away:true});S.who[0].here=false;},lost(){guest('lost',[0]);}};
for(const w of['nobody','noline','offline','version','full','sent','left','lost'])F.S['why-'+w]=()=>{S.why=w;};
F.set=(n,o)=>{stop();const log=S?S.log:[];S=fresh();S.log=log;F.S[n]();if(o)Object.assign(S,o);put();return S.role+' '+S.st;};
F.come=(i,o)=>{S.who.push(row(i,o));put();};F.gone=i=>{S.who=S.who.filter(w=>w.id!==String(i+1));put();};F.write=(i,t,n)=>{S.log.push({id:i<0?'me':String(i+1),n:n||(i<0?S.me.n:NM[i]),t:Date.now(),text:t});if(S.log.length>50)S.log.shift();put();};F.get=()=>S;
const CO_={get role(){return S?S.role:null;},set role(v){},id:'me',P,tick:[],pulse:[],on:()=>!!S.role&&S.who.length>1,at:()=>S.role==='guest'&&(S.st==='there'||S.st==='lost'),see:()=>JSON.parse(JSON.stringify(S)),watch:f=>{fn.push(f);},
 open(){F.calls.push('open');stop();host([],{st:'opening',who:[],why:null});put();later(1.5,()=>{host([]);put();});later(5,()=>{host([0]);S.who[1].here=false;put();});later(8,()=>{host([0]);put();});later(10,()=>{F.write(0,'Hi! Nice house');});},
 shut(){F.calls.push('shut');stop();const l=S.log;S={...fresh(),me:S.me,friends:S.friends,log:l};put();},fresh(){F.calls.push('fresh');S.code=L.code();put();},
 visit(c){F.calls.push('visit '+c);stop();if(F.fail){S.role='guest';S.st='searching';S.code=c;S.why=null;put();later(2,()=>{const m=S.me,fr=S.friends;S={...fresh(),me:m,friends:fr,why:F.fail};put();});return;}
  guest('searching',[],{code:c,why:null});put();later(2,()=>{guest('found',[],{code:c});put();});for(let i=0;i<=10;i++)later(3+i*.3,()=>{guest('loading',[],{code:c,k:i/10});put();});later(6.5,()=>{guest('flying',[],{code:c,k:1});put();});later(10,()=>{guest('there',[0],{code:c});put();});},
 home(){F.calls.push('home');CO_.shut();},kick(i){F.calls.push('kick '+i);S.who=S.who.filter(w=>w.id!==i);put();},name(t){F.calls.push('name '+t);S.me.n=t;for(const w of S.who)if(w.me)w.n=t;put();},forget(c){F.calls.push('forget '+c);S.friends=S.friends.filter(f=>f.code!==c);put();},say(t){F.calls.push('say '+t);F.write(-1,t);},send(){},kind(){}};
S=fresh();window.LINE=L;window.CO=CO_;try{LINE=L;}catch(e){}try{CO=CO_;}catch(e){}if(typeof COS!=='undefined'&&COS.hook)COS.hook();
}
'fake'
