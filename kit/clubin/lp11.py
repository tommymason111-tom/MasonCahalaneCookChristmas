B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/'
def ed(f,L):
    s=open(B+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('tools/park/clubin_left.py',[("\ndef lamps(light,","""
def table_side(M):
    \"\"\"which corners are the pool table's own sides and legs (under its rail, not its top)\"\"\"
    x, z = 11.65 - TW, -.76 - TU; P = M['P']; return (P[:, 1] < RAIL - .004) & (np.abs(P[:, 0] - x) < OUT[1] + .01) & (np.abs(P[:, 2] - z) < OUT[0] + .01) & (M['N'][:, 1] < .7)
def mend(M, L):
    \"\"\"the table's big plain sides have all their corners tucked in behind its mouldings, where no light gets: they're given what falls on the middle of them, less of it up under the rail\"\"\"
    y = M['P'][:, 1]; q = table_side(M) & (y > .5) & (y < .8) & (np.abs(M['N'][:, 1]) < .5) & (L.sum(1) < .3); L[q] = np.array([[1, .93, .8]]) * np.interp(y[q], [.53, .78], [.8, .38])[:, None]; return L

def lamps(light,""")])
ed('tools/park/clubin_pack.py',[
("L = raised(M, fill(M, Z['far' if far else 'near'].astype('f8').copy(), on));","L = raised(M, LEFT.mend(M, fill(M, Z['far' if far else 'near'].astype('f8').copy(), on))); own = LEFT.table_side(M);"),
("2 if g == 'pool' else 0;","np.where(own[ids], 0, 2) if g == 'pool' else 0;"),
])
