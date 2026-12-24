/* every good on one belt, standing still, to look at */
(()=>{CLR_();state.walls={};const S=n=>(n+.5)/3;for(const y of[8,10])PUT('fbelt',S(4),S(y),0,{path:{m:'r',P:[[0,0,0],[8,0,0]]}});DONE();const K=Object.keys(FAC_GOODS),L=FAC.lanes;K.forEach((k,i)=>facPut(L[i%2],k,.45+(i>>1)*.70));facDraw(0);const s=facStep;window.stepKeep=s;facStep=()=>{};return K.length;})()
