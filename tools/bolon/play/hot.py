from start import *
import sys
UP='(p=>p.length()-BOL_R>4)'
def path(jsp):
    """walk to a point on the same floor of the hotel (or in the store), by the people's map"""
    w=ev('JSON.stringify((()=>{const p=%s;if(!p)return null;const u=fp.y>4;if(u){const N={p:fp.p.clone().multiplyScalar(R+fp.y),V:BHF.V};const w=bhfWay(N,{p});return (w&&(w.W||w)||[]).map(q=>q.isVector3?q.toArray():(q.p||q[0]).toArray());}const at=BRC.on?BRC.on.at:"hotel",a=bolXZ(at,fp.p),b=bolXZ(at,p.clone().normalize());return (navWay(NAV[at],a[0],a[1],b[0],b[1])||[]).map(q=>bolP(at,q[0],q[1]).multiplyScalar(R+fp.y).toArray());})())'%jsp)
    try:return json.loads(w) or []
    except Exception:print('way?',w[:200]);return []
def to(jsp,r=1.3):
    W=path(jsp);T=0
    for q in W[:-1]:T+=walk('new THREE.Vector3(%f,%f,%f).setLength(R+fp.y)'%tuple(q),.45,5)[1]
    x=walk(jsp,r,6);T+=x[1]
    return json.loads(x[0]) if x[0]!='null' else None,T
def verb():
    n=0
    while n<400:
        s=st();v=s.get('vb');n+=1
        if not v:return
        if v[0]=='mash':key('a' if v[5]==0 else 'd');step(2,.05)
        elif abs(v[2]-v[3])<float(v[4])*.32:key(' ');step(3,.05)
        else:step(1,.025)
