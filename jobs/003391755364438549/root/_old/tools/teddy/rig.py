# TEDDY, STEP 2 OF 3: his bones, and which of them each bit of him goes with.
#   rig.py <work folder>          (reads shape.npz and eyes.json from shape.py; writes rig.npz and bones.json)
# Everything's in the model's own measures here (forward +x, up +y, his right +z, 0.74 tall).
import sys, json, math, numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import splu
W = sys.argv[1]; Z = np.load(W + '/shape.npz'); V, F, T = Z['V'], Z['F'], Z['T']; tag = {k[4:]: Z[k] for k in Z.files if k.startswith('tag_')}; EYE = json.load(open(W + '/eyes.json')); n = len(V)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# name, what it hangs from, where it turns
B = [('hips', None, (-.225, .455, 0)), ('sp1', 'hips', (-.14, .47, 0)), ('sp2', 'sp1', (-.05, .47, 0)), ('chest', 'sp2', (.04, .455, 0)), ('ribs', 'chest', (.03, .38, 0)), ('neck1', 'chest', (.15, .455, 0)), ('neck2', 'neck1', (.20, .515, 0)), ('head', 'neck2', (.25, .575, 0)),
     ('jaw', 'head', (.345, .543, 0)), ('tongue1', 'jaw', (.374, .513, 0)), ('tongue2', 'tongue1', (.402, .514, 0)), ('tongue3', 'tongue2', (.430, .5145, 0)), ('nose', 'head', (.462, .555, 0)),
     ('tail1', 'hips', (-.322, .470, -.012)), ('tail2', 'tail1', (-.355, .415, -.014)), ('tail3', 'tail2', (-.380, .350, -.018)), ('tail4', 'tail3', (-.408, .290, -.020)), ('tail5', 'tail4', (-.445, .250, -.018))]
for s, z in (('L', -1), ('R', 1)):
    e = EYE['eye' + s]; f = {'L': dict(fz=.091, tz=.105, hz=.084, qz=.098), 'R': dict(fz=.084, tz=.098, hz=.077, qz=.086)}[s]
    B += [('ear1' + s, 'head', (.275, .662, .082 * z)), ('ear2' + s, 'ear1' + s, (.280, .610, .108 * z)), ('ear3' + s, 'ear2' + s, (.285, .562, .110 * z)),
          ('eye' + s, 'head', tuple(e['c'])), ('lidh' + s, 'head', tuple(e['c'])), ('lidu' + s, 'head', tuple(e['c'])), ('lidl' + s, 'head', tuple(e['c'])), ('brow' + s, 'head', (.400, .660, .045 * z)),
          ('scap' + s, 'chest', (.125, .445, .080 * z)), ('farm' + s, 'scap' + s, (.200, .345, .092 * z)), ('fore' + s, 'farm' + s, (.142, .258, f['fz'] * z)), ('wrist' + s, 'fore' + s, (.155, .100, f['fz'] * z)), ('ftoe' + s, 'wrist' + s, (.180, .032, f['tz'] * z)),
          ('thigh' + s, 'hips', (-.235, .410, .080 * z)), ('shin' + s, 'thigh' + s, (-.222, .285, .086 * z)), ('hock' + s, 'shin' + s, (-.338, .152, f['hz'] * z)), ('htoe' + s, 'hock' + s, (-.325, .034, f['qz'] * z))]
ID = {b[0]: i for i, b in enumerate(B)}; nb = len(B); J = np.array([b[2] for b in B], float)
print(nb, 'bones')

