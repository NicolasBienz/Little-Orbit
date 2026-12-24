import json,urllib.request
def do(L,p=8771):return urllib.request.urlopen(urllib.request.Request('http://localhost:%d/do'%p,data=json.dumps(L).encode()),timeout=110).read().decode()
print(do([['js',"INR.S().role='musician';AIMAT('moe',5);window.RR=renderer.render;renderer.render=()=>{};INRJ.res=null;INRJ.start('rain',{easy:true,lead:'clr'});window.PMP=until=>new Promise(r=>{const f=()=>{for(const g of INR.tick)g(.016);if(!INRJ.R||actx.currentTime-(actx.outputLatency||0)>=until)r(1);else setTimeout(f,8);};f();});new Promise(r=>{let k=0;const w=setInterval(()=>{if(INRJ.R||++k>150){clearInterval(w);r(INRJ.R?INRJ.R.N.filter(n=>!n.auto).length:'never started');}},50);})"]]))
notes=json.loads(do([['js',"JSON.stringify(INRJ.R.N.filter(n=>!n.auto).map(n=>[INRJ.R.at+n.t*INRJ.R.sp,n.l]))"]]))
L=[]
for t,l in notes:L+=[['js','PMP(%f)'%(t-.012)],['key','dfjk'[l]]]
L+=[['js','PMP(1e9).then(()=>{renderer.render=RR;return JSON.stringify([INRJ.res,INR.S().best,document.activeElement.tagName,state.items?1:0])})']]
o=do(L);print(o.split('\n')[-1])
