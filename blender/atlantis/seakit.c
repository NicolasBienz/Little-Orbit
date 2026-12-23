/* The slow parts of seakit.py, in C: noise, cells, overlapping fish scales, distance to a drawn line, Turing patterns, ambient occlusion (rays through a
   box tree) and a small software renderer to look at a creature without the game (textured, bumped, sun with real shadows, water-coloured light).
   seakit.py compiles this by itself (gcc -O3 -fopenmp). */
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#define MIN(a,b) ((a)<(b)?(a):(b))
#define MAX(a,b) ((a)>(b)?(a):(b))
static inline uint32_t hh(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
static inline uint32_t h3(int x,int y,int z,uint32_t s){return hh((uint32_t)x*73856093u^hh((uint32_t)y*19349663u^hh((uint32_t)z*83492791u+s*2654435761u)));}
static inline double fr(uint32_t h){return (h&0xffffff)/16777216.0;}
static inline double gd(uint32_t h,double x,double y,double z){h&=15;double u=h<8?x:y,v=h<4?y:(h==12||h==14?x:z);return ((h&1)?-u:u)+((h&2)?-v:v);}
static inline double fade(double t){return t*t*t*(t*(t*6-15)+10);}
static double perlin(double x,double y,double z,uint32_t s){double X=floor(x),Y=floor(y),Z=floor(z);int i=(int)X,j=(int)Y,k=(int)Z;x-=X;y-=Y;z-=Z;double u=fade(x),v=fade(y),w=fade(z);
#define L(a,b,t) ((a)+((b)-(a))*(t))
 double a=L(L(gd(h3(i,j,k,s),x,y,z),gd(h3(i+1,j,k,s),x-1,y,z),u),L(gd(h3(i,j+1,k,s),x,y-1,z),gd(h3(i+1,j+1,k,s),x-1,y-1,z),u),v);
 double b=L(L(gd(h3(i,j,k+1,s),x,y,z-1),gd(h3(i+1,j,k+1,s),x-1,y,z-1),u),L(gd(h3(i,j+1,k+1,s),x,y-1,z-1),gd(h3(i+1,j+1,k+1,s),x-1,y-1,z-1),u),v);return L(a,b,w);}
/* mode 0: plain, about -1..1 · 1: ridges 0..1 (sharp crests) · 2: billows 0..1 (sharp creases) */
void fbm(long n,const double*p,int oct,double lac,double gain,int seed,int mode,double*o){
#pragma omp parallel for schedule(static)
 for(long i=0;i<n;i++){double x=p[i*3],y=p[i*3+1],z=p[i*3+2],a=1,s=0,t=0;for(int k=0;k<oct;k++){double v=perlin(x,y,z,seed+k*17)*1.35;if(mode==1)v=1-fabs(v)*1.4;else if(mode==2)v=fabs(v)*1.4;s+=v*a;t+=a;a*=gain;x=x*lac+3.1;y=y*lac+7.7;z=z*lac+1.3;}o[i]=s/t;}}
/* cells: distance to the nearest and second nearest point, a number of the cell, and the vector to its point */
void cells(long n,const double*p,int seed,double jit,double*f1,double*f2,double*id,double*vec){
#pragma omp parallel for schedule(static)
 for(long i=0;i<n;i++){double x=p[i*3],y=p[i*3+1],z=p[i*3+2];int X=(int)floor(x),Y=(int)floor(y),Z=(int)floor(z);double a=1e9,b=1e9;uint32_t bh=0;double bv[3]={0,0,0};
  for(int k=-1;k<2;k++)for(int j=-1;j<2;j++)for(int m=-1;m<2;m++){uint32_t h=h3(X+m,Y+j,Z+k,seed);double dx=X+m+.5+(fr(h)-.5)*jit-x,dy=Y+j+.5+(fr(hh(h+1))-.5)*jit-y,dz=Z+k+.5+(fr(hh(h+2))-.5)*jit-z,d=dx*dx+dy*dy+dz*dz;if(d<a){b=a;a=d;bh=h;bv[0]=dx;bv[1]=dy;bv[2]=dz;}else if(d<b)b=d;}
  f1[i]=sqrt(a);f2[i]=sqrt(b);id[i]=fr(hh(bh+9));if(vec){vec[i*3]=bv[0];vec[i*3+1]=bv[1];vec[i*3+2]=bv[2];}}}
/* overlapping scales. a grows towards the tail, b across, both counted in scales. Out: the scale's number, how far back on it (0 at its root under the one in front .. 1 at its free edge), across (-1..1), distance to its edge (0 at the edge) */
void scales(long n,const double*a,const double*b,int seed,double rad,double jit,double*id,double*la,double*lb,double*ed){
#pragma omp parallel for schedule(static)
 for(long i=0;i<n;i++){double A=a[i],B=b[i];int J=(int)floor(B);double best=1e9;id[i]=0;la[i]=1;lb[i]=0;ed[i]=0;
  for(int j=J-1;j<=J+1;j++){double of=(j&1)?.5:0;int I=(int)floor(A-of);for(int k=I-2;k<=I+1;k++){uint32_t h=h3(k,j,7,seed);double ca=k+of+.5+(fr(h)-.5)*jit,cb=j+.5+(fr(hh(h+3))-.5)*jit*.6,dx=(A-ca)/rad,dy=(B-cb)/(rad*.86);double q=dx>0?sqrt(dx*dx*1.05+dy*dy):sqrt(dx*dx*.35+dy*dy);if(q<1&&ca<best){best=ca;id[i]=fr(hh(h+5));la[i]=MIN(1,MAX(0,.5+dx*.5));lb[i]=dy;ed[i]=1-q;}}}}}
/* distance from points to a drawn line (2D): nearest distance, where along it (0..1 by length), which side */
void pdist(long n,const double*q,int m,const double*s,double*d,double*t,double*sd){double*L=malloc(sizeof(double)*m);L[0]=0;for(int i=1;i<m;i++)L[i]=L[i-1]+hypot(s[i*2]-s[i*2-2],s[i*2+1]-s[i*2-1]);
#pragma omp parallel for schedule(static)
 for(long i=0;i<n;i++){double x=q[i*2],y=q[i*2+1],bd=1e18,bt=0,bs=1;for(int k=0;k+1<m;k++){double ax=s[k*2],ay=s[k*2+1],ex=s[k*2+2]-ax,ey=s[k*2+3]-ay,l=ex*ex+ey*ey,f=l>0?((x-ax)*ex+(y-ay)*ey)/l:0;f=f<0?0:f>1?1:f;double dx=x-ax-ex*f,dy=y-ay-ey*f,e=dx*dx+dy*dy;if(e<bd){bd=e;bt=(L[k]+(L[k+1]-L[k])*f)/L[m-1];bs=ex*dy-ey*dx>=0?1:-1;}}d[i]=sqrt(bd);t[i]=bt;sd[i]=bs;}free(L);}
/* gaussian blur, edges held (or wrapped round) */
void blur(int h,int w,double*a,double sx,double sy,int wx,int wy){for(int ax=0;ax<2;ax++){double s=ax?sy:sx;if(s<=.01)continue;int r=(int)ceil(s*3),N=ax?h:w,M=ax?w:h,wr=ax?wy:wx;double*k=malloc(sizeof(double)*(2*r+1)),t=0;for(int i=-r;i<=r;i++)t+=k[i+r]=exp(-.5*i*i/(s*s));for(int i=0;i<=2*r;i++)k[i]/=t;
#pragma omp parallel
 {double*b=malloc(sizeof(double)*N);
#pragma omp for schedule(static)
 for(int m=0;m<M;m++){for(int i=0;i<N;i++)b[i]=ax?a[(long)i*w+m]:a[(long)m*w+i];for(int i=0;i<N;i++){double v=0;for(int q=-r;q<=r;q++){int j=i+q;if(wr)j=((j%N)+N)%N;else j=j<0?0:j>=N?N-1:j;v+=b[j]*k[q+r];}if(ax)a[(long)i*w+m]=v;else a[(long)m*w+i]=v;}}free(b);}free(k);}}
/* Gray-Scott patterns on an n×n torus: f, k choose spots, stripes, mazes */
void turing(int n,double f,double k,double du,double dv,int steps,int seed,double*out){long N=(long)n*n;double*u=malloc(8*N),*v=malloc(8*N),*u2=malloc(8*N),*v2=malloc(8*N);for(long i=0;i<N;i++){uint32_t h=hh((uint32_t)i*31u+seed*977u);int x=i%n,y=i/n;uint32_t g=h3(x/5,y/5,3,seed);u[i]=1-.5*(fr(g)<.22);v[i]=(fr(g)<.22?.28:0)+.02*fr(h);}
 for(int s=0;s<steps;s++){
#pragma omp parallel for schedule(static)
  for(int y=0;y<n;y++){long r=(long)y*n,a=(long)((y+n-1)%n)*n,b=(long)((y+1)%n)*n;for(int x=0;x<n;x++){int l=(x+n-1)%n,q=(x+1)%n;double U=u[r+x],V=v[r+x];double Lu=.2*(u[r+l]+u[r+q]+u[a+x]+u[b+x])+.05*(u[a+l]+u[a+q]+u[b+l]+u[b+q])-U,Lv=.2*(v[r+l]+v[r+q]+v[a+x]+v[b+x])+.05*(v[a+l]+v[a+q]+v[b+l]+v[b+q])-V,w=U*V*V;u2[r+x]=U+du*Lu-w+f*(1-U);v2[r+x]=V+dv*Lv+w-(f+k)*V;}}
  double*t=u;u=u2;u2=t;t=v;v=v2;v2=t;}
 memcpy(out,v,8*N);free(u);free(v);free(u2);free(v2);}
/* ---- box tree over triangles ---- */
typedef struct{float lo[3],hi[3];int l,r,s,n;}Nd;typedef struct{Nd*nd;int cnt;int*ix;const float*T;}Bvh;
static void bnd(const float*t,float*lo,float*hi){for(int a=0;a<3;a++){float x=t[a],y=t[3+a],z=t[6+a];lo[a]=MIN(x,MIN(y,z));hi[a]=MAX(x,MAX(y,z));}}
static int build(Bvh*B,int s,int n,float*cen,int dep){int me=B->cnt++;Nd*N=&B->nd[me];float lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9},cl[3]={1e9,1e9,1e9},ch[3]={-1e9,-1e9,-1e9};for(int i=s;i<s+n;i++){float a[3],b[3];bnd(B->T+9*(long)B->ix[i],a,b);for(int k=0;k<3;k++){lo[k]=MIN(lo[k],a[k]);hi[k]=MAX(hi[k],b[k]);float c=cen[3*(long)B->ix[i]+k];cl[k]=MIN(cl[k],c);ch[k]=MAX(ch[k],c);}}
 memcpy(N->lo,lo,12);memcpy(N->hi,hi,12);N->s=s;N->n=n;N->l=N->r=-1;if(n<=4||dep>48)return me;int ax=0;for(int k=1;k<3;k++)if(ch[k]-cl[k]>ch[ax]-cl[ax])ax=k;if(ch[ax]-cl[ax]<1e-9)return me;
 /* surface area over 12 bins */float best=1e30,bs=0;for(int q=1;q<12;q++){float sp=cl[ax]+(ch[ax]-cl[ax])*q/12;float L0[3]={1e9,1e9,1e9},L1[3]={-1e9,-1e9,-1e9},R0[3]={1e9,1e9,1e9},R1[3]={-1e9,-1e9,-1e9};int nl=0,nr=0;int st=n>4000?n/2000:1;for(int i=s;i<s+n;i+=st){float a[3],b[3];bnd(B->T+9*(long)B->ix[i],a,b);if(cen[3*(long)B->ix[i]+ax]<sp){nl++;for(int k=0;k<3;k++){L0[k]=MIN(L0[k],a[k]);L1[k]=MAX(L1[k],b[k]);}}else{nr++;for(int k=0;k<3;k++){R0[k]=MIN(R0[k],a[k]);R1[k]=MAX(R1[k],b[k]);}}}
  if(!nl||!nr)continue;float A=(L1[0]-L0[0])*(L1[1]-L0[1]+L1[2]-L0[2])+(L1[1]-L0[1])*(L1[2]-L0[2]),C=(R1[0]-R0[0])*(R1[1]-R0[1]+R1[2]-R0[2])+(R1[1]-R0[1])*(R1[2]-R0[2]),c=A*nl+C*nr;if(c<best){best=c;bs=sp;}}
 int i=s,j=s+n-1;while(i<=j){if(cen[3*(long)B->ix[i]+ax]<bs)i++;else{int t=B->ix[i];B->ix[i]=B->ix[j];B->ix[j]=t;j--;}}int nl=i-s;if(nl==0||nl==n)return me;int l=build(B,s,nl,cen,dep+1),r=build(B,s+nl,n-nl,cen,dep+1);B->nd[me].l=l;B->nd[me].r=r;return me;}
