// a little picture-maker for the sculpts: z-buffer, 2x2 supersampled, lit the way the wood's shader lights them
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V; 
static inline float dot(const float *a, const float *b) { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
static inline void nrm(float *a) { float l = sqrtf(dot(a,a)); if (l > 1e-9f) { a[0]/=l; a[1]/=l; a[2]/=l; } }
static inline float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float sst(float a, float b, float x) { float t = clampf((x-a)/(b-a),0,1); return t*t*(3-2*t); }
static float h3(float x, float y, float z) { float s = sinf(x*12.9898f+y*78.233f+z*37.719f)*43758.5453f; return s - floorf(s); }
static float n3(float x, float y, float z) { float ix=floorf(x), iy=floorf(y), iz=floorf(z), fx=x-ix, fy=y-iy, fz=z-iz; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy); fz=fz*fz*(3-2*fz);
  float a=0; for (int i=0;i<8;i++) { float w=((i&1)?fx:1-fx)*((i&2)?fy:1-fy)*((i&4)?fz:1-fz); a+=w*h3(ix+(i&1),iy+((i>>1)&1),iz+((i>>2)&1)); } return a; }
static void shade(const float *p, float *n, const float *c, float ao, float mat, const float *fl, const float *eye, float *o) {
  float v[3]={eye[0]-p[0],eye[1]-p[1],eye[2]-p[2]}; nrm(v); nrm(n); float col[3]={c[0],c[1],c[2]}; int m=(int)(mat+0.5f); float gloss=0.05f, pw=12;
  if (m==1) { float f[3]={fl[0],fl[1],fl[2]}; nrm(f); float al=dot(p,f), q[3]; for(int i=0;i<3;i++) q[i]=(p[i]-f[i]*al*0.88f); float a=n3(q[0]*330,q[1]*330,q[2]*330), b=n3(q[0]*120+7,q[1]*120,q[2]*120+3); float k=0.62f+0.50f*a+0.28f*b; for(int i=0;i<3;i++) col[i]*=k; for (int i=0;i<3;i++) n[i]+=f[i]*(a-0.5f)*0.55f; nrm(n); gloss=0.05f; }
  else if (m==2) { float a=n3(p[0]*260,p[1]*260,p[2]*260); for(int i=0;i<3;i++) col[i]*=0.88f+0.24f*a; gloss=0.02f; }
  else if (m==3) { gloss=0.9f; pw=120; } else if (m==4) { gloss=0.6f; pw=40; } else if (m==5) { gloss=0.5f; pw=30; }
  float L[3]={0.45f,0.75f,0.62f}; nrm(L); float L2[3]={-0.7f,0.25f,0.35f}; nrm(L2); float nl=clampf(dot(n,L)*0.85f+0.15f,0,1), n2=clampf(dot(n,L2)*0.8f+0.2f,0,1), hs=n[1]*0.5f+0.5f, ndv=clampf(dot(n,v),0,1), rim=powf(1-ndv,3)*(m==1?0.5f:0.22f);
  float h[3]={L[0]+v[0],L[1]+v[1],L[2]+v[2]}; nrm(h); float sp=powf(clampf(dot(n,h),0,1),pw)*gloss; float A[3]={0.30f+0.12f*hs,0.34f+0.20f*hs,0.44f+0.28f*hs}, M[3]={1.05f,0.98f,0.88f}, W[3]={0.62f,0.40f,0.20f};
  for (int i=0;i<3;i++) { float x=col[i]*(A[i]*ao+M[i]*nl*(0.4f+0.6f*ao)+W[i]*n2*ao)+sp+rim*(0.5f+0.5f*col[i])*ao*0.7f; if (m==6) x=c[i]*1.6f; x=x*(1+x*0.10f)/(1+x*0.45f)*1.18f; o[i]=x; } }
void raster(int nv, const float *P, const float *N, const float *C, const float *A, const float *M, const float *FL, int nf, const int *F, const float *eye, const float *at, float fov, int W, int H, float *out) {
  float f[3]={at[0]-eye[0],at[1]-eye[1],at[2]-eye[2]}; nrm(f); float up[3]={0,1,0}, r[3]={f[1]*up[2]-f[2]*up[1],f[2]*up[0]-f[0]*up[2],f[0]*up[1]-f[1]*up[0]}; nrm(r); float u[3]={r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]}; float s=(H/2.0f)/tanf(fov*0.00872665f);
  float *S=malloc(nv*3*sizeof(float)), *Z=malloc(W*H*sizeof(float)); int *I=malloc(W*H*sizeof(int)); for (int i=0;i<W*H;i++) { Z[i]=1e9; I[i]=-1; }
  for (int i=0;i<nv;i++) { float d[3]={P[i*3]-eye[0],P[i*3+1]-eye[1],P[i*3+2]-eye[2]}; float z=dot(d,f); S[i*3]=W/2.0f+dot(d,r)/z*s; S[i*3+1]=H/2.0f-dot(d,u)/z*s; S[i*3+2]=z; }
  for (int t=0;t<nf;t++) { const float *a=S+F[t*3]*3,*b=S+F[t*3+1]*3,*c=S+F[t*3+2]*3; if (a[2]<0.01f||b[2]<0.01f||c[2]<0.01f) continue; float ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]); if (fabsf(ar)<1e-9f) continue; if (ar>0) continue;
    int x0=(int)fmaxf(0,floorf(fminf(a[0],fminf(b[0],c[0])))), x1=(int)fminf(W-1,ceilf(fmaxf(a[0],fmaxf(b[0],c[0])))), y0=(int)fmaxf(0,floorf(fminf(a[1],fminf(b[1],c[1])))), y1=(int)fminf(H-1,ceilf(fmaxf(a[1],fmaxf(b[1],c[1]))));
    for (int y=y0;y<=y1;y++) for (int x=x0;x<=x1;x++) { float px=x+0.5f,py=y+0.5f, w0=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/ar, w1=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/ar, w2=1-w0-w1; if (w0<0||w1<0||w2<0) continue; float z=1/(w0/a[2]+w1/b[2]+w2/c[2]); if (z<Z[y*W+x]) { Z[y*W+x]=z; I[y*W+x]=t; } } }
  for (int y=0;y<H;y++) for (int x=0;x<W;x++) { int k=y*W+x,t=I[k]; float *o=out+k*3; if (t<0) { float g=0.42f+0.25f*y/H; o[0]=g*0.72f; o[1]=g*0.82f; o[2]=g; continue; } int ia=F[t*3],ib=F[t*3+1],ic=F[t*3+2]; const float *a=S+ia*3,*b=S+ib*3,*c=S+ic*3; float ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),px=x+0.5f,py=y+0.5f; float w0=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/ar/a[2]*Z[k], w1=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/ar/b[2]*Z[k], w2=1-w0-w1;
    float p[3],n[3],cc[3],fl[3]; for (int i=0;i<3;i++) { p[i]=w0*P[ia*3+i]+w1*P[ib*3+i]+w2*P[ic*3+i]; n[i]=w0*N[ia*3+i]+w1*N[ib*3+i]+w2*N[ic*3+i]; cc[i]=w0*C[ia*3+i]+w1*C[ib*3+i]+w2*C[ic*3+i]; fl[i]=w0*FL[ia*3+i]+w1*FL[ib*3+i]+w2*FL[ic*3+i]; } shade(p,n,cc,w0*A[ia]+w1*A[ib]+w2*A[ic],M[ia],fl,eye,o); }
  free(S); free(Z); free(I); }
