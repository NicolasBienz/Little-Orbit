/* A spiral stair in the middle of a round tower: where it snaps to, the opening cut out of the tiles above, floor and opening under your feet, all whole again without it.
   After tools/items/lot.js:  sh tools/items/r.sh file tools/walls/towerstair.js   → one line a check, "ok" in front. Leaves the world as it was. */
(()=>{const O=[],ok=(n,t,x='')=>O.push((t?'ok   ':'BAD  ')+n+' '+x),id=Object.keys(state.lots).find(k=>state.lots[k].w>=6&&state.lots[k].h>=6);if(!id)return'no lot of 6 x 6';
const F=LF.get(id),keep={};for(const s of['walls','floors','items','windows','doors']){keep[s]={...state[s]};for(const k in state[s])if(k.startsWith(id))delete state[s][k];}
const ring=(cx,cy,r)=>{for(const[a,b]of[[[cx-r,cy],[cx+r,cy]],[[cx+r,cy],[cx-r,cy]]])for(const s of cvLay(id,0,a,b,180,'wcast'))state.walls[segKey(s)]={...s};};
ring(3,3,1);for(let i=2;i<4;i++)for(let j=2;j<4;j++)state.floors[fk(id,i,j,1)]={lot:id,i,j,l:1,style:'oak'};rebuild();commit();
const g=towerMid(id,0,2.6,3.2);ok('the tower is found',g&&Math.hypot(g.x-3,g.y-3)<.01&&Math.abs(g.r-1)<.01);ok('outside it none',!towerMid(id,0,4.4,4.4));
const rec={type:'spiral',lot:id,l:0,rot:0},c=snapOrigin(rec,2.4,2.8,0,F);ok('the stair goes to the middle',c[0]===3&&c[1]===3,c);rec.i=c[0]-.5;rec.j=c[1]-.5;const f=lotFits(F,rec);ok('it fits',f.ok,f.why);
const area=o=>{let a=0;o.traverse(m=>{const P=m.geometry?.attributes.position,X=m.geometry?.index;if(!P)return;const v=i=>new V3().fromBufferAttribute(P,X?X.getX(i):i);for(let i=0;i<(X?X.count:P.count);i+=3){const A=v(i),n=v(i+1).sub(A).cross(v(i+2).sub(A));if(n.clone().normalize().dot(F.c)>.9)a+=n.length()/2;}});return a;},all=()=>{let s=0;for(let i=2;i<4;i++)for(let j=2;j<4;j++)s+=area(objs.floors.get(fk(id,i,j,1)));return s;};
const a0=all(),key=itemKeyFor(rec);state.items[key]=rec;rebuild();commit();const a1=all();ok('its square is cut out of the four tiles',Math.abs(a0-a1-4)<.02,(a0-a1).toFixed(3)+' m2');
const at=(x,y)=>fpGround(lp(F,x,y,WALL_H+.1).normalize(),lp(F,x,y,WALL_H+.04).length()-R+.05,0)-(lp(F,x,y,.04).length()-R);
ok('floor beside it',Math.abs(at(3,2.3)-WALL_H)<.1,at(3,2.3).toFixed(2));ok('no floor in the opening',!offHole(state.floors[fk(id,2,2,1)],{gi:2.4,gj:2.4})&&offHole(state.floors[fk(id,2,2,1)],{gi:2.7,gj:2.7}));
delete state.items[key];rebuild();commit();return new Promise(r=>setTimeout(()=>{ok('whole again without it',Math.abs(all()-a0)<.02,all().toFixed(2)+' of '+a0.toFixed(2));
 ring(3,3,1);for(const k in state.walls)if(k.startsWith(id))delete state.walls[k];const q=snapOrigin(rec,2.4,2.8,0,F);ok('no tower: a tile as ever',q[0]===2.5&&q[1]===2.5,q);for(const s in keep)state[s]=keep[s];rebuild();commit();r(O.join('\n'));},60));})()