static Bvh mk(int nt,const float*T){Bvh B;B.T=T;B.cnt=0;B.nd=malloc(sizeof(Nd)*(2L*nt+2));B.ix=malloc(sizeof(int)*(long)MAX(nt,1));float*c=malloc(12L*MAX(nt,1));for(int i=0;i<nt;i++){B.ix[i]=i;for(int k=0;k<3;k++)c[3L*i+k]=(T[9L*i+k]+T[9L*i+3+k]+T[9L*i+6+k])/3;}build(&B,0,nt,c,0);free(c);return B;}
/* nearest hit within tmax, or -1 (any: the first found) */
static float hit(const Bvh*B,const float*o,const float*d,float t0,float tm,int any){float iv[3]={1/(fabsf(d[0])>1e-12f?d[0]:1e-12f),1/(fabsf(d[1])>1e-12f?d[1]:1e-12f),1/(fabsf(d[2])>1e-12f?d[2]:1e-12f)};int st[96],sp=0;st[sp++]=0;float best=tm;int got=0;while(sp){const Nd*N=&B->nd[st[--sp]];float a=t0,b=best;for(int k=0;k<3;k++){float x=(N->lo[k]-o[k])*iv[k],y=(N->hi[k]-o[k])*iv[k];if(x>y){float q=x;x=y;y=q;}a=MAX(a,x);b=MIN(b,y);}if(a>b)continue;if(N->l>=0){st[sp++]=N->l;st[sp++]=N->r;continue;}
  for(int i=N->s;i<N->s+N->n;i++){const float*T=B->T+9*(long)B->ix[i];float e1[3],e2[3],p[3],s[3],q[3];for(int k=0;k<3;k++){e1[k]=T[3+k]-T[k];e2[k]=T[6+k]-T[k];s[k]=o[k]-T[k];}p[0]=d[1]*e2[2]-d[2]*e2[1];p[1]=d[2]*e2[0]-d[0]*e2[2];p[2]=d[0]*e2[1]-d[1]*e2[0];float dt=e1[0]*p[0]+e1[1]*p[1]+e1[2]*p[2];if(fabsf(dt)<1e-14f)continue;float id=1/dt,u=(s[0]*p[0]+s[1]*p[1]+s[2]*p[2])*id;if(u<0||u>1)continue;q[0]=s[1]*e1[2]-s[2]*e1[1];q[1]=s[2]*e1[0]-s[0]*e1[2];q[2]=s[0]*e1[1]-s[1]*e1[0];float v=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])*id;if(v<0||u+v>1)continue;float t=(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2])*id;if(t>t0&&t<best){best=t;got=1;if(any)return t;}}}return got?best:-1;}