# who's nearest: the lines the weights are measured from (through the thick of each part, not always the bone itself), and how thick it is there
SEG = [('hips', (-.30, .43, 0), (-.18, .43, 0), .115), ('sp1', (-.18, .43, 0), (-.095, .43, 0), .115), ('sp2', (-.095, .42, 0), (-.005, .42, 0), .115), ('chest', (-.005, .40, 0), (.17, .40, 0), .118), ('neck1', (.165, .455, 0), (.205, .50, 0), .085), ('neck2', (.215, .515, 0), (.245, .555, 0), .083), ('head', (.265, .60, 0), (.36, .64, 0), .09), ('head', (.33, .58, 0), (.44, .555, 0), .08),
       ('tail1', (-.345, .455, -.012), (-.36, .42, -.013), .040), ('tail2', (-.362, .405, -.014), (-.378, .36, -.017), .036), ('tail3', (-.382, .345, -.018), (-.405, .30, -.02), .036), ('tail4', (-.412, .285, -.02), (-.44, .255, -.018), .036), ('tail5', (-.45, .248, -.018), (-.48, .238, -.015), .034)]
for s, z in (('L', -1), ('R', 1)):
    k = 0 if s == 'L' else -.007
    SEG += [('ear1' + s, (.275, .655, .100 * z), (.278, .625, .112 * z), .040), ('ear2' + s, (.279, .61, .114 * z), (.283, .575, .114 * z), .036), ('ear3' + s, (.285, .555, .110 * z), (.29, .525, .104 * z), .034),
            ('scap' + s, (.135, .41, .088 * z), (.19, .355, .096 * z), .046), ('farm' + s, (.185, .33, .092 * z), (.150, .275, .092 * z), .048), ('fore' + s, (.152, .235, (.090 + k) * z), (.156, .115, (.090 + k) * z), .040), ('wrist' + s, (.158, .085, (.094 + k) * z), (.175, .045, (.101 + k) * z), .038), ('ftoe' + s, (.198, .022, (.106 + k) * z), (.232, .018, (.108 + k) * z), .026),
            ('thigh' + s, (-.238, .375, .086 * z), (-.232, .305, .088 * z), .062), ('shin' + s, (-.245, .262, .084 * z), (-.318, .175, .082 * z), .047), ('hock' + s, (-.337, .135, (.084 + k) * z), (-.335, .058, (.092 + k) * z), .038), ('htoe' + s, (-.325, .028, (.100 + k * 1.5) * z), (-.280, .016, (.103 + k * 1.5) * z), .032)]
def segd(p, a, b): a, b = np.array(a), np.array(b); u = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(p - (a + u[:, None] * (b - a)), axis=1)
D = np.stack([segd(V, a, b) for _, a, b, r in SEG], 1); R = np.array([s[3] for s in SEG]); own = np.array([ID[s[0]] for s in SEG])
# parts that are cut free belong only to their own: ears can't be claimed by the head and the other way about
E = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0); A = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr()
def reach(seed, wall, lim):      # everything joined on to `seed` without crossing `wall`, inside lim
    seen = np.zeros(n, bool); seen[wall] = True; q = [seed]; seen[seed] = True; r = [seed]
    while q:
        v = q.pop()
        for u in A.indices[A.indptr[v]:A.indptr[v + 1]]:
            if not seen[u] and lim(V[u]): seen[u] = True; q.append(u); r.append(u)
    return np.array(r)
near = lambda p, ids=None: int(np.argmin(np.linalg.norm(V - p, axis=1))) if ids is None else int(ids[np.argmin(np.linalg.norm(V[ids] - p, axis=1))])
allow = np.ones((n, len(SEG)), bool); isear = {}
for s, z in (('L', -1), ('R', 1)):
    a, b = V[tag['ear' + s + 'hinge'][[0, -1]]]; a, b = (a, b) if a[0] < b[0] else (b, a); top = lambda x: np.interp(x, [a[0], b[0]], [a[1], b[1]]) - .001      # (the line it hangs from, end to end)
    lim = lambda p, z=z: p[1] < top(p[0]) and p[2] * z > .06 and .17 < p[0] < .37; r = reach(near((.29, .56, .145 * z)), np.r_[tag['ear' + s + 'edgeB'], tag['ear' + s + 'hinge']], lim); r = np.unique(np.r_[r, tag['ear' + s + 'L']]); m = np.zeros(n, bool); m[r] = True; isear[s] = m
    for k, q in enumerate(SEG):
        if q[0].startswith('ear') and q[0].endswith(s): allow[~m & (V[:, 1] < top(V[:, 0])), k] = False; allow[~m & (V[:, 1] > .71), k] = False
        elif not q[0].startswith('ear'): allow[m & (V[:, 1] < top(V[:, 0]) - .010), k] = False
    print('ear', s, m.sum(), 'on his neck:', (m & (V[:, 1] < .50)).sum())
