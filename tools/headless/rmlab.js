(()=>{if(fp)exitFP();state.items={};state.water={lakes:[],rivers:[]};state.doors={};state.windows={};state.walls={};state.floors={};state.fills={};
const L=(x)=>{const c=new V3(Math.sin(x),Math.cos(x),0);return{c:c.toArray(),ex:[Math.cos(x),-Math.sin(x),0],w:9,h:7};};state.lots={L1:L(0)};lvl=0;rebuild();commit();
const put=(a,b,st='brick')=>{for(const s of wallPath({lot:'L1',si:a[0],sj:a[1],ci:b[0],cj:b[1]}))state.walls[segKey(s)]={...s,style:st};};const W=Object.keys(WMATS);
const st=W.includes('plaster')?'plaster':W[0];put([1,1],[8,1],st);put([1,6],[8,6],st);put([1,1],[1,6],st);put([8,1],[8,6],st);put([4,1],[4,4],st);put([1,4],[8,4],st);
for(let i=1;i<8;i++)for(let j=1;j<6;j++){state.floors[fk('L1',i,j,0)]={lot:'L1',l:0,i,j,style:'oak'};state.floors[fk('L1',i,j,1)]={lot:'L1',l:1,i,j,style:'oak'};}
state.windows[wk('L1',5,1,0,0)]={type:'cottagewin'};state.windows[wk('L1',6,1,0,0)]={type:'cottagewin'};state.windows[wk('L1',3,6,0,0)]={type:'cottagewin'};
window.PUTI=(type,gi,gj,rot=0,x={})=>{const F=LF.get('L1'),rec={type,lot:'L1',l:0,rot,...x};const c=snapOrigin(rec,gi,gj,rot,F);rec.gx=c[0];rec.gy=c[1];const[i,j]=tileOf(F,c);rec.i=i;rec.j=j;const k=itemKeyFor(rec);state.items[k]=rec;return k;};
window.HK={sofa:PUTI('sofa',2.4,1.5,0),table:PUTI('table',6,2.6,0),chair:PUTI('chair',5.4,2.4,1),l1:PUTI('mlampf',7.5,1.5,0),l2:PUTI('mlampf',1.5,3.4,0),l3:PUTI('clight',5.5,5,0)};rebuild();commit();
return JSON.stringify([HK,st,W.slice(0,12)])})()
