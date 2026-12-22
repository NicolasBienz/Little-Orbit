/* corner shadows for points: gcc -O3 -march=native -ffast-math -fopenmp ao.c -o /tmp/ao -lm ; /tmp/ao in.bin out.bin
   in: int nt, int np, int rays, float reach; nt*9 floats (triangles); np*6 floats (point, normal). out: np floats, 1 = open */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef struct{float a[3],e1[3],e2[3],c[3];}Tri;
typedef struct{float lo[3],hi[3];int l,r,s,n;}Node;
static Tri*T;static int*ID;static Node*N;static int nn;static int AX;
static int cmp(const void*a,const void*b){float x=T[*(int*)a].c[AX],y=T[*(int*)b].c[AX];return x<y?-1:x>y;}
static void box(int s,int n,float*lo,float*hi){for(int k=0;k<3;k++){lo[k]=1e9;hi[k]=-1e9;}for(int i=s;i<s+n;i++){Tri*t=T+ID[i];for(int k=0;k<3;k++){float v[3]={t->a[k],t->a[k]+t->e1[k],t->a[k]+t->e2[k]};for(int j=0;j<3;j++){if(v[j]<lo[k])lo[k]=v[j];if(v[j]>hi[k])hi[k]=v[j];}}}}
static int build(int s,int n){int i=nn++;Node*q=N+i;box(s,n,q->lo,q->hi);q->s=s;q->n=n;q->l=q->r=-1;if(n<=4)return i;int ax=0;for(int k=1;k<3;k++)if(q->hi[k]-q->lo[k]>q->hi[ax]-q->lo[ax])ax=k;AX=ax;qsort(ID+s,n,sizeof(int),cmp);int h=n/2;int l=build(s,h),r=build(s+h,n-h);N[i].l=l;N[i].r=r;N[i].n=0;return i;}
static float cast(const float*o,const float*d,float mx){int st[64],sp=0;st[sp++]=0;float best=mx,iv[3]={1/d[0],1/d[1],1/d[2]};
  while(sp){Node*q=N+st[--sp];float t0=0,t1=best;for(int k=0;k<3;k++){float a=(q->lo[k]-o[k])*iv[k],b=(q->hi[k]-o[k])*iv[k];if(a>b){float t=a;a=b;b=t;}if(a>t0)t0=a;if(b<t1)t1=b;}if(t0>t1)continue;
    if(q->n){for(int i=q->s;i<q->s+q->n;i++){Tri*t=T+ID[i];float p[3]={d[1]*t->e2[2]-d[2]*t->e2[1],d[2]*t->e2[0]-d[0]*t->e2[2],d[0]*t->e2[1]-d[1]*t->e2[0]};float det=t->e1[0]*p[0]+t->e1[1]*p[1]+t->e1[2]*p[2];if(fabsf(det)<1e-12f)continue;float inv=1/det,s[3]={o[0]-t->a[0],o[1]-t->a[1],o[2]-t->a[2]};
        float u=(s[0]*p[0]+s[1]*p[1]+s[2]*p[2])*inv;if(u<0||u>1)continue;float c[3]={s[1]*t->e1[2]-s[2]*t->e1[1],s[2]*t->e1[0]-s[0]*t->e1[2],s[0]*t->e1[1]-s[1]*t->e1[0]};float v=(d[0]*c[0]+d[1]*c[1]+d[2]*c[2])*inv;if(v<0||u+v>1)continue;float h=(t->e2[0]*c[0]+t->e2[1]*c[1]+t->e2[2]*c[2])*inv;if(h>1e-5f&&h<best)best=h;}}
    else{st[sp++]=q->l;st[sp++]=q->r;}}return best;}
int main(int ac,char**av){FILE*f=fopen(av[1],"rb");int nt,np,nr;float mx;if(!f||fread(&nt,4,1,f)!=1||fread(&np,4,1,f)!=1||fread(&nr,4,1,f)!=1||fread(&mx,4,1,f)!=1)return 1;float*tr=malloc(nt*36L),*pt=malloc(np*24L);if(fread(tr,36,nt,f)!=(size_t)nt||fread(pt,24,np,f)!=(size_t)np)return 1;fclose(f);
  T=malloc(nt*sizeof(Tri));ID=malloc(nt*4L);N=malloc(2L*nt*sizeof(Node)+64);for(int i=0;i<nt;i++){float*q=tr+i*9;ID[i]=i;for(int k=0;k<3;k++){T[i].a[k]=q[k];T[i].e1[k]=q[3+k]-q[k];T[i].e2[k]=q[6+k]-q[k];T[i].c[k]=(q[k]+q[3+k]+q[6+k])/3;}}build(0,nt);
  float*D=malloc(nr*12L),*out=malloc(np*4L);for(int k=0;k<nr;k++){float u=(k+.5f)/nr,r=sqrtf(u),a=k*2.39996f;D[k*3]=r*cosf(a);D[k*3+1]=r*sinf(a);D[k*3+2]=sqrtf(1-u);}
#pragma omp parallel for schedule(dynamic,256)
  for(int i=0;i<np;i++){float*p=pt+i*6,*n=p+3,x[3],y[3];float s=n[2]>=0?1:-1,a=-1/(s+n[2]),b=n[0]*n[1]*a;x[0]=1+s*n[0]*n[0]*a;x[1]=s*b;x[2]=-s*n[0];y[0]=b;y[1]=s+n[1]*n[1]*a;y[2]=-n[1];float o[3]={p[0]+n[0]*.006f,p[1]+n[1]*.006f,p[2]+n[2]*.006f},h=0;
    for(int k=0;k<nr;k++){float*d=D+k*3,w[3];for(int j=0;j<3;j++)w[j]=x[j]*d[0]+y[j]*d[1]+n[j]*d[2]+1e-9f;float t=cast(o,w,mx);if(t<mx)h+=powf(1-t/mx,.6f);}out[i]=1-h/nr;}
  f=fopen(av[2],"wb");fwrite(out,4,np,f);fclose(f);return 0;}
