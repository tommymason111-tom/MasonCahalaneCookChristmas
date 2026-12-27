// The heavy sums for autokit.py (it builds this itself, with cc): what a ray meets, how much sky a spot can see, how far a dot is from a line, and triangles laid out on a picture.
// Points and triangles come as plain lists of floats. cc -O3 -march=native -fopenmp -shared -fPIC ray.c -o ray.so -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float lo[3], hi[3]; int a, n; } Box;      // (n > 0: that many triangles from a; n = 0: its two halves are a and a + 1)
typedef struct { Box *b; int nb, nt; float *t; int *id; } Tree;      // t: nine a triangle: a corner, and the two edges from it
static float *C; static int AX; static int by(const void *p, const void *q) { float a = C[*(int *)p * 3 + AX], b = C[*(int *)q * 3 + AX]; return a < b ? -1 : a > b; }
static void fit(Box *b, const float *T, const int *id) { for (int k = 0; k < 3; k++) { b->lo[k] = 1e30f; b->hi[k] = -1e30f; } for (int i = b->a; i < b->a + b->n; i++) for (int c = 0; c < 3; c++) for (int k = 0; k < 3; k++) { float v = T[id[i] * 9 + c * 3 + k]; if (v < b->lo[k]) b->lo[k] = v; if (v > b->hi[k]) b->hi[k] = v; } }
Tree *grow(const float *T, int n) {
  Tree *R = malloc(sizeof(Tree)); R->b = malloc(sizeof(Box) * (2 * n + 2)); R->id = malloc(sizeof(int) * n); R->t = malloc(sizeof(float) * 9 * n); R->nt = n; C = malloc(sizeof(float) * 3 * n);
  for (int i = 0; i < n; i++) { R->id[i] = i; for (int k = 0; k < 3; k++) C[i * 3 + k] = T[i * 9 + k] + T[i * 9 + 3 + k] + T[i * 9 + 6 + k]; }
  R->nb = 1; R->b[0].a = 0; R->b[0].n = n; fit(R->b, T, R->id);
  for (int q = 0; q < R->nb; q++) { Box *b = &R->b[q]; if (b->n <= 4) continue; int ax = 0; float w = -1; float lo[3] = {1e30f, 1e30f, 1e30f}, hi[3] = {-1e30f, -1e30f, -1e30f}; for (int i = b->a; i < b->a + b->n; i++) for (int k = 0; k < 3; k++) { float v = C[R->id[i] * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
    for (int k = 0; k < 3; k++) if (hi[k] - lo[k] > w) { w = hi[k] - lo[k]; ax = k; } if (w <= 0) continue; AX = ax; qsort(R->id + b->a, b->n, sizeof(int), by); int h = b->n / 2, a = b->a, m = b->n; b->a = R->nb; b->n = 0; Box *l = &R->b[R->nb], *r = l + 1; l->a = a; l->n = h; r->a = a + h; r->n = m - h; fit(l, T, R->id); fit(r, T, R->id); R->nb += 2; }
  for (int i = 0; i < n; i++) { const float *t = T + R->id[i] * 9; for (int k = 0; k < 3; k++) { R->t[i * 9 + k] = t[k]; R->t[i * 9 + 3 + k] = t[3 + k] - t[k]; R->t[i * 9 + 6 + k] = t[6 + k] - t[k]; } } free(C); return R; }
void fell(Tree *R) { free(R->b); free(R->id); free(R->t); free(R); }
// the nearest thing along a ray (or anything at all: any); gives which place in the list, and u, v across it
static int hit(const Tree *R, const float *o, const float *d, float *tm, float *uv, int any) {
  float iv[3]; for (int k = 0; k < 3; k++) iv[k] = 1.0f / (fabsf(d[k]) < 1e-12f ? 1e-12f : d[k]); int st[64], n = 0, got = -1; st[n++] = 0;
  while (n) { const Box *b = &R->b[st[--n]]; float t0 = 0, t1 = *tm; for (int k = 0; k < 3; k++) { float a = (b->lo[k] - o[k]) * iv[k], c = (b->hi[k] - o[k]) * iv[k]; if (a > c) { float s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; } if (t0 > t1 * 1.00001f) continue;
    if (!b->n) { st[n++] = b->a; st[n++] = b->a + 1; continue; }
    for (int i = b->a; i < b->a + b->n; i++) { const float *t = R->t + i * 9, *e = t + 3, *f = t + 6; float p0 = d[1] * f[2] - d[2] * f[1], p1 = d[2] * f[0] - d[0] * f[2], p2 = d[0] * f[1] - d[1] * f[0], det = e[0] * p0 + e[1] * p1 + e[2] * p2; if (fabsf(det) < 1e-14f) continue; float q = 1 / det, s0 = o[0] - t[0], s1 = o[1] - t[1], s2 = o[2] - t[2], u = (s0 * p0 + s1 * p1 + s2 * p2) * q; if (u < -1e-6f || u > 1.000001f) continue;
      float r0 = s1 * e[2] - s2 * e[1], r1 = s2 * e[0] - s0 * e[2], r2 = s0 * e[1] - s1 * e[0], v = (d[0] * r0 + d[1] * r1 + d[2] * r2) * q; if (v < -1e-6f || u + v > 1.000002f) continue; float w = (f[0] * r0 + f[1] * r1 + f[2] * r2) * q; if (w > 1e-6f && w < *tm) { *tm = w; got = i; if (uv) { uv[0] = u; uv[1] = v; } if (any) return got; } } }
  return got; }
void shoot(const Tree *R, int n, const float *O, const float *D, float *t, int *id, float *uv) {
#pragma omp parallel for schedule(dynamic, 256)
  for (int i = 0; i < n; i++) { int g = hit(R, O + i * 3, D + i * 3, t + i, uv + i * 2, 0); id[i] = g < 0 ? -1 : R->id[g]; } }
// how much light gets to a spot from all round (1: nothing in the way): the sky and the road let it by, the road under the car (hx by hy, half its size) hardly any, and the car itself (self) not much
void light(const Tree *R, int n, const float *P, const float *N, int rays, float far_, float hx, float hy, float self, float *out) {
#pragma omp parallel for schedule(dynamic, 64)
  for (int i = 0; i < n; i++) { const float *p = P + i * 3, *m = N + i * 3; float a[3], b[3], h[3] = {0, 0, 0}; h[fabsf(m[0]) < 0.6f ? 0 : 1] = 1; a[0] = m[1] * h[2] - m[2] * h[1]; a[1] = m[2] * h[0] - m[0] * h[2]; a[2] = m[0] * h[1] - m[1] * h[0]; float l = 1 / sqrtf(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); for (int k = 0; k < 3; k++) a[k] *= l; b[0] = m[1] * a[2] - m[2] * a[1]; b[1] = m[2] * a[0] - m[0] * a[2]; b[2] = m[0] * a[1] - m[1] * a[0];
    unsigned s = 2166136261u ^ (unsigned)(i * 16777619); s ^= s >> 13; s *= 1274126177u; float j0 = (s & 0xffff) / 65536.0f, j1 = (s >> 16) / 65536.0f, sum = 0; float o[3]; for (int k = 0; k < 3; k++) o[k] = p[k] + m[k] * 0.0006f;
    for (int r = 0; r < rays; r++) { float u = (r + j0) / rays, v = fmodf(r * 0.61803399f + j1, 1.0f) * 6.2831853f, q = sqrtf(u), c = cosf(v) * q, z = sinf(v) * q, w = sqrtf(1 - u), d[3]; for (int k = 0; k < 3; k++) d[k] = a[k] * c + b[k] * z + m[k] * w; float t = far_; if (hx > 0 && d[2] < -1e-4f) { float g = -o[2] / d[2]; if (g < t && g > 0) t = g; } float t0 = t; if (hit(R, o, d, &t, 0, 1) >= 0) sum += self; else if (hx > 0 && d[2] < -1e-4f && o[2] < 1.2f) { float g = -o[2] / d[2], ex = fabsf(o[0] + d[0] * g) - hx, ey = fabsf(o[1] + d[1] * g) - hy, e = ex > ey ? ex : ey; e = (e + 0.1f) / 0.5f; e = e < 0 ? 0 : e > 1 ? 1 : e; sum += 0.10f + 0.90f * e * e * (3 - 2 * e); } else sum += 1; }
    out[i] = sum / rays; } }
// how far each dot is from the nearest of these straight lines (x0, y0, x1, y1 each), no further than most
void away(int n, const float *Q, int m, const float *L, float most, float *out) {
#pragma omp parallel for schedule(static, 1024)
  for (int i = 0; i < n; i++) { float x = Q[i * 2], y = Q[i * 2 + 1], b = most * most; for (int j = 0; j < m; j++) { const float *l = L + j * 4; float ex = l[2] - l[0], ey = l[3] - l[1], px = x - l[0], py = y - l[1], e = ex * ex + ey * ey, t = e > 0 ? (px * ex + py * ey) / e : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; px -= ex * t; py -= ey * t; float d = px * px + py * py; if (d < b) b = d; } out[i] = sqrtf(b); } }
// which dots are inside an outline (its lines, any order; holes count as holes)
void within(int n, const float *Q, int m, const float *L, unsigned char *out) {
#pragma omp parallel for schedule(static, 1024)
  for (int i = 0; i < n; i++) { float x = Q[i * 2], y = Q[i * 2 + 1]; int c = 0; for (int j = 0; j < m; j++) { const float *l = L + j * 4; if ((l[1] > y) != (l[3] > y) && x < (l[2] - l[0]) * (y - l[1]) / (l[3] - l[1]) + l[0]) c ^= 1; } out[i] = c; } }
// triangles laid on a picture w across, h down (their corners in dots): which one's at each dot, and the shares of its three corners. The dots just outside an edge are given the nearest one too (grow: how far)
void lay(int n, const float *U, int w, int h, float grow_, int *id, float *bc) {
  for (int t = 0; t < n; t++) { const float *a = U + t * 6, *b = a + 2, *c = a + 4; float ar = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (fabsf(ar) < 1e-9f) continue; float x0 = fminf(a[0], fminf(b[0], c[0])) - grow_, x1 = fmaxf(a[0], fmaxf(b[0], c[0])) + grow_, y0 = fminf(a[1], fminf(b[1], c[1])) - grow_, y1 = fmaxf(a[1], fmaxf(b[1], c[1])) + grow_; float la = hypotf(c[0] - b[0], c[1] - b[1]), lb = hypotf(a[0] - c[0], a[1] - c[1]), lc = hypotf(b[0] - a[0], b[1] - a[1]), A = fabsf(ar);
    for (int y = (int)fmaxf(0, floorf(y0)); y <= y1 && y < h; y++) for (int x = (int)fmaxf(0, floorf(x0)); x <= x1 && x < w; x++) { float X = x + 0.5f, Y = y + 0.5f, u = ((b[0] - X) * (c[1] - Y) - (c[0] - X) * (b[1] - Y)) / ar, v = ((c[0] - X) * (a[1] - Y) - (a[0] - X) * (c[1] - Y)) / ar, q = 1 - u - v, out = fmaxf(-u * A / la, fmaxf(-v * A / lb, -q * A / lc)); if (out > grow_) continue; int k = y * w + x; float was = id[k] < 0 ? 1e9f : bc[k * 4 + 3]; if (out < 0) out = 0; if (out >= was) continue; id[k] = t; bc[k * 4] = u; bc[k * 4 + 1] = v; bc[k * 4 + 2] = q; bc[k * 4 + 3] = out; } } }