r = reach(near((-.485, .24, -.015)), np.r_[tag['tailedgeB'], tag['tailhinge']], lambda p: p[1] < .448 and p[0] < -.29); tl = np.zeros(n, bool); tl[np.unique(np.r_[r, tag['tailL']])] = True; print('tail', tl.sum())
for k, q in enumerate(SEG):
    if q[0].startswith('tail'): allow[~tl & (V[:, 1] < .462), k] = False; allow[V[:, 0] > -.28, k] = False
    else: allow[tl & (V[:, 1] < .452), k] = False
    side = -1 if q[0].endswith('L') else 1 if q[0].endswith('R') else 0
    if side and q[0][:3] in ('sca', 'far', 'for', 'wri', 'fto', 'thi', 'shi', 'hoc', 'hto'): allow[V[:, 2] * side < .008, k] = False; allow[V[:, 1] > .50, k] = False
D = np.where(allow, D / R, 1e3); k0 = D.argmin(1); dm = np.maximum(D.min(1), .55) * R[k0]      # (the thicker he is there, the further a joint's bend spreads)
# spread it over the skin like warmth, so every joint has a soft bend
def cot(V, F):
    I, Jx, K = [], [], []
    for a in range(3): i, j, k = F[:, a], F[:, (a + 1) % 3], F[:, (a + 2) % 3]; u, v = V[i] - V[k], V[j] - V[k]; ct = np.clip((u * v).sum(1) / (np.linalg.norm(np.cross(u, v), axis=1) + 1e-12), 0.02, 6) / 2; I += [i, j]; Jx += [j, i]; K += [ct, ct]
    return coo_matrix((np.concatenate(K), (np.concatenate(I), np.concatenate(Jx))), shape=(n, n)).tocsr()
K = cot(V, F); L = diags(np.asarray(K.sum(1)).ravel()) - K; ar = np.zeros(n); fa = np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1) / 2; [np.add.at(ar, F[:, a], fa / 3) for a in range(3)]
heat = np.zeros(nb) + 1.0; H = ar / dm ** 2 * 1.5; P1 = np.zeros((n, nb)); P1[np.arange(n), own[k0]] = 1
sol = splu((L + diags(H + 1e-9)).tocsc()); w = sol.solve(H[:, None] * P1); w = np.clip(w, 0, None); no = w.sum(1) < 1e-9; w[no] = P1[no]; w /= w.sum(1, keepdims=True)      # (points nothing uses)

def harmonic(one, zero, free):      # 1 here, 0 there, as smooth as can be between
    x = np.zeros(n); x[one] = 1; fi = np.where(free)[0]; Lc = L.tocsr()[fi]; rhs = -(Lc @ x) ; x[fi] = splu((Lc[:, fi] + diags(np.full(len(fi), 1e-9))).tocsc()).solve(rhs); return np.clip(x, 0, 1)
def give(bone, k, from_=None):      # take a share k of each point for this bone
    global w; w = w * (1 - k)[:, None]; w[:, ID[bone]] += k
extra = np.zeros(n, bool)      # (points that aren't his outside)
for t in ('palate', 'floor', 'teethU', 'teethL', 'tongue'): extra[tag[t]] = True
extra[tag['lipU']] = extra[tag['lipL']] = False
def only(ids, bone): w[ids] = 0; w[ids, ID[bone]] = 1

