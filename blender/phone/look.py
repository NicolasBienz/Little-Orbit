"""a sheet of the painted telephone: look.py stage_look.npz out.jpg"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rast import *
Z=np.load(sys.argv[1],allow_pickle=True);X=list(Z['parts']);tex=Z['tex'];o=0;T=[]
for x in X:T.append(x['T']+o);o+=len(x['V'])
V,N,U,A=[np.concatenate([x[k] for x in X]) for k in('V','N','uv','A')];T=np.concatenate(T);C=np.c_[A,A,A]
Q=[(4,30,None,None),(42,14,None,None),(180,12,None,None),(0,55,[.02,.25,.25],.24),(4,24,[.02,.60,0],.26),(-65,14,None,None)]
def g(a):return view(V,T,C,a[0],a[1],640,c=None if a[2] is None else np.array(a[2]),r=a[3],N=N,uv=U,tex=tex)
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(2) as p:R=p.map(g,Q)
    o=Image.new('RGB',(1920,1280))
    for i,q in enumerate(R):o.paste(q,(i%3*640,i//3*640))
    o.save(sys.argv[2],quality=91)
