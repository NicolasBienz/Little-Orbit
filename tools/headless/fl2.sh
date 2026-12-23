cd /tmp/tests; ./q.sh reload >/dev/null; for f in start vclock plock pt; do ./q.sh file $f.js >/dev/null; done; ./q.sh size 640,400; ./q.sh file fl.js
./q.sh eval "(()=>{profile.level=3;profile.birdseed=0;const r=launchTo('pip');for(let i=0;i<200&&!flight;i++){STEP(1,.05);}return !!flight+JSON.stringify(flight&&flight.win&&flight.win.e)})()"
./st.sh /tmp/f1.jpg "FILM(12,.15,4,480,300)"; ./q.sh errs
./st.sh /tmp/f2.jpg "(()=>{flight.t=.35;return FILM(1,.05,1,10,10),(()=>{const X=flight.dome,cv=document.createElement('canvas');cv.width=1920;cv.height=900;const c=cv.getContext('2d');renderer.render=__rr;[[0,.1],[1.2,.1],[-1.2,.1],[3.1,-.1],[0,.9],[0,-.6],[.6,.4],[0,0,1],[0,0,1],[2,-.5]].forEach(([y,p,t],i)=>{X.yaw=y;X.pit=p;fp.tp=!!t;STEP(6,.05);if(i<12)c.drawImage(renderer.domElement,(i%4)*480,Math.floor(i/4)*300,480,300);});fp.tp=false;return cv.toDataURL('image/jpeg',.85);})()})()"; ./q.sh errs
./st.sh /tmp/f3.jpg "(()=>{flight.dome.man=0;flight.t=.5;return FILM(12,.6,4,480,300)})()"; ./q.sh errs
./q.sh eval "[!!flight,camera.near,camera.fov,here(),RI.on].join()"