# the jaw: his chin and lower lip, easing off up his cheeks and down his throat
lip = V[tag['lipL']]; low = np.zeros(n, bool); inmouth = extra.copy(); hd = (V[:, 0] > .30) & ~inmouth
r = reach(near((.43, .491, 0)), np.r_[tag['lipL'], tag['lipU']], lambda p: p[0] > max(V[tag['lipL'][0], 0], V[tag['lipL'][-1], 0]) + .0015 and p[1] < .53); low[r] = True; low[tag['lipL']] = True
one = (low & (V[:, 0] > .412)); zero = ~hd | (~low & (V[:, 1] > .546)) | isear['L'] | isear['R'] | (V[:, 0] < .315); r2 = np.zeros(n, bool); r2[tag['lipU']] = True; zero |= r2 & (V[:, 0] > .404); zero |= ~low & (V[:, 0] > .418); zero &= ~one
x = harmonic(one, zero, ~one & ~zero & ~inmouth); give('jaw', np.where(inmouth, 0, x)); print('jaw', (x > .01).sum(), 'points')
ids = np.setdiff1d(tag['palate'], np.r_[tag['lipU'], tag['back']]); only(ids, 'head'); only(tag['back'], 'head'); ids = np.setdiff1d(tag['floor'], np.r_[tag['lipL'], tag['back']]); only(ids, 'head'); 
# (the floor of his mouth takes after the lip nearest it, and fades to nothing at the back)
dl = np.linalg.norm(V[ids][:, None, [0, 2]] - lip[None][:, :, [0, 2]], axis=2); jl = w[tag['lipL'], ID['jaw']][dl.argmin(1)]; kf = sm(.360, .392, V[ids, 0]); k = np.zeros(n); k[ids] = np.minimum(1, kf) * (jl * sm(.02, 0, dl.min(1)) + (1 - sm(.02, 0, dl.min(1)))); give('jaw', k)
only(tag['teethU'], 'head'); only(tag['teethL'], 'jaw'); t = tag['tongue']; u = V[t, 0]; w[t] = 0; a = sm(.366, .386, u); b1 = sm(.392, .412, u); c1 = sm(.420, .440, u); w[t, ID['jaw']] = 1 - a; w[t, ID['tongue1']] = a * (1 - b1); w[t, ID['tongue2']] = a * b1 * (1 - c1); w[t, ID['tongue3']] = a * b1 * c1

