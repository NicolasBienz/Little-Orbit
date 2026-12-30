import sys,json,subprocess,os
R='tools/items/r.sh'
run=lambda k,s:subprocess.run(['sh',R,k,s],capture_output=True,text=True).stdout.strip()
dx,dy=float(sys.argv[1]),float(sys.argv[2]);n=max(1,int(max(abs(dx),abs(dy))//30)+1)
ox=max(20,min(1260,640-dx/2));oy=max(20,min(700,360-dy/2))
# to a far corner first (thrown away: mFresh), then to the start (thrown away too)
cx=5 if ox>640 else 1275;cy=5 if oy>360 else 715
for p in((cx,cy),(ox,oy)):run('eval','mFresh=true');run('do',json.dumps([["move",*p]]))
run('do',json.dumps([["move",ox+dx*i/n,oy+dy*i/n] for i in range(1,n+1)]))
