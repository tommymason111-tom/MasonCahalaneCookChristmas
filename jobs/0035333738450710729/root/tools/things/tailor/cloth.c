// The tailor's needle and scales: hanging cloth (small-step position based), and looking at it: what's in shade, what can be seen, pictures.
//   gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC cloth.c -o cloth.so -lm        (tailor.py builds it by itself)
#include <math.h>
#include <stdlib.h>
#include <string.h>
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define MIN(a, b) ((a) < (b) ? (a) : (b))

// n points x (3 each), inverse weights w (0: held), ne links e (rest lengths r, softness c); caps: hangers (two ends and how thick); boxes: a pair of planes for each point's own garment
// (lo..hi in x, y, z); goal: where the held ones are going by the end of the run; thick: how near two bits of cloth come
void hang(int n, float *x, float *v, const float *w, const float *goal, int ne, const int *e, const float *r, const float *c, int nc, const float *caps, const float *box, int steps, int sub, float dt, float drag, const float *thick, const float *slack) {
  float h = dt / sub, *p = malloc(n * 12), *x0 = malloc(n * 12); int cap = n * 24, *pair = malloc(cap * 8), np = 0; float *pr = malloc(cap * 4); memcpy(x0, x, n * 12);
  float T = 0; for (int i = 0; i < n; i++) T = MAX(T, thick[i]); float cell = T * 1.6f; int H = 1; while (H < n * 2) H <<= 1; int *head = malloc((H + 1) * 4), *next = malloc(n * 4);
  // (linked points are never asked to be further apart than their link)
  int *deg = calloc(n + 1, 4); for (int k = 0; k < ne; k++) { deg[e[2 * k]]++; deg[e[2 * k + 1]]++; } int *off = malloc((n + 1) * 4), a = 0; for (int i = 0; i <= n; i++) { off[i] = a; a += i < n ? deg[i] : 0; } int *adj = malloc(a * 4 + 4); float *adr = malloc(a * 4 + 4); int *at = malloc(n * 4); memcpy(at, off, n * 4);
  for (int k = 0; k < ne; k++) { int i = e[2 * k], j = e[2 * k + 1]; adj[at[i]] = j; adr[at[i]++] = r[k]; adj[at[j]] = i; adr[at[j]++] = r[k]; }
  for (int s = 0; s < steps; s++) {
    // who's near whom
    memset(head, 255, H * 4); np = 0;
#define KEY(X, Y, Z) (((unsigned)((X) * 73856093) ^ (unsigned)((Y) * 19349663) ^ (unsigned)((Z) * 83492791)) & (H - 1))
    for (int i = 0; i < n; i++) { int X = floorf(x[3 * i] / cell), Y = floorf(x[3 * i + 1] / cell), Z = floorf(x[3 * i + 2] / cell);
      for (int dx = -1; dx <= 1; dx++) for (int dy = -1; dy <= 1; dy++) for (int dz = -1; dz <= 1; dz++) for (int j = head[KEY(X + dx, Y + dy, Z + dz)]; j >= 0; j = next[j]) {
        float a0 = x[3 * i] - x[3 * j], a1 = x[3 * i + 1] - x[3 * j + 1], a2 = x[3 * i + 2] - x[3 * j + 2], d = a0 * a0 + a1 * a1 + a2 * a2, t = 0.5f * (thick[i] + thick[j]); if (d > t * t * 2.2f || (w[i] == 0 && w[j] == 0)) continue;
        for (int q = off[i]; q < off[i + 1]; q++) if (adj[q] == j) { t = MIN(t, adr[q] * 0.9f); break; } int dup = 0; for (int q = np - 1; q >= 0 && pair[2 * q] == i; q--) if (pair[2 * q + 1] == j) { dup = 1; break; } if (dup) continue;
        if (np == cap) { cap *= 2; pair = realloc(pair, cap * 8); pr = realloc(pr, cap * 4); } pair[2 * np] = i; pair[2 * np + 1] = j; pr[np++] = t; }
      int k = KEY(X, Y, Z); next[i] = head[k]; head[k] = i; }
    for (int u = 0; u < sub; u++) { float K = MIN(1, (s * sub + u + 1.0f) / (steps * sub * 0.6f)); K = K * K * (3 - 2 * K);
      for (int i = 0; i < n; i++) { if (w[i] == 0) { for (int k = 0; k < 3; k++) p[3 * i + k] = x0[3 * i + k] + (goal[3 * i + k] - x0[3 * i + k]) * K; continue; }
        v[3 * i + 1] -= 9.81f * h; for (int k = 0; k < 3; k++) { float q = v[3 * i + k]; q = MAX(-2.5f, MIN(2.5f, q)); p[3 * i + k] = x[3 * i + k] + q * h; } }
      for (int k = 0; k < ne; k++) { int i = e[2 * k], j = e[2 * k + 1]; float wi = w[i], wj = w[j], W = wi + wj; if (W == 0) continue; float d0 = p[3 * i] - p[3 * j], d1 = p[3 * i + 1] - p[3 * j + 1], d2 = p[3 * i + 2] - p[3 * j + 2], L = sqrtf(d0 * d0 + d1 * d1 + d2 * d2) + 1e-9f, C = L - r[k]; if (slack[k] > 0 && C < 0 && C > -slack[k] * r[k]) continue; if (slack[k] < 0 && C < 0) continue;
        float f = -C / (W + c[k] / (h * h)) / L; p[3 * i] += wi * f * d0; p[3 * i + 1] += wi * f * d1; p[3 * i + 2] += wi * f * d2; p[3 * j] -= wj * f * d0; p[3 * j + 1] -= wj * f * d1; p[3 * j + 2] -= wj * f * d2; }
      for (int k = 0; k < np; k++) { int i = pair[2 * k], j = pair[2 * k + 1]; float d0 = p[3 * i] - p[3 * j], d1 = p[3 * i + 1] - p[3 * j + 1], d2 = p[3 * i + 2] - p[3 * j + 2], L2 = d0 * d0 + d1 * d1 + d2 * d2, t = pr[k]; if (L2 >= t * t || L2 < 1e-12f) continue; float L = sqrtf(L2), W = w[i] + w[j]; if (W == 0) continue; float f = 0.8f * (t - L) / W / L;
        p[3 * i] += w[i] * f * d0; p[3 * i + 1] += w[i] * f * d1; p[3 * i + 2] += w[i] * f * d2; p[3 * j] -= w[j] * f * d0; p[3 * j + 1] -= w[j] * f * d1; p[3 * j + 2] -= w[j] * f * d2;
        // (they rub: what slides past slows)
        float m0 = (p[3 * i] - x[3 * i]) - (p[3 * j] - x[3 * j]), m1 = (p[3 * i + 1] - x[3 * i + 1]) - (p[3 * j + 1] - x[3 * j + 1]), m2 = (p[3 * i + 2] - x[3 * i + 2]) - (p[3 * j + 2] - x[3 * j + 2]), g = 0.12f / W; p[3 * i] -= g * w[i] * m0; p[3 * i + 1] -= g * w[i] * m1; p[3 * i + 2] -= g * w[i] * m2; p[3 * j] += g * w[j] * m0; p[3 * j + 1] += g * w[j] * m1; p[3 * j + 2] += g * w[j] * m2; }
      for (int i = 0; i < n; i++) { if (w[i] == 0) continue; float *q = p + 3 * i, *o = x + 3 * i;
        for (int k = 0; k < nc; k++) { const float *A = caps + 8 * k; if (A[7] >= 0 && A[7] != box[7 * i + 6]) continue; float b0 = A[3] - A[0], b1 = A[4] - A[1], b2 = A[5] - A[2], t = ((q[0] - A[0]) * b0 + (q[1] - A[1]) * b1 + (q[2] - A[2]) * b2) / (b0 * b0 + b1 * b1 + b2 * b2 + 1e-9f); t = MAX(0, MIN(1, t)); float d0 = q[0] - A[0] - t * b0, d1 = q[1] - A[1] - t * b1, d2 = q[2] - A[2] - t * b2, L = sqrtf(d0 * d0 + d1 * d1 + d2 * d2) + 1e-9f, R = A[6] + 0.5f * thick[i]; if (L < R) { float f = (R - L) / L; q[0] += f * d0; q[1] += f * d1; q[2] += f * d2; for (int m = 0; m < 3; m++) q[m] -= 0.5f * (q[m] - o[m]); } }
        for (int m = 0; m < 3; m++) { float lo = box[7 * i + 2 * m], hi = box[7 * i + 2 * m + 1]; if (q[m] < lo) { q[m] = lo; for (int z = 0; z < 3; z++) if (z != m) q[z] -= 0.25f * (q[z] - o[z]); } else if (q[m] > hi) q[m] = hi; } }
      float D = powf(drag, h); for (int i = 0; i < 3 * n; i++) { v[i] = (p[i] - x[i]) / h * D; x[i] = p[i]; } }
  }
  free(p); free(x0); free(pair); free(pr); free(head); free(next); free(deg); free(off); free(adj); free(adr); free(at);
}