# eyes and lids
LID = {}
for s in 'LR':
    e = EYE['eye' + s]; c_, ax = np.array(e['c']), np.array(e['ax']); only(np.r_[tag['eye' + s + 'ball'], tag['eye' + s + 'skirt0'], tag['eye' + s + 'skirt1']], 'eye' + s)
    side = np.cross([0, 1, 0], ax); side /= np.linalg.norm(side); up = np.cross(ax, side); rim = tag['eye' + s + 'rim']
    def ang(p): o = p - c_; o = o / np.linalg.norm(o, axis=1, keepdims=True); return np.arctan2(o @ up, o @ ax), np.arctan2(o @ side, o @ ax)      # (how far up and how far round, as angles from the middle of the eye)
    ph, th = ang(V[rim]); top, bot = ph.max(), ph.min(); line = bot + (top - bot) * 0.30; print('eye', s, 'opens', np.degrees(bot).round(1), 'to', np.degrees(top).round(1), 'shuts at', np.degrees(line).round(1), 'width', np.degrees(th.min()).round(1), np.degrees(th.max()).round(1))
    # the line it shuts along: straight from corner to corner, a little lower in the middle
    i0, i1 = th.argmin(), th.argmax(); lineat = lambda t: (ph[i0] + (ph[i1] - ph[i0]) * np.clip((t - th[i0]) / (th[i1] - th[i0]), 0, 1)); mid = lambda t: np.clip(1 - ((t - (th[i0] + th[i1]) / 2) / ((th[i1] - th[i0]) / 2)) ** 2, 0, 1); shut = lambda t: lineat(t) * (1 - mid(t)) + line * mid(t)
    UPA, LOA = top - line, line - bot; need = ph - shut(th); LID[s] = dict(up=UPA, low=LOA, axis=side.tolist(), out=ax.tolist())
    ku = np.zeros(n); kl = np.zeros(n)
    skin = np.where((np.linalg.norm(V - (c_ + ax * e['r']), axis=1) < .055) & ~np.isin(np.arange(n), np.r_[tag['eye' + s + 'ball'], tag['eye' + s + 'skirt0'], tag['eye' + s + 'skirt1'], tag['eye' + s + 'flange']]))[0]
    d = np.linalg.norm(V[skin][:, None] - V[rim][None], axis=2); j = d.argmin(1); dd = d[np.arange(len(skin)), j]
    # each bit of skin follows the rim near it (all of it nearby, weighed by how near), less and less the further off it is: a longer way up than down
    q = np.exp(-(d - dd[:, None]) / .004); q /= q.sum(1, keepdims=True); nd = q @ need; pu = V[skin][:, 1] - V[rim][j][:, 1]; far = np.where(nd > 0, .021, .013); fade = 1 - sm(0, 1, dd / far); fade = np.where(dd < 1e-9, 1, fade)
    ku[skin] = np.clip(nd / UPA, 0, 1) * fade; kl[skin] = np.clip(-nd / LOA, 0, 1) * fade; fr = tag['eye' + s + 'flange']; ku[fr] = np.clip(need / UPA, 0, 1); kl[fr] = np.clip(-need / LOA, 0, 1)
    w[fr] = 0; w[fr, ID['head']] = 1
    h = np.where(ku < .5, ku * 2, 2 - ku * 2); f = np.where(ku < .5, 0, ku * 2 - 1); w *= (1 - h - f - kl)[:, None]; w[:, ID['lidh' + s]] += h; w[:, ID['lidu' + s]] += f; w[:, ID['lidl' + s]] += kl
    # brows: the fur over each eye
    p = V - np.array([.405, .652, .043 * (-1 if s == 'L' else 1)]); b = np.exp(-((p[:, 0] / .040) ** 2 + (p[:, 1] / .016) ** 2 + (p[:, 2] / .022) ** 2)) * (V[:, 0] > .33); b[extra] = 0; b *= (1 - h - f - kl); b[np.isin(np.arange(n), np.r_[tag['eye' + s + 'ball'], tag['eye' + s + 'skirt0'], tag['eye' + s + 'skirt1'], fr])] = 0; give('brow' + s, b * .8)
# nose, for a sniff
p = V - np.array([.480, .552, 0]); b = np.exp(-((p[:, 0] / .022) ** 2 + (p[:, 1] / .022) ** 2 + (p[:, 2] / .030) ** 2)); b[extra] = 0; b[tag['lipU']] *= .5; b[low] = 0; give('nose', b)
# breathing: his sides
tr = w[:, [ID[k] for k in ('hips', 'sp1', 'sp2', 'chest')]].sum(1); p = V - np.array([.02, .385, 0]); b = np.exp(-((p[:, 0] / .13) ** 2 + (p[:, 1] / .10) ** 2)) * tr; give('ribs', b * .7)

# four at most each, in 255ths (each less the fifth, so that nothing jumps where one's swapped for another)
w = np.clip(w ** 1.25 - np.sort(w ** 1.25, 1)[:, [-5]], 0, None); w /= w.sum(1, keepdims=True)
o = np.argsort(-w, 1)[:, :4]; x = np.take_along_axis(w, o, 1); x[x < .004] = 0; x /= x.sum(1, keepdims=True); q = np.floor(x * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); assert (q >= 0).all()
print('left out by keeping four: worst', (1 - np.take_along_axis(w, o, 1).sum(1)).max().round(3))
np.savez(W + '/rig.npz', I=o.astype(np.uint8), W=q.astype(np.uint8), w=w.astype(np.float32)); json.dump(dict(bones=[[b[0], -1 if b[1] is None else ID[b[1]], [round(float(v), 5) for v in b[2]]] for b in B], lid=LID, eye=EYE), open(W + '/bones.json', 'w'))