/* how open each point is (1 = nothing near), rays up to maxd, nearer things count more */
void ao(int nt,const float*T,long np,const float*P,const float*N,int rays,float eps,float maxd,float*out){Bvh B=mk(nt,T);
#pragma omp parallel for schedule(dynamic,256)
 for(long i=0;i<np;i++){const float*n=N+3*i;float a[3]={fabsf(n[1])<.9f?0:1,fabsf(n[1])<.9f?1:0,0},t1[3]={n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]};float l=sqrtf(t1[0]*t1[0]+t1[1]*t1[1]+t1[2]*t1[2])+1e-20f;for(int k=0;k<3;k++)t1[k]/=l;float t2[3]={n[1]*t1[2]-n[2]*t1[1],n[2]*t1[0]-n[0]*t1[2],n[0]*t1[1]-n[1]*t1[0]};float o[3]={P[3*i]+n[0]*eps,P[3*i+1]+n[1]*eps,P[3*i+2]+n[2]*eps};double rot=fr(hh((uint32_t)i*7919u))*6.2831853,s=0;
  for(int r=0;r<rays;r++){double u=(r+.5)/rays,ph=r*2.39996323+rot,z=sqrt(1-u),q=sqrt(u);float d[3];for(int k=0;k<3;k++)d[k]=(float)(t1[k]*cos(ph)*q+t2[k]*sin(ph)*q+n[k]*z);float t=hit(&B,o,d,0,maxd,0);if(t>=0)s+=1-pow(t/maxd,.7);}out[i]=1-(float)(s/rays);}free(B.nd);free(B.ix);}
