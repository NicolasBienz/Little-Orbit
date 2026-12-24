/* walkways beside belts, to look at */
(()=>{CLR_();state.walls={};const S=n=>(n+.5)/3,run=(t,m,...p)=>{const[x,y]=p[0];return PUT(t,S(x),S(y),0,{path:{m,P:p.map(q=>[q[0]-x,q[1]-y,q[2]||0])}});};
run('fbelt','r',[4,6],[14,6],[14,12]);run('fwalk','r',[4,7],[13,7],[13,12]);run('fwalk','s',[8,8],[8,9],[8,15,1.4],[8,19,1.4]);run('fbelt2','r',[2,17],[13,17]);DONE();STEP(2);facIndex();const L=FAC.lanes;['bricks','toys','motors','wood','chips'].forEach((k,i)=>{facPut(L[0],k,1+i*1.1);facPut(L[1],k,.6+i*1.2);});facDraw(0);return FAC.nodes.size;})()
