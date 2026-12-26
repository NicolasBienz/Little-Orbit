(async()=>{const o=[],ok=(n,v,x='')=>o.push((v?'ok   ':'FAIL ')+n+' '+x);const T=[];const t0=toast;toast=(...a)=>{T.push(a[0]);return t0(...a);};
const r=profile.res;o.push('creative '+CREATIVE);
r.spear=1;r.ffish=2;for(const k of fishMine())delete r[k];
const F=()=>{const f={m:fishMake(Math.floor(Math.random()*4)),gone:0};f.m.scale.setScalar(.92+Math.random()*.28);return f;};
const ks=[];for(let i=0;i<4;i++){ks.push(fishCatch(F()));}
ok('4 fish, 4 slots',fishMine().length===4&&ks.every(k=>r[k]===1&&(profile.bag.includes(k)||profile.hot.includes(k))),ks.map(nameOf).join(' | '));
ok('counted',bagN('ffish')===6&&r.ffish===2);ok('have 6',have({ffish:6})&&!have({ffish:7}));
const sm=fishMine();needPay({ffish:3});ok('old stack first, then the smallest',r.ffish===0&&!(r[sm[0]]>0)&&r[sm[1]]===1,T[T.length-1]);
bagSync();ok('gone from res',!(sm[0] in r));
/* fridge */
const rec={type:'fridge',fid:null},it={type:'fridge',lot:null};const id='tFish';const P=fp?fp.p:new V3(0,1,0);state.items[id]={type:'fridge',p:P.toArray(),f:[0,0,1],placed:1};const X=frMake(state.items[id]);saveProfile();
ok('clock',freshLeft(sm[1])>8.6e7,String(freshLeft(sm[1])));
ok('into the fridge',frIn(X,sm[1],1)===1&&frIn(X,sm[2],1)===1&&X.s.filter(Boolean).length===2&&!(r[sm[1]]>0));
const pal={t:'fpallet',s:Array(12).fill(null)};ok('not in seed sacks',frIn(pal,sm[3],1)===0);
/* chest: rocket storage */
stClick('B',sm[3],false);const h=held&&held.k===sm[3];stClick('S',null,false);ok('into the storage',h&&rinv()[sm[3]]===1&&!(r[sm[3]]>0)&&!held);
o.push('fish '+JSON.stringify([X.s.filter(Boolean),rinv()[sm[3]]]));
const k5=fishCatch(F());window.TK={sm,k5,fid:state.items[id].fid};
/* full bag */
const was=[...profile.bag],hw=[...profile.hot],add=[];for(const[k]of INV){if(!(r[k]>0)&&!isFish(k)&&!isSeed(k)){r[k]=1;add.push(k);}if(add.length>70)break;}hotSync();bagSync();const n0=fishMine().length;
ok('bag full',!fishRoom()&&fishCatch(F())===null&&fishMine().length===n0,T[T.length-1]);
FR.fid=TK.fid;const nn=X.s.filter(Boolean).length,ix=X.s.findIndex(Boolean);frGo('F',ix,null,false);ok('full: stays in the fridge',X.s.filter(Boolean).length===nn,T[T.length-1]);FR.fid=null;
for(const k of add)r[k]=0;profile.bag=was;profile.hot=hw;bagSync();
/* restaurant's larder and shop */
ok('diner sees it',RSL.larder({},true).ffish===1,String(RSL.larder({},true).ffish));
const q=shpQuote(k5,1,1);ok('shop',shpBuys(k5)&&q[0]>=5,'₵'+q[0]);
saveProfile();save();toast=t0;return o.join('\n');})()