/* ---- the previewer ----
   vertices: pos 3, normal 3, uv 2, shade, part; tex: colour (linear) 3 + height gradient per uv unit 2 + rough + special, w*h*7 floats, with smaller copies made here */
static float*mip[12];static int mw[12],mh[12],nm;
static void mips(int w,int h,const float*t){nm=1;mip[0]=malloc(28L*w*h);memcpy(mip[0],t,28L*w*h);mw[0]=w;mh[0]=h;while(nm<9&&MIN(mw[nm-1],mh[nm-1])>4){int a=mw[nm-1],b=mh[nm-1],c=a/2,d=b/2;float*S=mip[nm-1],*D=mip[nm]=malloc(28L*c*d);for(int y=0;y<d;y++)for(int x=0;x<c;x++)for(int k=0;k<7;k++)D[(y*c+x)*7+k]=.25f*(S[((2*y)*a+2*x)*7+k]+S[((2*y)*a+2*x+1)*7+k]+S[((2*y+1)*a+2*x)*7+k]+S[((2*y+1)*a+2*x+1)*7+k]);mw[nm]=c;mh[nm]=d;nm++;}}
static void smp(float u,float v,float lod,float*o){int l=(int)(lod+.5f);l=l<0?0:l>=nm?nm-1:l;int w=mw[l],h=mh[l];float x=u*w-.5f,y=v*h-.5f;int X=(int)floorf(x),Y=(int)floorf(y);float fx=x-X,fy=y-Y;for(int k=0;k<7;k++)o[k]=0;for(int j=0;j<2;j++)for(int i=0;i<2;i++){int a=X+i,b=Y+j;a=a<0?0:a>=w?w-1:a;b=b<0?0:b>=h?h-1:b;float q=(i?fx:1-fx)*(j?fy:1-fy);const float*t=mip[l]+((long)b*w+a)*7;for(int k=0;k<7;k++)o[k]+=q*t[k];}}
static inline float dot(const float*a,const float*b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
static inline void nrm(float*a){float l=sqrtf(dot(a,a))+1e-20f;a[0]/=l;a[1]/=l;a[2]/=l;}
static void sky(const float*d,float r,const float*Lt,float*o){float h=d[1],k=.5f+.5f*h;float up[3]={Lt[3],Lt[4],Lt[5]},dn[3]={Lt[6],Lt[7],Lt[8]};float s=MAX(0,h);float b=powf(s,3+6*(1-r))*1.6f*(1-r*.6f);for(int i=0;i<3;i++)o[i]=dn[i]+(up[i]-dn[i])*k*k*(3-2*k)+up[i]*b;}
/* cam: eye, x axis, y axis, z axis (towards the scene), tan of half the height; Lt: sun colour 3, sky 3, ground 3, sun direction 3, fog colour 3, fog per unit, exposure, shadows on */
void render(int nv,const float*V,int nt,const int*I,int tw,int th,const float*tex,const float*cam,const float*Lt,int W,int H,int ss,float*out,int mode){mips(tw,th,tex);int w=W*ss,h=H*ss;float*zb=malloc(4L*w*h);int*tb=malloc(4L*w*h);float*bc=malloc(8L*w*h);for(long i=0;i<(long)w*h;i++){zb[i]=1e30f;tb[i]=-1;}
 float*S=malloc(12L*nv);const float*E=cam,*X=cam+3,*Y=cam+6,*Z=cam+9;float f=h*.5f/cam[12];for(int i=0;i<nv;i++){float d[3]={V[10L*i]-E[0],V[10L*i+1]-E[1],V[10L*i+2]-E[2]};float z=dot(d,Z);S[3L*i]=w*.5f+f*dot(d,X)/MAX(z,1e-4f);S[3L*i+1]=h*.5f-f*dot(d,Y)/MAX(z,1e-4f);S[3L*i+2]=z;}
 for(int t=0;t<nt;t++){const float*a=S+3L*I[3L*t],*b=S+3L*I[3L*t+1],*c=S+3L*I[3L*t+2];if(a[2]<.01f||b[2]<.01f||c[2]<.01f)continue;float ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(ar)<1e-9f)continue;int x0=MAX(0,(int)floorf(MIN(a[0],MIN(b[0],c[0])))),x1=MIN(w-1,(int)ceilf(MAX(a[0],MAX(b[0],c[0])))),y0=MAX(0,(int)floorf(MIN(a[1],MIN(b[1],c[1])))),y1=MIN(h-1,(int)ceilf(MAX(a[1],MAX(b[1],c[1]))));if(x1-x0>w||y1-y0>h)continue;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f;float u=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/ar,v=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/ar,q=1-u-v;if(u<0||v<0||q<0)continue;float iz=u/a[2]+v/b[2]+q/c[2],z=1/iz;long k=(long)y*w+x;if(z<zb[k]){zb[k]=z;tb[k]=t;bc[2*k]=u/a[2]*z;bc[2*k+1]=v/b[2]*z;}}}
 float*T=malloc(36L*nt);for(int t=0;t<nt;t++)for(int k=0;k<3;k++)memcpy(T+9L*t+3*k,V+10L*I[3L*t+k],12);Bvh B=mk(nt,T);float L[3]={Lt[9],Lt[10],Lt[11]};nrm(L);float px=2*cam[12]/h;
