cd /tmp/tests; ./q.sh reload >/dev/null; for f in start vclock plock pt; do ./q.sh file $f.js >/dev/null; done; ./q.sh size 640,400; ./q.sh file fl.js
echo fast; ./q.sh eval "(()=>{exitRocket();for(let i=0;i<200&&fp.dive;i++)STEP(1,.03);const a=!!fp.dive;let ok=0;enterRocket({fast:true,then:()=>{ok=1}});let n=0;for(;n<400&&!ok;n++)STEP(1,.03);return [a,ok,(n*.03).toFixed(2),!!fp.dive].join()})()"; ./q.sh errs
echo boom; ./q.sh eval "(()=>{profile.level=3;enterRocketNow();STEP(40,.05);RI.seat='pilot';STEP(2,.05);launchTo('pip');for(let i=0;i<300&&!flight;i++)STEP(1,.05);flight.boomWanted=true;return !!flight})()"
./st.sh /tmp/b1.jpg "FILM(12,1,4,480,300)"; ./q.sh errs
./q.sh eval "(()=>{const o=[];for(let i=0;i<10;i++){STEP(10,.05);o.push([flight&&flight.t.toFixed(2),flight&&flight.boom&&flight.boom.t.toFixed(1),flight&&flight.boom&&flight.boom.go,document.getElementById('flyCap').textContent].join(' '));}return o.join('|')})()"; ./q.sh errs
