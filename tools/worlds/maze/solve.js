/* can every floor be finished? makes many and walks them: keys, levers, halls; secret (cracked) and coin doors never needed. SOLVE(n) → what fails */
(()=>{window.SOLVE=(n=400,d0=1,d1=20)=>{const G=mzGrid(),bad=[],T=performance.now();let k=0;for(let i=0;i<n;i++){const d=d0+i%(d1-d0+1),F=MZRN.gen(i*7331+17,d,i%6),O=new Set(F.open);k++;let key=0,used=0;const got=new Set(),D=F.doors.map(q=>({...q}));
  const flood=()=>{const s=new Set(F.st.cells),Q=[...s];for(const c of Q)for(let a=0;a<4;a++){const m=G.nb[c*4+a];if(!s.has(m)&&O.has(mzEdge(c,m))){s.add(m);Q.push(m);}}return s;};
  let s=flood();for(let r=0;r<12;r++){let ch=0;F.put.forEach((p,j)=>{if(got.has(j)||!s.has(p.c))return;if(p.k==='key'){key++;got.add(j);ch=1;}if(p.k==='lever'){got.add(j);const q=D[p.door];if(q&&!q.open){q.open=true;O.add(q.e);ch=1;}}});
   if(F.hall&&!got.has('h')&&F.hall.cells.some(c=>s.has(c))){got.add('h');ch=1;if(F.hall.prize==='key')key++;for(const q of D)if(q.k==='guard'&&!q.open){q.open=true;O.add(q.e);}}
   for(const q of D)if(q.k==='key'&&!q.open&&key>used&&(s.has(q.c)||s.has(q.n))){used++;q.open=true;O.add(q.e);ch=1;}if(!ch)break;s=flood();}
  if(!F.ht.cells.some(c=>s.has(c)))bad.push({i,d,lock:F.lock,prize:F.hall&&F.hall.prize,put:F.put.filter(p=>/key|lever/.test(p.k)).map(p=>[p.k,s.has(p.c)]),doors:D.map(q=>[q.k,q.open])});}
 return JSON.stringify({n:k,ms:Math.round((performance.now()-T)/k),bad:bad.length,ex:bad.slice(0,3)});};return'SOLVE';})()
