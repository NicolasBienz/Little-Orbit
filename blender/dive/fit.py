"""Little to try things on: his rest mesh (little_rest.mjs) with rays against it, so straps, belts and shells lie on him. Game axes."""
import bpy,json,math,os
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
REST=os.environ.get('LITTLE_REST','/tmp/op/g/work/little_rest.json')
D=json.load(open(REST));V=[Vector(v[:3]) for v in D['V']];PT=[int(v[3]) for v in D['V']]
HC=Vector((-.046,.8,-.077));HR=.205;X0=-.0255;TX,TZ=-.030,-.045   # head, mirror plane, middle of the trunk
S0=Vector((-.135,.548,-.095));W0=Vector((-.222,.395,-.143))         # right shoulder and wrist
LEG=((-1,-.126,-.095,math.radians(140.7)),(1,.067,-.028,math.radians(63.3)))   # side, ankle x and z, which way the toe looks (atan2 z,x)
def _bv(f):return BVHTree.FromPolygons(V,[t for t in D['T'] if all(f(i) for i in t)])
def _pieces():
    par=list(range(len(V)))
    def fd(x):
        while par[x]!=x:par[x]=par[par[x]];x=par[x]
        return x
    for a,b,c in D['T']:par[fd(a)]=fd(b);par[fd(c)]=fd(b)
    lo={};hi={}
    for i in range(len(V)):r=fd(i);lo[r]=min(lo.get(r,9),V[i].y);hi[r]=max(hi.get(r,-9),V[i].y)
    return[lo[fd(i)]<.3 and hi[fd(i)]>.5 for i in range(len(V))]
_B=_pieces();inhead=lambda i:PT[i]==0 and not _B[i]   # the body (with arms and legs) hangs together; the head is a piece of its own
BODY=_bv(lambda i:PT[i]==0 and not inhead(i));SHOE=[_bv(lambda i:PT[i]==1),_bv(lambda i:PT[i]==2)];GLOVE=_bv(lambda i:PT[i]==3);ALL=_bv(lambda i:True)
def trunk(a,y,off=0):
    """the point on his trunk at height y in direction a (0 front, +90 deg his left = +x), off outside it"""
    d=Vector((math.sin(a),0,math.cos(a)));h=BODY.ray_cast(Vector((TX,y,TZ)),d,.4);r=h[3] if h[0] is not None else .1
    lim={True:.150,False:.135}[y<.4];r=min(r,lim);return Vector((TX,y,TZ))+d*(r+off)
def trunkr(a,y,off=0):
    """the same smoothed over its neighbours, for straps"""
    s=Vector((0,0,0))
    for da in(-.18,-.09,0,.09,.18):
        for dy in(-.012,0,.012):s+=trunk(a+da,y+dy,off)
    p=s/15;p.y=y;return p
def out(p):return Vector((p.x-TX,0,p.z-TZ)).normalized()
def headp(a,e,r=HR):
    """on his head: a round it (0 front, + his left), e up"""
    return HC+Vector((math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e)))*r
def shoeframe(i):
    """a frame at the shoe's sole under the ankle: x to the shoe's side, y up, z to its toe"""
    s,x,z,a=LEG[i];f=Vector((math.cos(a),0,math.sin(a)));m=Matrix((Vector((0,1,0)).cross(f),Vector((0,1,0)),f)).transposed().to_4x4();m.translation=Vector((x,0,z));return m
def snap(p,d,bv=BODY,off=0,reach=.4):
    """from p along d onto him"""
    h=bv.ray_cast(Vector(p),Vector(d).normalized(),reach);return(h[0]-Vector(d).normalized()*off,h[1]) if h[0] is not None else (None,None)
if __name__=='__main__':
    for y in(.24,.28,.32,.36,.40,.44,.48,.52,.56,.585):print(y,[round((trunk(math.radians(a),y)-Vector((TX,y,TZ))).length,3) for a in range(0,360,30)])
    for i in(0,1):
        m=shoeframe(i).inverted();P=[m@V[j] for j in range(len(V)) if PT[j]==i+1]
        print('shoe',i,[ (round(min(p[k] for p in P),3),round(max(p[k] for p in P),3)) for k in range(3)])
        for z in(-.08,-.05,-.02,.0,.03,.06,.09,.12,.15,.18):
            q=[p for p in P if abs(p.z-z)<.012]
            if q:print('  z',z,'x',round(min(p.x for p in q),3),round(max(p.x for p in q),3),'y',round(max(p.y for p in q),3))
