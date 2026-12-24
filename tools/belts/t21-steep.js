/* "Too steep · N squares longer would do": doing just that has to fit, in every style and height */
(()=>{let ok=0,no=0,out=[];for(const m of['r','s','c'])for(const n of[1,2,3,4,6])for(const h of[.35,.7,1.05,1.4,2.1,2.8]){const S=k=>beltShape({type:'fbelt',lot:'tst',rot:0,path:{m,P:[[0,0,0],[k,0,h]]}}),a=S(n);if(a.bad!=='steep')continue;const say=beltWhy(a),q=+(/(\d+) square/.exec(say)||[])[1],b=q?S(n+q):null;if(b&&!b.bad)ok++;else{no++;out.push([m,n,h,say,b&&b.bad].join(' '));}}
return out.slice(0,12).join('\n')+'\n'+ok+' right, '+no+' wrong';})()