#pragma omp parallel for schedule(dynamic,8)
 for(int yy=0;yy<H;yy++)for(int xx=0;xx<W;xx++){float acc[3]={0,0,0};for(int sy=0;sy<ss;sy++)for(int sx=0;sx<ss;sx++){int x=xx*ss+sx,y=yy*ss+sy;long k=(long)y*w+x;float dir[3];for(int i=0;i<3;i++)dir[i]=Z[i]+X[i]*((x+.5f-w*.5f)/f)-Y[i]*((y+.5f-h*.5f)/f);nrm(dir);float bg[3];{float hv=dir[1];for(int i=0;i<3;i++)bg[i]=Lt[12+i]*(hv>0?1+1.3f*hv:1/(1-1.2f*hv));}
   int t=tb[k];if(t<0){for(int i=0;i<3;i++)acc[i]+=mode==2?0:bg[i];continue;}
   float u=bc[2*k],v=bc[2*k+1],q=1-u-v;const float*a=V+10L*I[3L*t],*b=V+10L*I[3L*t+1],*c=V+10L*I[3L*t+2];float p[3],n[3],uv[2],sh,pt=a[9];for(int i=0;i<3;i++){p[i]=a[i]*u+b[i]*v+c[i]*q;n[i]=a[3+i]*u+b[3+i]*v+c[3+i]*q;}for(int i=0;i<2;i++)uv[i]=a[6+i]*u+b[6+i]*v+c[6+i]*q;sh=a[8]*u+b[8]*v+c[8]*q;nrm(n);
   /* the triangle's own frame: how u and v change over it */float e1[3],e2[3],fn[3];for(int i=0;i<3;i++){e1[i]=b[i]-a[i];e2[i]=c[i]-a[i];}fn[0]=e1[1]*e2[2]-e1[2]*e2[1];fn[1]=e1[2]*e2[0]-e1[0]*e2[2];fn[2]=e1[0]*e2[1]-e1[1]*e2[0];float A2=dot(fn,fn);float gu[3],gv[3],r1[3]={e2[1]*fn[2]-e2[2]*fn[1],e2[2]*fn[0]-e2[0]*fn[2],e2[0]*fn[1]-e2[1]*fn[0]},r2[3]={fn[1]*e1[2]-fn[2]*e1[1],fn[2]*e1[0]-fn[0]*e1[2],fn[0]*e1[1]-fn[1]*e1[0]};float du1=b[6]-a[6],du2=c[6]-a[6],dv1=b[7]-a[7],dv2=c[7]-a[7];for(int i=0;i<3;i++){gu[i]=A2>0?(r1[i]*du1+r2[i]*du2)/A2:0;gv[i]=A2>0?(r1[i]*dv1+r2[i]*dv2)/A2:0;}
   float z=zb[k],mpp=z*px;float lu=sqrtf(dot(gu,gu))*mpp*tw,lv=sqrtf(dot(gv,gv))*mpp*th,lod=log2f(MAX(MAX(lu,lv)*.75f,1e-3f));float s[7];smp(uv[0],uv[1],lod,s);
   if(mode==1){s[0]=s[1]=s[2]=.5f;}
   int back=dot(n,dir)>0;if(back)for(int i=0;i<3;i++)n[i]=-n[i];float gn[3]={n[0],n[1],n[2]};float g[3];for(int i=0;i<3;i++)g[i]=gu[i]*s[3]+gv[i]*s[4];float gd_=dot(g,n);for(int i=0;i<3;i++)n[i]-=g[i]-n[i]*gd_;nrm(n);{float nv_=dot(n,dir);if(nv_>-.02f){for(int i=0;i<3;i++)n[i]-=dir[i]*(nv_+.02f);nrm(n);}}
   float al[3]={s[0],s[1],s[2]},ro=MAX(.04f,s[5]),sp=s[6];int fin=pt==1||pt==2||pt==3||pt==7,eye=pt==4;float thin=fin?sp:0,met=(!fin&&!eye)?MIN(1,sp*2)*.55f:0,glow=(!fin&&!eye)?MAX(0,sp*2-1):0;if(eye)ro=.06f;sh=.45f+.55f*sh;for(int i=0;i<3;i++)al[i]*=sh;
   float sun=1;if(Lt[17]>0){float o[3];float gs=dot(gn,L)>0?1:-1;for(int i=0;i<3;i++)o[i]=p[i]+gn[i]*gs*mpp*1.2f+L[i]*mpp*.5f;if(hit(&B,o,L,.0015f,3,1)>=0)sun=.12f;}
   float nl=dot(n,L),vw[3]={-dir[0],-dir[1],-dir[2]},hf[3]={L[0]+vw[0],L[1]+vw[1],L[2]+vw[2]};nrm(hf);float nh=MAX(0,dot(n,hf)),nV=MAX(.02f,dot(n,vw)),vh=MAX(0,dot(vw,hf));float a2=ro*ro*ro*ro,dd=nh*nh*(a2-1)+1,D=a2/(3.14159f*dd*dd+1e-9f),kq=(ro+1)*(ro+1)/8,Gg=1/((nV*(1-kq)+kq)*(MAX(nl,0.f)*(1-kq)+kq)*4+1e-5f),F=powf(1-vh,5),Fv=powf(1-nV,5);
   float rf[3],e[3],amb[3];for(int i=0;i<3;i++)rf[i]=dir[i]-2*dot(dir,n)*n[i];sky(rf,ro,Lt,e);{float kk=.5f+.5f*n[1];for(int i=0;i<3;i++)amb[i]=Lt[6+i]+(Lt[3+i]-Lt[6+i])*kk;}
   float o3[3];for(int i=0;i<3;i++){float f0=.04f+(al[i]-.04f)*met,df=al[i]*(1-met);float wrap=.12f,di=MAX(0,(nl+wrap)/(1+wrap));o3[i]=df*(Lt[i]*sun*di/3.14159f*1.0f+amb[i])+Lt[i]*sun*MAX(0,nl)*D*Gg*(f0+(1-f0)*F)+e[i]*(f0+(MAX(1-ro,f0)-f0)*Fv)*(.35f+.65f*sh)*(eye?1.6f:1);
     if(thin>0){o3[i]+=al[i]*thin*(Lt[i]*sun*MAX(0,-nl)*.55f/3.14159f+Lt[3+i]*.18f);o3[i]+=(bg[i]-o3[i])*thin*.34f;}if(pt<20)o3[i]+=al[i]*glow*3;else{/* jellyfish: see SEA_FISH in 13m5a */static const float gc[3]={.46f,.30f,1.f};float f3=(1-nV);f3*=f3*f3;o3[i]+=al[i]*.8f*(Lt[i]*sun*MAX(0,-nl)*.22f);float see=pt==20?0:pt==21?1-MIN(1,sp*.85f+.12f):pt==22?.12f:MAX(0,MIN(.8f,1-sp*1.05f)),gw=pt==20?gc[i]*(.05f+.34f*sp+.60f*f3):pt==21?gc[i]*(.05f+.3f*sp):pt==22?al[i]*.55f:(al[i]*.3f+gc[i]*.35f)*.6f*sp;o3[i]+=gw;o3[i]+=(bg[i]-o3[i])*MAX(see,.288f);if(mode==2)o3[i]=MIN(1,sp*.80f+.05f+.62f*f3+Lt[i]*sun*MAX(0,nl)*D*Gg*.04f*.6f);}}
   if(eye){/* the light from above in a wet eye */float up[3]={L[0]*.6f+vw[0]*.1f,L[1]+.2f,L[2]*.6f+vw[2]*.1f};nrm(up);float hl=dot(rf,up);hl=hl>.90f?MIN(1,(hl-.90f)/.03f):0;for(int i=0;i<3;i++)o3[i]+=hl*1.6f;}
   float fg=expf(-z*Lt[15]);for(int i=0;i<3;i++)acc[i]+=mode==2?o3[i]:bg[i]+(o3[i]-bg[i])*fg;}
  for(int i=0;i<3;i++)acc[i]/=ss*ss;if(mode==2){for(int i=0;i<3;i++)out[((long)yy*W+xx)*3+i]=acc[i];continue;}/* ACES as three.js does it, then sRGB */float c[3];for(int i=0;i<3;i++)c[i]=acc[i]*Lt[16]/.6f;float r=.59719f*c[0]+.35458f*c[1]+.04823f*c[2],gg=.07600f*c[0]+.90834f*c[1]+.01566f*c[2],bb=.02840f*c[0]+.13383f*c[1]+.83777f*c[2];float m[3]={r,gg,bb};for(int i=0;i<3;i++)m[i]=(m[i]*(m[i]+.0245786f)-.000090537f)/(m[i]*(.983729f*m[i]+.4329510f)+.238081f);float O[3]={1.60475f*m[0]-.53108f*m[1]-.07367f*m[2],-.10208f*m[0]+1.10813f*m[1]-.00605f*m[2],-.00327f*m[0]-.07276f*m[1]+1.07602f*m[2]};for(int i=0;i<3;i++){float x=MIN(1,MAX(0,O[i]));out[((long)yy*W+xx)*3+i]=x<=.0031308f?12.92f*x:1.055f*powf(x,1/2.4f)-.055f;}}
 free(zb);free(tb);free(bc);free(S);free(T);free(B.nd);free(B.ix);for(int i=0;i<nm;i++)free(mip[i]);}