// how far towards the eye (z) the nearest thing is, for every dot: x (3 each: across, down, nearness, in dots), triangles t. id: which triangle (or NULL); bc: whereabouts in it
void near_(const float *x, int nt, const int *t, int W, int H, float *Z, int *id, float *bc) {
  for (int k = 0; k < nt; k++) { const float *a = x + 3 * t[3 * k], *b = x + 3 * t[3 * k + 1], *c = x + 3 * t[3 * k + 2]; float A = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (fabsf(A) < 1e-9f) continue;
    int x0 = MAX(0, (int)ceilf(MIN(a[0], MIN(b[0], c[0])) - 0.5f)), x1 = MIN(W - 1, (int)floorf(MAX(a[0], MAX(b[0], c[0])) - 0.5f)), y0 = MAX(0, (int)ceilf(MIN(a[1], MIN(b[1], c[1])) - 0.5f)), y1 = MIN(H - 1, (int)floorf(MAX(a[1], MAX(b[1], c[1])) - 0.5f));
    for (int y = y0; y <= y1; y++) for (int X = x0; X <= x1; X++) { float px = X + 0.5f, py = y + 0.5f, u = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / A, v = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / A; if (u < -1e-5f || v < -1e-5f || u + v > 1.00001f) continue;
      float z = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]); int q = y * W + X; if (z > Z[q]) { Z[q] = z; if (id) { id[q] = k; bc[2 * q] = u; bc[2 * q + 1] = v; } } } }
}
// how much of the sky (nd directions d, each worth dw) reaches nq places (q, facing qn; 0: any way); mm: the size of a dot, in metres. seen: how many of the directions see it
void sky(int nv, const float *x, int nt, const int *t, int nq, const float *q, const float *qn, int nd, const float *d, const float *dw, float mm, float eps, float *out, int *seen, int cull) {      // (cull: what's facing away from you isn't there, as in the game)
  float *sum = calloc(nq, 4); memset(out, 0, nq * 4); if (seen) memset(seen, 0, nq * 4);
#pragma omp parallel for schedule(dynamic)
  for (int k = 0; k < nd; k++) { const float *D = d + 3 * k; float u[3], v[3]; if (fabsf(D[1]) < 0.9f) { u[0] = D[2]; u[1] = 0; u[2] = -D[0]; } else { u[0] = 1; u[1] = 0; u[2] = 0; float s = D[0]; u[0] -= s * D[0]; u[1] -= s * D[1]; u[2] -= s * D[2]; } float l = 1 / sqrtf(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]); u[0] *= l; u[1] *= l; u[2] *= l; v[0] = D[1] * u[2] - D[2] * u[1]; v[1] = D[2] * u[0] - D[0] * u[2]; v[2] = D[0] * u[1] - D[1] * u[0];
    float *p = malloc(nv * 12), lo[2] = {1e9, 1e9}, hi[2] = {-1e9, -1e9}; for (int i = 0; i < nv; i++) { const float *a = x + 3 * i; float X = (a[0] * u[0] + a[1] * u[1] + a[2] * u[2]) / mm, Y = (a[0] * v[0] + a[1] * v[1] + a[2] * v[2]) / mm; p[3 * i] = X; p[3 * i + 1] = Y; p[3 * i + 2] = a[0] * D[0] + a[1] * D[1] + a[2] * D[2]; lo[0] = MIN(lo[0], X); lo[1] = MIN(lo[1], Y); hi[0] = MAX(hi[0], X); hi[1] = MAX(hi[1], Y); }
    int W = hi[0] - lo[0] + 3, H = hi[1] - lo[1] + 3; for (int i = 0; i < nv; i++) { p[3 * i] -= lo[0] - 1; p[3 * i + 1] -= lo[1] - 1; } float *Z = malloc(W * H * 4); for (int i = 0; i < W * H; i++) Z[i] = -1e9; if (cull) { int *f = malloc(nt * 12), m = 0; for (int i = 0; i < nt; i++) { const float *a = p + 3 * t[3 * i], *b = p + 3 * t[3 * i + 1], *c = p + 3 * t[3 * i + 2]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) { f[3 * m] = t[3 * i]; f[3 * m + 1] = t[3 * i + 1]; f[3 * m + 2] = t[3 * i + 2]; m++; } } near_(p, m, f, W, H, Z, NULL, NULL); free(f); } else near_(p, nt, t, W, H, Z, NULL, NULL);
    for (int i = 0; i < nq; i++) { const float *a = q + 3 * i, *m = qn + 3 * i; float c = m[0] * D[0] + m[1] * D[1] + m[2] * D[2]; int any = m[0] == 0 && m[1] == 0 && m[2] == 0; if (any) c = 1; if (c <= 0.02f) continue; float W1 = c * dw[k];
#pragma omp atomic
      sum[i] += W1;
      float X = (a[0] * u[0] + a[1] * u[1] + a[2] * u[2]) / mm - lo[0] + 1, Y = (a[0] * v[0] + a[1] * v[1] + a[2] * v[2]) / mm - lo[1] + 1, z = a[0] * D[0] + a[1] * D[1] + a[2] * D[2]; int ix = X, iy = Y, ok = 1; if (ix >= 0 && iy >= 0 && ix < W && iy < H) ok = Z[iy * W + ix] < z + eps;
      if (ok) {
#pragma omp atomic
        out[i] += W1;
        if (seen) {
#pragma omp atomic
          seen[i]++; } } }
    free(p); free(Z); }
  for (int i = 0; i < nq; i++) out[i] = sum[i] > 0 ? out[i] / sum[i] : 0; free(sum);
}
